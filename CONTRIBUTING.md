# Contributing to OpenRisk - Wks

Thank you for contributing to **OpenRisk - Wks**. All contributions are licensed under the **GNU Affero General Public License v3.0 or later** (`AGPL-3.0-or-later`).

## Development Setup
1. Install Node.js 22+ and run `npm install`.
2. Copy `.env.example` to `.env.local` and configure `GEMINI_API_KEY`.
3. Run `npm run dev` to launch the local workstation on `http://localhost:3000`.
4. Before submitting changes, run `npm run lint` and `npm run build`.

## Code & Security Standards
- Never commit `.env`, `.env.local`, API keys, or personal credentials.
- Keep `LICENSE`, `NOTICE.md`, and SPDX headers intact in new source and deployment scripts.
- Validate all external URLs, API payloads, and environment endpoints in both frontend and Python deployment scripts.
