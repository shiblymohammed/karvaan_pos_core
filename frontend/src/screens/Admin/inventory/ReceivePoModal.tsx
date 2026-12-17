import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, ShoppingCart, X } from 'lucide-react';
import { Ingredient, useInventoryStore } from '../../../store/useInventoryStore';
import { toast } from '../../../store/useToastStore';

interface ReceivePoModalProps {
  ingredient: Ingredient | null;
  onClose: () => void;
}

export const ReceivePoModal: React.FC<ReceivePoModalProps> = ({ ingredient, onClose }) => {
  const addStockPO = useInventoryStore(s => s.addStockPO);
  const [poUnits, setPoUnits] = useState<number>(10);
  const [poCost, setPoCost] = useState<number>(0);
  const [poVendor, setPoVendor] = useState<string>('');
  const [poSaving, setPoSaving] = useState(false);

  useEffect(() => {
    if (ingredient) {
      setPoUnits(10);
      setPoCost(0);
      setPoVendor(ingredient.lastVendor || '');
    }
  }, [ingredient]);

  const submitPO = async () => {
    if (!ingredient || poSaving) return;
    setPoSaving(true);
    try {
      const result = await addStockPO(ingredient.id, poUnits, poCost === 0 ? undefined : poCost, poVendor);
      if (result.status === 'ERROR') throw new Error(result.message || 'Purchase was not recorded');
      if (result.status === 'OK') toast.success('Purchase confirmed and stock updated.');
      else toast.info('Purchase saved on this device. Stock awaits server confirmation.');
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Purchase was not recorded');
    } finally {
      setPoSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {ingredient && (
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
            className="relative w-full max-w-md bg-white rounded-[32px] border border-white/80 p-6 sm:p-8 space-y-6 shadow-[0_32px_80px_rgba(0,0,0,0.15)] z-10 max-h-[90vh] overflow-y-auto hide-scrollbar"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
                <div className="p-2 bg-violet-100 rounded-xl"><ShoppingCart className="h-5 w-5 text-violet-600" /></div> Vendor PO Intake
              </h3>
              <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-5">
              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Target Ingredient</label>
                <input
                  type="text"
                  disabled
                  value={ingredient.name}
                  className="w-full px-4 py-3.5 bg-slate-100/50 border border-slate-200 rounded-2xl text-slate-500 text-sm font-bold shadow-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">
                  Qty Received ({ingredient.purchaseUnit || 'units'})
                </label>
                <input
                  type="number"
                  value={poUnits === 0 ? '' : poUnits}
                  onChange={(e) => setPoUnits(e.target.value === '' ? 0 : Number(e.target.value))}
                  className="w-full px-4 py-3.5 bg-violet-50/30 border border-violet-200 rounded-2xl text-violet-900 text-lg font-black focus:bg-white focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 shadow-sm transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <div className="mt-2 flex items-center gap-2 pl-1">
                  <ArrowUpRight className="h-4 w-4 text-violet-500" />
                  <span className="text-[11px] font-bold text-slate-500">
                    Adds <span className="text-violet-600 font-black">+{(poUnits * (ingredient.conversionFactor || 1)).toLocaleString()}</span> {ingredient.unit} to cooking stock
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">1 {ingredient.purchaseUnit} = {ingredient.conversionFactor} {ingredient.unit}. Invoice cost is divided by all received base units.</p>
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Total Invoice Cost (₹)</label>
                <input
                  type="number"
                  value={poCost === 0 ? '' : poCost}
                  onChange={(e) => setPoCost(e.target.value === '' ? 0 : Number(e.target.value))}
                  placeholder="Optional (updates unit cost)"
                  className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-800 text-sm font-bold focus:bg-white focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-400/20 shadow-sm transition-all placeholder-slate-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 pl-1">Vendor / Supplier</label>
                <input
                  type="text"
                  value={poVendor}
                  onChange={(e) => setPoVendor(e.target.value)}
                  placeholder="e.g. Amul Direct, Local Mandi"
                  className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-800 text-sm font-bold focus:bg-white focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-400/20 shadow-sm transition-all placeholder-slate-400"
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
                onClick={submitPO}
                disabled={poSaving || !Number.isFinite(poUnits) || poUnits <= 0 || !Number.isFinite(poCost) || poCost < 0}
                className="flex-[2] py-3.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-500 text-white font-black text-sm rounded-2xl shadow-md shadow-violet-200 transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2 order-1 sm:order-2"
              >
                <CheckCircle2 className="h-4 w-4" /> {poSaving ? 'Confirming…' : 'Add to Stock'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
