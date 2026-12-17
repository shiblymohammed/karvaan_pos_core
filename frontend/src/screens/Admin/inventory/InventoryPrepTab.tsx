import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Sparkles, UtensilsCrossed } from 'lucide-react';
import CustomSelect from '../../../components/shared/CustomSelect';
import { useInventoryStore } from '../../../store/useInventoryStore';
import { useMenuStore } from '../../../store/useMenuStore';

export const InventoryPrepTab: React.FC = () => {
  const { ingredients, recipes } = useInventoryStore();
  const { products } = useMenuStore();

  const [prepProductId, setPrepProductId] = useState<string>(products[0]?.id || '1');
  const [prepBatchQty, setPrepBatchQty] = useState<number>(25);

  const selectedPrepProduct = products.find(p => p.id === prepProductId) || products[0];
  const selectedPrepRecipe = recipes.find(
    r => r.menuItemId === selectedPrepProduct?.id || r.menuItemName.toLowerCase() === selectedPrepProduct?.name.toLowerCase()
  );

  return (
    <div className="bg-white/70 backdrop-blur-xl p-5 sm:p-7 rounded-[32px] border border-white/60 shadow-xl flex flex-col gap-6 lg:gap-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-slate-200/60 pb-6">
        <div>
          <span className="text-[10px] font-black uppercase text-blue-600 tracking-widest bg-blue-100/50 px-2.5 py-1 rounded-lg inline-block mb-3">Recipe Quantity Calculator</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">Daily Prep & Batch Scaling Studio</h2>
          <p className="text-xs text-slate-500 mt-2 font-medium">Scale raw ingredient weights instantly for morning prep batches based on sales velocity.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="bg-white/90 px-4 py-3 sm:py-2.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Target Dish:</span>
            <div className="w-full sm:w-48">
              <CustomSelect
                value={prepProductId}
                onChange={(val) => setPrepProductId(val)}
                options={products.map((p) => ({ value: p.id, label: p.name }))}
              />
            </div>
          </div>

          <div className="bg-white/90 px-4 py-3 sm:py-2.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-2 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Target Portions:</span>
            <input
              type="number"
              value={prepBatchQty === 0 ? '' : prepBatchQty}
              onChange={(e) => setPrepBatchQty(e.target.value === '' ? 0 : Math.max(1, Number(e.target.value)))}
              className="w-16 bg-transparent text-sm sm:text-lg font-black text-emerald-600 outline-none text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 via-indigo-50/50 to-white/60 p-5 sm:p-6 rounded-[24px] border border-blue-100/60 shadow-inner flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <span className="p-3 bg-blue-600 shadow-md shadow-blue-300/50 text-white rounded-2xl flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
          <div>
            <h4 className="text-sm sm:text-base font-black text-slate-800 tracking-tight">Plan a recipe batch</h4>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-1">Choose the portions you plan to prepare. Quantities include the saved waste allowance. This estimate does not reserve or deduct stock.</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setPrepBatchQty(1)}
          className="w-full sm:w-auto px-5 py-3 sm:py-2.5 bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 text-white font-black text-[11px] rounded-[14px] transition-all cursor-pointer shrink-0 uppercase tracking-wider"
        >
          Reset to one portion
        </motion.button>
      </div>

      <div className="bg-white/60 p-2 sm:p-6 rounded-[24px] border border-white/80 shadow-sm overflow-hidden">
        <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-4 px-2">
          Raw Ingredients Required for <span className="text-emerald-600">{prepBatchQty} Portions</span> of {selectedPrepProduct?.name}
        </h3>

        {!selectedPrepRecipe || selectedPrepRecipe.ingredients.length === 0 ? (
          <div className="bg-white/80 p-10 rounded-2xl border border-dashed border-slate-300 text-center shadow-sm">
            <UtensilsCrossed className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-black text-slate-800">No Recipe Linked to this Product</p>
            <p className="text-xs font-bold text-slate-400 mt-1">Please link ingredients in the Recipe Costing Studio first.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-2">
            {selectedPrepRecipe.ingredients.map((ri) => {
              const ing = ingredients.find((i) => i.id === ri.ingredientId);
              if (!ing) return null;
              const wasteFactor = 1 + (ri.wasteFactorPercent || 0) / 100;
              const totalNeeded = ri.quantity * prepBatchQty * wasteFactor;
              const remaining = ing.currentStock - totalNeeded;
              const isShort = remaining < 0;
              const cost = totalNeeded * ing.costPerUnit;

              return (
                <div key={ri.ingredientId} className={`p-4 rounded-[20px] border shadow-sm flex flex-col gap-3 transition-colors ${isShort ? 'bg-rose-50/80 border-rose-200' : 'bg-white/80 border-slate-200/80 hover:bg-white'}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-800 text-sm">{ing.name}</span>
                      <span className="text-[10px] font-extrabold text-slate-400 mt-0.5">Stock: {ing.currentStock.toLocaleString()} {ing.unit}</span>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Req / Port</span>
                      <span className="text-slate-500 font-bold text-xs">{ri.quantity} {ing.unit}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-t border-slate-100 pt-3 mt-auto">
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Total Required</span>
                      <span className="font-black text-emerald-600 bg-emerald-50/50 px-2.5 py-1 rounded-lg text-lg border border-emerald-100 shadow-[inset_0_1px_2px_rgba(255,255,255,1)]">{totalNeeded.toFixed(1)} <span className="text-xs text-emerald-500/70">{ing.unit}</span></span>
                    </div>

                    <div className="flex flex-col items-start sm:items-end gap-1.5">
                      {isShort ? (
                        <span className="text-[10px] font-black text-rose-600 bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 uppercase tracking-wider inline-flex items-center gap-1 shadow-sm">
                          <AlertTriangle className="h-3 w-3" /> Short by {Math.abs(remaining).toFixed(1)} {ing.unit}
                        </span>
                      ) : (
                        <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 uppercase tracking-wider inline-flex items-center gap-1 shadow-sm">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> {remaining.toFixed(1)} {ing.unit} left
                        </span>
                      )}
                      <span className="text-[10px] font-extrabold text-slate-400 mt-1">Cost: ₹{cost.toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
