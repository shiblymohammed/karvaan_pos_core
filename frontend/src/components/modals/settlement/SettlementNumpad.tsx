import React from 'react';
import { Delete } from 'lucide-react';
import type { PaymentMethod } from '../SettlementModal';

interface SettlementNumpadProps {
  activeMethod: PaymentMethod;
  numpadInput: string;
  onKey: (val: string) => void;
}

export const SettlementNumpad: React.FC<SettlementNumpadProps> = ({
  activeMethod,
  numpadInput,
  onKey,
}) => (
  <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-3 space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
    <div className="flex items-center justify-between px-1">
      <span className="text-[11px] font-bold text-slate-500">
        Enter amount for <strong className="text-slate-800">{activeMethod}</strong>:
      </span>
      <div className="flex items-center gap-2">
        <span className="text-base font-black text-slate-900 tabular-nums bg-white px-3 py-1 rounded-lg border border-slate-200">
          ₹{numpadInput || '0'}
        </span>
        {numpadInput && (
          <button
            type="button"
            onClick={() => onKey('C')}
            className="text-xs font-bold text-slate-400 hover:text-rose-600 px-1 py-0.5 rounded cursor-pointer"
            title="Clear amount"
          >
            Clear
          </button>
        )}
      </div>
    </div>

    <div className="grid grid-cols-3 gap-1.5">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'DEL'].map((btn) => (
        <button
          key={btn}
          type="button"
          onClick={() => onKey(btn)}
          className={`h-11 rounded-xl font-black text-base shadow-2xs transition-all active:scale-95 flex items-center justify-center border cursor-pointer ${
            btn === 'DEL'
              ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'
              : btn === '.'
                ? 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200 font-black'
                : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'
          }`}
        >
          {btn === 'DEL' ? <Delete className="h-4 w-4" /> : btn}
        </button>
      ))}
    </div>
  </div>
);
