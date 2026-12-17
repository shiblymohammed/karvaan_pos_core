import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Plus, X } from 'lucide-react';
import CustomSelect from '../../../components/shared/CustomSelect';
import { Ingredient, useInventoryStore } from '../../../store/useInventoryStore';
import { toast } from '../../../store/useToastStore';

interface NewIngredientModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM = {
  name: '',
  category: 'DAIRY' as Ingredient['category'],
  currentStock: 0,
  reorderLevel: 0,
  unit: 'g' as Ingredient['unit'],
  purchaseUnit: 'kg' as Ingredient['purchaseUnit'],
  conversionFactor: 1000,
  costPerUnit: 0,
  lastVendor: ''
};

export const NewIngredientModal: React.FC<NewIngredientModalProps> = ({ open, onClose }) => {
  const addIngredient = useInventoryStore(s => s.addIngredient);
  const [newIngForm, setNewIngForm] = useState(INITIAL_FORM);

  const submitNewIngredient = () => {
    if (!newIngForm.name) return;
    if (!addIngredient(newIngForm)) {
      toast.error('Enter valid stock, cost, reorder level, and a positive purchase conversion.');
      return;
    }
    onClose();
    setNewIngForm(INITIAL_FORM);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-2xl bg-white rounded-[32px] border border-white/80 p-6 sm:p-8 space-y-6 shadow-[0_32px_80px_rgba(0,0,0,0.15)] z-10 max-h-[90vh] overflow-y-auto hide-scrollbar"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
                <div className="p-2 bg-emerald-100 rounded-xl"><Plus className="h-5 w-5 text-emerald-600" /></div> Create Master Ingredient
              </h3>
              <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Ingredient Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Extra Virgin Olive Oil"
                  value={newIngForm.name}
                  onChange={(e) => setNewIngForm({ ...newIngForm, name: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-800 text-sm font-bold focus:bg-white focus:outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/20 shadow-sm transition-all placeholder-slate-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Category</label>
                <CustomSelect
                  value={newIngForm.category}
                  onChange={(val) => setNewIngForm({ ...newIngForm, category: val as any })}
                  options={[
                    { value: 'DAIRY', label: 'DAIRY' },
                    { value: 'MEAT', label: 'MEAT' },
                    { value: 'PRODUCE', label: 'PRODUCE' },
                    { value: 'DRY_GOODS', label: 'DRY GOODS' },
                    { value: 'BEVERAGE', label: 'BEVERAGE' },
                    { value: 'SPICES', label: 'SPICES' },
                    { value: 'PACKAGING', label: 'PACKAGING' }
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Initial Stock</label>
                <input
                  type="number"
                  value={newIngForm.currentStock === 0 ? '' : newIngForm.currentStock}
                  onChange={(e) => setNewIngForm({ ...newIngForm, currentStock: e.target.value === '' ? 0 : Number(e.target.value) })}
                  className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-800 text-sm font-bold focus:bg-white focus:outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/20 shadow-sm transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Recipe Base Unit</label>
                <CustomSelect
                  value={newIngForm.unit}
                  onChange={val => setNewIngForm({ ...newIngForm, unit: val as any, purchaseUnit: val === 'g' ? 'kg' : val === 'ml' ? 'l' : 'pcs', conversionFactor: val === 'pcs' ? 1 : 1000 })}
                  options={[
                    { value: 'g', label: 'Grams (g)' },
                    { value: 'ml', label: 'Milliliters (ml)' },
                    { value: 'pcs', label: 'Pieces (pcs)' }
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Purchase Unit</label>
                <CustomSelect
                  value={newIngForm.purchaseUnit}
                  onChange={(val) => setNewIngForm({ ...newIngForm, purchaseUnit: val as any })}
                  options={[
                    { value: 'kg', label: 'Kilograms (kg)' },
                    { value: 'l', label: 'Liters (l)' },
                    { value: 'pack', label: 'Pack / Packet' },
                    { value: 'sack', label: 'Sack / Bag' },
                    { value: 'box', label: 'Box / Carton' }
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Conversion Factor</label>
                <input
                  type="number"
                  value={newIngForm.conversionFactor === 0 ? '' : newIngForm.conversionFactor}
                  onChange={(e) => setNewIngForm({ ...newIngForm, conversionFactor: e.target.value === '' ? 0 : Number(e.target.value) })}
                  className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-800 text-sm font-bold focus:bg-white focus:outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/20 shadow-sm transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  title="e.g. 1000 for 1kg = 1000g"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Cost per Base Unit (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newIngForm.costPerUnit === 0 ? '' : newIngForm.costPerUnit}
                  onChange={(e) => setNewIngForm({ ...newIngForm, costPerUnit: e.target.value === '' ? 0 : Number(e.target.value) })}
                  className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-800 text-sm font-bold focus:bg-white focus:outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/20 shadow-sm transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>

            <div className="pt-6 mt-2 flex flex-col sm:flex-row gap-3 border-t border-slate-100">
              <button
                onClick={onClose}
                className="flex-1 py-3.5 bg-white hover:bg-slate-50 text-slate-600 font-black text-sm rounded-2xl border border-slate-200 transition-colors cursor-pointer shadow-sm order-2 sm:order-1"
              >
                Cancel
              </button>
              <button
                onClick={submitNewIngredient}
                disabled={!newIngForm.name}
                className="flex-[2] py-3.5 bg-slate-800 hover:bg-slate-900 text-[#b5ef85] disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-500 font-black text-sm rounded-2xl shadow-md transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2 order-1 sm:order-2"
              >
                <CheckCircle2 className="h-4 w-4" /> Save Ingredient
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
