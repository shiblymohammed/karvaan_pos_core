import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bike, X } from 'lucide-react';
import { authorizedFetch } from '../../services/authFetch';
import { emitAction } from '../../services/socket';
import { DeliveryOrder } from '../../store/useDeliveryStore';

interface RiderRemittanceModalProps {
  rider: any | null;
  currentUserId?: string;
  orders: DeliveryOrder[];
  isRiderMode: boolean;
  onClose: () => void;
  onToast: (message: string, type: 'success' | 'info' | 'error') => void;
}

export const RiderRemittanceModal: React.FC<RiderRemittanceModalProps> = ({
  rider,
  currentUserId,
  orders,
  isRiderMode,
  onClose,
  onToast,
}) => {
  const [remittance, setRemittance] = useState<any | null>(null);
  const [remittanceError, setRemittanceError] = useState('');
  const [remitting, setRemitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setRemittance(null);
    setRemittanceError('');
    if (rider) {
      void authorizedFetch(`/billing/rider-remittance/${encodeURIComponent(rider.id)}`)
        .then(async (response) => {
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || 'Collections could not be loaded');
          if (!cancelled) setRemittance(data);
        })
        .catch((error) => {
          if (!cancelled) setRemittanceError(error.message);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [rider?.id, currentUserId, orders]);

  return (
    <AnimatePresence>
      {rider && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="bg-white/95 backdrop-blur-2xl border border-white rounded-t-[32px] sm:rounded-[32px] p-6 w-full max-w-sm shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-800">Shift Remittance</h3>
                <p className="text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-widest flex items-center gap-1.5">
                  <Bike className="h-3.5 w-3.5 text-orange-500" /> {rider.name}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {remittanceError ? (
              <p role="alert">{remittanceError}</p>
            ) : !remittance ? (
              <p role="status">Loading recorded collections…</p>
            ) : (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Since last remittance
                  </p>
                  {[
                    ['Cash Collected', `₹${remittance.cash.toFixed(2)}`],
                    ['UPI / Card', `₹${remittance.digital.toFixed(2)}`],
                    ['Recorded Collections', `${remittance.trips}`],
                  ].map(([l, v]) => (
                    <div key={l} className="flex justify-between items-center text-sm font-bold text-slate-600">
                      <span>{l}</span>
                      <span className="text-slate-800">{v}</span>
                    </div>
                  ))}
                </div>
                {remittance.legacyCount > 0 && (
                  <p className="text-sm text-amber-700">
                    {remittance.legacyCount} older cash deliveries need manual reconciliation; their collector was not recorded.
                  </p>
                )}
                <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-5 text-center">
                  <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-1">Cash to Remit</p>
                  <p className="text-4xl font-black text-orange-600">₹{remittance.cash.toFixed(0)}</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    className="flex-1 py-3.5 bg-white hover:bg-slate-50 text-slate-600 font-black text-sm rounded-2xl border border-slate-200 transition-colors shadow-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={remitting || !remittance.trips || isRiderMode}
                    onClick={async () => {
                      setRemitting(true);
                      const result = await emitAction('remit_rider_cash', {
                        riderId: rider.id,
                        amount: remittance.cash,
                        deliveryIds: remittance.deliveryIds,
                      });
                      setRemitting(false);
                      if (result.status === 'ERROR') {
                        onToast(result.message || 'Remittance was not recorded', 'error');
                        return;
                      }
                      onToast(
                        result.status === 'OK' ? 'Cash remittance recorded.' : 'Remittance awaiting server confirmation.',
                        result.status === 'OK' ? 'success' : 'info',
                      );
                      onClose();
                    }}
                    className="flex-[2] py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-sm rounded-2xl shadow-md shadow-orange-200 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    {remitting ? 'Confirming…' : 'Confirm Cash Received'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
