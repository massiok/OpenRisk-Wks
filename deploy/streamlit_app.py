"""
OpenRisk - Wks — Streamlit Companion & Embedded Dashboard
SPDX-License-Identifier: AGPL-3.0-or-later

Run: streamlit run deploy/streamlit_app.py
"""

import json
import os
import httpx
import streamlit as st
import streamlit.components.v1 as components
from dotenv import load_dotenv

load_dotenv()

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
    fastapi_url = st.text_input("FastAPI URL", value=os.getenv("FASTAPI_URL", "http://localhost:8000"))
    ollama_url = st.text_input("Ollama URL", value=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"))
    model_name = st.text_input("Model ID", value=os.getenv("OLLAMA_MODEL", "llama3.2"))
    frontend_url = st.text_input("Embedded Vite/Netlify URL", value=os.getenv("OPENRISK_FRONTEND_URL", "http://localhost:3000"))

tab_map, tab_brief, tab_mcp = st.tabs(["Interactive Map", "Provider Briefing", "AGPL & MCP Info"])

with tab_map:
    st.info(f"Embedding OpenRisk - Wks frontend from {frontend_url} (build with `npm run build` or run `npm run dev`).")
    components.iframe(frontend_url, height=680, scrolling=False)

with tab_brief:
    country = st.text_input("Country Name", value="Ukraine")
    selected_backend_provider = st.selectbox("Backend Engine", ["ollama", "groq", "openrouter"])
    if st.button("Generate Regional Briefing", type="primary"):
        with st.spinner("Querying intelligence provider..."):
            try:
                if provider.startswith("FastAPI"):
                    resp = httpx.post(
                        f"{fastapi_url.rstrip('/')}/api/briefing",
                        json={"country_name": country, "provider": selected_backend_provider, "model": model_name},
                        timeout=45.0,
                    )
                    resp.raise_for_status()
                    st.json(resp.json())
                else:
                    resp = httpx.post(
                        f"{ollama_url.rstrip('/')}/api/chat",
                        json={
                            "model": model_name,
                            "format": "json",
                            "stream": False,
                            "messages": [
                                {"role": "system", "content": "Return JSON with summary, politicalStability, conflictPotential, economicRisk, keyThreats."},
                                {"role": "user", "content": f"Geopolitical risk briefing for {country}."},
                            ],
                        },
                        timeout=60.0,
                    )
                    resp.raise_for_status()
                    st.json(json.loads(resp.json()["message"]["content"]))
            except Exception as exc:
                st.error(f"Request failed: {exc}")

with tab_mcp:
    st.subheader("MCP Server & AGPL-3.0 Compliance")
    st.code("python deploy/mcp_server.py", language="bash")
    st.markdown(
        "Exposed MCP tools: `list_risk_territories`, `get_territory_risk`, `list_strategic_bases`. "
        "Any modified network deployment must provide Corresponding Source under GNU AGPL-3.0-or-later."
    )
