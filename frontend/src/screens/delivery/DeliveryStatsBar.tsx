import React from 'react';
import { DeliveryOrder } from '../../store/useDeliveryStore';

interface DeliveryStatsBarProps {
  isRiderMode: boolean;
  orders: DeliveryOrder[];
  myOrders: DeliveryOrder[];
  currentUserId?: string;
}

export const DeliveryStatsBar: React.FC<DeliveryStatsBarProps> = ({
  isRiderMode,
  orders,
  myOrders,
  currentUserId,
}) => {
  if (isRiderMode) {
    return (
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-4 sm:px-6 py-2.5 flex items-center gap-4 overflow-x-auto hide-scrollbar shrink-0">
        <div className="flex items-center gap-2 shrink-0">
          <div>
            <p className="text-[9px] font-black text-orange-200 uppercase tracking-widest">My Active</p>
            <p className="text-base font-black text-white">
              {myOrders.filter((o) => o.deliveryBoyId === currentUserId && o.status === 'OUT_FOR_DELIVERY').length}
            </p>
          </div>
        </div>
        <div className="w-px h-6 bg-orange-400/50 shrink-0" />
        <div className="flex items-center gap-2 shrink-0">
          <div>
            <p className="text-[9px] font-black text-orange-200 uppercase tracking-widest">Completed</p>
            <p className="text-base font-black text-white">
              {orders.filter((o) => o.deliveryBoyId === currentUserId && o.status === 'DELIVERED').length}
            </p>
          </div>
        </div>
        <div className="w-px h-6 bg-orange-400/50 shrink-0" />
        <div className="flex items-center gap-2 shrink-0">
          <div>
            <p className="text-[9px] font-black text-yellow-200 uppercase tracking-widest">COD to Collect</p>
            <p className="text-base font-black text-yellow-100">
              ₹
              {myOrders
                .filter((o) => o.deliveryBoyId === currentUserId && o.paymentStatus !== 'COLLECTED')
                .reduce((s, o) => s + o.grandTotal, 0)
                .toFixed(0)}
            </p>
          </div>
        </div>
        <div className="ml-auto">
          <span className="text-[10px] font-black text-orange-200">
            Available pickups: {myOrders.filter((o) => !o.deliveryBoyId).length}
          </span>
        </div>
      </div>
    );
  }

  const allDeliv = orders.filter((o) => o.orderType === 'DELIVERY');
  const pendingCount = allDeliv.filter((o) => o.status === 'RECEIVED' || o.status === 'PREPARING').length;
  const readyCount = allDeliv.filter((o) => o.status === 'READY').length;
  const onRoadCount = allDeliv.filter((o) => o.status === 'OUT_FOR_DELIVERY').length;
  const codPendingAmt = allDeliv
    .filter((o) => o.paymentStatus !== 'COLLECTED' && !['DELIVERED', 'CANCELLED'].includes(o.status))
    .reduce((s, o) => s + o.grandTotal, 0);

  return (
    <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-4 sm:px-6 py-2.5 flex items-center gap-4 sm:gap-6 overflow-x-auto hide-scrollbar shrink-0">
      {[
        { label: 'Pending', value: pendingCount, color: 'text-orange-100' },
        { label: 'Ready', value: readyCount, color: 'text-white' },
        { label: 'On Road', value: onRoadCount, color: 'text-white' },
        { label: 'COD Due', value: `₹${codPendingAmt.toFixed(0)}`, color: 'text-yellow-200' },
      ].map((stat, i, arr) => (
        <React.Fragment key={stat.label}>
          <div className="flex items-center gap-2 shrink-0">
            <div>
              <p className="text-[9px] font-black text-orange-200 uppercase tracking-widest">{stat.label}</p>
              <p className={`text-base font-black ${stat.color}`}>{stat.value}</p>
            </div>
          </div>
          {i < arr.length - 1 && <div className="w-px h-6 bg-orange-400/50 shrink-0" />}
        </React.Fragment>
      ))}
      <div className="ml-auto flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-black text-orange-200 uppercase tracking-widest">
          {allDeliv.filter((o) => o.status === 'DELIVERED').length} delivered today
        </span>
      </div>
    </div>
  );
};
