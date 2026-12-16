# OpenRisk - Wks

An interactive geopolitical intelligence dashboard featuring a color-coded D3 global risk map, tactical facility markers, and AI-powered regional briefings.

- **Version**: `26.4.22`
- **License**: `AGPL-3.0-or-later` (see `LICENSE` and `NOTICE.md`)

## Distribution & AGPL-3.0 Compliance

OpenRisk - Wks is distributed under the **GNU Affero General Public License v3.0 or later**.
If you host a modified version over a computer network (including Netlify, Streamlit, FastAPI, or MCP endpoints), Section 13 requires offering remote users access to the complete Corresponding Source under the same license.

## Deployment Methods

### 1. Local Development (Vite + Gemini SDK)
```bash
npm install
cp .env.example .env.local
# Set GEMINI_API_KEY in .env.local
npm run dev
```
Open `http://localhost:3000`.

### 2. Netlify ("Nefly") Static SPA
The repository includes `netlify.toml` preconfigured with:
- Build command: `npm run build`
- Publish directory: `dist`
- SPA fallback redirect (`/* -> /index.html 200`)
- Security and `X-License: AGPL-3.0-or-later` headers

Deploy via Netlify CLI or Git integration and configure `GEMINI_API_KEY` in Netlify Site Settings → Environment Variables.

### 3. FastAPI Multi-Provider Bridge (Ollama, Groq, OpenRouter)
Use `deploy/fastapi_server.py` when routing briefings through local or alternative cloud LLMs without exposing provider keys to the browser:
```bash
pip install -r deploy/requirements.txt
cp .env.example .env
uvicorn deploy.fastapi_server:app --host 0.0.0.0 --port 8000
```
Set `OPENRISK_AI_PROVIDER` to `ollama`, `groq`, or `openrouter` in `.env`.

### 4. Streamlit Wrapper ("stremlite")
Run the Streamlit companion app (`deploy/streamlit_app.py`) to embed the map alongside a Python provider panel for Ollama, Groq, OpenRouter, and FastAPI:
```bash
pip install -r deploy/requirements.txt
streamlit run deploy/streamlit_app.py
```

### 5. Model Context Protocol (MCP) + Ollama
Expose the risk matrix and strategic base coordinates as MCP tools (`deploy/mcp_server.py`):
```bash
python deploy/mcp_server.py
```
Available MCP tools: `list_risk_territories`, `get_territory_risk`, `list_strategic_bases`.
