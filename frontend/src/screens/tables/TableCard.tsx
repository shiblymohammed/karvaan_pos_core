import React from 'react';
import { ArrowRightLeft, ChevronRight, Clock, Settings, User, Users } from 'lucide-react';
import { DiningTable } from '../../store/useTableStore';
import { STATUS_CONFIG } from './tableStatusConfig';

interface TableCardProps {
  table: DiningTable;
  waiterName?: string;
  onSelect: () => void;
  onManage: (e: React.MouseEvent) => void;
  tables: DiningTable[];
}

export const TableCard: React.FC<TableCardProps> = React.memo(({ table, waiterName, onSelect, onManage, tables }) => {
  const cfg = STATUS_CONFIG[table.status];
  const isAvailable = table.status === 'AVAILABLE';

  return (
    <button
      onClick={onSelect}
      className={`
        relative w-full text-left rounded-[24px] sm:rounded-[32px] overflow-hidden
        transition-all duration-300 active:scale-95 cursor-pointer select-none touch-manipulation
        shadow-sm hover:shadow-2xl hover:-translate-y-1.5 group
        flex flex-col border
        ${isAvailable
          ? 'bg-white/70 backdrop-blur-2xl border-white/80 text-slate-800'
          : `bg-gradient-to-br ${cfg.gradient} border-white/20 text-white shadow-xl shadow-${cfg.color}-500/20`}
      `}
    >
      {!isAvailable && (
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent opacity-60 pointer-events-none" />
      )}

      <div className="relative z-10 p-3 sm:p-4 flex flex-col h-full justify-between min-h-[110px] sm:min-h-[130px] w-full">
        <div className="flex justify-between items-start w-full">
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className={`text-2xl sm:text-3xl font-black tracking-tight leading-none drop-shadow-sm ${isAvailable ? 'text-slate-800' : 'text-white'}`}>
              T{table.number}
            </div>
            {cfg.pulse && (
              <div className="relative w-2 h-2 sm:w-2.5 sm:h-2.5 mb-2 shrink-0">
                <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-60" />
                <span className="absolute inset-0 rounded-full bg-white shadow-sm" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className={`flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-1 rounded-full border ${isAvailable ? 'bg-white/80 border-slate-200 shadow-sm text-slate-600' : 'bg-black/10 border-white/20 text-white backdrop-blur-md'}`}>
              <Users className="h-3 w-3 shrink-0" />
              {table.capacity}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onManage(e); }}
              className={`p-1 rounded-full transition-colors flex-shrink-0 border ${
                isAvailable ? 'bg-white hover:bg-slate-100 text-slate-400 shadow-sm border-transparent' : 'bg-black/10 border-white/20 hover:bg-white/30 text-white backdrop-blur-md'
              }`}
            >
              <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-end mt-1 mb-auto">
          {isAvailable ? (
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-sm shrink-0" />
              <span className="text-xs sm:text-sm font-black text-emerald-600 tracking-wide uppercase truncate">Open</span>
            </div>
          ) : table.status === 'RESERVED' ? (
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span className="text-xs sm:text-sm font-black tracking-wide uppercase truncate">Reserved</span>
            </div>
          ) : table.mergedInto ? (
            <div className="flex flex-col w-full">
              <div className="flex items-center gap-1.5 mb-1 text-amber-500">
                <ArrowRightLeft className="h-4 w-4 shrink-0" />
                <span className="text-sm font-black tracking-wide truncate">Merged</span>
              </div>
              <span className="text-[10px] font-bold text-white/80 bg-black/20 px-2 py-1 rounded-lg w-fit">
                Part of T{tables.find(t => t.id === table.mergedInto)?.number || '??'}
              </span>
            </div>
          ) : (
            <div className="flex flex-col w-full">
              <span className="text-xl sm:text-2xl font-black leading-none mb-1 shadow-black/10 drop-shadow-sm truncate tracking-tight">
                ₹{(table.currentBill || 0).toLocaleString()}
              </span>
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 w-full">
                {table.seatedTime && (
                  <span className={`flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-lg border ${isAvailable ? 'bg-white/50 border-slate-200/50 text-slate-500' : 'bg-black/10 backdrop-blur-md border-white/10 text-white'}`}>
                    <Clock className="h-2.5 w-2.5 shrink-0 opacity-80" />
                    <span className="text-[9px] sm:text-[10px] font-black">
                      {(() => {
                        if (table.seatedTime === 'Just now') return 'Just now';
                        try {
                          const seated = new Date(table.seatedTime).getTime();
                          if (isNaN(seated)) return table.seatedTime;
                          const diffMinutes = Math.floor((Date.now() - seated) / 60000);
                          if (diffMinutes < 1) return 'Just now';
                          if (diffMinutes < 60) return `${diffMinutes}m`;
                          const hours = Math.floor(diffMinutes / 60);
                          const mins = diffMinutes % 60;
                          return `${hours}h ${mins}m`;
                        } catch {
                          return table.seatedTime;
                        }
                      })()}
                    </span>
                  </span>
                )}
                {waiterName && (
                  <span className={`flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-lg border max-w-full ${isAvailable ? 'bg-white/50 border-slate-200/50 text-slate-500' : 'bg-black/10 backdrop-blur-md border-white/10 text-white'}`}>
                    <User className="h-2.5 w-2.5 shrink-0 opacity-80" />
                    <span className="text-[9px] sm:text-[10px] font-black truncate max-w-[60px] sm:max-w-[80px]">{waiterName}</span>
                  </span>
                )}
              </div>
              {table.mergedWith && table.mergedWith.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {table.mergedWith.map(mId => (
                    <span key={mId} className="text-[9px] font-black bg-amber-500/90 border border-amber-400 text-white px-1.5 py-0.5 rounded shadow-sm">
                      + Merged
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className={`mt-2 pt-2 border-t flex flex-wrap items-center justify-between gap-1 w-full ${isAvailable ? 'border-slate-200/60 text-slate-500' : 'border-white/20 text-white/90'}`}>
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider truncate min-w-[40px]">
            {cfg.label}
          </span>
          <span className="flex items-center gap-0.5 text-[9px] sm:text-[10px] font-black group-hover:translate-x-1 transition-transform shrink-0">
            <span className="truncate max-w-[70px] sm:max-w-none">{cfg.actionLabel}</span>
            <ChevronRight className="h-2.5 w-2.5 shrink-0" />
          </span>
        </div>
      </div>
    </button>
  );
});
