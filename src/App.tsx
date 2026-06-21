/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { Expense, LatLng, ExpenseCategory } from './types';
import { INITIAL_EXPENSES, MOGADISHU_LANDMARKS } from './data';
import MapContainer, { getCategoryColor } from './components/MapContainer';
import StreetViewPanel from './components/StreetViewPanel';
import SimulatedMapContainer from './components/SimulatedMapContainer';
import SimulatedStreetViewPanel from './components/SimulatedStreetViewPanel';
import ExpenseForm from './components/ExpenseForm';
import StatsDashboard from './components/StatsDashboard';
import {
  Compass,
  DollarSign,
  Calendar,
  MapPin,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  Info,
  Map as MapIcon,
  ChevronRight,
  MapPinned
} from 'lucide-react';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

function ConditionalProvider({ isSimulated, children }: { isSimulated: boolean; children: React.ReactNode }) {
  if (isSimulated) {
    return <>{children}</>;
  }
  return <APIProvider apiKey={API_KEY} version="weekly">{children}</APIProvider>;
}

export default function App() {
  const [skipKeyGate, setSkipKeyGate] = useState(true);
  const isSimulated = !hasValidKey || skipKeyGate;

  // Splash check with option to enter simulated mode
  if (!hasValidKey && !skipKeyGate) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-slate-100 selection:bg-emerald-500 selection:text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/20 via-slate-955 to-slate-950 pointer-events-none"></div>
        <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 transition-all duration-300">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/15">
            <Compass className="w-8 h-8 text-slate-950 animate-spin-slow" />
          </div>
          
          <h2 className="text-2xl font-bold font-sans tracking-tight text-white mb-2">
            Mogadishu Vacation Expense Tracker
          </h2>
          <p className="text-sm text-slate-400 mb-6 leading-relaxed">
            Welcome! To explore the historic streets, beaches, markets, and architecture of Mogadishu, Somalia, while tracking travel expenses, you can enter an API Key. Alternately, you can skip this entirely and use our custom interactive Mogadishu Spatial Simulation Suite!
          </p>

          {/* SKIP ACTION (PRIMARY CALL TO ACTION) */}
          <button
            onClick={() => setSkipKeyGate(true)}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-950/25 transition-all duration-150 flex items-center justify-center space-x-2 border border-emerald-500/20 cursor-pointer mb-6"
          >
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
            <span>Skip & Go to Simulated Demo Mode</span>
          </button>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-4 text-slate-550 text-[10px] uppercase font-mono font-bold tracking-wider">or sign in with key</span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <div className="space-y-4 bg-slate-950/50 p-5 rounded-2xl border border-slate-800/80 mt-4 mb-5 text-sm">
            <div>
              <span className="font-semibold text-emerald-400 block mb-1">Step 1: Get an API Key</span>
              <a 
                href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-white underline hover:text-emerald-300 font-medium transition"
              >
                Create Google Maps API Key (Console) &rarr;
              </a>
            </div>
            
            <div className="border-t border-slate-800/80 pt-3">
              <span className="font-semibold text-emerald-400 block mb-1.5">Step 2: Add your key in AI Studio</span>
              <ol className="list-decimal list-inside text-slate-400 space-y-1 font-mono text-xs max-w-md">
                <li>Open <strong className="text-slate-200">Settings</strong> (⚙️ gear icon, top-right panel)</li>
                <li>Select the <strong className="text-slate-200">Secrets</strong> tab</li>
                <li>Type <code className="bg-slate-900 text-emerald-400 px-1 py-0.5 rounded border border-slate-800">GOOGLE_MAPS_PLATFORM_KEY</code> as the secret key name</li>
                <li>Paste your API key value and press <strong className="text-slate-200">Enter</strong></li>
              </ol>
            </div>
          </div>

          <div className="text-xs text-slate-500 text-center leading-normal">
            The database stores all calculations locally in your session and will synchronize immediately.
          </div>
        </div>
      </div>
    );
  }

  // 2. States (Safe localStorage fallback)
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const saved = localStorage.getItem('mogadishu_expenses_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed parsing local storage expenses', e);
    }
    return INITIAL_EXPENSES;
  });

  const [activeExpense, setActiveExpense] = useState<Expense | null>(null);
  const [clickedCoordinates, setClickedCoordinates] = useState<LatLng | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'all'>('all');

  // Trigger default selection to avoid starting blank in street panorama
  useEffect(() => {
    if (expenses.length > 0 && !activeExpense) {
      // Find typical coastal restaurant "Lido Beach Seafood Dinner" as an amazing preview
      const defaultPrev = expenses.find(e => e.id === 'exp_2') || expenses[0];
      setActiveExpense(defaultPrev);
    }
  }, [expenses, activeExpense]);

  // Persists state
  useEffect(() => {
    localStorage.setItem('mogadishu_expenses_v1', JSON.stringify(expenses));
  }, [expenses]);

  const handleAddExpense = (newExpData: Omit<Expense, 'id'>) => {
    const freshExpense: Expense = {
      ...newExpData,
      id: `exp_${Date.now()}`
    };
    const updated = [freshExpense, ...expenses];
    setExpenses(updated);
    setActiveExpense(freshExpense);
    setShowAddForm(false);
    setClickedCoordinates(null);
  };

  const handleDeleteExpense = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid selecting the deleted item
    const updated = expenses.filter(exp => exp.id !== id);
    setExpenses(updated);
    if (activeExpense?.id === id) {
      setActiveExpense(updated[0] || null);
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset travel expenses log to original Mogadishu holiday presets? Your custom entries will be lost.')) {
      setExpenses(INITIAL_EXPENSES);
      setActiveExpense(INITIAL_EXPENSES[1] || INITIAL_EXPENSES[0]);
    }
  };

  const handleMapClickAdd = (lat: number, lng: number) => {
    setClickedCoordinates({ lat, lng });
    setShowAddForm(true);
  };

  const handleTeleportLandmark = (landmark: typeof MOGADISHU_LANDMARKS[number]) => {
    const dummyExpense: Expense = {
      id: `teleport_${Date.now()}`,
      title: `Exploring ${landmark.name}`,
      amount: landmark.typicalCostUSD,
      category: landmark.recommendedCategory,
      date: new Date().toISOString().split('T')[0],
      location: landmark.location,
      placeName: landmark.name,
      notes: landmark.description
    };
    setActiveExpense(dummyExpense);
  };

  // Filter list
  const filteredExpenses = categoryFilter === 'all' 
    ? expenses 
    : expenses.filter(e => e.category === categoryFilter);

  return (
    <ConditionalProvider isSimulated={isSimulated}>
      <div className="min-h-screen bg-[#f8fafc] font-sans antialiased text-slate-800 flex flex-col">
        
        {/* POLISHED APP HEADER */}
        <header className="bg-slate-900 text-white shadow-md border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 py-4 md:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            
            {/* Somalian Blue Crest Branding */}
            <div className="flex items-center space-x-3.5">
              <div className="w-11 h-11 bg-sky-550 border border-sky-400 rounded-xl flex items-center justify-center shadow-lg relative shrink-0">
                {/* Visual design representing Somalia Flag (Blue with white inner star) */}
                <div className="absolute inset-0 bg-sky-500 rounded-xl"></div>
                <div className="relative text-white font-bold text-xl select-none">&#9733;</div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] bg-slate-800 font-mono text-cyan-400 px-2 py-0.5 rounded border border-slate-700 uppercase tracking-widest font-bold">
                    East Africa Tour
                  </span>
                  {isSimulated ? (
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-550/25 uppercase tracking-widest font-bold font-mono">
                      Spatial Simulator Mode
                    </span>
                  ) : (
                    <span className="text-[10px] bg-emerald-600/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest font-bold font-mono">
                      Google Streets Active
                    </span>
                  )}
                </div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mt-0.5">
                  Mogadishu Vacation Expense Tracker
                </h1>
              </div>
            </div>

            {/* Top Toolbar Action Buttons */}
            <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
              {isSimulated && (
                <button
                  onClick={() => setSkipKeyGate(false)}
                  className="px-3.5 py-1.5 md:py-2 text-xs font-medium font-sans border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition duration-150 flex items-center space-x-1.5 shadow-sm"
                  title="Configure Google Maps API Key"
                >
                  <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Connect Real Maps</span>
                </button>
              )}

              <button
                onClick={handleResetDefaults}
                className="px-3.5 py-1.5 md:py-2 text-xs font-medium font-sans border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition duration-150 flex items-center space-x-1.5 shadow-sm"
                title="Reset to sample journey tracker logs"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Reset Presets</span>
              </button>
              
              <button
                onClick={() => {
                  setClickedCoordinates(null);
                  setShowAddForm(true);
                }}
                className="px-4 py-1.5 md:py-2 text-xs font-semibold font-sans bg-emerald-550 hover:bg-emerald-600 text-white rounded-xl transition duration-150 flex items-center space-x-1.5 shadow-md shadow-emerald-950/15"
              >
                <Plus className="w-4 h-4 shrink-0 text-white" />
                <span>Add Expense</span>
              </button>
            </div>

          </div>
        </header>

        {/* CORE WORKSPACE GRID */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* STATS & WIDGET BAR - SPANS ALL 12 COLUMNS */}
          <section className="lg:col-span-12 shrink-0">
            <StatsDashboard expenses={expenses} />
          </section>

          {/* LEFT COLUMN: INTERACTIVE TRIP LOG (4 COLS) */}
          <section className="lg:col-span-4 flex flex-col space-y-4 min-w-0" id="expenses-sidebar">
            
            {/* Quick Landmark Teleporter */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center space-x-1 mb-2.5">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-400">
                  Quick Landmark Scan
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                Click a popular spot below to center the active view and pull up its nearest Google Streets panoramic survey:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MOGADISHU_LANDMARKS.map((landmark) => (
                  <button
                    key={landmark.id}
                    onClick={() => handleTeleportLandmark(landmark)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 text-slate-600 rounded-lg hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800 transition duration-150"
                  >
                    <MapPin className="w-3 h-3 text-emerald-600 shrink-0" style={{ color: getCategoryColor(landmark.recommendedCategory) }} />
                    <span className="font-sans font-medium">{landmark.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Travel Expenses Record list */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col flex-1 overflow-hidden min-h-[400px]">
              
              {/* Header inside log container */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center space-x-1.5">
                  <MapPinned className="w-5 h-5 text-slate-500 shrink-0" />
                  <h2 className="font-sans font-semibold text-sm text-slate-800">Travel Expenses</h2>
                </div>
                
                {/* Category filter pills */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as any)}
                  className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white font-sans text-slate-600 font-medium outline-none shrink-0"
                >
                  <option value="all">All Items</option>
                  <option value="lodging">Lodging</option>
                  <option value="food">Food</option>
                  <option value="transport">Transport</option>
                  <option value="activities">Activities</option>
                  <option value="shopping">Shopping</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* LIST CORE SCROLLABLE */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[500px]">
                {filteredExpenses.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <Info className="w-8 h-8 text-slate-350 mx-auto mb-2" />
                    <p className="text-xs font-sans font-medium">No expenses logged for this filter.</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Click "Add Expense" or tap the Map above to catalog a transaction!</p>
                  </div>
                ) : (
                  filteredExpenses.map((exp) => {
                    const isSelected = activeExpense?.id === exp.id;
                    const catColor = getCategoryColor(exp.category);

                    return (
                      <div
                        key={exp.id}
                        onClick={() => {
                          setActiveExpense(exp);
                          setClickedCoordinates(null);
                        }}
                        className={`p-4 cursor-pointer transition-all duration-200 flex space-x-3 text-left relative ${
                          isSelected 
                            ? 'bg-slate-50/90 border-l-4 border-emerald-500' 
                            : 'hover:bg-slate-50 border-l-4 border-transparent'
                        }`}
                      >
                        {/* Bullet Marker Badge */}
                        <div 
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 shadow-sm" 
                          style={{ backgroundColor: catColor }}
                        />

                        {/* Middle textual area */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <h4 className={`text-xs font-sans md:text-sm font-semibold text-slate-800 truncate ${isSelected ? 'text-emerald-950 font-bold' : ''}`}>
                              {exp.title}
                            </h4>
                            <span className="font-mono text-xs font-bold text-slate-950 shrink-0 bg-slate-100 px-1.5 py-0.5 rounded ml-1">
                              ${exp.amount.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-1">
                            <span className="capitalize font-mono font-bold tracking-wide" style={{ color: catColor }}>
                              {exp.category}
                            </span>
                            <span>&bull;</span>
                            <span className="flex items-center font-mono">
                              <Calendar className="w-3 h-3 mr-0.5 shrink-0 text-slate-400" />
                              {exp.date}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-400 flex items-center mt-0.5 truncate">
                            <MapPin className="w-3 h-3 mr-0.5 shrink-0 text-slate-400" />
                            <span className="truncate">{exp.placeName}</span>
                          </p>

                          {exp.notes && isSelected && (
                            <p className="text-[11px] text-slate-600 bg-emerald-50/50 p-2 rounded-lg mt-2 italic border border-emerald-100/50 leading-relaxed">
                              "{exp.notes}"
                            </p>
                          )}
                        </div>

                        {/* Right Chevron & Trash combo */}
                        <div className="flex flex-col items-center justify-between shrink-0 pl-1">
                          <button
                            onClick={(e) => handleDeleteExpense(exp.id, e)}
                            className="p-1 text-slate-350 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Remove transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <ChevronRight className={`w-4 h-4 text-slate-300 transition-transform ${isSelected ? 'translate-x-0.5 text-emerald-600' : ''}`} />
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

              {/* Total counter info footer */}
              <div className="p-3.5 bg-slate-50 border-t border-slate-100 text-[10px] font-mono text-slate-500 flex justify-between items-center sm:px-4">
                <span>Displaying {filteredExpenses.length} transactions</span>
                <span className="font-bold text-slate-700">Mogadishu, BA/Somalia</span>
              </div>

            </div>

          </section>

          {/* RIGHT COLUMN: COCKPIT DUO VIEWER - MAP + STREET PANORAMA (8 COLS) */}
          <section className="lg:col-span-8 flex flex-col space-y-4 min-w-0" id="google-streets-viewer">
            
            {/* Interactive map widget (Top pane) */}
            <div className="h-[360px] md:h-[400px] shrink-0">
              {isSimulated ? (
                <SimulatedMapContainer
                  expenses={expenses}
                  activeExpense={activeExpense}
                  onSelectExpense={(exp) => {
                    setActiveExpense(exp);
                    setClickedCoordinates(null);
                  }}
                  onMapClickAdd={handleMapClickAdd}
                />
              ) : (
                <MapContainer
                  expenses={expenses}
                  activeExpense={activeExpense}
                  onSelectExpense={(exp) => {
                    setActiveExpense(exp);
                    setClickedCoordinates(null);
                  }}
                  onMapClickAdd={handleMapClickAdd}
                />
              )}
            </div>

            {/* Google Streets Panorama viewer (Bottom pane) */}
            <div className="h-[320px] md:h-[350px] shrink-0">
              {activeExpense ? (
                isSimulated ? (
                  <SimulatedStreetViewPanel
                    location={activeExpense.location}
                    placeName={activeExpense.placeName}
                  />
                ) : (
                  <StreetViewPanel
                    location={activeExpense.location}
                    placeName={activeExpense.placeName}
                  />
                )
              ) : (
                <div className="bg-slate-900 text-slate-400 rounded-2xl flex flex-col items-center justify-center p-8 h-full text-center border border-slate-800 shadow-md">
                  <MapIcon className="w-10 h-10 text-slate-600 mb-2 animate-pulse" />
                  <p className="text-xs font-mono">Select a travel expense to open the Google Street view scan</p>
                </div>
              )}
            </div>

          </section>

        </main>

        {/* MODAL FORM FOR NEW EXPENSE CREATION */}
        {showAddForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in" id="add-expense-modal">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden relative">
              <ExpenseForm
                onAddExpense={handleAddExpense}
                clickedCoordinates={clickedCoordinates}
                onClearCoordinates={() => setClickedCoordinates(null)}
                onClose={() => setShowAddForm(false)}
              />
            </div>
          </div>
        )}

        {/* Humbler footer banner */}
        <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 px-4 text-center text-xs mt-auto font-sans leading-relaxed">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-semibold text-slate-300">
              Mogadishu Vacation Expense Tracker
            </span>
            <div className="flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-mono text-[10px] text-slate-400">
                Somalia Street Map Suite v2026.05
              </span>
            </div>
          </div>
        </footer>

      </div>
    </ConditionalProvider>
  );
}
