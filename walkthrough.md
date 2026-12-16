# Security Summary

**Reviewed Files**: 19
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Arbitrary Service URLs & SSRF | `deploy/streamlit_app.py` | 32 | User-editable text inputs controlled backend `httpx.post` targets and embedded `iframe` URLs without scheme or network checks. | High | Fixed | Removed runtime URL overrides; service URLs now load from server environment variables and pass `validate_service_url` blocking non-HTTP schemes, link-local metadata IPs, and non-loopback private addresses. |
| Wildcard CORS & Upstream Error Leaks | `deploy/fastapi_server.py` | 32 | CORS defaulted to `*`, upstream error bodies were echoed raw to clients, and `country_name`/`model` were passed without format validation. | Medium | Fixed | Restricted CORS to `OPENRISK_ALLOWED_ORIGINS` (defaulting to `http://localhost:3000`), added regex validation on inputs, added `validate_ollama_base_url`, added optional `OPENRISK_BRIDGE_TOKEN` bearer auth, and returned sanitized error messages. |
| Unpinned External Runtime Scripts | `index.html` | 48 | Unpinned `esm.sh` importmap and Tailwind CDN script ran externally alongside a broken `/index.css` link. | Medium | Fixed | Removed external `esm.sh` importmap and Tailwind CDN script; compiled Tailwind locally via `@tailwindcss/vite` and local `/index.css`. |
| Unvalidated Country Flag Code & Hotlink | `components/IntelligencePanel.tsx` | 61 | Country code used in external flag image URL was not strictly validated and lacked `referrerPolicy` and error fallback. | Low | Fixed | Enforced strict two-letter lowercase validation (`/^[a-z]{2}$/`), added `referrerPolicy="no-referrer"`, and added an `onError` state fallback. |
| Production Service Worker Cache | `sw.js` | 6 | Service Worker attempted to precache dev-only `/index.tsx` and intercepted cross-origin requests. | Low | Fixed | Updated precache list to production assets (`/`, `/index.html`, `/manifest.json`, `/icon.svg`) and restricted fetch interception to same-origin `GET` requests. |
| Repository Secret & Artifact Hygiene | `.gitignore` | 13 | Python caches, `.env` variants, private keys, and `migrated_prompt_history/` were not excluded for public publishing. | Low | Fixed | Added `.env`, `.env.*`, `!.env.example`, `*.pem`, `*.key`, `__pycache__/`, `.venv/`, and `migrated_prompt_history/` to `.gitignore`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Dependency Vulnerability Scan | `bun.lock` | `bun audit` checked 194 packages with 0 vulnerabilities found. |
| API Keys & Secrets | `.env.example`, `deploy/fastapi_server.py` | Third-party provider keys (`GROQ_API_KEY`, `OPENROUTER_API_KEY`, `OPENRISK_BRIDGE_TOKEN`) are read exclusively on the server and excluded from git. |
| Safe React Rendering | `App.tsx`, `components/DistributionDocs.tsx` | All text, search results, and country names render via standard React JSX escaping with no raw HTML injection. |

## PoC Verification

### Unvalidated URL Routing in Streamlit Wrapper
#### Summary
| Field | Value |
|---|---|
| Issue Type | Server-Side Request & Frame URL Injection |
| Impact | High |
| Affected File | `deploy/streamlit_app.py:25` |
| Test Scenario | Supplying `http://169.254.169.254/latest/meta-data/` or `javascript:alert(1)` as `FASTAPI_URL` or `OPENRISK_FRONTEND_URL` |

#### How It Was Fixed
Removed user-editable URL inputs from the sidebar and enforced `validate_service_url()` on environment-configured service URLs, allowing only `http`/`https` schemes and rejecting link-local (`169.254.0.0/16`), multicast, and non-loopback private IP addresses.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `FASTAPI_URL` / `FRONTEND_URL` is read from server environment | URL enters `validate_service_url()` |
| 2 | `urlparse()` checks `scheme in ("http", "https")` and `ipaddress.ip_address()` checks `is_link_local` / `is_private` | Rejects `javascript:` and `169.254.169.254` with `ValueError` |
| 3 | Request/iframe never executes against blocked address | **Handled Safely** |

#### Conclusion
**Fix Verified** - Neither sidebar users nor malformed environment URLs can redirect server HTTP calls or embedded frames to metadata or script-scheme endpoints.

### Unbounded Input & Wildcard CORS on FastAPI Bridge
#### Summary
| Field | Value |
|---|---|
| Issue Type | Permissive CORS & Unvalidated Prompt/Model Input |
| Impact | Medium |
| Affected File | `deploy/fastapi_server.py:37` |
| Test Scenario | Sending a cross-origin request with `country_name` containing newlines/control characters or `model` containing path characters |

#### How It Was Fixed
Replaced wildcard CORS with `OPENRISK_ALLOWED_ORIGINS` (`http://localhost:3000` default), added Pydantic validators (`COUNTRY_PATTERN` and `MODEL_PATTERN`), enforced `verify_bridge_token` when `OPENRISK_BRIDGE_TOKEN` is set, and sanitized upstream HTTP error responses.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives at `POST /api/briefing` | Passes through CORS middleware and `verify_bridge_token` |
| 2 | Pydantic runs `check_country_name` and `check_model` | Rejects invalid characters with HTTP `422` before building prompt or payload |
| 3 | Upstream errors trigger HTTP `502` with generic message | **Handled Safely** |

#### Conclusion
**Fix Verified** - Cross-origin access is restricted to configured origins, malformed inputs are rejected at validation, and upstream error details are not leaked.
