import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';

interface ManageSubscriptionModalProps {
  open: boolean;
  restaurant: any | null;
  onChange: (restaurant: any) => void;
  onClose: () => void;
  onSave: () => void;
}

export const ManageSubscriptionModal: React.FC<ManageSubscriptionModalProps> = ({
  open,
  restaurant,
  onChange,
  onClose,
  onSave,
}) => {
  if (!open || !restaurant) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white/95 backdrop-blur-3xl border border-white w-full max-w-xl rounded-[24px] sm:rounded-[32px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] flex flex-col"
      >
        <div className="p-4 sm:p-6 border-b border-slate-200/60 flex justify-between items-center bg-white/50">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">Manage Subscription</h3>
            <p className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5 sm:mt-1">{restaurant.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors bg-slate-50"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <div>
              <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
                Billing Plan
              </label>
              <select
                value={restaurant.subscriptionPlan}
                onChange={(e) => onChange({ ...restaurant, subscriptionPlan: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
              >
                <option value="TRIAL">Trial</option>
                <option value="MONTHLY">Monthly</option>
                <option value="YEARLY">Yearly</option>
                <option value="CUSTOM">Custom Pricing</option>
              </select>
            </div>
            <div>
              <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
                Price / Cycle (₹)
              </label>
              <input
                type="number"
                value={restaurant.subscriptionPrice}
                onChange={(e) => onChange({ ...restaurant, subscriptionPrice: parseFloat(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <div>
              <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
                Expiry / Due Date
              </label>
              <input
                type="date"
                value={restaurant.subscriptionExpiry}
                onChange={(e) => onChange({ ...restaurant, subscriptionExpiry: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
              />
            </div>
            <div>
              <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
                Status
              </label>
              <select
                value={restaurant.subscriptionStatus}
                onChange={(e) => onChange({ ...restaurant, subscriptionStatus: e.target.value })}
                className={`w-full border rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 transition-colors ${
                  restaurant.subscriptionStatus === 'ACTIVE'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 focus:ring-emerald-500/20'
                    : 'bg-rose-50 border-rose-200 text-rose-700 focus:ring-rose-500/20'
                }`}
              >
                <option value="ACTIVE" className="bg-white text-slate-800">🟢 Active</option>
                <option value="EXPIRED" className="bg-white text-slate-800">🔴 Expired</option>
                <option value="DISABLED" className="bg-white text-slate-800">⚫ Disabled</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 border-t border-slate-200/60 bg-slate-50/50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors text-xs sm:text-sm"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="px-5 py-2 sm:px-6 sm:py-2.5 bg-[#8cc63f] hover:bg-[#7ab036] text-[#0d212b] rounded-lg sm:rounded-xl font-black shadow-[0_4px_12px_rgba(140,198,63,0.3)] active:scale-95 transition-all text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2"
          >
            Save Changes <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
