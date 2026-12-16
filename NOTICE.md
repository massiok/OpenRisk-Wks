# OpenRisk - Wks — AGPL-3.0-or-later Distribution & Third-Party Notices

This distribution of **OpenRisk - Wks** (`OpenRisk Wks 26.4.22`) is licensed under the **GNU Affero General Public License v3.0 or later** (`AGPL-3.0-or-later`).

## Source Availability & Network Disclosure
In accordance with Section 13 of the GNU Affero General Public License v3.0, any operator deploying a modified version of OpenRisk - Wks as a network service (including Netlify, Streamlit Community Cloud, FastAPI servers, or MCP endpoints) must offer remote users access to the Corresponding Source code under the same AGPL-3.0-or-later terms.

## Third-Party Libraries & Compatible Licenses

| Package / Asset | Version / Source | License | Role in OpenRisk - Wks |
| --- | --- | --- | --- |
| `react` & `react-dom` | `^19.3.1` | MIT | Component UI runtime & DOM reconciliation |
| `@google/genai` | `^1.52.0` | Apache-2.0 | Structured JSON intelligence briefings via Gemini |
| `d3` | `^7.9.2` | ISC | GeoMercator map projection, zoom, pan, and SVG paths |
| `lucide-react` | `^1.92.0` | ISC | UI vector iconography |
| `vite` | `^6.2.0` | MIT | Frontend bundler and local dev server |
| `@vitejs/plugin-react` | `^5.0.0` | MIT | React Fast Refresh and JSX transform |
| `typescript` | `~5.8.2` | Apache-2.0 | Static type checking |
| `@types/node` & `@types/d3` | `^22.14.0` / `^7.4.3` | MIT | Node.js & D3 TypeScript definitions |
| `tailwindcss` & `@tailwindcss/vite` | `^4.3.5` | MIT | Local compiled utility-first CSS |
| World GeoJSON | `holtzy/D3-graph-gallery` | Public Domain | Country polygon boundaries |
| FlagCDN | `flagcdn.com` | Public Domain | Territory flag thumbnails |
| Plus Jakarta Sans & JetBrains Mono | Google Fonts | SIL OFL 1.1 | UI display/body and tabular monospace typography |

## Optional Deployment Stack Licenses
- **FastAPI** (MIT), **Uvicorn** (BSD-3-Clause), **HTTPX** (BSD-3-Clause)
- **Streamlit** (Apache-2.0)
- **Model Context Protocol Python SDK (`mcp`)** (MIT)
- **Ollama** (MIT) / **Groq** / **OpenRouter** (External APIs)
