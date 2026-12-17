import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAddonStore } from '../../../store/useAddonStore';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { Button, Input, Select, SettingsHeader, SettingsSection } from './SettingsPrimitives';

export const PosConfigTab: React.FC = () => {
  const store = useSettingsStore();
  const { addons, addAddon, deleteAddon } = useAddonStore();

  const [newNote, setNewNote] = useState({ label: '', icon: '' });
  const [newDiscount, setNewDiscount] = useState({ label: '', amount: '', type: 'PERCENTAGE' as 'PERCENTAGE' | 'FLAT' });
  const [newAddon, setNewAddon] = useState({ name: '', price: '' });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <SettingsHeader title="POS Configuration" description="Manage quick notes, discounts, and paid add-ons." />

      <h2 className="text-[16px] font-bold text-slate-900 mb-4 px-1">Quick Notes</h2>
      <SettingsSection>
        <div className="p-4 border-b border-white/40 bg-white/40 flex gap-3">
          <Input type="text" placeholder="Icon (e.g. 🌶️)" value={newNote.icon} onChange={e => setNewNote({ ...newNote, icon: e.target.value })} className="w-24 text-center" />
          <Input type="text" placeholder="Label (e.g. Extra Spicy)" value={newNote.label} onChange={e => setNewNote({ ...newNote, label: e.target.value })} className="flex-1" />
          <Button onClick={() => { if (newNote.label) { store.addNote(newNote); setNewNote({ label: '', icon: '' }); } }}>Add Note</Button>
        </div>
        <div className="divide-y divide-white/40 max-h-[300px] overflow-y-auto">
          {store.notes.length === 0 ? (
            <div className="p-8 text-center text-[14px] text-slate-500 font-medium">No quick notes added.</div>
          ) : (
            store.notes.map(n => (
              <div key={n.id} className="flex items-center justify-between p-4 hover:bg-white/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-[22px] w-8 text-center">{n.icon}</span>
                  <span className="text-[14px] font-bold text-slate-900">{n.label}</span>
                </div>
                <Button variant="ghost" className="!p-2 text-slate-400 hover:text-rose-500" onClick={() => store.deleteNote(n.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))
          )}
        </div>
      </SettingsSection>

      <h2 className="text-[16px] font-bold text-slate-900 mb-4 px-1">Predefined Discounts</h2>
      <SettingsSection>
        <div className="p-4 border-b border-white/40 bg-white/40 flex gap-3">
          <Select value={newDiscount.type} onChange={e => setNewDiscount({ ...newDiscount, type: e.target.value as any })} className="w-32">
            <option value="PERCENTAGE">% Off</option><option value="FLAT">Flat ₹</option>
          </Select>
          <Input type="number" placeholder="Amt" value={newDiscount.amount} onChange={e => setNewDiscount({ ...newDiscount, amount: e.target.value })} className="w-24" />
          <Input type="text" placeholder="Label" value={newDiscount.label} onChange={e => setNewDiscount({ ...newDiscount, label: e.target.value })} className="flex-1" />
          <Button onClick={() => { if (newDiscount.label && newDiscount.amount) { store.addDiscount({ label: newDiscount.label, amount: Number(newDiscount.amount), type: newDiscount.type }); setNewDiscount({ label: '', amount: '', type: 'PERCENTAGE' }); } }}>Add</Button>
        </div>
        <div className="divide-y divide-white/40 max-h-[300px] overflow-y-auto">
          {store.discounts.length === 0 ? (
            <div className="p-8 text-center text-[14px] text-slate-500 font-medium">No discounts added.</div>
          ) : (
            store.discounts.map(d => (
              <div key={d.id} className="flex items-center justify-between p-4 hover:bg-white/40 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/50 border border-white/60 flex items-center justify-center font-bold text-[15px] text-[#8cc63f] shadow-sm">
                    {d.type === 'PERCENTAGE' ? '%' : '₹'}
                  </div>
                  <div>
                    <h4 className="font-bold text-[14px] text-slate-900">{d.label}</h4>
                    <p className="text-[13px] text-slate-500">{d.type === 'PERCENTAGE' ? `${d.amount}%` : `₹${d.amount}`} Off</p>
                  </div>
                </div>
                <Button variant="ghost" className="!p-2 text-slate-400 hover:text-rose-500" onClick={() => store.deleteDiscount(d.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))
          )}
        </div>
      </SettingsSection>

      <h2 className="text-[16px] font-bold text-slate-900 mb-4 px-1">Paid Add-ons</h2>
      <SettingsSection>
        <div className="p-4 border-b border-white/40 bg-white/40 flex gap-3">
          <Input type="text" placeholder="Add-on Name" value={newAddon.name} onChange={e => setNewAddon({ ...newAddon, name: e.target.value })} className="flex-1" />
          <Input type="number" placeholder="₹ Price" value={newAddon.price} onChange={e => setNewAddon({ ...newAddon, price: e.target.value })} className="w-32" />
          <Button onClick={() => { if (newAddon.name && newAddon.price) { addAddon({ name: newAddon.name, price: Number(newAddon.price), isActive: true }); setNewAddon({ name: '', price: '' }); } }}>Add Item</Button>
        </div>
        <div className="divide-y divide-white/40 max-h-[300px] overflow-y-auto">
          {addons.length === 0 ? (
            <div className="p-8 text-center text-[14px] text-slate-500 font-medium">No add-ons added.</div>
          ) : (
            addons.map(a => (
              <div key={a.id} className="flex items-center justify-between p-4 hover:bg-white/40 transition-colors">
                <div>
                  <h4 className="font-bold text-[14px] text-slate-900">{a.name}</h4>
                  <p className="text-[13px] text-[#8cc63f] font-bold">+₹{a.price}</p>
                </div>
                <Button variant="ghost" className="!p-2 text-slate-400 hover:text-rose-500" onClick={() => deleteAddon(a.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))
          )}
        </div>
      </SettingsSection>
    </div>
  );
};
