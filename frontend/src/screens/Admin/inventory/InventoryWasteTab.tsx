import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { StockApprovalsPanel } from '../../../components/system/StockApprovalsPanel';
import { useAuthStore } from '../../../store/useAuthStore';
import { useInventoryStore } from '../../../store/useInventoryStore';

export const InventoryWasteTab: React.FC = () => {
  const { wasteLogs } = useInventoryStore();
  const canReviewApprovals = useAuthStore(state => ['ADMIN', 'REST_ADMIN', 'MANAGER'].includes(state.currentUser?.role));
  const totalWasteLoss = wasteLogs.reduce((sum, w) => sum + (w.costLoss || 0), 0);

  return (
    <div className="bg-white/70 backdrop-blur-xl p-5 sm:p-7 rounded-[32px] border border-white/60 shadow-xl flex flex-col gap-6 lg:gap-8">
      {canReviewApprovals && <StockApprovalsPanel />}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-slate-200/60 pb-6">
        <div>
          <span className="text-[10px] font-black uppercase text-rose-500 tracking-widest bg-rose-100/50 px-2.5 py-1 rounded-lg inline-block mb-3">Financial Loss & Shrinkage Control</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">Spoilage & Waste Audit Logs</h2>
          <p className="text-xs text-slate-500 mt-2 font-medium">Log dropped, burnt, or expired food to maintain accurate stock valuation and identify training gaps.</p>
        </div>

        <div className="bg-white/90 px-6 py-4 rounded-2xl border border-rose-200 shadow-sm text-right flex flex-col justify-center">
          <span className="text-[10px] font-extrabold text-slate-400 block uppercase tracking-widest mb-0.5">Known Loss · Latest 500 Records</span>
          <span className="text-2xl sm:text-3xl font-black text-rose-500 tracking-tighter">₹{totalWasteLoss.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</span>
        </div>
      </div>

      <div className="bg-white/60 p-2 sm:p-6 rounded-[24px] border border-white/80 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-2">
          {wasteLogs.length === 0 ? (
            <div className="col-span-full py-12 text-center bg-white/50 rounded-2xl border-2 border-dashed border-slate-300/60 shadow-inner">
              <ShieldAlert className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-black text-slate-800">No spoilage recorded yet!</p>
              <p className="text-xs font-bold text-slate-400 mt-1">Excellent kitchen discipline. 🌟</p>
            </div>
          ) : (
            wasteLogs.map((log) => (
              <div key={log.id} className="p-4 rounded-[20px] bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span className="font-black text-slate-800 text-sm">{log.ingredientName}</span>
                    <span className="text-[10px] font-bold text-slate-400 mt-0.5">{log.timestamp}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider bg-rose-100 text-rose-600 border border-rose-200 shadow-sm">
                    {log.reason}
                  </span>
                </div>

                <div className="flex items-end justify-between border-t border-slate-100 pt-3 mt-auto">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Wasted</span>
                    <span className="font-black text-rose-500 text-lg">{log.quantity} <span className="text-xs font-bold text-rose-400/70">{log.unit}</span></span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Loss</span>
                    <span className="font-black text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100">{log.costLoss === null ? 'Cost not recorded' : `-₹${log.costLoss.toFixed(1)}`}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
