import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileCode2,
  Scale,
  Search,
  Server,
  Terminal,
} from 'lucide-react';
import {
  AI_PROVIDER_GUIDES,
  DEPLOY_GUIDES,
  DeployMethodGuide,
  DocCategory,
  LIBRARIES_AND_SCRIPTS,
  LICENSE_SUMMARIES,
} from '../data/distributionInfo';

export type DocsTab = 'licenses' | 'libraries' | 'deploy';

interface DistributionDocsProps {
  activeTab: DocsTab;
  onTabChange: (tab: DocsTab) => void;
  onBackToMap: () => void;
}

const AGPL_SPDX_HEADER = `SPDX-License-Identifier: AGPL-3.0-or-later
OpenRisk - Wks · Copyright (C) 2026 OpenRisk - Wks Contributors
Full text: https://www.gnu.org/licenses/agpl-3.0.txt`;

export const DistributionDocs: React.FC<DistributionDocsProps> = ({
  activeTab,
  onTabChange,
  onBackToMap,
}) => {
  const [lang, setLang] = useState<'it' | 'en'>('it');
  const [category, setCategory] = useState<DocCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedDeployId, setSelectedDeployId] = useState<DeployMethodGuide['id']>('local');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIBRARIES_AND_SCRIPTS.filter((item) => {
      const matchesCat = category === 'all' || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.pathOrVersion.toLowerCase().includes(q) ||
        item.license.toLowerCase().includes(q) ||
        item.roleIt.toLowerCase().includes(q) ||
        item.roleEn.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query]);

  const activeDeploy = useMemo(
    () => DEPLOY_GUIDES.find((g) => g.id === selectedDeployId) || DEPLOY_GUIDES[0],
    [selectedDeployId]
  );

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard blocked in restricted context; silent fallback
    }
  };

  const t = {
    backToMap: lang === 'it' ? 'Torna alla Mappa' : 'Back to Map',
    title: 'OpenRisk - Wks',
    subtitle:
      lang === 'it'
        ? 'Distribuzione AGPL-3.0-or-later, inventario tecnico e guide al deploy'
        : 'AGPL-3.0-or-later distribution, technical inventory, and deployment guides',
    tabLicenses: lang === 'it' ? 'Licenze & AGPL' : 'Licenses & AGPL',
    tabLibraries: lang === 'it' ? 'Librerie & Script' : 'Libraries & Scripts',
    tabDeploy: lang === 'it' ? 'Deploy & Provider AI' : 'Deploy & AI Providers',
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#010409] text-slate-200 overflow-hidden">
      {/* Sub-navigation bar */}
      <div className="border-b border-slate-800 bg-slate-900/50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={onBackToMap}
              className="flex items-center gap-2 px-3 py-2 rounded-md border border-slate-800 bg-slate-950 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={14} />
              <span>{t.backToMap}</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-slate-100">{t.title}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">v26.4.22</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-blue-400">AGPL-3.0-or-later</span>
              </div>
              <p className="text-xs text-slate-400 truncate mt-0.5">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Section tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
              <button
                onClick={() => onTabChange('licenses')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'licenses'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Scale size={13} />
                <span>{t.tabLicenses}</span>
              </button>
              <button
                onClick={() => onTabChange('libraries')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'libraries'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileCode2 size={13} />
                <span>{t.tabLibraries}</span>
              </button>
              <button
                onClick={() => onTabChange('deploy')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'deploy'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Server size={13} />
                <span>{t.tabDeploy}</span>
              </button>
            </div>

            {/* Language toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
              <button
                onClick={() => setLang('it')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                  lang === 'it' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                IT
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                  lang === 'en' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main scrollable content */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-6xl mx-auto space-y-10">
          {activeTab === 'licenses' && (
            <>
              {/* AGPL Header & Obligations */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-bold text-white tracking-tight">
                      {lang === 'it'
                        ? 'Licenza GNU AGPL-3.0-or-later & Conformità di Rete'
                        : 'GNU AGPL-3.0-or-later License & Network Compliance'}
                    </h2>
                    <a
                      href="https://www.gnu.org/licenses/agpl-3.0.html"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
                    >
                      <span>gnu.org/licenses/agpl-3.0</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {lang === 'it'
                      ? 'OpenRisk - Wks è rilasciato sotto GNU Affero General Public License v3.0 o successiva (AGPL-3.0-or-later). A differenza di licenze permissive, la Sezione 13 garantisce che qualsiasi modifica distribuita come servizio web o API (inclusi deploy su Netlify, Streamlit, FastAPI o server MCP) debba offrire agli utenti remoti accesso al codice sorgente completo sotto la stessa licenza.'
                      : 'OpenRisk - Wks is released under the GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later). Under Section 13, any modified version operated as a web application or API service (including Netlify, Streamlit, FastAPI, or MCP servers) must offer remote users access to the complete Corresponding Source under the same license.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-200 mb-1">
                        {lang === 'it' ? '01. Network Interaction (Sez. 13)' : '01. Network Interaction (Sec. 13)'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'it'
                          ? 'Includi un collegamento visibile al repository sorgente quando distribuisci fork modificati in produzione.'
                          : 'Include a visible link to the source repository whenever hosting modified forks in production.'}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-slate-200 mb-1">
                        {lang === 'it' ? '02. Copyleft Forte (ShareAlike)' : '02. Strong Copyleft (ShareAlike)'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'it'
                          ? 'I lavori derivati e gli script di integrazione distribuiti con l’app mantengono la licenza AGPL-3.0-or-later.'
                          : 'Derivative works and bundled integration scripts retain AGPL-3.0-or-later licensing.'}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-slate-200 mb-1">
                        {lang === 'it' ? '03. Avvisi & Tracciabilità Modifiche' : '03. Notices & Change Attribution'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'it'
                          ? 'Mantieni /LICENSE, /NOTICE.md e le intestazioni SPDX nei file sorgente e nei bundle distribuiti.'
                          : 'Preserve /LICENSE, /NOTICE.md, and SPDX headers across source files and distributed builds.'}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-slate-200 mb-1">
                        {lang === 'it' ? '04. Nessuna Garanzia' : '04. Disclaimer of Warranty'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'it'
                          ? 'Il software e le metriche geopolitiche sono forniti "così come sono", senza garanzie implicite o commerciali.'
                          : 'Provided "as is" without warranty of merchantability or fitness for a particular purpose.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Copyable SPDX Header */}
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">
                        {lang === 'it' ? 'Intestazione SPDX & File Inclusi' : 'SPDX Header & Bundled Files'}
                      </span>
                      <button
                        onClick={() => handleCopy('spdx', AGPL_SPDX_HEADER)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 bg-slate-950 text-xs text-slate-300 hover:text-white transition-colors"
                      >
                        {copiedId === 'spdx' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        <span>{copiedId === 'spdx' ? (lang === 'it' ? 'Copiato' : 'Copied') : (lang === 'it' ? 'Copia' : 'Copy')}</span>
                      </button>
                    </div>
                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed">
                      {AGPL_SPDX_HEADER}
                    </pre>
                  </div>

                  <div className="pt-4 border-t border-slate-800 space-y-2 text-xs text-slate-400">
                    <div className="flex justify-between font-mono">
                      <span>/LICENSE</span>
                      <span className="text-slate-300">AGPL-3.0-or-later</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span>/NOTICE.md</span>
                      <span className="text-slate-300">Third-party notices</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span>/package.json</span>
                      <span className="text-slate-300">license field synced</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Compatibility Matrix */}
              <section className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    {lang === 'it'
                      ? 'Matrice Licenze e Compatibilità Terze Parti'
                      : 'License & Third-Party Compatibility Matrix'}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {LICENSE_SUMMARIES.length} {lang === 'it' ? 'classi di licenza' : 'license classes'}
                  </span>
                </div>

                <div className="divide-y divide-slate-800">
                  {LICENSE_SUMMARIES.map((lic) => (
                    <div key={lic.spdx} className="px-6 py-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                      <div>
                        <p className="text-sm font-mono font-semibold text-blue-400">{lic.spdx}</p>
                        <a
                          href={lic.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 mt-1"
                        >
                          <span>{lic.title}</span>
                          <ExternalLink size={11} />
                        </a>
                      </div>
                      <p className="md:col-span-2 text-xs text-slate-300 leading-relaxed">
                        {lang === 'it' ? lic.scopeIt : lic.scopeEn}
                      </p>
                      <div className="text-xs font-mono text-slate-400 leading-relaxed">
                        {lic.packages.join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'libraries' && (
            <section className="space-y-6">
              {/* Filter & Search Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                  {(
                    [
                      { id: 'all', labelIt: 'Tutti', labelEn: 'All' },
                      { id: 'frontend', labelIt: 'Frontend', labelEn: 'Frontend' },
                      { id: 'visualization', labelIt: 'Mappa & Dati', labelEn: 'Map & Data' },
                      { id: 'ai', labelIt: 'AI & Analisi', labelEn: 'AI & Briefs' },
                      { id: 'deploy', labelIt: 'Script Deploy', labelEn: 'Deploy Scripts' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setCategory(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        category === tab.id
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lang === 'it' ? tab.labelIt : tab.labelEn}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={lang === 'it' ? 'Filtra librerie, file o licenze...' : 'Filter libraries, scripts, licenses...'}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* High-Density Inventory Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">
                    {lang === 'it'
                      ? 'Inventario Librerie, Dataset e Script Applicativi'
                      : 'Libraries, Datasets, and Application Scripts Inventory'}
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {filteredItems.length} / {LIBRARIES_AND_SCRIPTS.length}
                  </span>
                </div>

                {filteredItems.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm text-slate-400">
                      {lang === 'it'
                        ? 'Nessun componente corrisponde ai filtri attuali.'
                        : 'No libraries or scripts match the current filter.'}
                    </p>
                    <button
                      onClick={() => {
                        setCategory('all');
                        setQuery('');
                      }}
                      className="px-3 py-1.5 rounded-md border border-slate-700 bg-slate-950 text-xs text-slate-300 hover:text-white"
                    >
                      {lang === 'it' ? 'Reimposta filtri' : 'Reset filters'}
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400 bg-slate-950/60">
                          <th className="py-3 px-6 font-medium">{lang === 'it' ? 'Componente' : 'Component'}</th>
                          <th className="py-3 px-4 font-medium">{lang === 'it' ? 'Versione / Percorso' : 'Version / Path'}</th>
                          <th className="py-3 px-4 font-medium">Runtime</th>
                          <th className="py-3 px-4 font-medium">{lang === 'it' ? 'Licenza' : 'License'}</th>
                          <th className="py-3 px-6 font-medium">{lang === 'it' ? 'Ruolo Funzionale' : 'Functional Role'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-xs">
                        {filteredItems.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="py-3.5 px-6 font-semibold text-slate-100 whitespace-nowrap">
                              {item.url ? (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 hover:text-blue-400 transition-colors"
                                >
                                  <span>{item.name}</span>
                                  <ExternalLink size={11} className="text-slate-500" />
                                </a>
                              ) : (
                                item.name
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                              {item.pathOrVersion}
                            </td>
                            <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">{item.runtime}</td>
                            <td className="py-3.5 px-4 font-mono text-blue-400 whitespace-nowrap">{item.license}</td>
                            <td className="py-3.5 px-6 text-slate-300 leading-relaxed min-w-[260px]">
                              {lang === 'it' ? item.roleIt : item.roleEn}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === 'deploy' && (
            <div className="space-y-8">
              {/* Target selector */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-white">
                    {lang === 'it' ? 'Metodi di Deploy Supportati' : 'Supported Deployment Targets'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                    {DEPLOY_GUIDES.map((guide) => (
                      <button
                        key={guide.id}
                        onClick={() => setSelectedDeployId(guide.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          selectedDeployId === guide.id
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {guide.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Active Deployment Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                        <span className="font-mono text-blue-400">{activeDeploy.runtime}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{activeDeploy.configPath}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">{activeDeploy.name}</h3>
                      <p className="text-sm text-slate-300 mt-1">
                        {lang === 'it' ? activeDeploy.subtitleIt : activeDeploy.subtitleEn}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                        <BookOpen size={14} className="text-blue-400" />
                        <span>{lang === 'it' ? 'Procedura Operativa' : 'Deployment Steps'}</span>
                      </h4>
                      <ol className="space-y-3">
                        {(lang === 'it' ? activeDeploy.stepsIt : activeDeploy.stepsEn).map((step, i) => (
                          <li key={i} className="flex items-start gap-3 text-xs text-slate-300 leading-relaxed">
                            <span className="font-mono tabular-nums text-blue-400 font-semibold mt-0.5">
                              0{i + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 leading-relaxed">
                        <span className="font-semibold text-slate-200">AGPL-3.0: </span>
                        {lang === 'it' ? activeDeploy.agplNoteIt : activeDeploy.agplNoteEn}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                            <Terminal size={14} className="text-blue-400" />
                            <span>{lang === 'it' ? 'Comandi Terminal' : 'CLI Commands'}</span>
                          </span>
                          <button
                            onClick={() => handleCopy(`cmd-${activeDeploy.id}`, activeDeploy.commandSnippet)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 bg-slate-950 text-xs text-slate-300 hover:text-white transition-colors"
                          >
                            {copiedId === `cmd-${activeDeploy.id}` ? (
                              <Check size={12} className="text-emerald-400" />
                            ) : (
                              <Copy size={12} />
                            )}
                            <span>
                              {copiedId === `cmd-${activeDeploy.id}`
                                ? lang === 'it'
                                  ? 'Copiato'
                                  : 'Copied'
                                : lang === 'it'
                                  ? 'Copia'
                                  : 'Copy'}
                            </span>
                          </button>
                        </div>
                        <pre className="p-3.5 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                          {activeDeploy.commandSnippet}
                        </pre>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono text-slate-400">{activeDeploy.configPath}</span>
                          <button
                            onClick={() => handleCopy(`cfg-${activeDeploy.id}`, activeDeploy.configSnippet)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 bg-slate-950 text-xs text-slate-300 hover:text-white transition-colors"
                          >
                            {copiedId === `cfg-${activeDeploy.id}` ? (
                              <Check size={12} className="text-emerald-400" />
                            ) : (
                              <Copy size={12} />
                            )}
                            <span>
                              {copiedId === `cfg-${activeDeploy.id}`
                                ? lang === 'it'
                                  ? 'Copiato'
                                  : 'Copied'
                                : lang === 'it'
                                  ? 'Copia'
                                  : 'Copy'}
                            </span>
                          </button>
                        </div>
                        <pre className="p-3.5 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
                          {activeDeploy.configSnippet}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* AI Providers Table */}
              <section className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {lang === 'it'
                        ? 'Provider AI e Connettori (Ollama, Groq, OpenRouter, FastAPI, MCP)'
                        : 'AI Providers & Connectors (Ollama, Groq, OpenRouter, FastAPI, MCP)'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {lang === 'it'
                        ? 'Le chiavi API restano confinate in .env lato server quando si utilizza il bridge FastAPI (/deploy/fastapi_server.py).'
                        : 'API keys stay strictly server-side in .env when routing through the FastAPI bridge (/deploy/fastapi_server.py).'}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {AI_PROVIDER_GUIDES.length} provider
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400 bg-slate-950/60">
                        <th className="py-3 px-6 font-medium">Provider</th>
                        <th className="py-3 px-4 font-medium">{lang === 'it' ? 'Modalità' : 'Mode'}</th>
                        <th className="py-3 px-4 font-medium">Endpoint / Transport</th>
                        <th className="py-3 px-4 font-medium">{lang === 'it' ? 'Modello Default' : 'Default Model'}</th>
                        <th className="py-3 px-4 font-medium">Env Vars</th>
                        <th className="py-3 px-6 font-medium">{lang === 'it' ? 'Dettagli' : 'Notes'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-xs">
                      {AI_PROVIDER_GUIDES.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-3.5 px-6 font-semibold text-white whitespace-nowrap">{p.name}</td>
                          <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">{p.mode}</td>
                          <td className="py-3.5 px-4 font-mono text-blue-400 whitespace-nowrap">{p.endpoint}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-300 whitespace-nowrap">{p.defaultModel}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-400 whitespace-nowrap">{p.envVar}</td>
                          <td className="py-3.5 px-6 text-slate-300 leading-relaxed min-w-[240px]">
                            {lang === 'it' ? p.notesIt : p.notesEn}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DistributionDocs;
