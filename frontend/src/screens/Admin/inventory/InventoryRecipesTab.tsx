import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle, AlertTriangle, ArrowLeft, CheckCircle2,
  LayoutGrid, Plus, Trash2, UtensilsCrossed
} from 'lucide-react';
import CustomSelect from '../../../components/shared/CustomSelect';
import { useInventoryStore } from '../../../store/useInventoryStore';
import { useMenuStore } from '../../../store/useMenuStore';

export const InventoryRecipesTab: React.FC = () => {
  const {
    ingredients, recipes, saveRecipe,
    checkIs86d, getRecipeCost, getProfitMarginPercent
  } = useInventoryStore();
  const { products } = useMenuStore();

  const [selectedProductId, setSelectedProductId] = useState<string | null>(products[0]?.id || '1');
  const [recipeAddIngId, setRecipeAddIngId] = useState<string>('');
  const [recipeAddQty, setRecipeAddQty] = useState<number>(100);
  const [recipeAddWaste, setRecipeAddWaste] = useState<number>(5);

  const selectedProduct = products.find(p => p.id === selectedProductId) || products[0];
  const selectedRecipe = recipes.find(
    r => r.menuItemId === selectedProduct?.id || r.menuItemName.toLowerCase() === selectedProduct?.name.toLowerCase()
  );

  const handleAddIngredientToRecipe = () => {
    if (!selectedProduct || !recipeAddIngId) return;
    const existingIngs = selectedRecipe ? [...selectedRecipe.ingredients] : [];
    const index = existingIngs.findIndex(i => i.ingredientId === recipeAddIngId);
    if (index !== -1) {
      existingIngs[index] = { ...existingIngs[index], quantity: recipeAddQty, wasteFactorPercent: recipeAddWaste };
    } else {
      existingIngs.push({ ingredientId: recipeAddIngId, quantity: recipeAddQty, wasteFactorPercent: recipeAddWaste });
    }

    saveRecipe({
      menuItemId: selectedProduct.id,
      menuItemName: selectedProduct.name,
      ingredients: existingIngs,
      prepInstructions: selectedRecipe?.prepInstructions || 'Standard kitchen prep protocol.',
      batchSize: 1
    });
    setRecipeAddQty(100);
  };

  const handleRemoveIngredientFromRecipe = (ingId: string) => {
    if (!selectedProduct || !selectedRecipe) return;
    const nextIngs = selectedRecipe.ingredients.filter(i => i.ingredientId !== ingId);
    saveRecipe({
      ...selectedRecipe,
      ingredients: nextIngs
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
      <div className={`lg:col-span-5 bg-white/60 backdrop-blur-xl p-5 sm:p-6 rounded-[32px] border border-white/80 shadow-xl flex-col gap-4 ${selectedProductId ? 'hidden lg:flex' : 'flex'}`}>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2 mb-1">
            <div className="p-1.5 sm:p-2 bg-emerald-100/50 rounded-xl">
              <UtensilsCrossed className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
            </div>
            Menu Catalog
            <span className="text-[10px] font-black uppercase bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded-full shadow-sm ml-1">{products.length}</span>
          </h2>
          <p className="text-xs text-slate-500 font-bold ml-12">Select a dish to build its BOM and track live margins.</p>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[600px] flex flex-col gap-3 pr-1 mt-4 scrollbar-hide">
          {products.map((p) => {
            const cost = getRecipeCost(p.name);
            const margin = getProfitMarginPercent(p.name, p.price);
            const isLinked = recipes.some(r => r.menuItemId === p.id || r.menuItemName.toLowerCase() === p.name.toLowerCase());
            const is86d = checkIs86d(p.name);
            const isSelected = selectedProductId === p.id;

            return (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                key={p.id}
                onClick={() => setSelectedProductId(p.id)}
                className={`p-4 rounded-[24px] border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 shadow-lg shadow-slate-300'
                    : 'bg-white/80 border-white hover:bg-white hover:shadow-md'
                }`}
              >
                <div className="truncate flex-1">
                  <span className={`text-sm font-black block truncate ${isSelected ? 'text-[#b5ef85]' : 'text-slate-800'}`}>{p.name}</span>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`text-[10px] font-bold ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>Price: ₹{p.price}</span>
                    {isLinked ? (
                      <span className={`text-[10px] font-black ${isSelected ? 'text-[#8cc63f]' : 'text-emerald-600'}`}>Cost: ₹{cost.toFixed(1)}</span>
                    ) : (
                      <span className={`text-[10px] font-black ${isSelected ? 'text-amber-400' : 'text-amber-500'}`}>Unlinked</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  {isLinked ? (
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl shadow-sm border ${
                      margin >= 60 ? (isSelected ? 'bg-[#8cc63f]/20 text-[#b5ef85] border-transparent' : 'bg-emerald-50 text-emerald-600 border-emerald-200') :
                      margin >= 40 ? (isSelected ? 'bg-blue-500/20 text-blue-300 border-transparent' : 'bg-blue-50 text-blue-600 border-blue-200') :
                      (isSelected ? 'bg-amber-500/20 text-amber-300 border-transparent' : 'bg-amber-50 text-amber-600 border-amber-200')
                    }`}>
                      {margin.toFixed(0)}% Margin
                    </span>
                  ) : (
                    <span className={`text-[9px] font-extrabold uppercase px-2 py-1 rounded-xl border ${isSelected ? 'text-slate-400 bg-slate-800/50 border-slate-700' : 'text-slate-400 bg-slate-50 border-slate-200'}`}>No BOM</span>
                  )}

                  {is86d ? (
                    <span className={`text-[9px] font-black uppercase tracking-wider mt-2 flex items-center gap-1 ${isSelected ? 'text-rose-400' : 'text-rose-500'}`}>
                      <AlertTriangle className="h-3 w-3" /> 86'd Locked
                    </span>
                  ) : isLinked ? (
                    <span className={`text-[9px] font-black uppercase tracking-wider mt-2 flex items-center gap-1 ${isSelected ? 'text-[#8cc63f]' : 'text-emerald-500'}`}>
                      <CheckCircle2 className="h-3 w-3" /> Active
                    </span>
                  ) : null}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className={`lg:col-span-7 bg-white/60 backdrop-blur-xl p-4 sm:p-7 rounded-[24px] sm:rounded-[32px] border border-white/80 shadow-xl flex-col justify-between gap-5 sm:gap-6 ${selectedProductId ? 'flex' : 'hidden lg:flex'}`}>
        <div>
          <button
            onClick={() => setSelectedProductId(null)}
            className="lg:hidden flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-slate-500 hover:text-slate-800 mb-4 bg-white/80 border border-white px-3 sm:px-4 py-2 rounded-xl shadow-sm w-fit active:scale-95 transition-transform"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Menu
          </button>

          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 border-b border-slate-200/60 pb-4 sm:pb-5">
            <div>
              <span className="text-[10px] font-black uppercase text-[#6da12c] tracking-widest bg-[#8cc63f]/20 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border border-[#8cc63f]/30 shadow-sm inline-block mb-2 sm:mb-3">Recipe Costing Studio</span>
              <h2 className="text-xl sm:text-3xl font-black text-slate-800 tracking-tight leading-tight">{selectedProduct?.name || 'Select an item'}</h2>
              {selectedProduct && (
                <p className="text-[10px] sm:text-xs text-slate-500 mt-2 font-bold uppercase tracking-wider bg-white/50 px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-100 inline-flex items-center gap-1.5 flex-wrap">
                  <LayoutGrid className="h-3 sm:h-3.5 w-3 sm:w-3.5" /> {selectedProduct.category}
                  <span className="mx-1 text-slate-300">|</span>
                  Price: ₹{selectedProduct.price}
                </p>
              )}
            </div>

            {selectedRecipe && (
              <div className="flex items-center justify-between xl:justify-end gap-3 sm:gap-4 bg-white shadow-sm px-4 sm:px-5 py-3 sm:py-4 rounded-[20px] sm:rounded-[24px] border border-slate-100 w-full xl:w-auto mt-2 xl:mt-0">
                <div className="text-left xl:text-right">
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block tracking-widest">BOM Cost</span>
                  <span className="text-lg sm:text-xl font-black text-slate-800">₹{getRecipeCost(selectedProduct?.name || '').toFixed(2)}</span>
                </div>
                <div className="h-8 sm:h-10 w-[1px] bg-slate-200" />
                <div className="text-right">
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block tracking-widest">Profit Margin</span>
                  <span className="text-lg sm:text-xl font-black text-[#8cc63f]">{getProfitMarginPercent(selectedProduct?.name || '', selectedProduct?.price || 0).toFixed(1)}%</span>
                </div>
              </div>
            )}
          </div>

          {selectedRecipe && (
            <div className="mt-5 sm:mt-6 bg-white/70 p-4 sm:p-5 rounded-[20px] sm:rounded-[24px] border border-white shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between gap-2 text-[10px] sm:text-[11px] font-black uppercase tracking-wider mb-3">
                <span className="text-rose-500 bg-rose-50 px-2.5 py-1.5 sm:py-1 rounded-lg border border-rose-100 flex justify-between sm:inline-block">
                  <span>Cost</span>
                  <span className="sm:ml-1">₹{getRecipeCost(selectedProduct?.name || '').toFixed(1)} ({((getRecipeCost(selectedProduct?.name || '') / (selectedProduct?.price || 1)) * 100).toFixed(1)}%)</span>
                </span>
                <span className="text-[#6da12c] bg-[#8cc63f]/10 px-2.5 py-1.5 sm:py-1 rounded-lg border border-[#8cc63f]/20 flex justify-between sm:inline-block">
                  <span>Profit</span>
                  <span className="sm:ml-1">₹{((selectedProduct?.price || 0) - getRecipeCost(selectedProduct?.name || '')).toFixed(1)} ({getProfitMarginPercent(selectedProduct?.name || '', selectedProduct?.price || 0).toFixed(1)}%)</span>
                </span>
              </div>
              <div className="w-full bg-[#8cc63f]/20 h-3 sm:h-4 rounded-full overflow-hidden flex shadow-inner">
                <div
                  className="bg-gradient-to-r from-rose-500 to-pink-500 h-full transition-all duration-700 ease-out shadow-[2px_0_10px_rgba(244,63,94,0.5)]"
                  style={{ width: `${Math.min(100, (getRecipeCost(selectedProduct?.name || '') / (selectedProduct?.price || 1)) * 100)}%` }}
                />
                <div className="bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] h-full flex-1 shadow-[inset_0_2px_10px_rgba(181,239,133,0.3)]" />
              </div>
            </div>
          )}

          <div className="mt-5 sm:mt-6 bg-white/80 p-4 sm:p-5 rounded-[20px] sm:rounded-[24px] border border-white shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4 items-end">
              <div className="col-span-2 md:col-span-5">
                <label className="text-[9px] sm:text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1.5 sm:mb-2">Select Ingredient</label>
                <CustomSelect
                  value={recipeAddIngId}
                  onChange={(val) => setRecipeAddIngId(val)}
                  options={[
                    { value: '', label: '-- Choose --' },
                    ...ingredients.map((i) => ({ value: i.id, label: `${i.name} (${i.unit} • ₹${i.costPerUnit})` }))
                  ]}
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-[9px] sm:text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1.5 sm:mb-2">Quantity</label>
                <input
                  type="number"
                  value={recipeAddQty === 0 ? '' : recipeAddQty}
                  onChange={(e) => setRecipeAddQty(e.target.value === '' ? 0 : Number(e.target.value))}
                  className="w-full bg-white/60 px-3 sm:px-4 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold text-slate-700 border border-slate-200/80 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-400/20 transition-all shadow-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-[9px] sm:text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1.5 sm:mb-2 flex items-center gap-1" title="Trim/Peel loss factor">
                  Waste % <AlertCircle className="h-3 w-3 text-slate-300 hidden sm:inline-block" />
                </label>
                <input
                  type="number"
                  value={recipeAddWaste === 0 ? '' : recipeAddWaste}
                  onChange={(e) => setRecipeAddWaste(e.target.value === '' ? 0 : Number(e.target.value))}
                  className="w-full bg-white/60 px-3 sm:px-4 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold text-slate-700 border border-slate-200/80 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-400/20 transition-all shadow-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              <div className="col-span-2 md:col-span-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddIngredientToRecipe}
                  disabled={!recipeAddIngId || recipeAddQty <= 0}
                  className="w-full px-4 sm:px-6 py-3 sm:py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed text-white font-black text-xs sm:text-sm rounded-xl sm:rounded-2xl transition-all cursor-pointer uppercase tracking-wider shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                >
                  <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Link
                </motion.button>
              </div>
            </div>
          </div>

          <div className="mt-5 sm:mt-8 bg-white/70 p-2 sm:p-5 rounded-[20px] sm:rounded-[24px] border border-white shadow-sm">
            <h3 className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-slate-500 mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-center justify-between px-2 gap-2">
              <span>Linked Ingredients ({selectedRecipe?.ingredients.length || 0})</span>
              {selectedRecipe && <span className="text-[9px] sm:text-[10px] font-bold text-[#8cc63f] bg-[#8cc63f]/20 px-2 sm:px-3 py-1 rounded-lg sm:rounded-xl shadow-sm border border-[#8cc63f]/30 self-start sm:self-auto w-fit">Auto-depletes on POS</span>}
            </h3>

            {!selectedRecipe || selectedRecipe.ingredients.length === 0 ? (
              <div className="bg-white/50 p-6 sm:p-10 rounded-2xl sm:rounded-[24px] border-2 border-dashed border-slate-300/60 text-center shadow-inner mx-1">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-sm border border-slate-100">
                  <LayoutGrid className="h-5 w-5 sm:h-6 sm:w-6 text-slate-300" />
                </div>
                <p className="text-base sm:text-lg font-black text-slate-700 tracking-tight">No BOM Linked</p>
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 mt-1.5 sm:mt-2">Link raw ingredients to track live costs.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mx-1">
                {selectedRecipe.ingredients.map((ri) => {
                  const ing = ingredients.find((i) => i.id === ri.ingredientId);
                  if (!ing) return null;
                  const wasteFactor = 1 + (ri.wasteFactorPercent || 0) / 100;
                  const subcost = ri.quantity * ing.costPerUnit * wasteFactor;
                  const isLow = ing.currentStock <= 0;

                  return (
                    <div key={ri.ingredientId} className={`p-4 rounded-[20px] border shadow-sm flex flex-col gap-3 transition-colors ${isLow ? 'bg-rose-50/80 border-rose-200' : 'bg-white/80 border-slate-200/80 hover:bg-white hover:border-slate-300'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col">
                          <span className="font-black text-slate-800 text-sm">{ing.name}</span>
                          {isLow && <span className="text-[9px] w-fit bg-rose-500 text-white px-2 py-0.5 rounded-full font-black shadow-sm tracking-wider uppercase mt-1">0 Stock!</span>}
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleRemoveIngredientFromRecipe(ri.ingredientId)}
                          className="p-1.5 bg-white text-slate-400 hover:text-rose-500 rounded-lg shadow-sm border border-slate-200 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </motion.button>
                      </div>

                      <div className="flex items-end justify-between mt-auto border-t border-slate-100 pt-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Qty & Waste</span>
                          <span className="font-black text-emerald-600 text-sm">{ri.quantity} <span className="text-[10px] font-bold text-slate-400">{ing.unit}</span> <span className="text-slate-300 mx-1">|</span> <span className="text-slate-400 text-[10px]">+{ri.wasteFactorPercent || 0}% w</span></span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Subtotal</span>
                          <span className="font-black text-slate-800 text-sm">₹{subcost.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-white/60 flex items-center justify-between text-[11px] text-slate-400 font-extrabold uppercase tracking-widest mt-4">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 86'd Auto-Lock Enabled
          </span>
        </div>
      </div>
    </div>
  );
};
