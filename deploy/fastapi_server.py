"""
OpenRisk - Wks — FastAPI Multi-Provider AI Briefing & Risk Bridge
SPDX-License-Identifier: AGPL-3.0-or-later

Supports Ollama (local), Groq, OpenRouter, and MCP-ready JSON schemas.
Run: uvicorn deploy.fastapi_server:app --host 0.0.0.0 --port 8000
"""

import hmac
import ipaddress
import json
import os
import re
from typing import Literal, Optional
from urllib.parse import urlparse

import httpx
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

load_dotenv()

ProviderType = Literal["ollama", "groq", "openrouter"]

COUNTRY_PATTERN = re.compile(r"^[A-Za-z0-9\s\-.,'()]{2,80}$")
MODEL_PATTERN = re.compile(r"^[A-Za-z0-9._:/-]{2,80}$")

app = FastAPI(
    title="OpenRisk - Wks API Bridge",
    version="26.4.22",
    license_info={
        "name": "GNU AGPLv3 or later",
        "url": "https://www.gnu.org/licenses/agpl-3.0.html",
    },
)

raw_origins = os.getenv("OPENRISK_ALLOWED_ORIGINS", os.getenv("OPENRISK_FRONTEND_URL", "http://localhost:3000"))
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip() and origin.strip() != "*"]
if not allowed_origins:
    allowed_origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


def validate_ollama_base_url(raw_url: str) -> str:
    parsed = urlparse(raw_url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise HTTPException(status_code=500, detail="Invalid OLLAMA_BASE_URL configuration")
    try:
        ip = ipaddress.ip_address(parsed.hostname)
        if ip.is_link_local or ip.is_multicast:
            raise HTTPException(status_code=500, detail="Blocked OLLAMA_BASE_URL address")
    except ValueError:
        pass
    return raw_url.strip().rstrip("/")


def verify_bridge_token(authorization: Optional[str] = Header(default=None)) -> None:
    expected = os.getenv("OPENRISK_BRIDGE_TOKEN", "").strip()
    if not expected:
        return
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    provided = authorization[len("Bearer "):].strip()
    if not hmac.compare_digest(provided, expected):
        raise HTTPException(status_code=403, detail="Invalid bearer token")


class BriefingRequest(BaseModel):
    country_name: str = Field(..., min_length=2, max_length=80)
    provider: Optional[ProviderType] = None
    model: Optional[str] = Field(default=None, min_length=2, max_length=80)

    @field_validator("country_name")
    @classmethod
    def check_country_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not COUNTRY_PATTERN.fullmatch(cleaned):
            raise ValueError("country_name contains unsupported characters")
        return cleaned

    @field_validator("model")
    @classmethod
    def check_model(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if not MODEL_PATTERN.fullmatch(cleaned):
            raise ValueError("model contains unsupported characters")
        return cleaned


class BriefingResponse(BaseModel):
    summary: str
    politicalStability: str
    conflictPotential: str
    economicRisk: str
    keyThreats: list[str]
    provider: str
    model: str


SYSTEM_PROMPT = (
    "You are a senior geopolitical risk analyst for OpenRisk - Wks. "
    "Return ONLY valid JSON matching this schema: "
    '{"summary": str, "politicalStability": str, "conflictPotential": str, '
    '"economicRisk": str, "keyThreats": [str, str, str]}.'
)


def build_user_prompt(country_name: str) -> str:
    return (
        f"Provide a high-level geopolitical intelligence briefing for {country_name}. "
        "Evaluate political stability, conflict potential, economic risk, and 3-5 key threats."
    )


async def call_openai_compatible(
    url: str,
    api_key: str,
    model: str,
    country_name: str,
    extra_headers: Optional[dict[str, str]] = None,
) -> dict:
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}",
    }
    if extra_headers:
        headers.update(extra_headers)

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(country_name)},
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=45.0, follow_redirects=False) as client:
        resp = await client.post(url, headers=headers, json=payload)
        if resp.status_code >= 400:
            raise HTTPException(status_code=502, detail="Upstream provider request failed")
        data = resp.json()
        raw_content = data["choices"][0]["message"]["content"]
        return json.loads(raw_content)


async def call_ollama(model: str, country_name: str) -> dict:
    base_url = validate_ollama_base_url(os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"))
    payload = {
        "model": model,
        "format": "json",
        "stream": False,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(country_name)},
        ],
    }
    async with httpx.AsyncClient(timeout=60.0, follow_redirects=False) as client:
        resp = await client.post(f"{base_url}/api/chat", json=payload)
        if resp.status_code >= 400:
            raise HTTPException(status_code=502, detail="Local Ollama request failed")
        data = resp.json()
        return json.loads(data["message"]["content"])


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "service": "openrisk-wks-fastapi",
        "license": "AGPL-3.0-or-later",
        "default_provider": os.getenv("OPENRISK_AI_PROVIDER", "ollama"),
    }


@app.post("/api/briefing", response_model=BriefingResponse, dependencies=[Depends(verify_bridge_token)])
async def generate_briefing(req: BriefingRequest):
    provider = req.provider or os.getenv("OPENRISK_AI_PROVIDER", "ollama")

    if provider == "ollama":
        model = req.model or os.getenv("OLLAMA_MODEL", "llama3.2")
        parsed = await call_ollama(model, req.country_name)
    elif provider == "groq":
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="GROQ_API_KEY is not configured")
        model = req.model or os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        parsed = await call_openai_compatible(
            "https://api.groq.com/openai/v1/chat/completions",
            api_key,
            model,
            req.country_name,
        )
    elif provider == "openrouter":
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="OPENROUTER_API_KEY is not configured")
        model = req.model or os.getenv("OPENROUTER_MODEL", "google/gemini-2.5-flash")
        parsed = await call_openai_compatible(
            "https://openrouter.ai/api/v1/chat/completions",
            api_key,
            model,
            req.country_name,
            extra_headers={"X-Title": "OpenRisk - Wks"},
        )
    else:
        raise HTTPException(status_code=400, detail="Unsupported provider")

    if not isinstance(parsed, dict):
        raise HTTPException(status_code=502, detail="Invalid upstream JSON payload")

    threats = parsed.get("keyThreats", [])
    if not isinstance(threats, list):
        threats = []

    return BriefingResponse(
        summary=str(parsed.get("summary", "")),
        politicalStability=str(parsed.get("politicalStability", "")),
        conflictPotential=str(parsed.get("conflictPotential", "")),
        economicRisk=str(parsed.get("economicRisk", "")),
        keyThreats=[str(t) for t in threats[:5]],
        provider=provider,
        model=model,
    )
