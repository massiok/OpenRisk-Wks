# OpenRisk - Wks — AGPL-3.0-or-later Distribution & Third-Party Notices

This distribution of **OpenRisk - Wks** (`OpenRisk Wks 26.4.22`) is licensed under the **GNU Affero General Public License v3.0 or later** (`AGPL-3.0-or-later`).

## Source Availability & Network Disclosure
In accordance with Section 13 of the GNU Affero General Public License v3.0, any operator deploying a modified version of OpenRisk - Wks as a network service (including Netlify, Streamlit Community Cloud, FastAPI servers, or MCP endpoints) must offer remote users access to the Corresponding Source code under the same AGPL-3.0-or-later terms.

## Third-Party Libraries & Compatible Licenses

| Package / Asset | Version / Source | License | Role in OpenRisk - Wks |
| --- | --- | --- | --- |
| `react` & `react-dom` | `^19.2.4` | MIT | Component UI runtime & DOM reconciliation |
| `@google/genai` | `^1.40.0` | Apache-2.0 | Structured JSON intelligence briefings via Gemini |
| `d3` | `^7.9.0` | ISC | GeoMercator map projection, zoom, pan, and SVG paths |
| `lucide-react` | `^0.563.0` | ISC | UI vector iconography |
| `vite` | `^6.2.0` | MIT | Frontend bundler and local dev server |
| `@vitejs/plugin-react` | `^5.0.0` | MIT | React Fast Refresh and JSX transform |
| `typescript` | `~5.8.2` | Apache-2.0 | Static type checking |
| `@types/node` | `^22.14.0` | MIT | Node.js type definitions for Vite config |
| Tailwind CSS | CDN / v3+ | MIT | Utility-first styling |
| World GeoJSON | `holtzy/D3-graph-gallery` | Public Domain | Country polygon boundaries |
| FlagCDN | `flagcdn.com` | Public Domain | Territory flag thumbnails |
| Plus Jakarta Sans & JetBrains Mono | Google Fonts | SIL OFL 1.1 | UI display/body and tabular monospace typography |

## Optional Deployment Stack Licenses
- **FastAPI** (MIT), **Uvicorn** (BSD-3-Clause), **HTTPX** (BSD-3-Clause)
- **Streamlit** (Apache-2.0)
- **Model Context Protocol Python SDK (`mcp`)** (MIT)
- **Ollama** (MIT) / **Groq** / **OpenRouter** (External APIs)
