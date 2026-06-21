import React, { useState, useEffect } from 'react';
import { Expense, ExpenseCategory, LatLng } from '../types';
import { MOGADISHU_LANDMARKS } from '../data';
import { Tag, MapPin, DollarSign, Calendar, FileText, CheckCircle2, X } from 'lucide-react';

interface ExpenseFormProps {
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  clickedCoordinates: LatLng | null;
  onClearCoordinates: () => void;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: 'Food & Dining',
  lodging: 'Lodging & Hotel',
  transport: 'Transport & Ride',
  activities: 'Sightseeing & Action',
  shopping: 'Shopping & Bazaar',
  other: 'General & Other',
};

export default function ExpenseForm({
  onAddExpense,
  clickedCoordinates,
  onClearCoordinates,
  onClose
}: ExpenseFormProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [placeName, setPlaceName] = useState('');
  const [lat, setLat] = useState('2.0400');
  const [lng, setLng] = useState('45.3360');
  const [notes, setNotes] = useState('');

  // Handle auto-population from clicked map coordinates
  useEffect(() => {
    if (clickedCoordinates) {
      setLat(clickedCoordinates.lat.toFixed(5));
      setLng(clickedCoordinates.lng.toFixed(5));
      setPlaceName(`Pinned Spot (${clickedCoordinates.lat.toFixed(3)}, ${clickedCoordinates.lng.toFixed(3)})`);
    }
  }, [clickedCoordinates]);

  // Handle preset landmark selection
  const handleLandmarkSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (!selectedId) return;

    const landmark = MOGADISHU_LANDMARKS.find((m) => m.id === selectedId);
    if (landmark) {
      setTitle(`Visit to ${landmark.name}`);
      setCategory(landmark.recommendedCategory);
      setPlaceName(landmark.name);
      setLat(landmark.location.lat.toFixed(5));
      setLng(landmark.location.lng.toFixed(5));
      if (landmark.typicalCostUSD > 0) {
        setAmount(landmark.typicalCostUSD.toString());
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return;
    }

    onAddExpense({
      title: title.trim(),
      amount: parseFloat(amount),
      category,
      date,
      location: {
        lat: parseFloat(lat),
        lng: parseFloat(lng),
      },
      placeName: placeName.trim() || 'Mogadishu Local Spot',
      notes: notes.trim() || undefined,
    });

    // Reset Form Fields
    setTitle('');
    setAmount('');
    setCategory('food');
    setPlaceName('');
    setNotes('');
    onClearCoordinates();
    onClose();
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden" id="expense-form-root">
      {/* Form header */}
      <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
        <div>
          <h3 className="font-sans font-semibold text-base text-white">Log Travel Expense</h3>
          <p className="text-xs text-slate-400 mt-0.5">Track your spending in Mogadishu</p>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors duration-150 p-1 bg-slate-800 rounded-full"
          aria-label="Close panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        {/* Preset selector */}
        <div>
          <label className="block text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
            Quick Preset Landmark
          </label>
          <select
            onChange={handleLandmarkSelect}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-sans outline-none"
            defaultValue=""
          >
            <option value="">-- Choose standard landmark to prefill --</option>
            {MOGADISHU_LANDMARKS.map((landmark) => (
              <option key={landmark.id} value={landmark.id}>
                {landmark.name} ({CATEGORY_LABELS[landmark.recommendedCategory]})
              </option>
            ))}
          </select>
        </div>

        {/* Expense Title */}
        <div>
          <label className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center">
            <Tag className="w-3.5 h-3.5 text-emerald-600 mr-1" />
            What did you pay for? *
          </label>
          <input
            type="text"
            required
            placeholder="e.g., Seafood Lunch, Bajab ride, Beach house..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>

        {/* Amount & Date */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600 mr-0.5" />
              Amount (USD) *
            </label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center">
              <Calendar className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono"
            />
          </div>
        </div>

        {/* Category selector */}
        <div>
          <label className="block text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
            Category
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(CATEGORY_LABELS) as ExpenseCategory[]).map((cat) => (
              <label
                key={cat}
                className={`flex items-center px-3 py-2 border rounded-lg cursor-pointer text-xs transition-all duration-150 ${
                  category === cat
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="category_form"
                  value={cat}
                  checked={category === cat}
                  onChange={() => setCategory(cat)}
                  className="sr-only"
                />
                {CATEGORY_LABELS[cat]}
              </label>
            ))}
          </div>
        </div>

        {/* Place Name */}
        <div>
          <label className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 mr-1" />
            Place Name / Location Address
          </label>
          <input
            type="text"
            placeholder="e.g. Lido Seafood restaurant, Hamar Weyne District"
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>

        {/* Coordinates Details (Editable) */}
        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
          <div>
            <label className="block text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Latitude
            </label>
            <input
              type="number"
              step="0.00001"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="w-full px-2 py-1 text-xs bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-slate-600"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Longitude
            </label>
            <input
              type="number"
              step="0.00001"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="w-full px-2 py-1 text-xs bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-slate-600"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center">
            <FileText className="w-3.5 h-3.5 text-emerald-600 mr-1" />
            Notes (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="Add personal description or memories..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-emerald-650 hover:bg-emerald-700 text-white font-sans font-medium py-2.5 px-4 rounded-xl shadow-sm transition-colors duration-150 flex items-center justify-center space-x-2 text-sm mt-2"
        >
          <CheckCircle2 className="w-4 h-4 text-white" />
          <span>Save Mogadishu Expense</span>
        </button>
      </form>
    </div>
  );
}
