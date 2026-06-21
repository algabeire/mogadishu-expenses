import { useEffect, useRef, useState } from 'react';
import { useMap } from '@vis.gl/react-google-maps';

interface StreetViewPanelProps {
  location: { lat: number; lng: number };
  placeName: string;
}

export default function StreetViewPanel({ location, placeName }: StreetViewPanelProps) {
  const map = useMap();
  const containerRef = useRef<HTMLDivElement>(null);
  const [panorama, setPanorama] = useState<google.maps.StreetViewPanorama | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;
    if (typeof google === 'undefined' || !google.maps) {
      setErrorStatus('Google Maps not loaded yet');
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorStatus(null);

    const sv = new google.maps.StreetViewService();

    // Query Street View within 5000 meters because Somalia has specific coverage lines
    sv.getPanorama({
      location: location,
      radius: 5000,
      preference: google.maps.StreetViewPreference.NEAREST
    }, (data, status) => {
      if (status === google.maps.StreetViewStatus.OK && data && data.location && data.location.latLng) {
        if (containerRef.current) {
          try {
            const pOpts: google.maps.StreetViewPanoramaOptions = {
              position: data.location.latLng,
              pov: { heading: 165, pitch: 5 },
              zoom: 1,
              addressControl: false,
              linksControl: true,
              panControl: true,
              enableCloseButton: false,
              motionTracking: false,
              motionTrackingControl: false
            };
            const pano = new google.maps.StreetViewPanorama(containerRef.current, pOpts);
            setPanorama(pano);
            setErrorStatus(null);
          } catch (err) {
            console.error('Error instantiating panorama:', err);
            setErrorStatus('Failed to instantiate Google Street View window.');
          }
        }
      } else {
        setErrorStatus(`No close Street View panorama found directly in scanning range. Aerial view of ${placeName} is visible on the main map.`);
      }
      setLoading(false);
    });

  }, [location, placeName, map]);

  return (
    <div className="relative flex flex-col w-full h-full bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-700" id="street-view-wrap">
      {/* Panel header */}
      <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between text-slate-200">
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="font-sans font-medium text-sm tracking-tight text-white">Interactive Google Streets Panorama</span>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded">
          {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
        </span>
      </div>

      <div className="relative flex-1 min-h-[300px] bg-slate-950">
        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950 text-slate-300">
            <div className="w-8 h-8 rounded-full border-4 border-slate-700 border-t-emerald-500 animate-spin mb-3"></div>
            <p className="text-xs font-mono text-slate-400">Loading Mogadishu St. Panorama...</p>
          </div>
        )}

        {/* Error / No direct survey fallback */}
        {errorStatus && !loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950 p-6 text-center text-slate-300">
            <svg className="w-10 h-10 text-emerald-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-sm font-sans font-semibold text-slate-200">{placeName}</p>
            <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">{errorStatus}</p>
            <div className="mt-4 text-[11px] text-emerald-400 px-3 py-1 bg-emerald-950/40 rounded-full border border-emerald-900/50">
              Note: Zoom/drag the main 2D map to inspect this area directly!
            </div>
          </div>
        )}

        {/* Panorama Target Div */}
        <div ref={containerRef} className="w-full h-full" style={{ minHeight: '300px', height: '100%' }} id="gmp-streetview-pano" />
      </div>
    </div>
  );
}
