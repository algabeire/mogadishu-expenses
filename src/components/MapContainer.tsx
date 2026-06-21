import { useState, useEffect } from 'react';
import { Map, AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { Expense, ExpenseCategory } from '../types';
import { Compass, DollarSign, Calendar, MapPin, Tag, PlusCircle } from 'lucide-react';

interface MapContainerProps {
  expenses: Expense[];
  activeExpense: Expense | null;
  onSelectExpense: (expense: Expense) => void;
  onMapClickAdd: (lat: number, lng: number) => void;
}

// Map Category Color Resolver
export function getCategoryColor(category: ExpenseCategory): string {
  switch (category) {
    case 'food':
      return '#f97316'; // Amber/orange-500
    case 'lodging':
      return '#8b5cf6'; // Violet-500
    case 'transport':
      return '#06b6d4'; // Cyan-500
    case 'activities':
      return '#10b981'; // Emerald-500
    case 'shopping':
      return '#ec4899'; // Pink-500
    default:
      return '#64748b'; // Slate-500
  }
}

// Controller component to smoothly center/pan the map
function MapPanController({ activeExpense }: { activeExpense: Expense | null }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !activeExpense) return;
    map.panTo(activeExpense.location);
    // Smoothly zoom in to focus context
    const currentZoom = map.getZoom() || 13;
    if (currentZoom < 14) {
      map.setZoom(15);
    }
  }, [map, activeExpense]);

  return null;
}

export default function MapContainer({
  expenses,
  activeExpense,
  onSelectExpense,
  onMapClickAdd
}: MapContainerProps) {
  const [selectedPin, setSelectedPin] = useState<Expense | null>(null);

  // Sync selected pin if parent activeExpense changes
  useEffect(() => {
    if (activeExpense) {
      setSelectedPin(activeExpense);
    }
  }, [activeExpense]);

  const handleMapClick = (e: any) => {
    // Check if the user clicked somewhere to add a pin
    if (e.detail && e.detail.latLng) {
      const lat = e.detail.latLng.lat;
      const lng = e.detail.latLng.lng;
      onMapClickAdd(lat, lng);
    }
  };

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-md border border-slate-200 min-h-[400px]" id="map-parent-container">
      {/* Top Banner Guide bar */}
      <div className="absolute top-3 left-3 right-3 z-10 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl text-xs font-sans text-slate-600 flex items-center justify-between shadow-md border border-slate-150">
        <div className="flex items-center space-x-1.5 min-w-0">
          <Compass className="w-4 h-4 text-emerald-600 shrink-0 animate-spin-slow" />
          <span className="truncate">
            <strong>Mogadishu, Somalia</strong> — Click anywhere on the map to add a new expense.
          </span>
        </div>
        <span className="text-[10px] font-mono shrink-0 bg-slate-100 text-slate-600 py-0.5 px-2 rounded">
          Map Mode
        </span>
      </div>

      <Map
        defaultCenter={{ lat: 2.040, lng: 45.336 }}
        defaultZoom={13}
        mapId="MOGADISHU_VACATION_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
        onClick={handleMapClick}
        gestureHandling="cooperative"
        fullscreenControl={false}
        streetViewControl={false}
      >
        <MapPanController activeExpense={activeExpense} />

        {/* Expenses Pins */}
        {expenses.map((exp) => (
          <AdvancedMarker
            key={exp.id}
            position={exp.location}
            onClick={() => {
              setSelectedPin(exp);
              onSelectExpense(exp);
            }}
          >
            <Pin
              background={getCategoryColor(exp.category)}
              borderColor="#ffffff"
              glyphColor="#ffffff"
              scale={exp.id === activeExpense?.id ? 1.25 : 1.0}
            />
          </AdvancedMarker>
        ))}

        {/* Selected InfoWindow */}
        {selectedPin && (
          <InfoWindow
            position={selectedPin.location}
            onCloseClick={() => setSelectedPin(null)}
          >
            <div className="p-1 font-sans text-slate-800 max-w-[260px]">
              <div className="flex items-center justify-between mb-1">
                <span
                  className="text-[9px] font-mono font-bold tracking-wider uppercase px-1.5 py-0.5 rounded text-white"
                  style={{ backgroundColor: getCategoryColor(selectedPin.category) }}
                >
                  {selectedPin.category}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                  ${selectedPin.amount.toLocaleString()}
                </span>
              </div>
              <h4 className="font-semibold text-sm text-slate-900 leading-tight mb-1">
                {selectedPin.title}
              </h4>
              <p className="text-[11px] text-slate-500 flex items-center mb-1">
                <MapPin className="w-3.5 h-3.5 mr-0.5 shrink-0 text-slate-400" />
                <span className="truncate">{selectedPin.placeName}</span>
              </p>
              <p className="text-[10px] text-slate-400 flex items-center mb-1.5">
                <Calendar className="w-3.5 h-3.5 mr-0.5 shrink-0 text-slate-400" />
                <span>{selectedPin.date}</span>
              </p>
              {selectedPin.notes && (
                <p className="border-t border-slate-100 pt-1.5 text-[11px] text-slate-600 italic bg-slate-50 p-1 rounded">
                  "{selectedPin.notes}"
                </p>
              )}
            </div>
          </InfoWindow>
        )}
      </Map>

      {/* Map Category Legend at bottom-left */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md p-2.5 rounded-xl shadow-md border border-slate-150 text-[10px] font-sans flex flex-col space-y-1.5 text-slate-600">
        <span className="font-semibold text-slate-800 text-[11px] border-b border-slate-100 pb-1 mb-0.5">Category Legend</span>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('lodging') }}></span>
            <span>Lodging</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('food') }}></span>
            <span>Food & Dine</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('transport') }}></span>
            <span>Transport</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('activities') }}></span>
            <span>Activities</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('shopping') }}></span>
            <span>Shopping</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor('other') }}></span>
            <span>Other</span>
          </div>
        </div>
      </div>
    </div>
  );
}
