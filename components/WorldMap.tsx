
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { RiskLevel, LayerVisibility, ViewCommand } from '../types';
import { RISK_COLORS, MOCK_BASES } from '../constants';

interface WorldMapProps {
  onCountrySelect: (countryId: string, countryName: string) => void;
  selectedCountryId: string | null;
  riskData: Record<string, { score: number; level: RiskLevel }>;
  visibleLayers: LayerVisibility;
  viewCommand: ViewCommand;
}

const WorldMap: React.FC<WorldMapProps> = ({ 
  onCountrySelect, 
  selectedCountryId, 
  riskData, 
  visibleLayers, 
  viewCommand 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<any>(null);
  const [geoData, setGeoData] = useState<any>(null);
  const [tooltip, setTooltip] = useState<{ x: number, y: number, name: string, level: string, isBase: boolean } | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    fetch('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch map geometry (${res.status})`);
        return res.json();
      })
      .then((data) => setGeoData(data))
      .catch((err) => console.error('Map dataset load failed:', err));
  }, []);

  useEffect(() => {
    if (!geoData || !svgRef.current || !containerRef.current) return;

    const width = 800; 
    const height = 600;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); 

    const defs = svg.append("defs");
    
    // Grid Pattern - More visible tactical matrix
    const pattern = defs.append("pattern")
      .attr("id", "tactical-grid")
      .attr("width", 40)
      .attr("height", 40)
      .attr("patternUnits", "userSpaceOnUse");

    pattern.append("path")
      .attr("d", "M 40 0 L 0 0 0 40")
      .attr("fill", "none")
      .attr("stroke", "#ffffff")
      .attr("stroke-opacity", 0.15)
      .attr("stroke-width", 0.5);

    // Cross markers at junctions
    pattern.append("path")
      .attr("d", "M 0 3 L 0 -3 M -3 0 L 3 0")
      .attr("stroke", "#ffffff")
      .attr("stroke-opacity", 0.4)
      .attr("stroke-width", 0.8)
      .attr("transform", "translate(40,40)");

    const projection = d3.geoMercator().scale(130).translate([width / 2, height / 1.5]);
    const path = d3.geoPath().projection(projection);

    svg.append("rect")
      .attr("width", "100%").attr("height", "100%")
      .attr("fill", "url(#tactical-grid)").style("pointer-events", "none")
      .style("opacity", visibleLayers.hud ? 1 : 0);

    const mainGroup = svg.append("g").attr("class", "map-layers");
    const countriesGroup = mainGroup.append("g").attr("class", "countries");
    const basesGroup = mainGroup.append("g").attr("class", "bases").style("opacity", visibleLayers.bases ? 1 : 0);

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 12])
      .on("zoom", (event) => mainGroup.attr("transform", event.transform));
    
    zoomRef.current = zoom;
    svg.call(zoom);

    countriesGroup.selectAll("path")
      .data(geoData.features).enter().append("path")
      .attr("d", path as any)
      .attr("id", (d: any) => `country-${d.id}`)
      .attr("fill", (d: any) => {
        if (!visibleLayers.risk) return "#0f172a";
        const country = riskData[d.id];
        return country ? RISK_COLORS[country.level] : RISK_COLORS[RiskLevel.UNKNOWN];
      })
      .attr("stroke", "#020617").attr("stroke-width", 0.5)
      .attr("class", "country cursor-pointer transition-colors duration-500")
      .on("mouseenter", function(event, d: any) {
        const country = riskData[d.id];
        d3.select(this).attr("stroke-width", 1).attr("stroke", "#60a5fa");
        setTooltip({ x: event.clientX, y: event.clientY, name: d.properties.name, level: country?.level || RiskLevel.UNKNOWN, isBase: false });
      })
      .on("mousemove", (event) => setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null))
      .on("mouseleave", function() {
        d3.select(this).attr("stroke-width", 0.5).attr("stroke", "#020617");
        setTooltip(null);
      })
      .on("click", (event, d: any) => {
        const [[x0, y0], [x1, y1]] = path.bounds(d);
        event.stopPropagation();
        svg.transition().duration(750).call(
          zoom.transform,
          d3.zoomIdentity.translate(width / 2, height / 2)
            .scale(Math.min(8, 0.9 / Math.max((x1 - x0) / width, (y1 - y0) / height)))
            .translate(-(x0 + x1) / 2, -(y0 + y1) / 2)
        );
        onCountrySelect(d.id, d.properties.name);
      });

    const baseMarkers = basesGroup.selectAll(".base-marker")
      .data(MOCK_BASES).enter().append("g")
      .attr("class", "base-marker cursor-help")
      .attr("transform", (d: any) => {
        const pos = projection(d.coordinates);
        return pos ? `translate(${pos[0]}, ${pos[1]})` : null;
      });

    baseMarkers.append("circle")
      .attr("r", 4).attr("fill", "transparent").attr("stroke", "#3b82f6").attr("stroke-width", 1)
      .append("animate").attr("attributeName", "r").attr("values", "2;8").attr("dur", "2s").attr("repeatCount", "indefinite");

    baseMarkers.append("circle").attr("r", 2).attr("fill", "#3b82f6");

    baseMarkers.on("mouseenter", (event, d) => {
      setTooltip({ x: event.clientX, y: event.clientY, name: d.name, level: d.type, isBase: true });
    }).on("mouseleave", () => setTooltip(null));

    svg.on("click", (event) => {
        if (event.target.tagName === 'svg') svg.transition().duration(750).call(zoom.transform, d3.zoomIdentity);
    });

  }, [geoData]);

  // Handle View Command (Geolocation & Search Zoom)
  useEffect(() => {
    if (!viewCommand || !svgRef.current || !zoomRef.current || !geoData) return;
    
    const width = 800;
    const height = 600;
    const svg = d3.select(svgRef.current);

    if (viewCommand.type === 'location') {
      const projection = d3.geoMercator().scale(130).translate([width / 2, height / 1.5]);
      const [x, y] = projection([viewCommand.lng, viewCommand.lat]) || [width / 2, height / 2];
      
      svg.transition().duration(1000).call(
        zoomRef.current.transform,
        d3.zoomIdentity.translate(width / 2, height / 2)
          .scale(6) 
          .translate(-x, -y)
      );
    } else if (viewCommand.type === 'country') {
      const feature = geoData.features.find((f: any) => f.id === viewCommand.countryId);
      if (feature) {
        const projection = d3.geoMercator().scale(130).translate([width / 2, height / 1.5]);
        const path = d3.geoPath().projection(projection);
        const [[x0, y0], [x1, y1]] = path.bounds(feature);
        
        svg.transition().duration(1000).call(
          zoomRef.current.transform,
          d3.zoomIdentity.translate(width / 2, height / 2)
            .scale(Math.min(8, 0.9 / Math.max((x1 - x0) / width, (y1 - y0) / height)))
            .translate(-(x0 + x1) / 2, -(y0 + y1) / 2)
        );
      }
    }
  }, [viewCommand, geoData]);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.select(".bases").transition().duration(300).style("opacity", visibleLayers.bases ? 1 : 0);
    svg.selectAll(".country").transition().duration(500).attr("fill", (d: any) => {
        if (!visibleLayers.risk) return "#0f172a";
        const country = riskData[d.id];
        return country ? RISK_COLORS[country.level] : RISK_COLORS[RiskLevel.UNKNOWN];
    });
  }, [riskData, visibleLayers]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full relative overflow-hidden bg-[#010409]"
      onMouseMove={handleMouseMove}
    >
      {/* Embossed Watermark Name in the Sea Area */}
      <div className="absolute top-10 right-10 text-right pointer-events-none z-0 select-none opacity-40">
        <h2 className="text-lg sm:text-2xl font-black uppercase tracking-[0.2em] text-embossed mono leading-tight">
          Global Intel Risk Map
        </h2>
        <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.5em] text-embossed-light mono mt-1">
          v26.2.10
        </p>
      </div>

      {/* Tactical Crosshair Overlay */}
      {visibleLayers.hud && (
        <div className="absolute inset-0 pointer-events-none z-0">
           <div className="absolute w-px h-full bg-blue-500/10" style={{ left: cursorPos.x }} />
           <div className="absolute h-px w-full bg-blue-500/10" style={{ top: cursorPos.y }} />
           <div className="absolute w-6 h-6 border border-blue-500/20 rounded-full flex items-center justify-center" style={{ left: cursorPos.x - 12, top: cursorPos.y - 12 }}>
              <div className="w-1 h-1 bg-blue-500/40 rounded-full" />
           </div>
        </div>
      )}

      {visibleLayers.hud && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          <div className="w-full h-[1px] bg-blue-500/10 shadow-[0_0_10px_#3b82f633] animate-scanline" />
        </div>
      )}

      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid meet"
        className="touch-none"
      />

      {tooltip && (
        <div 
          className="fixed pointer-events-none z-50 transform -translate-x-1/2 -translate-y-full mb-6 px-4 py-3 bg-slate-900/98 backdrop-blur-xl border border-slate-700 rounded-lg shadow-2xl flex flex-col gap-1 ring-1 ring-white/10"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-blue-400" />
          <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-blue-400" />
          <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-blue-400" />
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-blue-400" />
          
          <div className="flex justify-between items-center gap-4 border-b border-slate-800 pb-1.5 mb-1.5">
             <span className="text-[9px] mono font-black uppercase tracking-[0.2em] text-blue-500">
               {tooltip.isBase ? 'Facility' : 'Territory'} Detected
             </span>
             <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-white whitespace-nowrap uppercase tracking-tight">{tooltip.name}</span>
            <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: RISK_COLORS[tooltip.level as RiskLevel] || '#3b82f6' }} />
          </div>
          <div className="flex items-center gap-2 mt-0.5">
             <span className="text-[9px] mono font-bold text-slate-500 uppercase">{tooltip.isBase ? 'Type:' : 'Status:'}</span>
             <span className="text-[10px] font-black text-slate-300 uppercase mono">{tooltip.level}</span>
          </div>
        </div>
      )}

      <style>{`
        .text-embossed {
          color: #020617;
          text-shadow: -1px -1px 1px rgba(0,0,0,0.8), 1px 1px 1px rgba(255,255,255,0.08);
        }
        .text-embossed-light {
          color: #020617;
          text-shadow: -0.5px -0.5px 0.5px rgba(0,0,0,0.8), 0.5px 0.5px 0.5px rgba(255,255,255,0.04);
        }
        @keyframes scanline {
          0% { transform: translateY(-10%); opacity: 0; }
          50% { opacity: 0.3; }
          100% { transform: translateY(1100%); opacity: 0; }
        }
        .animate-scanline {
          animation: scanline 6s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default WorldMap;
