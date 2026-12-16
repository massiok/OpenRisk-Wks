"""
OpenRisk - Wks — Model Context Protocol (MCP) Server
SPDX-License-Identifier: AGPL-3.0-or-later

Exposes OpenRisk territorial risk vectors and strategic facility coordinates
as MCP tools for Ollama-connected agents, Claude Desktop, or FastAPI bridges.

Run stdio: python deploy/mcp_server.py
"""

from mcp.server.fastmcp import FastMCP

mcp = FastMCP("openrisk-wks-mcp")

RISK_MATRIX = {
    "USA": {"name": "United States", "score": 12, "level": "LOW"},
    "CAN": {"name": "Canada", "score": 8, "level": "LOW"},
    "RUS": {"name": "Russia", "score": 88, "level": "CRITICAL"},
    "CHN": {"name": "China", "score": 68, "level": "HIGH"},
    "UKR": {"name": "Ukraine", "score": 98, "level": "CRITICAL"},
    "AFG": {"name": "Afghanistan", "score": 92, "level": "CRITICAL"},
    "IRN": {"name": "Iran", "score": 82, "level": "HIGH"},
    "SAU": {"name": "Saudi Arabia", "score": 52, "level": "MEDIUM"},
    "BRA": {"name": "Brazil", "score": 42, "level": "MEDIUM"},
    "IND": {"name": "India", "score": 48, "level": "MEDIUM"},
    "DEU": {"name": "Germany", "score": 18, "level": "LOW"},
    "FRA": {"name": "France", "score": 22, "level": "LOW"},
    "GBR": {"name": "United Kingdom", "score": 20, "level": "LOW"},
    "AUS": {"name": "Australia", "score": 10, "level": "LOW"},
    "JPN": {"name": "Japan", "score": 12, "level": "LOW"},
    "ISR": {"name": "Israel", "score": 78, "level": "HIGH"},
    "PRK": {"name": "North Korea", "score": 94, "level": "CRITICAL"},
}

STRATEGIC_BASES = [
    {"id": "ramstein", "name": "Ramstein Air Base", "type": "NATO", "lat": 49.4367, "lng": 7.5963},
    {"id": "djibouti", "name": "Camp Lemonnier", "type": "STRATEGIC", "lat": 11.5475, "lng": 43.1494},
    {"id": "yokosuka", "name": "Fleet Activities Yokosuka", "type": "NAVAL", "lat": 35.2931, "lng": 139.6719},
    {"id": "norfolk", "name": "Naval Station Norfolk", "type": "NAVAL", "lat": 36.9375, "lng": -76.2972},
    {"id": "diego-garcia", "name": "Diego Garcia Base", "type": "STRATEGIC", "lat": -7.3133, "lng": 72.4111},
]


@mcp.tool()
def list_risk_territories(min_score: int = 0) -> list[dict]:
    """Return tracked territories with risk score >= min_score."""
    return [
        {"iso3": iso3, **data}
        for iso3, data in RISK_MATRIX.items()
        if data["score"] >= min_score
    ]


@mcp.tool()
def get_territory_risk(iso3: str) -> dict:
    """Look up current risk score and level by ISO-3 country code."""
    code = iso3.strip().upper()
    if code not in RISK_MATRIX:
        return {"iso3": code, "level": "UNKNOWN", "score": 0}
    return {"iso3": code, **RISK_MATRIX[code]}


@mcp.tool()
def list_strategic_bases(base_type: str = "") -> list[dict]:
    """List strategic bases optionally filtered by NATO, STRATEGIC, NAVAL, or AIRBASE."""
    if not base_type:
        return STRATEGIC_BASES
    target = base_type.strip().upper()
    return [b for b in STRATEGIC_BASES if b["type"] == target]


if __name__ == "__main__":
    mcp.run()
