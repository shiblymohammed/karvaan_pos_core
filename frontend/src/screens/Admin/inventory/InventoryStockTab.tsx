import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { Ingredient, useInventoryStore } from '../../../store/useInventoryStore';

interface InventoryStockTabProps {
  onOpenPoModal: (ingredient: Ingredient) => void;
}

const CATEGORIES = ['ALL', 'DAIRY', 'MEAT', 'PRODUCE', 'DRY_GOODS', 'SPICES', 'PACKAGING'] as const;

export const InventoryStockTab: React.FC<InventoryStockTabProps> = ({ onOpenPoModal }) => {
  const { ingredients, deleteIngredient } = useInventoryStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredIngredients = ingredients.filter(ing => {
    const matchesCat = selectedCategory === 'ALL' || ing.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch = ing.name.toLowerCase().includes(q) || ing.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-white/70 backdrop-blur-xl p-3.5 rounded-2xl border border-white/60 shadow-sm">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl font-black text-[10px] tracking-wider transition-all cursor-pointer shrink-0 uppercase ${
                selectedCategory === cat
                  ? 'bg-slate-800 text-[#b5ef85] shadow-md'
                  : 'bg-white/60 text-slate-500 hover:bg-white hover:text-slate-800'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/80 pl-11 pr-4 py-2.5 rounded-xl text-sm font-bold text-slate-800 border border-slate-200/60 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 outline-none transition-all shadow-sm placeholder-slate-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredIngredients.map((ing, index) => {
          const isLow = ing.currentStock <= ing.reorderLevel;
          const pct = Math.min(100, (ing.currentStock / (ing.reorderLevel * 3)) * 100);
          const isCritical = pct < 33;
          const isWarning = pct >= 33 && pct < 66;
          const totalVal = ing.currentStock * (ing.costPerUnit || 0);

          const barColor = isCritical
            ? 'bg-gradient-to-r from-rose-500 to-pink-500'
            : isWarning
              ? 'bg-gradient-to-r from-amber-500 to-orange-400'
              : 'bg-gradient-to-r from-emerald-500 to-teal-400';
          const textColor = isCritical ? 'text-rose-600' : isWarning ? 'text-amber-600' : 'text-emerald-600';
          const bgAccent = isCritical
            ? 'bg-rose-50/90 border-rose-200 shadow-rose-100/50'
            : isWarning
              ? 'bg-amber-50/90 border-amber-200 shadow-amber-100/50'
              : 'bg-white/80 border-white/60 shadow-slate-200/50';

          return (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.4, type: 'spring', stiffness: 300, damping: 25 }}
              key={ing.id}
              className={`group backdrop-blur-2xl p-5 rounded-[32px] border shadow-xl hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between gap-5 ${bgAccent}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div>
                    <span className={`inline-flex items-center text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full mb-2 ${
                      isCritical ? 'bg-rose-100 text-rose-700 border border-rose-200' :
                      isWarning ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                      'bg-slate-100/80 text-slate-500 border border-slate-200/80'
                    }`}>
                      {ing.category.replace('_', ' ')}
                    </span>
                    <h3 className="text-lg font-black text-slate-800 tracking-tight leading-tight">{ing.name}</h3>
                  </div>
                  {isLow && (
                    <motion.span
                      animate={{ opacity: [1, 0.6, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="shrink-0 text-[10px] font-black bg-rose-500 text-white px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-md shadow-rose-200"
                    >
                      <AlertTriangle className="h-3 w-3" /> LOW
                    </motion.span>
                  )}
                </div>

                <div className="space-y-2.5 bg-white/40 p-4 rounded-2xl border border-white/50">
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Current Stock</span>
                    <span className={`text-3xl font-black tracking-tighter leading-none ${textColor}`}>
                      {(ing.currentStock || 0).toLocaleString()} <span className="text-xs text-slate-400 tracking-normal">{ing.unit}</span>
                    </span>
                  </div>
                  <div className="relative w-full bg-slate-200/60 h-2.5 rounded-full overflow-hidden shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: index * 0.1 }}
                      className={`absolute left-0 top-0 bottom-0 rounded-full ${barColor} shadow-[inset_0_1px_rgba(255,255,255,0.3)]`}
                    />
                    <div className="absolute top-0 bottom-0 w-0.5 bg-slate-400/80 rounded-full z-10" style={{ left: '33%' }} />
                  </div>
                  <div className="flex justify-between items-center px-0.5 text-[10px] text-slate-400 font-bold">
                    <span>Reorder Level: {ing.reorderLevel} {ing.unit}</span>
                    <span>₹{(ing.costPerUnit || 0).toFixed(2)} / {ing.unit}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">Total Valuation</span>
                  <span className="text-base font-black text-slate-800">₹{totalVal.toFixed(1)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onOpenPoModal(ing)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-[#b5ef85] font-black text-[11px] rounded-xl uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-slate-300/50"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" /> PO Intake
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => deleteIngredient(ing.id)}
                    className="p-2.5 bg-white/60 hover:bg-rose-50 border border-slate-200/80 text-slate-400 hover:text-rose-500 rounded-xl transition-all cursor-pointer shadow-sm"
                    title="Delete Ingredient"
                  >
                    <Trash2 className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
