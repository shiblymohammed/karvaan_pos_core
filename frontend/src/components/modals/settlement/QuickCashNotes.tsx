import React from 'react';
import { Banknote, Check } from 'lucide-react';

interface QuickCashNotesProps {
  notes: number[];
  currentCash: number;
  totalAmount: number;
  onSelect: (amount: number) => void;
}

export const QuickCashNotes: React.FC<QuickCashNotesProps> = ({
  notes,
  currentCash,
  totalAmount,
  onSelect,
}) => (
  <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-3 space-y-2">
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1">
        <Banknote className="w-3.5 h-3.5" /> Quick Cash Notes
      </span>
      <span className="text-[10px] font-bold text-emerald-600">Tap note to tender</span>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {notes.map((amount) => {
        const isCurrent = currentCash === amount;
        return (
          <button
            key={amount}
            type="button"
            onClick={() => onSelect(amount)}
            className={`py-2 px-3 rounded-xl border font-black text-xs sm:text-sm tabular-nums transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1 ${
              isCurrent
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-800 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50'
            }`}
          >
            {amount === Math.ceil(totalAmount) ? 'Exact ' : ''}₹{amount}
            {isCurrent && <Check className="w-3.5 h-3.5 ml-0.5 stroke-[3]" />}
          </button>
        );
      })}
    </div>
  </div>
);
