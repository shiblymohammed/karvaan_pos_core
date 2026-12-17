import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle, Layers, Package, Plus, RefreshCw,
  ShieldAlert, Sparkles, Trash2, UtensilsCrossed
} from 'lucide-react';
import { applyInventorySnapshot, Ingredient, useInventoryStore } from '../../store/useInventoryStore';
import { toast } from '../../store/useToastStore';
import { authorizedFetch } from '../../services/authFetch';
import { getActionContext, sameContext } from '../../services/offlineQueue';
import { InventoryStockTab } from './inventory/InventoryStockTab';
import { InventoryRecipesTab } from './inventory/InventoryRecipesTab';
import { InventoryPrepTab } from './inventory/InventoryPrepTab';
import { InventoryWasteTab } from './inventory/InventoryWasteTab';
import { ReceivePoModal } from './inventory/ReceivePoModal';
import { NewIngredientModal } from './inventory/NewIngredientModal';
import { RecordWasteModal } from './inventory/RecordWasteModal';

export const AdminInventoryScreen: React.FC = () => {
  const { ingredients, wasteLogs, getLowStockIngredients } = useInventoryStore();

  const [activeTab, setActiveTab] = useState<'STOCK' | 'RECIPES' | 'PREP' | 'WASTE'>('STOCK');
  const [poTarget, setPoTarget] = useState<Ingredient | null>(null);
  const [showNewIngModal, setShowNewIngModal] = useState(false);
  const [showWasteModal, setShowWasteModal] = useState(false);
  const [reloadingStock, setReloadingStock] = useState(false);

  const reloadStock = async () => {
    setReloadingStock(true);
    try {
      const context = getActionContext();
      const response = await authorizedFetch('/billing/inventory');
      const rows = await response.json();
      if (!response.ok) throw new Error(rows.message || 'Stock could not be loaded');
      if (!sameContext(context, getActionContext())) return;
      applyInventorySnapshot(rows);
      toast.info('Current server stock loaded. Review older pending changes before removing them.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Stock could not be loaded');
    } finally {
      setReloadingStock(false);
    }
  };

  const lowStockCount = getLowStockIngredients().length;
  const totalInventoryValue = ingredients.reduce((sum, i) => sum + (i.currentStock * (i.costPerUnit || 0)), 0);
  const totalWasteLoss = wasteLogs.reduce((sum, w) => sum + (w.costLoss || 0), 0);

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:px-4 flex flex-col gap-3 pb-24 sm:pb-6 relative">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-white/70 backdrop-blur-xl p-3 sm:p-4 rounded-3xl border border-white/60 shadow-md">
        <div className="flex flex-row items-center gap-2 sm:gap-3">
          <div className="bg-violet-100 text-violet-700 p-1.5 sm:p-2 rounded-lg sm:rounded-xl flex items-center justify-center border border-violet-200">
            <Package className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight leading-tight">
              Inventory <span className="hidden sm:inline">& Recipe Studio</span>
            </h1>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">
              Stock, recipes, and <span className="hidden sm:inline">automated </span>86'd protection.
            </p>
          </div>
        </div>

        <div className="flex overflow-x-auto pb-2 -mx-4 px-4 sm:pb-0 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 gap-3 scrollbar-hide snap-x">
          <div className="snap-center shrink-0 w-[45%] sm:w-auto bg-white/80 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-white/60 shadow-sm flex flex-col justify-center">
            <span className="text-[9px] sm:text-[10px] uppercase font-extrabold text-slate-400">Total Stock Value</span>
            <span className="text-base sm:text-lg font-black text-emerald-600 truncate">₹{totalInventoryValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>

          <div className="snap-center shrink-0 w-[45%] sm:w-auto bg-white/80 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-white/60 shadow-sm flex flex-col justify-center">
            <span className="text-[9px] sm:text-[10px] uppercase font-extrabold text-slate-400">Low Stock Alerts</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-base sm:text-lg font-black ${lowStockCount > 0 ? 'text-amber-500 animate-pulse' : 'text-slate-700'}`}>{lowStockCount}</span>
              {lowStockCount > 0 && <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500" />}
            </div>
          </div>

          <div className="snap-center shrink-0 w-[45%] sm:w-auto bg-white/80 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-white/60 shadow-sm flex flex-col justify-center">
            <span className="text-[9px] sm:text-[10px] uppercase font-extrabold text-slate-400">Spoilage Loss</span>
            <span className="text-base sm:text-lg font-black text-rose-500 truncate">₹{totalWasteLoss.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
        <button disabled={reloadingStock} onClick={() => void reloadStock()} className="px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold flex items-center gap-2 disabled:opacity-50">
          <RefreshCw className="h-4 w-4" />{reloadingStock ? 'Loading…' : 'Reload Server Stock'}
        </button>
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide snap-x w-full sm:w-auto">
          {(['STOCK', 'RECIPES', 'PREP', 'WASTE'] as const).map((tab) => {
            const labels: Record<string, string> = {
              STOCK: 'Stock Master',
              RECIPES: 'Recipe Studio',
              PREP: 'Prep Planner',
              WASTE: `Spoilage (${wasteLogs.length})`,
            };
            const icons: Record<string, React.ReactNode> = {
              STOCK: <Layers className="h-4 w-4 shrink-0" />,
              RECIPES: <UtensilsCrossed className="h-4 w-4 shrink-0" />,
              PREP: <Sparkles className="h-4 w-4 shrink-0" />,
              WASTE: <Trash2 className="h-4 w-4 shrink-0" />,
            };
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`snap-center shrink-0 relative px-5 py-2 rounded-full font-extrabold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer z-10 ${
                  activeTab === tab
                    ? 'text-white border-transparent'
                    : 'bg-white/50 text-slate-600 border border-white/60 hover:bg-white/80'
                }`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="inventoryTab"
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full shadow-md z-0"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-2">
                  {icons[tab]}
                  <span className="whitespace-nowrap">{labels[tab]}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="fixed sm:static bottom-[90px] right-6 sm:bottom-auto sm:right-auto z-40 flex flex-col sm:flex-row gap-3 items-end sm:items-center pointer-events-none">
          {activeTab === 'STOCK' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNewIngModal(true)}
              className="px-5 py-3.5 sm:py-2.5 bg-slate-800 hover:bg-slate-900 text-[#b5ef85] font-black rounded-full sm:rounded-[14px] transition-all cursor-pointer shadow-xl sm:shadow-md shadow-slate-300/50 flex items-center gap-2.5 sm:gap-2 text-xs sm:text-[11px] uppercase tracking-wider pointer-events-auto"
            >
              <Plus className="h-5 w-5 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">Add Ingredient</span>
            </motion.button>
          )}

          {activeTab === 'WASTE' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowWasteModal(true)}
              className="px-5 py-3.5 sm:py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black rounded-full sm:rounded-[14px] transition-all cursor-pointer shadow-xl sm:shadow-md shadow-rose-200 flex items-center gap-2.5 sm:gap-2 text-xs sm:text-[11px] uppercase tracking-wider pointer-events-auto"
            >
              <ShieldAlert className="h-5 w-5 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">Log Spoilage</span>
            </motion.button>
          )}
        </div>
      </div>

      {activeTab === 'STOCK' && <InventoryStockTab onOpenPoModal={setPoTarget} />}
      {activeTab === 'RECIPES' && <InventoryRecipesTab />}
      {activeTab === 'PREP' && <InventoryPrepTab />}
      {activeTab === 'WASTE' && <InventoryWasteTab />}

      <ReceivePoModal ingredient={poTarget} onClose={() => setPoTarget(null)} />
      <NewIngredientModal open={showNewIngModal} onClose={() => setShowNewIngModal(false)} />
      <RecordWasteModal open={showWasteModal} onClose={() => setShowWasteModal(false)} />
    </div>
  );
};
