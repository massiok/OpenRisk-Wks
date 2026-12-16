
import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, ShieldAlert, Globe, Loader2, X, Activity, Terminal, AlertTriangle, ListChecks, Coins, Target, ChevronRight } from 'lucide-react';
import { IntelligenceResponse, RiskLevel } from '../types';
import { RISK_COLORS, RISK_GRADIENTS } from '../constants';

interface IntelligencePanelProps {
  countryId: string;
  countryName: string;
  briefing: IntelligenceResponse | null;
  loading: boolean;
  onClose: () => void;
  currentRisk: { score: number; level: RiskLevel };
}

const ALPHA3_TO_ALPHA2: Record<string, string> = {
  USA: 'us', CAN: 'ca', RUS: 'ru', CHN: 'cn', UKR: 'ua',
  AFG: 'af', IRN: 'ir', SAU: 'sa', BRA: 'br', IND: 'in',
  DEU: 'de', FRA: 'fr', GBR: 'gb', AUS: 'au', JPN: 'jp',
  ISR: 'il', MEX: 'mx', NGA: 'ng', EGY: 'eg', PRK: 'kp',
  VEN: 've', ARG: 'ar', ZAF: 'za', TUR: 'tr', KOR: 'kr',
  ITA: 'it', ESP: 'es', KAZ: 'kz', PAK: 'pk', IRQ: 'iq'
};

const IntelligencePanel: React.FC<IntelligencePanelProps> = ({ 
  countryId, 
  countryName, 
  briefing, 
  loading,
  onClose,
  currentRisk
}) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [flagLoadFailed, setFlagLoadFailed] = useState(false);
  const prevLevelRef = useRef<RiskLevel | null>(null);

  useEffect(() => {
    if (currentRisk.level === RiskLevel.CRITICAL && prevLevelRef.current !== RiskLevel.CRITICAL) {
      setLogs(prev => [`ALERT: Priority One escalation in ${countryName}.`, ...prev.slice(0, 5)]);
    }
    prevLevelRef.current = currentRisk.level;
  }, [currentRisk.level, countryName]);

  useEffect(() => {
    if (!countryId) return;
    setLogs(["Initializing secure link...", "Querying asset networks...", "Aggregating regional intel..."]);
    const interval = setInterval(() => {
      const events = [
        "Encrypted uplink stabilized.",
        "Satellite overlay synchronized.",
        "Ground asset ping: Active.",
        "Signal noise within threshold.",
        "Automated heuristics running...",
        "Updating risk coefficients..."
      ];
      setLogs(prev => [events[Math.floor(Math.random() * events.length)], ...prev.slice(0, 5)]);
    }, 6000);
    return () => clearInterval(interval);
  }, [countryId]);

  useEffect(() => {
    setFlagLoadFailed(false);
  }, [countryId]);

  const rawFlagCode = (ALPHA3_TO_ALPHA2[countryId] || countryId?.toLowerCase().slice(0, 2) || '').trim();
  const isValidFlagCode = /^[a-z]{2}$/.test(rawFlagCode);
  const flagUrl = isValidFlagCode && countryId && !flagLoadFailed ? `https://flagcdn.com/h80/${rawFlagCode}.png` : null;

  return (
    <div className="h-full w-full bg-slate-900 flex flex-col shadow-2xl overflow-hidden relative">
      <div className={`p-8 bg-gradient-to-br ${RISK_GRADIENTS[currentRisk.level]} border-b border-slate-800 relative transition-colors duration-1000`}>
        <div className="absolute top-0 right-0 w-32 h-32 opacity-5 pointer-events-none">
           <Globe size={128} className="text-white" />
        </div>
        
        <div className="flex flex-col gap-3 relative z-10">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] px-2.5 py-1 rounded bg-slate-950 text-slate-400 border border-slate-800">
              Regional Brief
            </span>
            <div className="flex items-center gap-1.5">
               <div className={`w-2 h-2 rounded-full animate-pulse`} style={{ backgroundColor: RISK_COLORS[currentRisk.level] }} />
               <span className={`text-[10px] font-black uppercase tracking-widest`} style={{ color: RISK_COLORS[currentRisk.level] }}>
                 {currentRisk.level} THREAT
               </span>
            </div>
          </div>

          <div className="flex items-end gap-5 mt-2">
            {flagUrl && (
              <div className="p-1 bg-slate-900 rounded border border-slate-700 shadow-2xl">
                <img 
                  src={flagUrl} 
                  alt={`${countryName} flag`}
                  referrerPolicy="no-referrer"
                  onError={() => setFlagLoadFailed(true)}
                  className="h-10 w-auto rounded-sm grayscale-[0.3] hover:grayscale-0 transition-all duration-700"
                />
              </div>
            )}
            <h2 className="text-4xl font-black text-white tracking-tight uppercase">{countryName}</h2>
          </div>
          
          <div className="flex items-center gap-2 text-[9px] mono font-bold text-slate-500 uppercase tracking-widest">
            <Target size={12} className="text-blue-500" />
            Position: {Math.floor(Math.random() * 90)}°N / {Math.floor(Math.random() * 180)}°E
          </div>
        </div>
        
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full transition-colors text-slate-500 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar bg-slate-900/50">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-6">
            <div className="relative">
               <Loader2 className="animate-spin text-blue-500" size={48} />
               <div className="absolute inset-0 flex items-center justify-center">
                  <Activity size={16} className="text-blue-400/50" />
               </div>
            </div>
            <div className="text-center">
               <p className="mono text-[10px] uppercase tracking-[0.4em] font-black mb-2 animate-pulse">Scanning Neural Network</p>
               <p className="text-[9px] text-slate-600 mono uppercase">Synthesizing real-time variables...</p>
            </div>
          </div>
        ) : briefing ? (
          <>
            <section className="relative">
              <div className="absolute -left-4 top-0 w-1 h-full bg-blue-500/20 rounded-full" />
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                <Globe size={14} className="text-blue-400" />
                Strategic Context
              </h3>
              <p className="text-slate-100 leading-relaxed text-xl font-medium tracking-tight">
                {briefing.summary}
              </p>
            </section>

            <div className="grid grid-cols-1 gap-6">
              <div className="p-5 bg-slate-950/40 rounded border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <ShieldAlert size={14} className="text-red-400" />
                  Political Landscape
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">{briefing.politicalStability}</p>
              </div>
              
              <div className="p-5 bg-slate-950/40 rounded border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <AlertCircle size={14} className="text-orange-400" />
                  Conflict Assessment
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">{briefing.conflictPotential}</p>
              </div>

              <div className="p-5 bg-slate-950/40 rounded border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Coins size={14} className="text-emerald-400" />
                  Economic Outlook
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">{briefing.economicRisk}</p>
              </div>
            </div>

            <section>
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                <ListChecks size={14} className="text-blue-400" />
                Priority Threat Vectors
              </h3>
              <div className="space-y-2">
                {briefing.keyThreats.map((threat, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-3 bg-slate-800/30 rounded-md border-l-2 border-l-blue-500/50">
                    <span className="mono text-[10px] text-blue-500 font-bold">0{idx + 1}</span>
                    <span className="text-slate-200 text-xs font-bold uppercase tracking-wide">{threat}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-5 bg-slate-950 rounded border border-slate-800 relative overflow-hidden group">
               <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
               <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                 <Terminal size={14} className="text-emerald-500" />
                 Signal Monitor
               </h3>
               <div className="space-y-2">
                  {logs.map((log, i) => (
                    <div key={i} className={`mono text-[9px] flex gap-3 transition-all duration-300 ${i === 0 ? 'text-emerald-400 font-bold' : 'text-slate-600'}`}>
                       <span className="opacity-50">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                       <span className="uppercase tracking-tighter truncate">{log}</span>
                    </div>
                  ))}
               </div>
            </section>

            <section className="pt-8 border-t border-slate-800">
               <div className="flex justify-between items-end mb-4">
                 <div>
                   <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                     <Activity size={14} />
                     Aggregated Risk Score
                   </h4>
                   <p className="text-[9px] text-slate-600 mono uppercase">Calculated based on current vectors</p>
                 </div>
                 <div className="text-right">
                    <span className="mono text-3xl font-black transition-colors duration-1000" style={{ color: RISK_COLORS[currentRisk.level] }}>{currentRisk.score}</span>
                    <span className="mono text-xs text-slate-600 font-bold ml-1">/100</span>
                 </div>
               </div>
               <div className="h-3 w-full bg-slate-800/50 rounded-full overflow-hidden p-0.5 border border-slate-700">
                 <div 
                   className="h-full rounded-full transition-all duration-1000" 
                   style={{ 
                     width: `${currentRisk.score}%`, 
                     backgroundColor: RISK_COLORS[currentRisk.level],
                     boxShadow: `0 0 12px ${RISK_COLORS[currentRisk.level]}44`
                   }} 
                 />
               </div>
            </section>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center gap-8 px-12">
             <div className="relative">
                <AlertTriangle size={80} className="opacity-5" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <Target size={24} className="text-slate-800" />
                </div>
             </div>
             <div>
               <p className="text-xs font-black uppercase tracking-[0.3em] mb-3 text-slate-400">Satellite Link Idle</p>
               <p className="text-[10px] mono uppercase text-slate-600 leading-relaxed">
                 Select a territory from the global matrix to initiate intelligence acquisition protocols.
               </p>
             </div>
             <button 
               onClick={onClose}
               className="flex items-center gap-3 px-6 py-2.5 bg-slate-950 border border-slate-800 rounded text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-blue-400 hover:border-blue-500/50 hover:bg-slate-900 transition-all group"
             >
               Dismiss Overlay
               <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
             </button>
          </div>
        )}
      </div>

      <div className="px-8 py-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
        <span className="text-[9px] text-slate-600 font-black uppercase tracking-widest mono">
          RESTRICTED // OPS-INTEL
        </span>
        <div className="flex gap-1">
           <div className="w-1 h-1 bg-blue-500/40 rounded-full" />
           <div className="w-1 h-1 bg-blue-500/20 rounded-full" />
           <div className="w-1 h-1 bg-blue-500/10 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default IntelligencePanel;
