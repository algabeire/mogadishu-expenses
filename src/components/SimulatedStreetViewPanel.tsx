import { useState, useEffect } from 'react';
import { Camera, Compass, RotateCcw, Quote, Compass as Windose, Info, MapPin } from 'lucide-react';

interface SimulatedStreetViewPanelProps {
  location: { lat: number; lng: number };
  placeName: string;
}

// Map key keywords in location title/placeName to our beautiful generative visuals
const SCENERY_ASSETS = {
  lido: '/src/assets/images/lido_beach_scenery_1780053555149.png',
  bakaara: '/src/assets/images/bakaara_market_scenery_1780053573257.png',
  lighthouse: '/src/assets/images/old_lighthouse_scenery_1780053590686.png',
  jazeera: '/src/assets/images/jazeera_beach_scenery_1780053611415.png',
  // Default fallback scenic viewport of central Mogadishu or general Indian Ocean
  default: '/src/assets/images/lido_beach_scenery_1780053555149.png'
};

const LANDMARK_GUIDES: Record<string, { guideName: string; quote: string; backgroundDetails: string }> = {
  lido: {
    guideName: "Abdiwahab (Lido Coastal Advisor)",
    quote: "You are looking at the warm turquoise waters of the beach! Here, families play soccer, swimmers dive, and Lido Beach clubs serve grilled giant prawns and mango milkshakes. It is truly the heartbeat of weekend joy.",
    backgroundDetails: "Lido Beach was developed in the 1930s and has entered a massive modern boom, with cafes, seafood cabins, and colorful boats offering trips along the scenic coastline."
  },
  bakaara: {
    guideName: "Halima (Hamar Weyne Crafts Merchant)",
    quote: "A sensory explosion! Hear the spice merchants, touch the intricate Somali Dirac silks, and grab fresh cardamom tea. Watch out for the colorful Bajaj three-wheeled rickshaws navigating the crowd!",
    backgroundDetails: "First opened in 1972, Bakaara Market is the largest open-air market in Somalia, supplying everything from farm produce and spices to beautiful handcrafted woodworks."
  },
  lighthouse: {
    guideName: "Warsame (Mogadishu Maritime Historian)",
    quote: "Look at those majestic arches standing against the crashing waves. The old lighthouse stands on the edge of the ancient medieval harbor, looking directly over the Indian Ocean's deep marine highway.",
    backgroundDetails: "Built hundreds of years ago as part of the old Sultanate harbor city of Hamar Weyne (Shanghai Old City), these stone ruins show centuries of marine navigation history."
  },
  jazeera: {
    guideName: "Sahra (Jazeera Lagoon Conservationist)",
    quote: "Listen to the quiet water. Jazeera's salt pans and lagoon are quieter than Lido, perfect for a boat trip out of the rocky islet, where fishermen catch red snappers and lobsters in traditional nets.",
    backgroundDetails: "Located 15 kilometers southwest of central Mogadishu, Jazeera Beach is famous for its blue lagoon waters, quiet island retreat, and local salt farming operations."
  },
  default: {
    guideName: "Local Mogadishu Resident Advisor",
    quote: "Mogadishu is a beautiful sunny mosaic. From white-washed Italian colonial buildings to bustling contemporary construction, each corner has rich Somali hospitality waiting for you.",
    backgroundDetails: "You are exploring central Mogadishu. Enjoy tracking your travel budget and taking in the coastal views of the Indian Ocean!"
  }
};

export default function SimulatedStreetViewPanel({ location, placeName }: SimulatedStreetViewPanelProps) {
  const [povAngle, setPovAngle] = useState(165); // Camera horizontal rotation simulation
  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeTab, setActiveTab] = useState<'camera' | 'details' | 'guide'>('camera');

  // Discover asset key based on name string
  const getAssetKey = (): 'lido' | 'bakaara' | 'lighthouse' | 'jazeera' | 'default' => {
    const norm = placeName.toLowerCase();
    if (norm.includes('lido')) return 'lido';
    if (norm.includes('bakaara') || norm.includes('market')) return 'bakaara';
    if (norm.includes('lighthouse') || norm.includes('ruins')) return 'lighthouse';
    if (norm.includes('jazeera')) return 'jazeera';
    return 'default';
  };

  const assetKey = getAssetKey();
  const imageSource = SCENERY_ASSETS[assetKey] || SCENERY_ASSETS.default;
  const guideInfo = LANDMARK_GUIDES[assetKey] || LANDMARK_GUIDES.default;

  // Reset angle on location change
  useEffect(() => {
    setPovAngle(165);
    setZoomLevel(1);
  }, [location]);

  return (
    <div className="relative flex flex-col w-full h-full bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-700" id="simulated-streets-wrapper">
      
      {/* Header bar */}
      <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between text-slate-200">
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 bg-sky-500 rounded-full animate-pulse"></div>
          <span className="font-sans font-medium text-sm tracking-tight text-white">Interactive Photo Panorama Simulation</span>
        </div>
        <div className="flex items-center space-x-1.5 shrink-0">
          <span className="text-[10px] uppercase font-mono bg-sky-950 text-sky-400 px-2 py-0.5 rounded border border-sky-800/50">
            {placeName.includes('Pinned') ? 'Pinned Spot' : 'Landmark Vista'}
          </span>
        </div>
      </div>

      <div className="flex-1 relative flex flex-col bg-slate-950 min-h-[260px]">
        
        {/* Core Screen */}
        <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-slate-950">
          {activeTab === 'camera' ? (
            <div className="w-full h-full relative">
              {/* Image Frame with perspective and scale simulation */}
              <div 
                className="w-full h-full bg-cover bg-center transition-all duration-300 ease-out"
                style={{ 
                  backgroundImage: `url('${imageSource}')`,
                  transform: `scale(${zoomLevel}) translateX(${((povAngle - 165) / 10).toFixed(1)}px)`,
                  filter: 'brightness(1.05) contrast(1.02)'
                }}
              />

              {/* Angle Compass Overlay */}
              <div className="absolute right-3 top-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg text-[9px] font-mono text-slate-300 flex items-center space-x-1 border border-white/10">
                <Compass className="w-3 h-3 text-sky-400" style={{ transform: `rotate(${povAngle}deg)` }} />
                <span>POV {povAngle}°</span>
              </div>

              {/* Interactive Rotation Scroller Overlay */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/5 mx-2">
                <div className="flex items-center space-x-2 flex-grow mx-4">
                  <span className="text-[10px] font-mono text-slate-400">Pan L</span>
                  <input 
                    type="range" 
                    min="100" 
                    max="230" 
                    value={povAngle}
                    onChange={(e) => setPovAngle(parseInt(e.target.value, 10))}
                    className="w-full h-1 bg-slate-800 accent-sky-400 rounded-lg cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-slate-400">Pan R</span>
                </div>

                <div className="flex items-center space-x-2 shrink-0 border-l border-white/10 pl-3">
                  <button 
                    onClick={() => setZoomLevel(prev => prev === 1 ? 1.3 : 1)}
                    className="p-1 hover:bg-white/10 rounded text-slate-200 text-xs font-mono"
                    title="Toggle zoom magnifier"
                  >
                    {zoomLevel === 1 ? 'Zoom +' : 'Zoom -'}
                  </button>
                  <button 
                    onClick={() => { setPovAngle(165); setZoomLevel(1); }}
                    className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white"
                    title="Home camera angle"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Title tag label overlay */}
              <div className="absolute left-3 top-3 bg-slate-900/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-xs font-sans shadow-lg flex items-center space-x-1.5 border border-slate-700">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-semibold truncate max-w-[160px]">{placeName}</span>
              </div>
            </div>
          ) : activeTab === 'guide' ? (
            <div className="inset-0 absolute p-5 overflow-y-auto flex flex-col justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-950 text-white leading-relaxed">
              <div className="flex items-start space-x-3 max-w-xl mx-auto">
                <div className="w-12 h-12 rounded-full bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <span className="text-xl">🇸🇴</span>
                </div>
                <div>
                  <h4 className="font-sans font-bold text-sm text-emerald-400 flex items-center">
                    {guideInfo.guideName}
                    <span className="text-[9px] font-mono bg-emerald-950 text-emerald-500 border border-emerald-800 px-1.5 py-0.5 rounded ml-2 uppercase">Verified Resident Advisor</span>
                  </h4>
                  <div className="relative mt-2 p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/50">
                    <Quote className="absolute top-2 left-2 w-7 h-7 text-slate-700 opacity-20 pointer-events-none" />
                    <p className="text-xs text-slate-200 italic font-medium leading-relaxed pl-4">
                      "{guideInfo.quote}"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="inset-0 absolute p-6 overflow-y-auto flex flex-col justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-950 text-slate-300">
              <div className="max-w-xl mx-auto space-y-3">
                <div className="flex items-center space-x-1 text-sky-400">
                  <Info className="w-4 h-4" />
                  <h4 className="font-sans font-bold text-xs uppercase tracking-wider">Historical Context & Area Description</h4>
                </div>
                <h3 className="text-sm font-sans font-bold text-white mb-2 leading-tight">{placeName}</h3>
                <p className="text-xs text-slate-350 leading-relaxed bg-slate-900/55 p-3.5 rounded-xl border border-slate-800/60">
                  {guideInfo.backgroundDetails}
                </p>
                <div className="text-[10px] text-slate-400 italic">
                  Trip coordinates: {location.lat.toFixed(6)}° N, {location.lng.toFixed(6)}° E
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tab switch control buttons */}
        <div className="bg-slate-800 border-t border-slate-700 flex justify-between p-1">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('camera')}
              className={`px-3 py-1.5 text-xs font-sans rounded-lg font-medium transition ${
                activeTab === 'camera' 
                  ? 'bg-slate-900 text-white font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
              }`}
            >
              Camera Feed
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`px-3 py-1.5 text-xs font-sans rounded-lg font-medium transition ${
                activeTab === 'guide' 
                  ? 'bg-slate-900 text-white font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
              }`}
            >
              Local Guide Quote
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`px-3 py-1.5 text-xs font-sans rounded-lg font-medium transition ${
                activeTab === 'details' 
                  ? 'bg-slate-900 text-white font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
              }`}
            >
              Historical Info
            </button>
          </div>
          
          <div className="hidden sm:flex items-center pr-2">
            <span className="text-[10px] font-mono text-slate-500">Mogadishu Spatial Feed</span>
          </div>
        </div>

      </div>
    </div>
  );
}
