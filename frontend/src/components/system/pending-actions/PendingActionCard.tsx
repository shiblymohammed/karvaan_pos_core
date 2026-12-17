import React from 'react';
import { ExternalLink, RefreshCw, Trash2 } from 'lucide-react';
import { PendingAction } from '../../../services/offlineQueue';
import { getPendingActionTitle } from './pendingActionHelpers';

interface PendingActionCardProps {
  action: PendingAction;
  busy: boolean;
  onApproveShortage: (action: PendingAction) => void;
  onReloadConfig: (action: PendingAction) => void;
  onReviewBill: (action: PendingAction) => void;
  onRenewRefund: (action: PendingAction) => void;
  onRetry: (action: PendingAction) => void;
  onRemove: (action: PendingAction) => void;
}

export const PendingActionCard: React.FC<PendingActionCardProps> = ({
  action,
  busy,
  onApproveShortage,
  onReloadConfig,
  onReviewBill,
  onRenewRefund,
  onRetry,
  onRemove,
}) => {
  const isError = Boolean(action.error);
  const isBill = action.type === 'settle_bill';
  const title = getPendingActionTitle(action);

  return (
    <div
      className={`p-4 rounded-2xl border transition-all ${
        isError ? 'bg-amber-50/70 border-amber-200 shadow-sm' : 'bg-slate-50 border-slate-200/80'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                isBill
                  ? 'bg-emerald-100 text-emerald-800'
                  : isError
                    ? 'bg-amber-200 text-amber-900'
                    : 'bg-slate-200 text-slate-800'
              }`}
            >
              {action.type.replace('_', ' ')}
            </span>
            <span className="font-black text-slate-900 text-sm">{title}</span>
          </div>

          <p className="text-xs font-semibold text-slate-500 mt-1.5 leading-relaxed">
            {action.recoveryReason ||
              action.error ||
              action.lastAttemptMessage ||
              'Queued on this device; awaiting server confirmation.'}
          </p>

          {action.type === 'receive_inventory_purchase' && (
            <p className="text-xs font-bold text-slate-600 mt-1">
              {action.payload.purchaseUnits} {action.payload.purchaseUnit}
              {action.payload.invoiceCost !== undefined ? ` · Invoice total ₹${action.payload.invoiceCost}` : ''}
              {action.payload.vendor ? ` · ${action.payload.vendor}` : ''}
            </p>
          )}

          {action.errorDetails?.shortages?.map((row) => (
            <p key={row.id} className="text-xs font-bold text-rose-600 mt-1">
              {row.name}: {row.available} {row.unit} available; {row.required} required.
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-200/60">
        {action.errorDetails?.stockChallenge && (
          <button
            onClick={() => onApproveShortage(action)}
            className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            Approve Shortage
          </button>
        )}

        {['sync_staff', 'sync_recipes', 'update_settings'].includes(action.type) && (
          <button
            disabled={busy}
            onClick={() => onReloadConfig(action)}
            className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            Reload Server Data
          </button>
        )}

        {action.type === 'settle_bill' && action.error && (
          <button
            disabled={busy}
            onClick={() => onReviewBill(action)}
            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors flex items-center gap-1 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Review in POS
          </button>
        )}

        {action.type === 'record_return' && action.error && (
          <button
            disabled={busy}
            onClick={() => onRenewRefund(action)}
            className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            Renew PIN
          </button>
        )}

        {!action.recoveryReason && action.type !== 'sync_inventory' && (
          <button
            disabled={busy}
            onClick={() => onRetry(action)}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        )}

        <button
          onClick={() => onRemove(action)}
          className="px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 ml-auto cursor-pointer"
        >
          <Trash2 className="w-3 h-3" /> Remove
        </button>
      </div>
    </div>
  );
};
