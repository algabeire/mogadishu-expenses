import { Expense, ExpenseCategory } from '../types';
import { getCategoryColor } from './MapContainer';
import { CreditCard, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

interface StatsDashboardProps {
  expenses: Expense[];
}

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: 'Food & Dining',
  lodging: 'Lodging & Hotel',
  transport: 'Transport & Ride',
  activities: 'Sightseeing & Action',
  shopping: 'Shopping & Bazaar',
  other: 'General & Other',
};

export default function StatsDashboard({ expenses }: StatsDashboardProps) {
  // 1. Calculate General Metrics
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Group by Category
  const categoryTotals: Record<ExpenseCategory, number> = {
    food: 0,
    lodging: 0,
    transport: 0,
    activities: 0,
    shopping: 0,
    other: 0,
  };

  expenses.forEach((exp) => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
  });

  // Calculate percentages
  const categoryData = (Object.keys(categoryTotals) as ExpenseCategory[])
    .map((cat) => ({
      category: cat,
      label: CATEGORY_LABELS[cat],
      amount: categoryTotals[cat],
      color: getCategoryColor(cat),
      percentage: totalSpent > 0 ? (categoryTotals[cat] / totalSpent) * 100 : 0,
    }))
    .filter((d) => d.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  // Group by Date for a spending timeline (last 6 unique days)
  const dateTotals: Record<string, number> = {};
  expenses.forEach((exp) => {
    dateTotals[exp.date] = (dateTotals[exp.date] || 0) + exp.amount;
  });

  const timelineData = Object.keys(dateTotals)
    .map((dateStr) => ({
      date: dateStr,
      // Format to short date like "May 25"
      shortDate: (() => {
        try {
          const parts = dateStr.split('-');
          if (parts.length === 3) {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const mIdx = parseInt(parts[1], 10) - 1;
            return `${months[mIdx] || parts[1]} ${parseInt(parts[2], 10)}`;
          }
          return dateStr;
        } catch {
          return dateStr;
        }
      })(),
      amount: dateTotals[dateStr],
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-5); // keep latest 5 days of trip

  // SVG Donut Math calculations
  const r = 38;
  const circ = 2 * Math.PI * r; // ~238.76
  let accumulatedPercent = 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="stats-dashboard-wrap">
      {/* Visual Metric Card 1: Cumulative Budget */}
      <div className="bg-gradient-to-br from-emerald-900 to-teal-950 p-5 rounded-2xl shadow-sm text-white flex flex-col justify-between relative overflow-hidden group">
        <div className="absolute right-[-20px] bottom-[-20px] w-36 h-36 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all duration-300"></div>
        <div className="flex items-center justify-between z-10">
          <div>
            <p className="text-xs font-mono tracking-wider text-emerald-300 uppercase">Trip Cumulative Total</p>
            <h3 className="text-3xl font-sans font-bold tracking-tight text-white mt-1">
              ${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="p-3 bg-emerald-800/40 border border-emerald-700/40 rounded-xl">
            <CreditCard className="w-5 h-5 text-emerald-300" />
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-emerald-800/50 flex justify-between text-xs text-emerald-200 z-10">
          <span>Active Log Duration</span>
          <span className="font-mono font-bold bg-emerald-800/40 px-2 py-0.5 rounded text-white">
            {Object.keys(dateTotals).length || 1} Days Active
          </span>
        </div>
      </div>

      {/* Visual Metric Card 2: Interactive SVG Donut Chart */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
        <div>
          <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider block">
            Category Breakdown
          </span>
          <h4 className="text-sm font-sans font-semibold text-slate-800 mt-0.5">Where Budget is Placed</h4>
        </div>

        {totalSpent === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-slate-400">
            <AlertCircle className="w-5 h-5 text-slate-300 mb-1" />
            <p className="text-xs">No logged entries to display.</p>
          </div>
        ) : (
          <div className="flex items-center space-x-4 py-2">
            {/* SVG Donut */}
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={r}
                  fill="transparent"
                  stroke="#f1f5f9"
                  strokeWidth="11"
                />
                {categoryData.map((d) => {
                  const strokeOffset = circ - (circ * d.percentage) / 100;
                  const rotationOffset = (accumulatedPercent * 360) / 100;
                  accumulatedPercent += d.percentage;

                  return (
                    <circle
                      key={d.category}
                      cx="50"
                      cy="50"
                      r={r}
                      fill="transparent"
                      stroke={d.color}
                      strokeWidth="11"
                      strokeDasharray={circ}
                      strokeDashoffset={strokeOffset}
                      className="transition-all duration-300 origin-center"
                      style={{
                        transform: `rotate(${rotationOffset}deg)`,
                      }}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase font-mono font-semibold text-slate-400">Total</span>
                <span className="text-xs font-mono font-bold text-slate-800">${Math.round(totalSpent)}</span>
              </div>
            </div>

            {/* Legend list */}
            <div className="flex-1 space-y-1.5 overflow-hidden">
              {categoryData.slice(0, 4).map((d) => (
                <div key={d.category} className="flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }}></span>
                    <span className="truncate font-sans font-medium text-slate-700">{d.label}</span>
                  </div>
                  <span className="font-mono text-slate-500 shrink-0">({Math.round(d.percentage)}%)</span>
                </div>
              ))}
              {categoryData.length > 4 && (
                <div className="text-[10px] text-slate-400 italic font-mono text-right">
                  + {categoryData.length - 4} more categories
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Visual Metric Card 3: Daily Timeline Cost (Bar Chart) */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between md:col-span-2 lg:col-span-1">
        <div>
          <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider block">
            Trip Cost Timeline
          </span>
          <h4 className="text-sm font-sans font-semibold text-slate-800 mt-0.5">Daily Expenses Run Rate</h4>
        </div>

        {timelineData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-slate-400">
            <Calendar className="w-5 h-5 text-slate-300 mb-1" />
            <p className="text-xs">Timeline requires logged days</p>
          </div>
        ) : (
          <div className="flex items-end justify-between h-20 pt-4 px-2 space-x-2">
            {(() => {
              const maxVal = Math.max(...timelineData.map((t) => t.amount), 50);
              return timelineData.map((d) => {
                const heightPercent = Math.max((d.amount / maxVal) * 100, 10);
                return (
                  <div key={d.date} className="flex flex-col items-center flex-1 group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute top-[-28px] bg-slate-900 text-white font-mono text-[9px] font-semibold py-0.5 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none whitespace-nowrap shadow-sm z-10 border border-slate-800">
                      ${d.amount.toFixed(0)}
                    </div>
                    {/* Painted bar */}
                    <div
                      className="w-full bg-emerald-100 hover:bg-emerald-500 rounded-t-md transition-colors duration-200"
                      style={{ height: `${heightPercent}%` }}
                    ></div>
                    {/* Label */}
                    <span className="text-[9px] font-mono font-medium text-slate-400 mt-1.5 truncate w-full text-center">
                      {d.shortDate}
                    </span>
                  </div>
                );
              });
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
