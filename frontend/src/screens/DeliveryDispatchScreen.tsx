import React, { useState, useMemo } from 'react';
import { useDeliveryStore, DeliveryOrder } from '../store/useDeliveryStore';
import { useStaffStore } from '../store/useStaffStore';
import { useAuthStore } from '../store/useAuthStore';
import { useKdsStore } from '../store/useKdsStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bike, MapPin, Phone, CheckCircle2, X, Search,
  Navigation, Wallet, Check, RefreshCw, SearchX, User, Filter,
} from 'lucide-react';
import { ReturnOrderModal } from '../components/modals/ReturnOrderModal';
import { DeliveryOrderCard } from './delivery/DeliveryOrderCard';
import { DeliveryPaymentModal } from './delivery/DeliveryPaymentModal';
import { CompletedDeliveryReceipt, DeliveryReceiptModal } from './delivery/DeliveryReceiptModal';
import { DeliveryStatsBar } from './delivery/DeliveryStatsBar';
import { RiderSidebar } from './delivery/RiderSidebar';
import { RiderRemittanceModal } from './delivery/RiderRemittanceModal';

export const DeliveryDispatchScreen: React.FC = () => {
  const { orders, collectPayment, assignDeliveryBoy, removeOrder, fetchOrders } = useDeliveryStore();
  const { getDeliveryRiders } = useStaffStore();
  const { currentUser } = useAuthStore();
  const { tickets: kdsTickets } = useKdsStore();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ACTIVE' | 'ALL'>('ACTIVE');
  const [paymentModalOrder, setPaymentModalOrder] = useState<DeliveryOrder | null>(null);
  const [returnModalOrder, setReturnModalOrder] = useState<DeliveryOrder | null>(null);
  const [completedReceipt, setCompletedReceipt] = useState<CompletedDeliveryReceipt | null>(null);
  const [selectedRiderSummary, setSelectedRiderSummary] = useState<any | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [showRidersMobile, setShowRidersMobile] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const staffRiders = getDeliveryRiders();
  const isRiderMode = currentUser?.role === 'DELIVERY';

  const availableRiders = useMemo(
    () =>
      staffRiders.map((r) => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        activeCount: orders.filter((o) => o.deliveryBoyId === r.id && o.status === 'OUT_FOR_DELIVERY').length,
      })),
    [staffRiders, orders],
  );

  const deliveryOrders = useMemo(
    () =>
      orders
        .filter((o) => o.orderType === 'DELIVERY' || o.orderType === 'PARCEL')
        .filter((o) => filterStatus === 'ALL' || (o.status !== 'DELIVERED' && o.status !== 'CANCELLED'))
        .filter(
          (o) =>
            !search ||
            o.customerName.toLowerCase().includes(search.toLowerCase()) ||
            o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
            (o.deliveryAddress || '').toLowerCase().includes(search.toLowerCase()),
        )
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [orders, filterStatus, search],
  );

  const myOrders = isRiderMode
    ? deliveryOrders.filter((o) => o.deliveryBoyId === currentUser?.id || !o.deliveryBoyId)
    : deliveryOrders;

  const myActiveRun = isRiderMode
    ? myOrders.find((o) => o.deliveryBoyId === currentUser?.id && o.status === 'OUT_FOR_DELIVERY')
    : null;

  const handleCollectPaymentSubmit = async (
    orderId: string,
    method: 'CASH' | 'UPI' | 'CARD' | 'SPLIT',
    collectedAmount: number,
    splitAmounts?: { cash: number; upi: number },
  ) => {
    if (collecting) return;
    setCollecting(true);
    try {
      const collected =
        method === 'SPLIT' ? (splitAmounts ? splitAmounts.cash + splitAmounts.upi : collectedAmount) : collectedAmount;
      const result = await collectPayment(
        orderId,
        method,
        collected,
        splitAmounts ? { CASH: splitAmounts.cash, UPI: splitAmounts.upi } : undefined,
      );
      if (result.status !== 'OK') {
        if (result.status === 'ERROR') showToast(result.message || 'Payment was not recorded', 'error');
        return;
      }
      const order = orders.find((o) => o.id === orderId);
      if (order) {
        const methodLabel =
          method === 'SPLIT' ? `Split (₹${splitAmounts?.cash ?? 0} Cash + ₹${splitAmounts?.upi ?? 0} UPI)` : method;
        setCompletedReceipt({ order, method: methodLabel, collected });
      }
      setPaymentModalOrder(null);
    } finally {
      setCollecting(false);
    }
  };

  const handleMarkDeliveredPrepaidWithReceipt = async (order: DeliveryOrder) => {
    const result = await collectPayment(order.id, 'PREPAID', order.grandTotal);
    if (result.status !== 'OK') {
      if (result.status === 'ERROR') showToast(result.message || 'Delivery was not completed', 'error');
      return;
    }
    setCompletedReceipt({ order, method: 'PREPAID (Online)', collected: order.grandTotal });
  };

  const handleRiderUnassign = async (orderId: string) => {
    const result = await useDeliveryStore.getState().assignDeliveryBoy(orderId, '', '');
    if (result.status === 'OK') showToast('Order unassigned — back to Ready queue.', 'success');
    else if (result.status === 'ERROR') showToast(result.message || 'Rider assignment was not changed', 'error');
  };

  return (
    <div className="h-[calc(100vh-64px)] sm:h-full overflow-hidden flex flex-col relative text-slate-800" style={{ background: 'transparent' }}>
      <div className="bg-white/80 backdrop-blur-xl border-b border-white/60 px-4 sm:px-6 py-3 flex-shrink-0 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-orange-100">
            <Bike className="h-5 w-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black text-slate-800 leading-tight">
              {isRiderMode ? 'My Deliveries' : 'Delivery Dispatch'}
            </h1>
            <p className="hidden sm:block text-[10px] font-bold text-slate-500">
              {isRiderMode ? 'Your active runs & available pickups' : 'Live dispatch board · assign riders · collect COD'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={refreshing}
            onClick={async () => {
              if (refreshing) return;
              setRefreshing(true);
              try {
                await fetchOrders();
                showToast('Latest deliveries loaded.', 'success');
              } catch (error) {
                showToast(error instanceof Error ? error.message : 'Refresh failed', 'error');
              } finally {
                setRefreshing(false);
              }
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer shadow-sm"
          >
            <RefreshCw className="h-3 w-3" /> {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          {!isRiderMode && (
            <button
              onClick={() => setShowRidersMobile((s) => !s)}
              className="sm:hidden px-3 py-2 text-xs font-black text-orange-600 bg-orange-50 rounded-xl border border-orange-100 flex items-center gap-1.5 cursor-pointer"
            >
              <User className="h-4 w-4" /> Riders
            </button>
          )}
        </div>
      </div>

      <DeliveryStatsBar
        isRiderMode={isRiderMode}
        orders={orders}
        myOrders={myOrders}
        currentUserId={currentUser?.id}
      />

      <div className="flex-1 overflow-hidden flex flex-col md:flex-row relative">
        <div className="flex-1 overflow-y-auto flex flex-col min-h-0">
          <AnimatePresence>
            {isRiderMode && myActiveRun && (
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                className="mx-4 sm:mx-6 mt-4 p-4 rounded-[20px] bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-200/50"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-white/20 rounded-lg">
                    <Navigation className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-orange-100">Active Run</span>
                  <span className="ml-auto text-[10px] font-black bg-white/20 px-2 py-0.5 rounded-full">
                    #{myActiveRun.orderNumber}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-black text-lg leading-tight">{myActiveRun.customerName}</p>
                    <p className="text-sm text-orange-100 font-bold flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5" /> {myActiveRun.deliveryAddress || 'No Address'}
                    </p>
                    {myActiveRun.customerPhone && (
                      <p className="text-xs text-orange-200 font-bold flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3" /> {myActiveRun.customerPhone}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black">₹{myActiveRun.grandTotal.toFixed(0)}</p>
                    <p className="text-[10px] font-black text-orange-200">
                      {myActiveRun.paymentStatus === 'COLLECTED' ? '✓ Paid' : 'COD'}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  {myActiveRun.paymentStatus === 'COLLECTED' ? (
                    <button
                      onClick={() => handleMarkDeliveredPrepaidWithReceipt(myActiveRun)}
                      className="flex-1 py-2.5 bg-white text-orange-600 font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow active:scale-95 cursor-pointer"
                    >
                      <Check className="h-4 w-4" /> Mark Delivered
                    </button>
                  ) : (
                    <button
                      onClick={() => setPaymentModalOrder(myActiveRun)}
                      className="flex-1 py-2.5 bg-white text-orange-600 font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow active:scale-95 cursor-pointer"
                    >
                      <Wallet className="h-4 w-4" /> Collect ₹{myActiveRun.grandTotal.toFixed(0)}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black text-slate-700 uppercase tracking-tight">
                {isRiderMode ? 'Available Pickups' : 'Orders'}
              </h2>
              <span className="text-[10px] font-black text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-full">
                {myOrders.length}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-60 min-w-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, order, address..."
                  className="w-full pl-9 pr-3 py-2 bg-white/80 backdrop-blur-xl border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20 shadow-sm transition-all"
                />
              </div>
              <button
                onClick={() => setFilterStatus((f) => (f === 'ACTIVE' ? 'ALL' : 'ACTIVE'))}
                className={`shrink-0 px-3 py-2 text-[10px] font-black rounded-xl border flex items-center gap-1 cursor-pointer transition-colors ${
                  filterStatus === 'ALL'
                    ? 'bg-orange-50 text-orange-700 border-orange-200'
                    : 'bg-white/80 text-slate-600 border-slate-200 shadow-sm'
                }`}
              >
                <Filter className="h-3 w-3" />
                {filterStatus === 'ALL' ? 'All' : 'Active'}
              </button>
            </div>
          </div>

          <div className="flex-1 px-4 sm:px-6 pb-8 overflow-y-auto">
            {myOrders.length === 0 ? (
              <div className="h-full w-full flex flex-col items-center justify-center text-center p-6 bg-white/40 border-2 border-dashed border-slate-200/60 rounded-[24px] min-h-[200px]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <SearchX className="h-6 w-6 text-slate-300" />
                </div>
                <p className="text-base font-black text-slate-700 mb-1">No orders found</p>
                <p className="text-xs font-bold text-slate-400">Delivery orders placed on POS will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 pb-24 md:pb-6">
                <AnimatePresence>
                  {myOrders.map((order) => (
                    <DeliveryOrderCard
                      key={order.id}
                      order={order}
                      kdsTicket={kdsTickets.find((t) => t.orderNumber === order.orderNumber)}
                      currentUser={currentUser}
                      onAssign={(riderId: string, riderName: string) => assignDeliveryBoy(order.id, riderId, riderName)}
                      onOpenPaymentModal={() => setPaymentModalOrder(order)}
                      onMarkDeliveredPrepaid={() => handleMarkDeliveredPrepaidWithReceipt(order)}
                      onOpenReturnModal={() => setReturnModalOrder(order)}
                      onRemove={() => removeOrder(order.id)}
                      onRiderUnassign={handleRiderUnassign}
                      availableRiders={availableRiders}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {!isRiderMode && (
          <RiderSidebar
            staffRiders={staffRiders}
            orders={orders}
            showMobile={showRidersMobile}
            onCloseMobile={() => setShowRidersMobile(false)}
            onSelectRider={setSelectedRiderSummary}
          />
        )}
      </div>

      <RiderRemittanceModal
        rider={selectedRiderSummary}
        currentUserId={currentUser?.id}
        orders={orders}
        isRiderMode={isRiderMode}
        onClose={() => setSelectedRiderSummary(null)}
        onToast={showToast}
      />

      <DeliveryPaymentModal
        order={paymentModalOrder}
        collecting={collecting}
        onClose={() => setPaymentModalOrder(null)}
        onSubmit={handleCollectPaymentSubmit}
      />

      <DeliveryReceiptModal receipt={completedReceipt} onClose={() => setCompletedReceipt(null)} />

      <ReturnOrderModal
        isOpen={!!returnModalOrder}
        onClose={() => setReturnModalOrder(null)}
        orderData={
          returnModalOrder
            ? {
                orderId: returnModalOrder.id,
                billNumber: returnModalOrder.orderNumber,
                orderType: 'DELIVERY',
                customerName: returnModalOrder.customerName,
                customerPhone: returnModalOrder.customerPhone,
                items: returnModalOrder.items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
                grandTotal: returnModalOrder.grandTotal,
                paymentMethod: returnModalOrder.paymentMethod,
              }
            : null
        }
        onConfirmReturn={() => {
          if (returnModalOrder) {
            useDeliveryStore.getState().updateOrderStatus(returnModalOrder.id, 'CANCELLED');
            showToast('Order returned & cancelled.', 'info');
          }
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100]"
          >
            <div
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl border font-black text-xs sm:text-sm ${
                toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : toast.type === 'error'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-orange-50 text-orange-700 border-orange-200'
              }`}
            >
              {toast.type === 'success' && <CheckCircle2 className="h-4 w-4" />}
              {toast.type === 'error' && <X className="h-4 w-4" />}
              {toast.type === 'info' && <RefreshCw className="h-4 w-4" />}
              {toast.message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
