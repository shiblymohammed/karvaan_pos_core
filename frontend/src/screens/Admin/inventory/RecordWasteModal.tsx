import React, { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import CustomSelect from '../../../components/shared/CustomSelect';
import { useAuthStore } from '../../../store/useAuthStore';
import { useInventoryStore } from '../../../store/useInventoryStore';
import { toast } from '../../../store/useToastStore';

interface RecordWasteModalProps {
  open: boolean;
  onClose: () => void;
}

export const RecordWasteModal: React.FC<RecordWasteModalProps> = ({ open, onClose }) => {
  const { ingredients, logWaste } = useInventoryStore();
  const wasteLoggedBy = useAuthStore(state => state.currentUser?.name) || 'Signed-in staff';

  const [wasteIngId, setWasteIngId] = useState<string>(ingredients[0]?.id || '');
  const [wasteQty, setWasteQty] = useState<number>(500);
  const [wasteSaving, setWasteSaving] = useState(false);
  const [wasteReason, setWasteReason] = useState<'EXPIRED' | 'BURNT' | 'DROPPED' | 'SPOILAGE' | 'OTHER'>('EXPIRED');

  if (!open) return null;

  const submitWaste = async () => {
    if (!wasteIngId || wasteQty <= 0 || wasteSaving) return;
    setWasteSaving(true);
    try {
      const result = await logWaste({
        ingredientId: wasteIngId,
        quantity: wasteQty,
        reason: wasteReason,
      });
      if (result.status === 'ERROR') throw new Error(result.message || 'Waste was not recorded');
      if (result.status === 'OK') toast.success('Waste and stock deduction confirmed.');
      else toast.info('Waste saved on this device; stock awaits server confirmation.');
      onClose();
      setWasteQty(500);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Waste was not recorded');
    } finally {
      setWasteSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-pos-card w-full max-w-md p-6 rounded-3xl border border-pos-border shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-pos-border pb-3">
          <h3 className="text-lg font-black text-pos-text flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-500" /> Record Spoilage & Shrinkage
          </h3>
          <button onClick={onClose} className="text-pos-text-muted hover:text-pos-text">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-bold text-pos-text-muted block mb-1">Select Wasted Ingredient</label>
            <CustomSelect
              value={wasteIngId}
              onChange={(val) => setWasteIngId(val)}
              options={ingredients.map((i) => ({ value: i.id, label: `${i.name} (Stock: ${i.currentStock} ${i.unit})` }))}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-pos-text-muted block mb-1">
              Quantity Wasted ({ingredients.find(i => i.id === wasteIngId)?.unit || 'units'})
            </label>
            <input
              type="number"
              value={wasteQty === 0 ? '' : wasteQty}
              onChange={(e) => setWasteQty(e.target.value === '' ? 0 : Number(e.target.value))}
              className="w-full bg-pos-bg p-3 rounded-xl text-base font-black text-red-400 border border-pos-border outline-none focus:border-red-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-pos-text-muted block mb-1">Reason for Loss</label>
            <CustomSelect
              value={wasteReason}
              onChange={(val) => setWasteReason(val as any)}
              options={[
                { value: 'EXPIRED', label: 'Expired / Shelf Life Ended' },
                { value: 'BURNT', label: 'Burnt in Kitchen' },
                { value: 'DROPPED', label: 'Dropped / Spilled accidentally' },
                { value: 'SPOILAGE', label: 'Spoiled / Mold / Contaminated' },
                { value: 'OTHER', label: 'Other Shrinkage / Unexplained' }
              ]}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-pos-text-muted block mb-1">Logged By Staff Name</label>
            <input
              type="text"
              value={wasteLoggedBy}
              readOnly
              className="w-full bg-pos-bg p-3 rounded-xl text-xs font-bold text-pos-text border border-pos-border outline-none"
            />
          </div>

          <div className="p-3 bg-red-950/20 rounded-xl border border-red-500/20 text-center">
            <span className="text-[10px] text-red-300 uppercase block font-bold">Estimated Financial Loss</span>
            <span className="text-lg font-black text-red-400">
              ₹{(wasteQty * (ingredients.find(i => i.id === wasteIngId)?.costPerUnit || 0)).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-pos-border">
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-pos-bg hover:bg-pos-border text-pos-text font-bold rounded-xl text-xs"
          >
            Cancel
          </button>
          <button
            onClick={() => void submitWaste()}
            disabled={wasteSaving || !wasteIngId || wasteQty <= 0}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white font-black rounded-xl text-xs uppercase tracking-wider shadow-md cursor-pointer active:scale-95"
          >
            Record Spoilage & Deduct Stock
          </button>
        </div>
      </div>
    </div>
  );
};
