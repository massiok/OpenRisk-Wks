export type DocCategory = 'all' | 'frontend' | 'visualization' | 'ai' | 'deploy';

export interface LibraryScriptItem {
  id: string;
  name: string;
  pathOrVersion: string;
  category: Exclude<DocCategory, 'all'>;
  runtime: string;
  license: string;
  roleIt: string;
  roleEn: string;
  url?: string;
}

export interface LicenseSummary {
  spdx: string;
  title: string;
  scopeIt: string;
  scopeEn: string;
  packages: string[];
  officialUrl: string;
}

export interface DeployMethodGuide {
  id: 'local' | 'netlify' | 'streamlit' | 'fastapi' | 'mcp';
  name: string;
  subtitleIt: string;
  subtitleEn: string;
  runtime: string;
  agplNoteIt: string;
  agplNoteEn: string;
  stepsIt: string[];
  stepsEn: string[];
  commandSnippet: string;
  configPath: string;
  configSnippet: string;
}

export interface ProviderGuide {
  id: 'gemini' | 'ollama' | 'groq' | 'openrouter' | 'mcp';
  name: string;
  mode: string;
  endpoint: string;
  defaultModel: string;
  envVar: string;
  notesIt: string;
  notesEn: string;
}

export const LICENSE_SUMMARIES: LicenseSummary[] = [
  {
    spdx: 'AGPL-3.0-or-later',
    title: 'GNU Affero General Public License v3.0',
    scopeIt:
      'Licenza principale di OpenRisk - Wks. Richiede che ogni versione modificata resa accessibile agli utenti tramite rete (browser, API FastAPI, Streamlit o MCP) renda disponibile il codice sorgente completo sotto la medesima licenza.',
    scopeEn:
      'Primary license of OpenRisk - Wks. Requires any modified version made accessible to users over a network (browser, FastAPI, Streamlit, or MCP) to provide full Corresponding Source under the same license.',
    packages: ['OpenRisk - Wks Core', 'deploy/fastapi_server.py', 'deploy/streamlit_app.py', 'deploy/mcp_server.py'],
    officialUrl: 'https://www.gnu.org/licenses/agpl-3.0.html',
  },
  {
    spdx: 'MIT',
    title: 'MIT License',
    scopeIt:
      'Licenza permissiva compatibile con AGPL-3.0. Richiede il mantenimento degli avvisi di copyright e licenza nelle distribuzioni.',
    scopeEn:
      'Permissive license compatible with AGPL-3.0. Requires preserving copyright and permission notices in distributions.',
    packages: ['react 19.3.1', 'react-dom 19.3.1', 'vite 6.2.0', '@vitejs/plugin-react 5.0.0', 'Tailwind CSS 4.3.5', 'FastAPI', 'mcp SDK', 'Ollama'],
    officialUrl: 'https://opensource.org/licenses/MIT',
  },
  {
    spdx: 'Apache-2.0',
    title: 'Apache License 2.0',
    scopeIt:
      'Licenza permissiva con concessione esplicita di brevetto, pienamente compatibile con GPLv3 e AGPLv3.',
    scopeEn:
      'Permissive license with explicit patent grant, fully compatible with GPLv3 and AGPLv3.',
    packages: ['@google/genai 1.52.0', 'typescript 5.8.2', 'Streamlit'],
    officialUrl: 'https://www.apache.org/licenses/LICENSE-2.0',
  },
  {
    spdx: 'ISC',
    title: 'ISC License',
    scopeIt:
      'Licenza permissiva equivalente a MIT semplificata, compatibile con AGPL-3.0.',
    scopeEn:
      'Permissive license functionally equivalent to simplified MIT, compatible with AGPL-3.0.',
    packages: ['d3 7.9.2', 'lucide-react 1.92.0'],
    officialUrl: 'https://opensource.org/licenses/ISC',
  },
  {
    spdx: 'OFL-1.1 / Public Domain',
    title: 'SIL Open Font License 1.1 & Dati Geografici',
    scopeIt:
      'Font tipografici distribuiti sotto SIL OFL 1.1 e confini geografici / bandiere da fonti pubbliche.',
    scopeEn:
      'Typography distributed under SIL OFL 1.1 alongside public-domain geographic boundaries and flag assets.',
    packages: ['Plus Jakarta Sans', 'JetBrains Mono', 'World GeoJSON', 'FlagCDN'],
    officialUrl: 'https://scripts.sil.org/OFL',
  },
];

export const LIBRARIES_AND_SCRIPTS: LibraryScriptItem[] = [
  {
    id: 'react',
    name: 'React & ReactDOM',
    pathOrVersion: '^19.3.1',
    category: 'frontend',
    runtime: 'Browser ESM / Vite',
    license: 'MIT',
    roleIt: 'Motore UI dichiarativo, gestione stato reattivo e rendering dei pannelli.',
    roleEn: 'Declarative UI runtime, reactive state management, and panel rendering.',
    url: 'https://react.dev',
  },
  {
    id: 'd3',
    name: 'D3.js (d3)',
    pathOrVersion: '^7.9.2',
    category: 'visualization',
    runtime: 'Browser SVG / Geo',
    license: 'ISC',
    roleIt: 'Proiezione cartografica geoMercator, calcolo bounding box, pan e zoom interattivi.',
    roleEn: 'GeoMercator map projection, country bounding-box math, interactive pan and zoom.',
    url: 'https://d3js.org',
  },
  {
    id: 'genai',
    name: '@google/genai',
    pathOrVersion: '^1.52.0',
    category: 'ai',
    runtime: 'TypeScript SDK',
    license: 'Apache-2.0',
    roleIt: 'Generazione briefing geopolitici strutturati tramite schema JSON con Gemini.',
    roleEn: 'Structured JSON geopolitical briefing generation powered by Gemini.',
    url: 'https://ai.google.dev',
  },
  {
    id: 'lucide',
    name: 'Lucide React',
    pathOrVersion: '^1.92.0',
    category: 'frontend',
    runtime: 'SVG Icons',
    license: 'ISC',
    roleIt: 'Set di icone vettoriali per controlli mappa, ricerca, layer e documentazione.',
    roleEn: 'Vector iconography for map controls, search, tactical layers, and docs.',
    url: 'https://lucide.dev',
  },
  {
    id: 'vite-ts',
    name: 'Vite & TypeScript',
    pathOrVersion: '6.2.0 / 5.8.2',
    category: 'frontend',
    runtime: 'Node.js Build',
    license: 'MIT / Apache-2.0',
    roleIt: 'Compilazione statica ESM, verifica dei tipi e dev server locale su porta 3000.',
    roleEn: 'Static ESM bundling, strict TypeScript checking, and local dev server on port 3000.',
  },
  {
    id: 'world-geojson',
    name: 'World GeoJSON & FlagCDN',
    pathOrVersion: 'Remote Dataset',
    category: 'visualization',
    runtime: 'HTTPS JSON / PNG',
    license: 'Public Domain',
    roleIt: 'Poligoni territoriali ISO-3 (world.geojson) e bandiere nazionali per il pannello analisi.',
    roleEn: 'ISO-3 territorial polygons (world.geojson) and national flags for the briefing drawer.',
  },
  {
    id: 'app-tsx',
    name: 'Shell Applicativa Principale',
    pathOrVersion: '/App.tsx',
    category: 'frontend',
    runtime: 'React TSX',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Gestione stato rischio simulato, ricerca paesi, layer tattici, ticker alert e navigazione viste.',
    roleEn: 'Simulated risk state, country search dropdown, tactical layers, alert ticker, and view switching.',
  },
  {
    id: 'worldmap-tsx',
    name: 'Componente Mappa Geopolitica',
    pathOrVersion: '/components/WorldMap.tsx',
    category: 'visualization',
    runtime: 'React + D3',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Rendering SVG della mappa mondiale, marker basi strategiche, griglia HUD e transizioni camera.',
    roleEn: 'SVG world map rendering, strategic base markers, HUD grid, and camera zoom transitions.',
  },
  {
    id: 'intelpanel-tsx',
    name: 'Pannello Analisi Regionale',
    pathOrVersion: '/components/IntelligencePanel.tsx',
    category: 'ai',
    runtime: 'React TSX',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Visualizzazione briefing AI, livello minaccia, indicatori politici/economici e punteggio aggregato.',
    roleEn: 'Displays AI briefings, threat levels, political/economic indicators, and aggregated risk score.',
  },
  {
    id: 'gemini-service',
    name: 'Servizio Briefing & Bridge Proxy',
    pathOrVersion: '/services/geminiService.ts',
    category: 'ai',
    runtime: 'TypeScript',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Chiama Gemini SDK in modalità diretta oppure delega a VITE_BRIEFING_PROXY_URL (FastAPI).',
    roleEn: 'Calls Gemini SDK directly or delegates to VITE_BRIEFING_PROXY_URL (FastAPI bridge).',
  },
  {
    id: 'sw-manifest',
    name: 'Service Worker & PWA Manifest',
    pathOrVersion: '/sw.js · /manifest.json',
    category: 'frontend',
    runtime: 'Browser PWA',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Supporto installazione offline e metadati progressivi della workstation.',
    roleEn: 'Offline installability support and progressive web app metadata.',
  },
  {
    id: 'netlify-toml',
    name: 'Configurazione Netlify',
    pathOrVersion: '/netlify.toml',
    category: 'deploy',
    runtime: 'Netlify Edge',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Build command Vite, publish dist/, redirect SPA 200 e header di sicurezza + X-License.',
    roleEn: 'Vite build command, dist/ publish dir, SPA 200 fallback, and security + X-License headers.',
  },
  {
    id: 'fastapi-py',
    name: 'Bridge Backend FastAPI',
    pathOrVersion: '/deploy/fastapi_server.py',
    category: 'deploy',
    runtime: 'Python 3.11+ / Uvicorn',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Espone /api/briefing e /api/health per Ollama, Groq e OpenRouter mantenendo le API key sul server.',
    roleEn: 'Exposes /api/briefing and /api/health for Ollama, Groq, and OpenRouter keeping keys server-side.',
  },
  {
    id: 'streamlit-py',
    name: 'Workstation Companion Streamlit',
    pathOrVersion: '/deploy/streamlit_app.py',
    category: 'deploy',
    runtime: 'Python / Streamlit 1.40+',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Integra la mappa web in iframe insieme a pannelli Python per Ollama, Groq, OpenRouter e MCP.',
    roleEn: 'Embeds the web map alongside Python panels for Ollama, Groq, OpenRouter, and MCP.',
  },
  {
    id: 'mcp-py',
    name: 'Server MCP (Model Context Protocol)',
    pathOrVersion: '/deploy/mcp_server.py',
    category: 'deploy',
    runtime: 'Python / FastMCP',
    license: 'AGPL-3.0-or-later',
    roleIt: 'Espone i tool list_risk_territories, get_territory_risk e list_strategic_bases ad agenti e Ollama.',
    roleEn: 'Exposes list_risk_territories, get_territory_risk, and list_strategic_bases tools to agents and Ollama.',
  },
];

export const DEPLOY_GUIDES: DeployMethodGuide[] = [
  {
    id: 'local',
    name: 'Locale (Vite + Node.js)',
    subtitleIt: 'Sviluppo o self-hosting locale sulla propria macchina con Gemini SDK o FastAPI/Ollama.',
    subtitleEn: 'Local development or self-hosting on your workstation with Gemini SDK or FastAPI/Ollama.',
    runtime: 'Node.js 22+ · Porta 3000',
    agplNoteIt: 'Uso personale locale senza modifiche distribuite: nessun obbligo di pubblicazione sorgenti.',
    agplNoteEn: 'Private local use without network distribution: no source publication required.',
    stepsIt: [
      'Clona il repository e installa le dipendenze Node con npm install.',
      'Copia .env.example in .env.local e imposta GEMINI_API_KEY (oppure VITE_BRIEFING_PROXY_URL per FastAPI).',
      'Avvia in sviluppo con npm run dev oppure genera la build statica con npm run build && npm run preview.',
    ],
    stepsEn: [
      'Clone the repository and install Node dependencies with npm install.',
      'Copy .env.example to .env.local and configure GEMINI_API_KEY (or VITE_BRIEFING_PROXY_URL for FastAPI).',
      'Run npm run dev for development or npm run build && npm run preview for production preview.',
    ],
    commandSnippet: 'npm install\ncp .env.example .env.local\nnpm run dev',
    configPath: '.env.local',
    configSnippet: 'GEMINI_API_KEY=your_gemini_api_key_here\n# Opzionale per usare il bridge FastAPI locale:\n# VITE_BRIEFING_PROXY_URL=http://localhost:8000',
  },
  {
    id: 'netlify',
    name: 'Netlify ("Nefly")',
    subtitleIt: 'Deploy statico globale su CDN Netlify tramite file netlify.toml già configurato.',
    subtitleEn: 'Global static CDN deployment on Netlify using the preconfigured netlify.toml.',
    runtime: 'Netlify CDN · Build dist/',
    agplNoteIt: 'Se ospiti una versione modificata su Netlify, rendi accessibile il link al repository sorgente AGPL-3.0.',
    agplNoteEn: 'If hosting a modified fork on Netlify, provide a visible link to your AGPL-3.0 source repository.',
    stepsIt: [
      'Collega il repository Git a Netlify oppure usa netlify deploy --prod.',
      'Netlify legge automaticamente /netlify.toml (build: npm run build, publish: dist, redirect SPA 200).',
      'Imposta GEMINI_API_KEY (o VITE_BRIEFING_PROXY_URL verso un backend FastAPI) in Site Configuration → Environment Variables.',
    ],
    stepsEn: [
      'Connect your Git repo to Netlify or deploy via netlify deploy --prod.',
      'Netlify reads /netlify.toml automatically (build: npm run build, publish: dist, SPA 200 redirect).',
      'Configure GEMINI_API_KEY (or VITE_BRIEFING_PROXY_URL pointing to FastAPI) under Site Configuration → Environment Variables.',
    ],
    commandSnippet: 'npm run build\nnpx netlify-cli deploy --prod --dir=dist',
    configPath: '/netlify.toml',
    configSnippet: '[build]\n  command = "npm run build"\n  publish = "dist"\n\n[[redirects]]\n  from = "/*"\n  to = "/index.html"\n  status = 200',
  },
  {
    id: 'streamlit',
    name: 'Streamlit',
    subtitleIt: 'Wrapper Python con iframe della mappa e pannello interattivo per Ollama, Groq, OpenRouter e MCP.',
    subtitleEn: 'Python wrapper embedding the web map alongside interactive panels for Ollama, Groq, OpenRouter, and MCP.',
    runtime: 'Python 3.11+ · Porta 8501',
    agplNoteIt: 'Applicazione di rete: su Streamlit Community Cloud o server pubblico includi il riferimento al sorgente AGPL-3.0.',
    agplNoteEn: 'Network service: on Streamlit Community Cloud or public servers include your AGPL-3.0 source link.',
    stepsIt: [
      'Installa lo stack Python con pip install -r deploy/requirements.txt.',
      'Avvia il frontend (npm run dev o dist/ servito su HTTPS) e imposta OPENRISK_FRONTEND_URL.',
      'Esegui streamlit run deploy/streamlit_app.py per aprire la dashboard ibrida.',
    ],
    stepsEn: [
      'Install Python dependencies with pip install -r deploy/requirements.txt.',
      'Start the frontend (npm run dev or hosted dist/) and set OPENRISK_FRONTEND_URL.',
      'Run streamlit run deploy/streamlit_app.py to launch the hybrid dashboard.',
    ],
    commandSnippet: 'pip install -r deploy/requirements.txt\nstreamlit run deploy/streamlit_app.py',
    configPath: '/deploy/streamlit_app.py',
    configSnippet: 'streamlit run deploy/streamlit_app.py --server.port 8501 --server.address 0.0.0.0',
  },
  {
    id: 'fastapi',
    name: 'FastAPI Multi-Provider',
    subtitleIt: 'Server API Python asincrono che protegge le chiavi sul server e instrada verso Ollama, Groq o OpenRouter.',
    subtitleEn: 'Async Python API server keeping secrets server-side and routing briefings to Ollama, Groq, or OpenRouter.',
    runtime: 'Uvicorn / FastAPI · Porta 8000',
    agplNoteIt: 'Le chiamate API /api/briefing costituiscono interazione di rete ai sensi della Sezione 13 AGPLv3.',
    agplNoteEn: 'Serving /api/briefing over a network triggers AGPLv3 Section 13 source availability.',
    stepsIt: [
      'Configura .env con OPENRISK_AI_PROVIDER=ollama|groq|openrouter e le relative credenziali lato server.',
      'Avvia uvicorn deploy.fastapi_server:app --host 0.0.0.0 --port 8000.',
      'Imposta VITE_BRIEFING_PROXY_URL=http://localhost:8000 nel frontend Vite per usare il bridge.',
    ],
    stepsEn: [
      'Configure .env with OPENRISK_AI_PROVIDER=ollama|groq|openrouter and server-side credentials.',
      'Start uvicorn deploy.fastapi_server:app --host 0.0.0.0 --port 8000.',
      'Set VITE_BRIEFING_PROXY_URL=http://localhost:8000 in the Vite frontend to route through the bridge.',
    ],
    commandSnippet: 'pip install -r deploy/requirements.txt\nuvicorn deploy.fastapi_server:app --host 0.0.0.0 --port 8000',
    configPath: '/deploy/fastapi_server.py',
    configSnippet: 'POST /api/briefing\n{\n  "country_name": "Ukraine",\n  "provider": "ollama",\n  "model": "llama3.2"\n}',
  },
  {
    id: 'mcp',
    name: 'MCP Server + Ollama',
    subtitleIt: 'Espone matrice di rischio e basi strategiche come tool Model Context Protocol per client MCP e Ollama.',
    subtitleEn: 'Exposes the risk matrix and strategic bases as Model Context Protocol tools for MCP clients and Ollama.',
    runtime: 'Python FastMCP · stdio / SSE',
    agplNoteIt: 'I tool MCP esposti a client remoti mantengono l’obbligo di licenza AGPL-3.0-or-later.',
    agplNoteEn: 'MCP tools exposed to remote clients retain AGPL-3.0-or-later source obligations.',
    stepsIt: [
      'Installa il pacchetto mcp>=1.2.0 tramite deploy/requirements.txt.',
      'Registra python deploy/mcp_server.py nel tuo client MCP compatibile o orchestratore Ollama.',
      'Usa i tool list_risk_territories, get_territory_risk e list_strategic_bases.',
    ],
    stepsEn: [
      'Install mcp>=1.2.0 via deploy/requirements.txt.',
      'Register python deploy/mcp_server.py in your compatible MCP host or Ollama orchestrator.',
      'Invoke list_risk_territories, get_territory_risk, and list_strategic_bases tools.',
    ],
    commandSnippet: 'pip install -r deploy/requirements.txt\npython deploy/mcp_server.py',
    configPath: 'mcp_config.json',
    configSnippet: '{\n  "mcpServers": {\n    "openrisk-wks": {\n      "command": "python",\n      "args": ["deploy/mcp_server.py"]\n    }\n  }\n}',
  },
];

export const AI_PROVIDER_GUIDES: ProviderGuide[] = [
  {
    id: 'gemini',
    name: 'Google Gemini SDK',
    mode: 'Browser Direct (@google/genai)',
    endpoint: 'generativelanguage.googleapis.com',
    defaultModel: 'gemini-3-flash-preview',
    envVar: 'GEMINI_API_KEY',
    notesIt: 'Motore predefinito integrato in /services/geminiService.ts con schema JSON tipizzato.',
    notesEn: 'Default built-in engine in /services/geminiService.ts using typed JSON responseSchema.',
  },
  {
    id: 'ollama',
    name: 'Ollama (Locale)',
    mode: 'FastAPI / Streamlit / MCP',
    endpoint: 'http://localhost:11434/api/chat',
    defaultModel: 'llama3.2',
    envVar: 'OLLAMA_BASE_URL · OLLAMA_MODEL',
    notesIt: 'Esecuzione 100% locale e offline con output JSON forzato ("format": "json").',
    notesEn: '100% local offline inference with enforced JSON output ("format": "json").',
  },
  {
    id: 'groq',
    name: 'Groq LPU Cloud',
    mode: 'FastAPI Proxy (/api/briefing)',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    envVar: 'GROQ_API_KEY · GROQ_MODEL',
    notesIt: 'Inferenza a bassissima latenza instradata esclusivamente lato server tramite FastAPI.',
    notesEn: 'Ultra-low-latency inference routed strictly server-side through FastAPI.',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter Gateway',
    mode: 'FastAPI Proxy (/api/briefing)',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'google/gemini-2.5-flash',
    envVar: 'OPENROUTER_API_KEY · OPENROUTER_MODEL',
    notesIt: 'Accesso unificato multi-modello (Claude, Llama, Gemini, Mistral) dietro proxy server.',
    notesEn: 'Unified multi-model routing (Claude, Llama, Gemini, Mistral) behind server proxy.',
  },
  {
    id: 'mcp',
    name: 'Model Context Protocol',
    mode: 'FastMCP Tool Server',
    endpoint: 'stdio · deploy/mcp_server.py',
    defaultModel: 'Agent / Ollama Tool Use',
    envVar: 'MCP_SERVER_NAME',
    notesIt: 'Fornisce contesto deterministico (punteggi rischio e coordinate basi) agli agenti LLM.',
    notesEn: 'Supplies deterministic risk scores and base coordinates as tools to LLM agents.',
  },
];
