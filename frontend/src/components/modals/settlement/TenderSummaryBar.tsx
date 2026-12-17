import React from 'react';
import { Coins, Split } from 'lucide-react';
import type { PaymentMethod } from '../SettlementModal';

interface TenderSummaryBarProps {
  totalTendered: number;
  changeDue: number;
  remaining: number;
  activeMethod: PaymentMethod;
  showNumpad: boolean;
  onFillRemaining: () => void;
  onToggleNumpad: () => void;
}

export const TenderSummaryBar: React.FC<TenderSummaryBarProps> = ({
  totalTendered,
  changeDue,
  remaining,
  activeMethod,
  showNumpad,
  onFillRemaining,
  onToggleNumpad,
}) => (
  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-2">
    <div className="flex items-center gap-4">
      <div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tendered</span>
        <span className="text-base sm:text-lg font-black text-slate-800 tabular-nums">
          ₹{totalTendered.toFixed(2)}
        </span>
      </div>

      {changeDue > 0 && (
        <div className="border-l border-slate-200 pl-4 animate-in fade-in duration-200">
          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider flex items-center gap-1">
            <Coins className="w-3 h-3" /> Return Change
          </span>
          <span className="text-base sm:text-lg font-black text-emerald-600 tabular-nums">
            ₹{changeDue.toFixed(2)}
          </span>
        </div>
      )}

      {remaining > 0 && (
        <div className="border-l border-slate-200 pl-4 animate-in fade-in duration-200 flex items-center gap-2">
          <div>
            <span className="text-[10px] font-black text-amber-600 uppercase tracking-wider block">Remaining</span>
            <span className="text-base sm:text-lg font-black text-amber-600 tabular-nums">
              ₹{remaining.toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={onFillRemaining}
            className="text-[11px] font-black bg-amber-500 hover:bg-amber-600 active:scale-95 text-white px-2.5 py-1 rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1 shrink-0"
            title={`Add remaining ₹${remaining.toFixed(2)} to ${activeMethod}`}
          >
            <span>+ Fill to {activeMethod}</span>
          </button>
        </div>
      )}
    </div>

    <button
      type="button"
      onClick={onToggleNumpad}
      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
        showNumpad
          ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
      }`}
    >
      <Split className="w-3.5 h-3.5" />
      <span>{showNumpad ? 'Hide Numpad' : 'Custom / Split'}</span>
    </button>
  </div>
);
