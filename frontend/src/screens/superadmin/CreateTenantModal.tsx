import React from 'react';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';

interface CreateTenantModalProps {
  open: boolean;
  activeTab: 'RESTAURANTS' | 'OWNERS';
  owners: any[];
  formData: any;
  onChange: (data: any) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export const CreateTenantModal: React.FC<CreateTenantModalProps> = ({
  open, activeTab, owners, formData, onChange, onClose, onSubmit
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white/95 backdrop-blur-3xl border border-white w-full max-w-xl rounded-[24px] sm:rounded-[32px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] flex flex-col"
      >
        <div className="p-4 sm:p-6 border-b border-slate-200/60 flex justify-between items-center bg-white/50">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">Create {activeTab === 'RESTAURANTS' ? 'Restaurant' : 'Platform Owner'}</h3>
            <p className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5 sm:mt-1">Fill in the details below</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors bg-slate-50">
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          {activeTab === 'RESTAURANTS' ? (
            <>
              <div>
                <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Restaurant Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Karvaan Express"
                  value={formData.name || ''}
                  onChange={(e) => onChange({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
                />
              </div>
              <div>
                <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Assign to Owner *</label>
                <select
                  value={formData.ownerId || ''}
                  onChange={(e) => onChange({ ...formData, ownerId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
                >
                  {owners.length === 0 && <option value="">-- No Owners Exist --</option>}
                  {owners.map(o => <option key={o.id} value={o.id}>{o.name} ({o.username})</option>)}
                </select>
                {owners.length === 0 && <p className="text-rose-500 text-[10px] mt-1 font-bold ml-1">You must create an Owner first.</p>}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                <div>
                  <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Phone (Optional)</label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => onChange({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
                  />
                </div>
                <div>
                  <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">City / Address</label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => onChange({ ...formData, address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Owner Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={formData.name || ''}
                  onChange={(e) => onChange({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                <div>
                  <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Login Username *</label>
                  <input
                    type="text"
                    placeholder="john.owner"
                    value={formData.username || ''}
                    onChange={(e) => onChange({ ...formData, username: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
                  />
                </div>
                <div>
                  <label className="block text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Password *</label>
                  <input
                    type="text"
                    placeholder="Secret123"
                    value={formData.password || ''}
                    onChange={(e) => onChange({ ...formData, password: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#8cc63f]/30"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-4 sm:p-6 border-t border-slate-200/60 bg-slate-50/50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors text-xs sm:text-sm"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={activeTab === 'RESTAURANTS' ? (!formData.name || !formData.ownerId) : (!formData.name || !formData.username || !formData.password)}
            className="px-5 py-2 sm:px-6 sm:py-2.5 bg-[#8cc63f] hover:bg-[#7ab036] disabled:opacity-50 disabled:cursor-not-allowed text-[#0d212b] rounded-lg sm:rounded-xl font-black shadow-[0_4px_12px_rgba(140,198,63,0.3)] active:scale-95 transition-all text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2"
          >
            Create {activeTab === 'RESTAURANTS' ? 'Restaurant' : 'Owner'} <Plus className="h-3 w-3 sm:h-4 sm:w-4" strokeWidth={3} />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
