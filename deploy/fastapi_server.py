"""
OpenRisk - Wks — FastAPI Multi-Provider AI Briefing & Risk Bridge
SPDX-License-Identifier: AGPL-3.0-or-later

Supports Ollama (local), Groq, OpenRouter, and MCP-ready JSON schemas.
Run: uvicorn deploy.fastapi_server:app --host 0.0.0.0 --port 8000 --reload
"""

import json
import os
from typing import Literal, Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

ProviderType = Literal["ollama", "groq", "openrouter"]

app = FastAPI(
    title="OpenRisk - Wks API Bridge",
    version="26.4.22",
    license_info={
        "name": "GNU AGPLv3 or later",
        "url": "https://www.gnu.org/licenses/agpl-3.0.html",
    },
)

allowed_origin = os.getenv("OPENRISK_FRONTEND_URL", "*")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[allowed_origin] if allowed_origin != "*" else ["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class BriefingRequest(BaseModel):
    country_name: str = Field(..., min_length=2, max_length=120)
    provider: Optional[ProviderType] = None
    model: Optional[str] = None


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
    api_key: Optional[str],
    model: str,
    country_name: str,
    extra_headers: Optional[dict[str, str]] = None,
) -> dict:
    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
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

    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
        data = resp.json()
        raw_content = data["choices"][0]["message"]["content"]
        return json.loads(raw_content)


async def call_ollama(model: str, country_name: str) -> dict:
    base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
    payload = {
        "model": model,
        "format": "json",
        "stream": False,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(country_name)},
        ],
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(f"{base_url}/api/chat", json=payload)
        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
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


@app.post("/api/briefing", response_model=BriefingResponse)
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
        raise HTTPException(status_code=400, detail=f"Unsupported provider: {provider}")

    return BriefingResponse(
        summary=parsed.get("summary", ""),
        politicalStability=parsed.get("politicalStability", ""),
        conflictPotential=parsed.get("conflictPotential", ""),
        economicRisk=parsed.get("economicRisk", ""),
        keyThreats=parsed.get("keyThreats", []),
        provider=provider,
        model=model,
    )
