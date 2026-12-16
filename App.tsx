
import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Search, Shield, Radio, Layers, Menu, Wifi, Eye, EyeOff, Globe, Crosshair, AlertTriangle, Zap, Target, Info, Navigation, Scale, FileCode2, Server } from 'lucide-react';
import WorldMap from './components/WorldMap';
import IntelligencePanel from './components/IntelligencePanel';
import DistributionDocs, { DocsTab } from './components/DistributionDocs';
import { getCountryBriefing } from './services/geminiService';
import { IntelligenceResponse, RiskLevel, LayerVisibility, ViewCommand } from './types';
import { MOCK_RISK_DATA, RISK_COLORS, COUNTRY_NAMES } from './constants';

const App: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<{ id: string; name: string } | null>(null);
  const [briefing, setBriefing] = useState<IntelligenceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [showMatrix, setShowMatrix] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewCommand, setViewCommand] = useState<ViewCommand>(null);
  const [activeView, setActiveView] = useState<'map' | DocsTab>('map');
  
  const [layers, setLayers] = useState<LayerVisibility>({
    risk: true,
    bases: true,
    hud: true
  });

  const [riskData, setRiskData] = useState<Record<string, { score: number; level: RiskLevel }>>(MOCK_RISK_DATA);

  // Simulation: Dynamic risk shifts
  useEffect(() => {
    const interval = setInterval(() => {
      setRiskData(prev => {
        const newData = { ...prev };
        const countryIds = Object.keys(newData);
        for (let i = 0; i < 2; i++) {
          const randomId = countryIds[Math.floor(Math.random() * countryIds.length)];
          const current = newData[randomId];
          if (!current) continue;

          let jitter = Math.floor(Math.random() * 11) - 5;
          const newScore = Math.max(0, Math.min(100, current.score + jitter));
          
          let newLevel = RiskLevel.LOW;
          if (newScore > 80) newLevel = RiskLevel.CRITICAL;
          else if (newScore > 60) newLevel = RiskLevel.HIGH;
          else if (newScore > 35) newLevel = RiskLevel.MEDIUM;

          newData[randomId] = { score: newScore, level: newLevel };
        }
        return newData;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleLocateUser = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setViewCommand({
            type: 'location',
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setTimeout(() => setViewCommand(null), 500);
        },
        (error) => {
          console.error("Geolocation error:", error);
          if (error.code === error.PERMISSION_DENIED) {
            alert("Location access denied. Please enable permissions in your browser settings to use this feature.");
          }
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  const handleCountrySelect = useCallback(async (id: string, name: string) => {
    setSelectedCountry({ id, name });
    setIsSidebarOpen(true);
    setLoading(true);
    setSearchQuery(""); 

    // Trigger pan and zoom to country
    setViewCommand({ type: 'country', countryId: id });
    setTimeout(() => setViewCommand(null), 500);

    try {
      const data = await getCountryBriefing(name);
      setBriefing(data);
    } catch (error) {
      console.error(error);
      setBriefing(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleLayer = (layer: keyof LayerVisibility) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const currentRisk = useMemo(() => {
    if (!selectedCountry) return { score: 0, level: RiskLevel.UNKNOWN };
    return riskData[selectedCountry.id] || { score: 0, level: RiskLevel.UNKNOWN };
  }, [selectedCountry, riskData]);

  const criticalCountries = useMemo(() => {
    return (Object.entries(riskData) as [string, { score: number; level: RiskLevel }][])
      .filter(([_, data]) => data.level === RiskLevel.CRITICAL || data.level === RiskLevel.HIGH)
      .map(([id, _]) => id);
  }, [riskData]);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#010409] text-slate-200">
      <div className="fixed top-0 left-0 w-8 h-8 border-t border-l border-slate-800/50 z-50 pointer-events-none sm:w-12 sm:h-12 sm:border-t-2 sm:border-l-2" />
      <div className="fixed top-0 right-0 w-8 h-8 border-t border-r border-slate-800/50 z-50 pointer-events-none sm:w-12 sm:h-12 sm:border-t-2 sm:border-r-2" />
      <div className="fixed bottom-0 left-0 w-8 h-8 border-b border-l border-slate-800/50 z-50 pointer-events-none sm:w-12 sm:h-12 sm:border-b-2 sm:border-l-2" />
      <div className="fixed bottom-0 right-0 w-8 h-8 border-b border-r border-slate-800/50 z-50 pointer-events-none sm:w-12 sm:h-12 sm:border-b-2 sm:border-r-2" />

      <main className="flex-1 flex flex-col relative min-w-0">
        <header className="h-14 sm:h-16 border-b border-slate-800 bg-slate-900/60 backdrop-blur-2xl flex items-center justify-between px-4 sm:px-6 z-20">
          <div className="flex items-center gap-3 sm:gap-6">
            <button
              onClick={() => setActiveView('map')}
              className="flex items-center gap-2 sm:gap-3 text-left group whitespace-nowrap shrink-0"
              title="OpenRisk - Wks Map"
            >
              <div className="p-1.5 sm:p-2 bg-blue-600/10 rounded border border-blue-500/30 text-blue-400">
                <Crosshair size={16} className="sm:w-5 sm:h-5" />
              </div>
              <div className="hidden xs:block">
                <h1 className="text-[10px] sm:text-xs font-black tracking-[0.25em] sm:tracking-[0.35em] uppercase text-white leading-none group-hover:text-blue-400 transition-colors">OpenRisk - Wks</h1>
                <p className="text-[7px] sm:text-[9px] mono text-blue-500/70 mt-0.5 sm:mt-1 uppercase font-bold tracking-widest">AGPL-3.0</p>
              </div>
            </button>

            <div className="relative group flex items-center">
              <button 
                onClick={handleLocateUser}
                className="absolute left-2.5 p-1 text-slate-500 hover:text-blue-400 transition-colors z-10"
                title="Zoom to my location"
              >
                <Navigation size={14} className="sm:w-4 sm:h-4" />
              </button>
              <input 
                type="text"
                placeholder="SEARCH..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-md py-1.5 pl-9 pr-3 text-[9px] sm:text-[10px] mono font-bold text-slate-300 w-24 sm:w-64 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all uppercase tracking-widest placeholder:text-slate-700"
              />
              {searchQuery.length > 1 && (
                <div className="absolute top-full left-0 mt-2 w-full bg-slate-900 border border-slate-800 rounded-md shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-1">
                   {Object.entries(COUNTRY_NAMES)
                     .filter(([id, name]) => 
                       id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                       name.toLowerCase().includes(searchQuery.toLowerCase())
                     )
                     .slice(0, 8)
                     .map(([id, name]) => (
                       <button 
                         key={id}
                         onClick={() => handleCountrySelect(id, name)}
                         className="w-full text-left px-4 py-2 hover:bg-slate-800 text-[10px] mono font-bold border-b border-slate-800/50 last:border-0 flex justify-between items-center group"
                       >
                         <div>
                          <span className="text-blue-400 mr-2 group-hover:text-blue-300 transition-colors">/</span> 
                          <span className="text-slate-200">{name}</span>
                         </div>
                         <span className="text-[8px] text-slate-500 uppercase tracking-tighter">{id}</span>
                       </button>
                     ))}
                   {Object.entries(COUNTRY_NAMES).filter(([id, name]) => 
                       id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                       name.toLowerCase().includes(searchQuery.toLowerCase())
                   ).length === 0 && (
                     <div className="px-4 py-3 text-[9px] mono text-slate-500 uppercase italic">
                       No results found
                     </div>
                   )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <nav className="hidden md:flex items-center gap-1 mr-1">
              {(
                [
                  { id: 'licenses', label: 'Licenze', icon: Scale },
                  { id: 'libraries', label: 'Librerie', icon: FileCode2 },
                  { id: 'deploy', label: 'Deploy', icon: Server },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView((prev) => (prev === item.id ? 'map' : item.id));
                    setShowMatrix(false);
                    setShowLayerPanel(false);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[10px] font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                    activeView === item.id
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  <item.icon size={12} />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <button
              onClick={() => {
                setActiveView((prev) => (prev === 'map' ? 'licenses' : 'map'));
                setShowMatrix(false);
                setShowLayerPanel(false);
              }}
              className={`md:hidden p-2 rounded border transition-colors ${
                activeView !== 'map'
                  ? 'bg-blue-500/20 text-blue-400 border-blue-500/50'
                  : 'hover:bg-slate-800 text-slate-400 border-slate-800'
              }`}
              title="Licenze, Librerie e Deploy"
            >
              <Info size={16} />
            </button>

            <div className="hidden xl:flex items-center gap-4 px-4 py-1.5 rounded bg-slate-950 border border-slate-800/50">
               <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                 <span className="text-[9px] mono text-slate-400 uppercase font-bold tracking-widest">Critical: {criticalCountries.length}</span>
               </div>
               <div className="w-px h-3 bg-slate-800" />
               <div className="flex items-center gap-2">
                 <Wifi size={10} className="text-blue-500" />
                 <span className="text-[9px] mono text-blue-500/80 uppercase font-bold tracking-widest">Live</span>
               </div>
            </div>

            <div className="relative">
              <button 
                onClick={() => { setShowMatrix(!showMatrix); setShowLayerPanel(false); }}
                className={`flex items-center gap-2 px-3 py-1.5 sm:py-2 rounded transition-all ${showMatrix ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' : 'hover:bg-slate-800 text-slate-400 border border-slate-800'}`}
              >
                <Target size={14} className={showMatrix ? 'animate-spin-slow' : ''} />
                <span className="hidden sm:inline text-[9px] font-black tracking-widest uppercase">Matrix</span>
              </button>

              {showMatrix && (
                <div className="absolute right-0 mt-3 w-64 sm:w-72 bg-slate-900 border-2 border-slate-700 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-6 z-50 animate-in slide-in-from-top-2">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-blue-500" />
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-blue-500" />
                  <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-blue-500" />
                  <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-blue-500" />

                  <div className="space-y-7">
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-400 mono border-b border-slate-800 pb-2.5 mb-4">Risk Vector Parameters</h4>
                      <div className="space-y-4">
                        {[
                          { label: 'CRITICAL THREAT', color: RISK_COLORS[RiskLevel.CRITICAL], desc: 'Active combat / systemic failure' },
                          { label: 'HIGH ALERT', color: RISK_COLORS[RiskLevel.HIGH], desc: 'Severe instability detected' },
                          { label: 'MONITORING', color: RISK_COLORS[RiskLevel.MEDIUM], desc: 'Elevated regional tensions' },
                          { label: 'STABLE', color: RISK_COLORS[RiskLevel.LOW], desc: 'Nominal operational risk' }
                        ].map((item) => (
                          <div key={item.label} className="flex items-start gap-3.5 group">
                            <div className="mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color, boxShadow: `0 0 12px ${item.color}` }} />
                            <div>
                               <p className="text-[10px] text-white font-black uppercase tracking-widest mono">{item.label}</p>
                               <p className="text-[9px] text-slate-500 uppercase font-bold mono leading-tight mt-0.5">{item.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-400 mono border-b border-slate-800 pb-2.5 mb-4">Tactical Asset Mapping</h4>
                      <div className="flex items-center gap-4 p-3 bg-slate-950/50 border border-slate-800 rounded">
                        <div className="relative w-6 h-6 flex-shrink-0">
                           <div className="absolute inset-0 w-full h-full rounded-full border-2 border-blue-500 animate-pulse opacity-40" />
                           <div className="absolute inset-2 w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_10px_#3b82f6]" />
                        </div>
                        <div>
                          <span className="text-[10px] text-white font-black uppercase tracking-widest mono">COMMAND NODE</span>
                          <p className="text-[9px] text-slate-500 uppercase font-bold mono mt-0.5">Primary Intel Facility</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="relative">
              <button 
                onClick={() => { setShowLayerPanel(!showLayerPanel); setShowMatrix(false); }}
                className={`p-2 sm:p-2.5 rounded transition-all ${showLayerPanel ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' : 'hover:bg-slate-800 text-slate-400 border border-slate-800'}`}
              >
                <Layers size={16} className="sm:w-[18px] sm:h-[18px]" />
              </button>

              {showLayerPanel && (
                <div className="absolute right-0 mt-3 w-56 sm:w-64 bg-slate-900 border-2 border-slate-700 rounded-lg shadow-2xl p-4 z-50 animate-in slide-in-from-top-2">
                  <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2">
                    <Zap size={12} className="text-blue-400" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Tactical Layers</span>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { id: 'risk', label: 'Risk Heatmap', icon: Shield, color: 'text-orange-400' },
                      { id: 'bases', label: 'Bases', icon: Radio, color: 'text-blue-400' },
                      { id: 'hud', label: 'HUD Overlay', icon: Globe, color: 'text-emerald-400' }
                    ].map((layer) => (
                      <button 
                        key={layer.id}
                        onClick={() => toggleLayer(layer.id as keyof LayerVisibility)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-all ${layers[layer.id as keyof LayerVisibility] ? 'bg-white/5 border border-slate-700' : 'opacity-30 border border-transparent'}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <layer.icon size={13} className={layer.color} />
                          <span className="text-[10px] font-black uppercase tracking-wide text-slate-300 mono">{layer.label}</span>
                        </div>
                        {layers[layer.id as keyof LayerVisibility] ? <Eye size={12} className="text-blue-400" /> : <EyeOff size={12} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button className="p-2 sm:p-2.5 hover:bg-slate-800 rounded border border-slate-800 text-slate-400" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              <Menu size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>
        </header>

        {activeView === 'map' ? (
          <div className="flex-1 relative bg-slate-950">
            <WorldMap 
              onCountrySelect={handleCountrySelect} 
              selectedCountryId={selectedCountry?.id || null} 
              riskData={riskData}
              visibleLayers={layers}
              viewCommand={viewCommand}
            />
            
            <div className="absolute bottom-0 left-0 w-full h-7 sm:h-8 bg-slate-900/80 backdrop-blur-md border-t border-slate-800 z-10 flex items-center overflow-hidden xs:flex hidden">
               <div className="bg-red-600 px-2 sm:px-3 h-full flex items-center gap-1.5 sm:gap-2 pointer-events-none">
                  <AlertTriangle size={10} className="text-white sm:w-3 sm:h-3" />
                  <span className="text-[8px] sm:text-[9px] font-black text-white uppercase tracking-widest whitespace-nowrap">ALERTS</span>
               </div>
               <div className="flex-1 px-4 overflow-hidden relative pointer-events-none">
                  <div className="flex gap-12 animate-ticker whitespace-nowrap">
                     {criticalCountries.map(id => (
                       <div key={id} className="flex items-center gap-2 sm:gap-3">
                          <span className="text-red-500 font-bold text-[9px] sm:text-[10px] mono">CRITICAL: {id}</span>
                          <div className="w-1 h-1 rounded-full bg-slate-700" />
                          <span className="text-slate-400 text-[8px] sm:text-[9px] mono uppercase">Stabilization effort required</span>
                       </div>
                     ))}
                  </div>
               </div>
               <button
                 onClick={() => setActiveView('licenses')}
                 className="px-3 h-full border-l border-slate-800 text-[9px] mono text-slate-400 hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
               >
                 AGPL-3.0 · Docs
               </button>
            </div>
          </div>
        ) : (
          <DistributionDocs
            activeTab={activeView}
            onTabChange={(tab) => setActiveView(tab)}
            onBackToMap={() => setActiveView('map')}
          />
        )}
      </main>

      <aside className={`fixed inset-y-0 right-0 z-40 w-full xs:w-[380px] md:w-[480px] lg:w-[450px] xl:w-[550px] transition-transform duration-500 ease-in-out border-l border-slate-800 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full shadow-none'}`}>
        <IntelligencePanel 
          countryId={selectedCountry?.id || ""} 
          countryName={selectedCountry?.name || "Global Overview"}
          briefing={briefing}
          loading={loading}
          onClose={closeSidebar}
          currentRisk={currentRisk}
        />
      </aside>

      <style>{`
        @keyframes ticker {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-ticker {
          animation: ticker 25s linear infinite;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        @media (max-width: 480px) {
          .animate-ticker { animation-duration: 15s; }
        }
      `}</style>
    </div>
  );
};

export default App;
