import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle, Bike, Check, CheckCircle2, Clock,
  MapPin, Package, Phone, RotateCcw, Wallet, X
} from 'lucide-react';
import { DELIVERY_STATUS_CONFIG } from './deliveryStatusConfig';

interface DeliveryOrderCardProps {
  order: any;
  kdsTicket: any;
  currentUser: any;
  onAssign: (riderId: string, riderName: string) => void;
  onOpenPaymentModal: () => void;
  onMarkDeliveredPrepaid: () => void;
  onOpenReturnModal: () => void;
  onRemove: () => void;
  onRiderUnassign: (orderId: string) => void;
  availableRiders: any[];
}

export const DeliveryOrderCard: React.FC<DeliveryOrderCardProps> = ({
  order, kdsTicket, currentUser, onAssign, onOpenPaymentModal,
  onMarkDeliveredPrepaid, onOpenReturnModal, onRemove, onRiderUnassign, availableRiders
}) => {
  const [showAssign, setShowAssign] = useState(false);
  const cfg = DELIVERY_STATUS_CONFIG[order.status] || DELIVERY_STATUS_CONFIG.RECEIVED;
  const isActive = order.status !== 'DELIVERED' && order.status !== 'CANCELLED';
  const isPrepaid = order.paymentStatus === 'COLLECTED';
  const isAssigned = !!order.deliveryBoyId;
  const isReady = ['READY', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status) && !order.pendingConfirmation;
  const isRider = currentUser?.role === 'DELIVERY';
  const isMyOrder = order.deliveryBoyId === currentUser?.id;

  const handleTakeOrder = () => {
    if (isRider) {
      if (!isReady) return;
      onAssign(currentUser.id, currentUser.name);
    } else {
      setShowAssign(s => !s);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="relative flex flex-col bg-white/80 backdrop-blur-xl rounded-[22px] border border-white/80 shadow-sm hover:shadow-lg transition-shadow overflow-visible"
    >
      <div className={`h-1 w-full rounded-t-[22px] ${cfg.bar}`} />

      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-black text-slate-800 text-[15px] leading-tight">{order.customerName}</span>
              <span className={`shrink-0 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${cfg.badge}`}>
                {cfg.label}
              </span>
              {order.pendingConfirmation && <span className="text-[10px] text-amber-700 font-bold">Awaiting server confirmation</span>}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold text-slate-500">
              <span className="text-orange-600 font-black">#{order.orderNumber}</span>
              <span>·</span>
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{order.deliveryAddress || 'No Address'}</span>
            </div>
            {order.customerPhone && (
              <div className="flex items-center gap-1 mt-0.5 text-[10px] font-bold text-slate-400">
                <Phone className="h-3 w-3" /> {order.customerPhone}
              </div>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-lg font-black text-slate-800">₹{order.grandTotal.toFixed(0)}</p>
            {order.deliveryFee ? <p className="text-[9px] font-bold text-slate-400">+₹{order.deliveryFee} fee</p> : null}
          </div>
        </div>

        <div className="flex items-center justify-between bg-slate-50/80 rounded-xl px-3 py-2 border border-slate-100">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kitchen</span>
          {kdsTicket ? (
            isReady
              ? <span className="text-[10px] font-black text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Food Ready</span>
              : <span className="text-[10px] font-black text-amber-600 flex items-center gap-1"><Clock className="h-3 w-3 animate-pulse" /> Preparing ({kdsTicket.elapsedMinutes}m)</span>
          ) : (
            <span className="text-[10px] font-black text-blue-600 flex items-center gap-1"><Package className="h-3 w-3" /> {isReady ? 'Ready' : 'Awaiting kitchen confirmation'}</span>
          )}
        </div>

        <div className="border-t border-b border-slate-100 py-2.5 space-y-1">
          {order.items.slice(0, 2).map((item: any, i: number) => (
            <div key={i} className="flex justify-between text-[11px] font-bold text-slate-600">
              <span className="truncate pr-2">{item.quantity}× {item.name}</span>
              <span className="shrink-0 text-slate-400">₹{(item.price * item.quantity).toFixed(0)}</span>
            </div>
          ))}
          {order.items.length > 2 && (
            <div className="text-[10px] font-bold text-slate-400 italic">+ {order.items.length - 2} more items</div>
          )}
        </div>

        <div className="flex items-center justify-between">
          {isPrepaid
            ? <span className="text-[11px] font-black text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Paid · {order.paymentMethod || 'Confirmed'}</span>
            : <span className="text-[11px] font-black text-rose-500 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" /> COD Pending</span>
          }
        </div>

        <div className="relative">
          {!isAssigned ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rider</span>
                <span className="text-[11px] font-bold text-slate-400">Unassigned</span>
              </div>
              {isActive && (
                <div className="space-y-1.5">
                  {isRider && !isReady && (
                    <div className="flex items-center gap-1.5 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl">
                      <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      <span className="text-[10px] font-black text-amber-700">Kitchen still preparing — wait for READY</span>
                    </div>
                  )}
                  <button
                    onClick={handleTakeOrder}
                    disabled={!isReady}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-orange-200 transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Bike className="h-4 w-4" />
                    {isRider ? (isReady ? 'Take This Order' : 'Not Ready Yet') : 'Assign Rider'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between bg-orange-50 px-3 py-2 rounded-xl border border-orange-100">
                <div>
                  <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest block">Rider</span>
                  <span className="text-xs font-black text-orange-700 flex items-center gap-1.5">
                    <Bike className="h-3.5 w-3.5" /> {order.deliveryBoyName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {isRider && isMyOrder && isActive && (
                    <button onClick={() => onRiderUnassign(order.id)} className="text-[10px] font-black text-rose-500 hover:text-rose-700 underline cursor-pointer">
                      Unassign
                    </button>
                  )}
                  {isActive && !isRider && (
                    <button onClick={() => setShowAssign(s => !s)} className="text-[10px] font-black text-orange-500 underline cursor-pointer">
                      Change
                    </button>
                  )}
                </div>
              </div>
              {isActive && (
                isPrepaid ? (
                  <button
                    onClick={onMarkDeliveredPrepaid}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-200 transition-all active:scale-95 cursor-pointer"
                  >
                    <Check className="h-4 w-4" /> Mark Delivered
                  </button>
                ) : (
                  <button
                    onClick={onOpenPaymentModal}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-200 transition-all active:scale-95 cursor-pointer"
                  >
                    <Wallet className="h-4 w-4" /> Collect ₹{order.grandTotal.toFixed(0)}
                  </button>
                )
              )}
            </div>
          )}

          <AnimatePresence>
            {showAssign && isActive && !isRider && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="absolute bottom-full mb-2 left-0 w-full p-2 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50"
              >
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Rider</span>
                  <button onClick={() => setShowAssign(false)}><X className="h-3.5 w-3.5 text-slate-400 hover:text-slate-700 cursor-pointer" /></button>
                </div>
                {availableRiders.length === 0 ? (
                  <p className="text-xs text-rose-500 font-bold p-2 text-center">No riders available.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {availableRiders.map((r: any) => (
                      <button
                        key={r.id}
                        onClick={() => { onAssign(r.id, r.name); setShowAssign(false); }}
                        className="flex items-center justify-between w-full px-3 py-2 bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 rounded-xl cursor-pointer transition-colors text-left group"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 font-black text-[11px] flex items-center justify-center">
                            {r.name.charAt(0)}
                          </div>
                          <span className="font-black text-xs text-slate-700 group-hover:text-orange-700">{r.name}</span>
                        </div>
                        {r.activeCount > 0
                          ? <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-100 flex items-center gap-1"><Bike className="h-2.5 w-2.5" /> {r.activeCount} active</span>
                          : <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100">Free</span>
                        }
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="flex gap-3">
            {isActive && !isRider && (
              <button onClick={onOpenReturnModal} className="text-[10px] font-black text-slate-400 hover:text-amber-600 flex items-center gap-1 cursor-pointer transition-colors">
                <RotateCcw className="h-3 w-3" /> Return
              </button>
            )}
            {!isRider && !isActive && (
              <button onClick={onRemove} className="text-[10px] font-black text-slate-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer transition-colors">
                <X className="h-3 w-3" /> Remove
              </button>
            )}
          </div>
          <span className="text-[9px] font-bold text-slate-300">{order.placedAt}</span>
        </div>
      </div>
    </motion.div>
  );
};
