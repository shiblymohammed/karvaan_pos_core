import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Banknote, Check, QrCode, X } from 'lucide-react';
import { DeliveryOrder } from '../../store/useDeliveryStore';

interface DeliveryPaymentModalProps {
  order: DeliveryOrder | null;
  collecting: boolean;
  onClose: () => void;
  onSubmit: (orderId: string, method: 'CASH' | 'UPI' | 'SPLIT', collectAmount: number, splitDetails?: { cash: number; upi: number }) => void;
}

export const DeliveryPaymentModal: React.FC<DeliveryPaymentModalProps> = ({
  order, collecting, onClose, onSubmit
}) => {
  const [collectAmount, setCollectAmount] = useState<number>(0);
  const [payMode, setPayMode] = useState<'CASH' | 'UPI' | 'SPLIT'>('CASH');
  const [splitCash, setSplitCash] = useState<number>(0);
  const [splitUpi, setSplitUpi] = useState<number>(0);

  useEffect(() => {
    if (order) {
      setCollectAmount(order.grandTotal);
      setPayMode('CASH');
      setSplitCash(0);
      setSplitUpi(0);
    }
  }, [order]);

  return (
    <AnimatePresence>
      {order && (() => {
        const due = order.grandTotal;
        const splitTotal = splitCash + splitUpi;
        const splitBalanced = Math.abs(splitTotal - due) < 0.01;
        const change = collectAmount > due ? collectAmount - due : 0;

        return (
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
                  <h3 className="text-xl font-black text-slate-800">Collect Payment</h3>
                  <p className="text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-widest">#{order.orderNumber} · {order.customerName}</p>
                </div>
                <button onClick={onClose} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 transition-colors cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex justify-between items-center bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-2xl p-4">
                <span className="text-sm font-black text-slate-600">Amount Due</span>
                <span className="text-2xl font-black text-orange-600">₹{due.toFixed(0)}</span>
              </div>

              <div className="flex gap-2">
                {(['CASH', 'UPI', 'SPLIT'] as const).map(m => (
                  <button
                    key={m}
                    onClick={() => { setPayMode(m); setSplitCash(0); setSplitUpi(0); setCollectAmount(due); }}
                    className={`flex-1 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                      payMode === m
                        ? m === 'CASH' ? 'bg-emerald-500 text-white border-emerald-500 shadow-md'
                          : m === 'UPI' ? 'bg-orange-500 text-white border-orange-500 shadow-md'
                          : 'bg-indigo-500 text-white border-indigo-500 shadow-md'
                        : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {m === 'CASH' ? '💵 Cash' : m === 'UPI' ? '📱 UPI' : '✂️ Split'}
                  </button>
                ))}
              </div>

              {payMode !== 'SPLIT' && (
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Amount Received</p>
                  <div className="flex items-center gap-2 bg-white border-2 border-orange-200 rounded-2xl px-4 py-3 shadow-sm focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-400/20 transition-all">
                    <span className="text-xl font-black text-slate-400">₹</span>
                    <input
                      type="number"
                      value={collectAmount === 0 ? '' : collectAmount}
                      onChange={e => setCollectAmount(e.target.value === '' ? 0 : Number(e.target.value))}
                      className="w-full text-2xl font-black text-slate-800 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  {change > 0 && (
                    <div className="mt-2 flex justify-between text-xs font-black text-amber-600 bg-amber-50 px-4 py-2 rounded-xl border border-amber-100">
                      <span>Change to return:</span>
                      <span>₹{change.toFixed(0)}</span>
                    </div>
                  )}
                </div>
              )}

              {payMode === 'SPLIT' && (
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Split Amounts</p>
                  <div className="flex items-center gap-2 bg-emerald-50 border-2 border-emerald-200 rounded-2xl px-4 py-3 focus-within:border-emerald-400 transition-all">
                    <Banknote className="h-5 w-5 text-emerald-500 shrink-0" />
                    <input
                      type="number"
                      placeholder="Cash amount"
                      value={splitCash === 0 ? '' : splitCash}
                      onChange={e => setSplitCash(e.target.value === '' ? 0 : Number(e.target.value))}
                      className="w-full text-lg font-black text-slate-800 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-sm font-black text-emerald-600">₹</span>
                  </div>
                  <div className="flex items-center gap-2 bg-orange-50 border-2 border-orange-200 rounded-2xl px-4 py-3 focus-within:border-orange-400 transition-all">
                    <QrCode className="h-5 w-5 text-orange-500 shrink-0" />
                    <input
                      type="number"
                      placeholder="UPI amount"
                      value={splitUpi === 0 ? '' : splitUpi}
                      onChange={e => setSplitUpi(e.target.value === '' ? 0 : Number(e.target.value))}
                      className="w-full text-lg font-black text-slate-800 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-sm font-black text-orange-600">₹</span>
                  </div>
                  <div className={`flex justify-between text-xs font-black px-4 py-2.5 rounded-xl border ${
                    splitBalanced ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    splitTotal > due ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-slate-50 text-slate-500 border-slate-200'
                  }`}>
                    <span>{splitBalanced ? '✅ Balanced' : splitTotal > due ? '⚠️ Overpaid' : `Remaining: ₹${(due - splitTotal).toFixed(0)}`}</span>
                    <span>{splitCash > 0 || splitUpi > 0 ? `₹${splitTotal.toFixed(0)} / ₹${due.toFixed(0)}` : `Total: ₹${due.toFixed(0)}`}</span>
                  </div>
                </div>
              )}

              {payMode !== 'SPLIT' ? (
                <button
                  onClick={() => onSubmit(order.id, payMode, collectAmount)}
                  disabled={collecting || !Number.isFinite(collectAmount) || collectAmount + 0.005 < due || (payMode !== 'CASH' && Math.abs(collectAmount - due) > 0.005)}
                  className={`w-full py-3.5 font-black text-sm rounded-2xl shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2 ${
                    payMode === 'CASH'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-200'
                      : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-orange-200'
                  }`}
                >
                  {payMode === 'CASH' ? <Banknote className="h-4 w-4" /> : <QrCode className="h-4 w-4" />}
                  Confirm {payMode === 'CASH' ? 'Cash' : 'UPI'} · ₹{collectAmount.toFixed(0)}
                </button>
              ) : (
                <button
                  onClick={() => onSubmit(order.id, 'SPLIT', due, { cash: splitCash, upi: splitUpi })}
                  disabled={collecting || !splitBalanced || splitCash < 0 || splitUpi < 0}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-black text-sm rounded-2xl shadow-md shadow-indigo-200 transition-all active:scale-95 cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  Confirm Split — ₹{splitCash.toFixed(0)} Cash + ₹{splitUpi.toFixed(0)} UPI
                </button>
              )}
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>
  );
};
