import React from 'react';
import { RefreshCw, Save, X } from 'lucide-react';

interface ManageOwnerModalProps {
  open: boolean;
  owner: any | null;
  formData: any;
  isSaving: boolean;
  onChange: (data: any) => void;
  onClose: () => void;
  onSave: () => void;
}

export const ManageOwnerModal: React.FC<ManageOwnerModalProps> = ({
  open, owner, formData, isSaving, onChange, onClose, onSave
}) => {
  if (!open || !owner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden flex flex-col border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h3 className="font-black text-slate-800 text-lg">Edit Platform Owner</h3>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{owner.name}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition-colors border border-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 bg-white">
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1.5">Owner Name</label>
              <input type="text" value={formData.name || ''} onChange={e => onChange({ ...formData, name: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1.5">Username</label>
              <input type="text" value={formData.username || ''} onChange={e => onChange({ ...formData, username: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1.5">New Password (Optional)</label>
              <input type="password" placeholder="Leave blank to keep current" value={formData.password || ''} onChange={e => onChange({ ...formData, password: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1.5">Account Status</label>
              <select value={formData.isActive ? 'active' : 'suspended'} onChange={e => onChange({ ...formData, isActive: e.target.value === 'active' })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all">
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-slate-100 bg-slate-50 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl transition-colors border border-slate-200">Cancel</button>
          <button disabled={isSaving} onClick={onSave} className="flex-1 py-3 bg-[#b5ef85] hover:bg-[#a2db74] disabled:opacity-70 disabled:cursor-not-allowed text-[#0d212b] font-black rounded-xl transition-colors border border-[#b5ef85]/50 flex items-center justify-center gap-2">
            {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSaving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
};
