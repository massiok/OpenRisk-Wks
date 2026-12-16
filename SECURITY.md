# Security Policy (`OpenRisk - Wks`)

## Supported Versions
Security patches are applied to the active `26.x` release line (`OpenRisk Wks 26.4.22` and later).

## Architecture & Credential Boundaries
- **No Hardcoded Secrets**: API keys (`GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `OPENRISK_BRIDGE_TOKEN`) must be supplied solely through environment variables (`.env` / `.env.local`) and never committed to source control.
- **Server-Side Isolation for Third-Party Providers**: When routing briefings to Groq, OpenRouter, or local Ollama, use `/deploy/fastapi_server.py` so provider credentials never reach browser clients.
- **CORS & Input Validation**: The FastAPI bridge restricts CORS to explicit `OPENRISK_ALLOWED_ORIGINS` (no wildcard `*`), enforces strict character validation on `country_name` and `model`, validates `OLLAMA_BASE_URL`, and supports bearer-token protection via `OPENRISK_BRIDGE_TOKEN`.
- **Self-Hosted Frontend Assets**: Tailwind CSS and app icons (`/icon.svg`) are bundled locally without unpinned external CDN scripts or importmaps.

## Reporting a Vulnerability
If you discover a security issue in OpenRisk - Wks, please report it privately to the maintainers before opening a public issue, including steps to reproduce and affected file paths.
