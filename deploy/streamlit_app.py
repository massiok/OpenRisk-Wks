"""
OpenRisk - Wks — Streamlit Companion & Embedded Dashboard
SPDX-License-Identifier: AGPL-3.0-or-later

Run: streamlit run deploy/streamlit_app.py
"""

import ipaddress
import json
import os
import re
from urllib.parse import urlparse

import httpx
import streamlit as st
import streamlit.components.v1 as components
from dotenv import load_dotenv

load_dotenv()

COUNTRY_PATTERN = re.compile(r"^[A-Za-z0-9\s\-.,'()]{2,80}$")
MODEL_PATTERN = re.compile(r"^[A-Za-z0-9._:/-]{2,80}$")


def validate_service_url(raw_url: str, allow_loopback: bool = True) -> str:
    parsed = urlparse(raw_url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("URL must use http:// or https://")
    host = parsed.hostname.lower()
    if host in ("169.254.169.254", "metadata.google.internal"):
        raise ValueError("Metadata endpoints are blocked")
    try:
        ip = ipaddress.ip_address(host)
        if ip.is_link_local or ip.is_multicast:
            raise ValueError("Link-local or multicast addresses are blocked")
        if ip.is_private and not (allow_loopback and ip.is_loopback):
            raise ValueError("Private network addresses are blocked")
    except ValueError:
        if host != "localhost" and not allow_loopback:
            pass
    return raw_url.strip().rstrip("/")


FASTAPI_URL = validate_service_url(os.getenv("FASTAPI_URL", "http://localhost:8000"))
OLLAMA_URL = validate_service_url(os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"))
FRONTEND_URL = validate_service_url(os.getenv("OPENRISK_FRONTEND_URL", "http://localhost:3000"))

st.set_page_config(
    page_title="OpenRisk - Wks (Streamlit)",
    layout="wide",
    initial_sidebar_state="expanded",
)

st.title("OpenRisk - Wks · Geopolitical Intelligence Workstation")
st.caption("Licensed under GNU AGPL-3.0-or-later · Local / FastAPI / MCP / Ollama / Groq / OpenRouter")

with st.sidebar:
    st.header("Provider & Transport")
    provider = st.selectbox(
        "AI Provider",
        ["FastAPI Bridge (Ollama/Groq/OpenRouter)", "Direct Ollama", "MCP Client Info"],
    )
    model_name = st.text_input("Model ID", value=os.getenv("OLLAMA_MODEL", "llama3.2"))
    st.caption(f"FastAPI endpoint: `{FASTAPI_URL}`")
    st.caption(f"Ollama endpoint: `{OLLAMA_URL}`")

tab_map, tab_brief, tab_mcp = st.tabs(["Interactive Map", "Provider Briefing", "AGPL & MCP Info"])

with tab_map:
    st.info(f"Embedding OpenRisk - Wks frontend from {FRONTEND_URL}.")
    components.iframe(FRONTEND_URL, height=680, scrolling=False)

with tab_brief:
    country = st.text_input("Country Name", value="Ukraine")
    selected_backend_provider = st.selectbox("Backend Engine", ["ollama", "groq", "openrouter"])
    if st.button("Generate Regional Briefing", type="primary"):
        clean_country = country.strip()
        clean_model = model_name.strip()
        if not COUNTRY_PATTERN.fullmatch(clean_country):
            st.error("Enter a valid country name (letters, spaces, hyphens only).")
        elif not MODEL_PATTERN.fullmatch(clean_model):
            st.error("Enter a valid model identifier.")
        else:
            with st.spinner("Querying intelligence provider..."):
                try:
                    if provider.startswith("FastAPI"):
                        headers = {}
                        bridge_token = os.getenv("OPENRISK_BRIDGE_TOKEN", "").strip()
                        if bridge_token:
                            headers["Authorization"] = f"Bearer {bridge_token}"
                        resp = httpx.post(
                            f"{FASTAPI_URL}/api/briefing",
                            headers=headers,
                            json={
                                "country_name": clean_country,
                                "provider": selected_backend_provider,
                                "model": clean_model,
                            },
                            timeout=45.0,
                            follow_redirects=False,
                        )
                        resp.raise_for_status()
                        st.json(resp.json())
                    else:
                        resp = httpx.post(
                            f"{OLLAMA_URL}/api/chat",
                            json={
                                "model": clean_model,
                                "format": "json",
                                "stream": False,
                                "messages": [
                                    {
                                        "role": "system",
                                        "content": "Return JSON with summary, politicalStability, conflictPotential, economicRisk, keyThreats.",
                                    },
                                    {
                                        "role": "user",
                                        "content": f"Geopolitical risk briefing for {clean_country}.",
                                    },
                                ],
                            },
                            timeout=60.0,
                            follow_redirects=False,
                        )
                        resp.raise_for_status()
                        st.json(json.loads(resp.json()["message"]["content"]))
                except Exception:
                    st.error("Briefing request failed. Verify the selected backend service and environment variables.")

with tab_mcp:
    st.subheader("MCP Server & AGPL-3.0 Compliance")
    st.code("python deploy/mcp_server.py", language="bash")
    st.markdown(
        "Exposed MCP tools: `list_risk_territories`, `get_territory_risk`, `list_strategic_bases`. "
        "Any modified network deployment must provide Corresponding Source under GNU AGPL-3.0-or-later."
    )
