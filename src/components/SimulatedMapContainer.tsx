import React, { useState, useRef, useEffect } from 'react';
import { Expense, ExpenseCategory, LatLng } from '../types';
import { getCategoryColor } from './MapContainer';
import { Compass, DollarSign, Calendar, MapPin, Tag, MousePointerClick, Info, ZoomIn, ZoomOut, Navigation } from 'lucide-react';

interface SimulatedMapContainerProps {
  expenses: Expense[];
  activeExpense: Expense | null;
  onSelectExpense: (expense: Expense) => void;
  onMapClickAdd: (lat: number, lng: number) => void;
}

// Bounding box for Mogadishu Area Map coordinate system
const minLat = 1.93;
const maxLat = 2.07;
const minLng = 45.15;
const maxLng = 45.39;

export default function SimulatedMapContainer({
  expenses,
  activeExpense,
  onSelectExpense,
  onMapClickAdd
}: SimulatedMapContainerProps) {
  const [hoveredExpense, setHoveredExpense] = useState<Expense | null>(null);
  const [selectedPin, setSelectedPin] = useState<Expense | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync selected pin with active expense from parent
  useEffect(() => {
    if (activeExpense) {
      setSelectedPin(activeExpense);
    }
  }, [activeExpense]);

  // Translate coordinates to SVG 600x450 grid coords
  const getSvgCoords = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 600;
    const y = 450 - ((lat - minLat) / (maxLat - minLat)) * 450;
    return { x, y };
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!containerRef.current) return;
    
    // Calculate click coordinates relative to the SVG container dimensions
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Convert pixels to relative 600x450 scale
    const svgX = (clickX / rect.width) * 600;
    const svgY = (clickY / rect.height) * 450;

    // Calculate simulated Lat/Lng
    const lng = minLng + (svgX / 600) * (maxLng - minLng);
    const lat = minLat + ((450 - svgY) / 450) * (maxLat - minLat);

    // Guard bounds trigger
    if (lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng) {
      onMapClickAdd(lat, lng);
    }
  };

  // Safe coordinate conversion for active selected line focus
  const activeCoords = selectedPin ? getSvgCoords(selectedPin.location.lat, selectedPin.location.lng) : null;

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-emerald-50/20 select-none min-h-[400px]"
      id="simulated-map-root"
    >
      {/* Dynamic Overlay HUD Banner */}
      <div className="absolute top-3 left-3 right-3 z-10 bg-slate-900/95 text-white backdrop-blur-md px-3.5 py-2.5 rounded-xl text-xs font-sans flex items-center justify-between shadow-lg border border-slate-800">
        <div className="flex items-center space-x-2">
          <Compass className="w-4 h-4 text-emerald-400 animate-spin-slow shrink-0" />
          <div className="min-w-0">
            <span className="font-semibold block text-white text-[11px] md:text-xs">
              Mogadishu High-Fidelity Simulator Map
            </span>
            <span className="text-[10px] text-slate-400 block truncate">
              Coordinates range: {minLat}°N-{maxLat}°N, {minLng}°E-{maxLng}°E
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[9px] font-mono shrink-0 bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800/60 uppercase font-bold">
            Demo Mode
          </span>
          <span className="hidden sm:inline-block text-[10px] text-slate-350">
            Click anywhere to pin expenses
          </span>
        </div>
      </div>

      {/* SVG INTERACTIVE CARTOGRAPH */}
      <svg 
        viewBox="0 0 600 450" 
        className="w-full h-full cursor-crosshair bg-[#fefdfa]"
        onClick={handleMapClick}
      >
        <defs>
          {/* Grid pattern */}
          <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#f1f5f9" strokeWidth="1" />
          </pattern>
          {/* Ocean gradient */}
          <linearGradient id="oceanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bfdbfe" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#93c5fd" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.75" />
          </linearGradient>
          {/* Active pin pulse animation */}
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Fine cartographic coordinate grid */}
        <rect width="600" height="450" fill="url(#mapGrid)" />

        {/* 2. Somali shoreline sand belt & beautiful Indian Ocean */}
        {/* Draw a gorgeous custom bezier division showing the coast running SW to NE */}
        {/* Southeast side (bottom-right) is ocean, land is North-West (top-left) */}
        <path 
          d="M 0,270 
             Q 120,290 190,260 
             T 310,230 
             Q 380,250 430,210 
             T 510,130 
             Q 560,90 600,60 
             L 600,450 
             L 0,450 Z" 
          fill="url(#oceanGrad)" 
        />
        
        {/* Sand beach strip */}
        <path 
          d="M 0,270 
             Q 120,290 190,260 
             T 310,230 
             Q 380,250 430,210 
             T 510,130 
             Q 560,90 600,60" 
          fill="none" 
          stroke="#fef08a" 
          strokeWidth="6" 
          strokeOpacity="0.7"
        />

        {/* 3. Major highways & road layout */}
        {/* Wadada Jidka Sodonka (Road 30) */}
        <path d="M 50,0 Q 150,150 250,225" fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <path d="M 50,0 Q 150,150 250,225" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />

        {/* Coastal Airport Road */}
        <path d="M 220,240 Q 320,220 400,210 T 560,70" fill="none" stroke="#e2e8f0" strokeWidth="5" />
        <path d="M 220,240 Q 320,220 400,210 T 560,70" fill="none" stroke="#ffedd5" strokeWidth="2" strokeDasharray="4 2" />

        {/* 4. Geographic landmarks & district decorative icons */}
        
        {/* Aden Adde International Airport Runway */}
        <g transform="translate(320, 245) rotate(15)">
          <rect x="0" y="0" width="80" height="9" fill="#94a3b8" rx="2" />
          <line x1="5" y1="4.5" x2="75" y2="4.5" stroke="#ffffff" strokeWidth="1" strokeDasharray="3 3"/>
          <text x="5" y="-4" className="text-[8px] font-mono font-bold fill-slate-500">Mogadishu Int Airport (MGQ)</text>
        </g>

        {/* Coastal Reef waves */}
        <path d="M 460,280 q 15,-5 30,0" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <path d="M 480,290 q 15,-5 30,0" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <path d="M 240,340 q 20,-6 40,0" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
        
        {/* Island off Jazeera Beach */}
        <ellipse cx="110" cy="380" rx="14" ry="10" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
        <text x="110" y="402" textAnchor="middle" className="text-[8px] font-sans font-semibold fill-slate-600">Jazeera Island</text>

        {/* Historic Old Harbor */}
        <path d="M 495,145 c -10,-10 -25,-5 -30,5" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
        <text x="450" y="152" className="text-[8px] font-sans font-bold fill-slate-500">Old Port Ruins</text>

        {/* Neighborhood visual labels */}
        <g opacity="0.8">
          <rect x="35" y="110" width="70" height="16" rx="4" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
          <text x="70" y="121" textAnchor="middle" className="text-[9px] font-sans font-bold fill-slate-600">WADAJIR</text>

          <rect x="180" y="70" width="75" height="16" rx="4" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
          <text x="217" y="81" textAnchor="middle" className="text-[9px] font-sans font-bold fill-slate-600">BAKAARA</text>

          <rect x="390" y="60" width="85" height="16" rx="4" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
          <text x="432" y="71" textAnchor="middle" className="text-[9px] font-sans font-bold fill-slate-600">HAMAR WEYNE</text>

          <rect x="470" y="180" width="90" height="16" rx="4" fill="#3b82f6" rx-value="5" />
          <text x="515" y="191" textAnchor="middle" className="text-[8px] font-mono font-bold fill-white">LIDO SHORELINE</text>
        </g>

        {/* 5. Draw interactive vector dashed lines connecting selected pin */}
        {activeCoords && (
          <g>
            <line 
              x1={activeCoords.x} 
              y1={activeCoords.y} 
              x2={activeCoords.x} 
              y2={450} 
              stroke="#10b981" 
              strokeWidth="1" 
              strokeDasharray="3 3" 
              opacity="0.7" 
            />
            <line 
              x1={activeCoords.x} 
              y1={activeCoords.y} 
              x2={0} 
              y2={activeCoords.y} 
              stroke="#10b981" 
              strokeWidth="1" 
              strokeDasharray="3 3" 
              opacity="0.7" 
            />
          </g>
        )}

        {/* 6. EXPENSES ACTIVE PLOTS */}
        {expenses.map((exp) => {
          const coords = getSvgCoords(exp.location.lat, exp.location.lng);
          const isSelected = selectedPin?.id === exp.id;
          const isHovered = hoveredExpense?.id === exp.id;
          const pinColor = getCategoryColor(exp.category);

          return (
            <g 
              key={exp.id}
              className="cursor-pointer group transition-all duration-150"
              onMouseEnter={() => setHoveredExpense(exp)}
              onMouseLeave={() => setHoveredExpense(null)}
              onClick={(e) => {
                e.stopPropagation(); // Prevent map click handler from triggering
                onSelectExpense(exp);
                setSelectedPin(exp);
              }}
            >
              {/* Highlight background circle on selection */}
              {isSelected && (
                <circle 
                  cx={coords.x} 
                  cy={coords.y} 
                  r="16" 
                  fill={pinColor} 
                  fillOpacity="0.22" 
                  filter="url(#glow)"
                  className="animate-ping-slow"
                />
              )}

              {/* Pin outer circle border */}
              <circle 
                cx={coords.x} 
                cy={coords.y} 
                r={isSelected ? "9" : "6.5"} 
                fill="#ffffff" 
                stroke={pinColor} 
                strokeWidth={isSelected ? "3" : "2"}
                className="transition-all duration-200"
              />

              {/* Pin center core dot */}
              <circle 
                cx={coords.x} 
                cy={coords.y} 
                r={isSelected ? "4.5" : "3.5"} 
                fill={pinColor}
              />
            </g>
          );
        })}

        {/* 7. Hover Infobox overlay directly on SVG coordinate (Rendered as normal HTML inside foreignObject to bypass raw SVG tag limitations) */}
        {(hoveredExpense || selectedPin) && (
          (() => {
            const exp = hoveredExpense || selectedPin;
            if (!exp) return null;
            const coords = getSvgCoords(exp.location.lat, exp.location.lng);
            const isSel = selectedPin?.id === exp.id && !hoveredExpense;

            // Place tooltip offset nicely based on map quadrant avoiding clipping out of viewport
            const isRightSide = coords.x > 320;
            const isBottomHalf = coords.y > 220;
            
            const foreignX = isRightSide ? coords.x - 225 : coords.x + 15;
            const foreignY = isBottomHalf ? coords.y - 120 : coords.y + 15;

            return (
              <foreignObject 
                x={foreignX} 
                y={foreignY} 
                width="210" 
                height="115"
                className="pointer-events-auto z-30 transition-all duration-300"
              >
                <div className="bg-white/95 rounded-xl p-2.5 shadow-xl border border-slate-200/90 backdrop-blur-sm text-slate-850 font-sans text-left">
                  <div className="flex items-center justify-between mb-1">
                    <span 
                      className="text-[8px] font-semibold text-white px-1.5 py-0.5 rounded font-mono uppercase tracking-wide"
                      style={{ backgroundColor: getCategoryColor(exp.category) }}
                    >
                      {exp.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded border border-emerald-100">
                      ${exp.amount.toLocaleString()}
                    </span>
                  </div>
                  <h5 className="font-bold text-[11px] text-slate-900 leading-snug truncate mb-0.5">
                    {exp.title}
                  </h5>
                  <p className="text-[9px] text-slate-500 flex items-center mb-0.5">
                    <MapPin className="w-2.5 h-2.5 mr-0.5 text-slate-400 shrink-0" />
                    <span className="truncate">{exp.placeName}</span>
                  </p>
                  <p className="text-[9px] text-slate-400 flex items-center mb-1">
                    <Calendar className="w-2.5 h-2.5 mr-0.5 text-slate-400 shrink-0" />
                    <span>{exp.date}</span>
                  </p>
                  
                  {isSel && (
                    <div className="border-t border-slate-100 pt-1 text-[8px] italic text-slate-500 truncate mt-0.5">
                      Double Click empty zone to log new coordinates!
                    </div>
                  )}
                </div>
              </foreignObject>
            );
          })()
        )}
      </svg>

      {/* Map Interactive Category Legend at bottom-left */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md p-2.5 rounded-xl shadow-md border border-slate-200 text-[10px] font-sans flex flex-col space-y-1 text-slate-600">
        <span className="font-semibold text-slate-800 text-[10px] border-b border-slate-100 pb-0.5 mb-0.5">Category Color Map</span>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getCategoryColor('lodging') }}></span>
            <span>Lodging</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getCategoryColor('food') }}></span>
            <span>Food</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getCategoryColor('transport') }}></span>
            <span>Transport</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getCategoryColor('activities') }}></span>
            <span>Activities</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getCategoryColor('shopping') }}></span>
            <span>Shopping</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getCategoryColor('other') }}></span>
            <span>Other</span>
          </div>
        </div>
      </div>

      {/* Right bottom HUD utilities (Scale & Compass metadata) */}
      <div className="absolute bottom-4 right-4 z-10 bg-slate-900/90 text-white p-2 rounded-xl shadow-md border border-slate-800 text-[9px] font-mono flex items-center space-x-2">
        <Navigation className="w-3.5 h-3.5 text-sky-400 rotate-45" />
        <div className="flex flex-col text-right">
          <span>SCALE ~ 1 : 120,000</span>
          <span className="text-[8px] text-slate-400">Somalia Spatial Node</span>
        </div>
      </div>
    </div>
  );
}
