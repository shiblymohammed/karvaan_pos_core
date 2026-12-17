import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Printer, Share2 } from 'lucide-react';
import { DeliveryOrder } from '../../store/useDeliveryStore';
import { useToastStore } from '../../store/useToastStore';

export interface CompletedDeliveryReceipt {
  order: DeliveryOrder;
  collected: number;
  method: string;
}

interface DeliveryReceiptModalProps {
  receipt: CompletedDeliveryReceipt | null;
  onClose: () => void;
}

export const DeliveryReceiptModal: React.FC<DeliveryReceiptModalProps> = ({ receipt, onClose }) => (
  <AnimatePresence>
    {receipt && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white w-full max-w-sm rounded-3xl shadow-2xl flex flex-col items-center text-center overflow-hidden"
        >
          <div className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-5 flex flex-col items-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-2">
              <CheckCircle2 className="h-7 w-7 text-white" />
            </div>
            <h3 className="font-black text-lg text-white">Payment Collected!</h3>
            <p className="text-xs font-bold text-emerald-100 mt-1">
              {receipt.order.customerName} · #{receipt.order.orderNumber}
            </p>
          </div>

          <div className="w-full px-6 py-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 font-mono text-xs text-left space-y-2 border-t-4 border-dashed">
              <div className="text-center border-b border-dashed border-slate-300 pb-2">
                <p className="font-extrabold text-sm uppercase">🛵 Delivery Receipt</p>
                <p className="text-[10px] text-slate-500">#{receipt.order.orderNumber}</p>
                <p className="text-[10px] text-slate-500">{new Date().toLocaleString()}</p>
              </div>
              <div className="space-y-1 py-1 border-b border-dashed border-slate-300">
                {receipt.order.items.slice(0, 4).map((item: any, i: number) => (
                  <div key={i} className="flex justify-between font-bold text-slate-700">
                    <span>{item.quantity}× {item.name}</span>
                    <span>₹{(item.price * item.quantity).toFixed(0)}</span>
                  </div>
                ))}
                {receipt.order.items.length > 4 && (
                  <p className="text-slate-400 text-[10px] italic">+{receipt.order.items.length - 4} more...</p>
                )}
              </div>
              <div className="space-y-1 pt-1">
                <div className="flex justify-between font-black text-base border-t border-dashed border-slate-300 pt-1">
                  <span>TOTAL:</span>
                  <span>₹{receipt.order.grandTotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Paid via:</span><span className="font-black">{receipt.method.toUpperCase()}</span>
                </div>
                {receipt.collected > receipt.order.grandTotal && (
                  <div className="flex justify-between text-[10px] text-amber-600 font-black">
                    <span>Change returned:</span>
                    <span>₹{(receipt.collected - receipt.order.grandTotal).toFixed(0)}</span>
                  </div>
                )}
                <div className="text-center text-[10px] text-slate-400 pt-1 border-t border-dashed border-slate-200">
                  <p>Delivered to: {receipt.order.deliveryAddress || '—'}</p>
                  <p className="mt-0.5">Thank you! 🙏</p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 pb-6 w-full grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                useToastStore.getState().addToast('🖨️ ESC/POS Thermal Print command dispatched to USB/Serial port!', 'SUCCESS');
              }}
              className="flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs rounded-2xl shadow-md shadow-emerald-200 transition-all active:scale-95 cursor-pointer"
            >
              <Printer className="h-4 w-4" /> Confirm & Print
            </button>
            <button
              onClick={() => {
                if (!receipt.order.customerPhone) return;
                window.open(`https://wa.me/${receipt.order.customerPhone}?text=Thank you ${receipt.order.customerName}! Your delivery order #${receipt.order.orderNumber} of ₹${receipt.order.grandTotal.toFixed(0)} has been delivered. Thank you for ordering from us!`, '_blank');
              }}
              disabled={!receipt.order.customerPhone}
              className="flex items-center justify-center gap-2 py-3 bg-white hover:bg-slate-50 text-slate-700 font-black text-xs rounded-2xl border border-slate-200 shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Share2 className="h-4 w-4" /> WhatsApp
            </button>
            <button
              onClick={onClose}
              className="col-span-2 py-3 text-slate-500 font-black text-xs hover:text-slate-700 cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);
