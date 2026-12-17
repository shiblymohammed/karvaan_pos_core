import React from 'react';
import { Bike, ChevronRight, X } from 'lucide-react';
import { DeliveryOrder } from '../../store/useDeliveryStore';

interface RiderSidebarProps {
  staffRiders: any[];
  orders: DeliveryOrder[];
  showMobile: boolean;
  onCloseMobile: () => void;
  onSelectRider: (rider: any) => void;
}

export const RiderSidebar: React.FC<RiderSidebarProps> = ({
  staffRiders,
  orders,
  showMobile,
  onCloseMobile,
  onSelectRider,
}) => (
  <>
    <div
      className={`${
        showMobile ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
      } fixed inset-y-0 right-0 z-40 md:relative w-72 lg:w-80 bg-white/90 backdrop-blur-2xl border-l border-slate-200/60 flex flex-col shrink-0 transition-transform duration-300 shadow-2xl md:shadow-none`}
    >
      <div className="px-5 py-4 border-b border-slate-200/60 flex items-center justify-between bg-white/60">
        <div>
          <h2 className="text-sm font-black text-slate-800 flex items-center gap-2">
            <Bike className="h-4 w-4 text-orange-500" /> RIDERS
          </h2>
          <p className="text-[10px] font-bold text-slate-500 mt-0.5">{staffRiders.length} on roster</p>
        </div>
        <button
          onClick={onCloseMobile}
          className="md:hidden p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {staffRiders.length === 0 ? (
          <div className="text-center p-6 text-slate-400 bg-white/50 rounded-2xl border border-slate-100">
            <Bike className="h-8 w-8 mx-auto opacity-30 mb-2" />
            <p className="text-xs font-black text-slate-600">No riders</p>
            <p className="text-[10px] font-bold mt-1">Add staff with "Delivery Rider" role.</p>
          </div>
        ) : (
          staffRiders.map((rider) => {
            const activeOrders = orders.filter((o) => o.deliveryBoyId === rider.id && o.status === 'OUT_FOR_DELIVERY');
            const completedToday = orders.filter((o) => o.deliveryBoyId === rider.id && o.status === 'DELIVERED').length;
            const isOnDelivery = activeOrders.length > 0;
            return (
              <div
                key={rider.id}
                onClick={() => onSelectRider(rider)}
                className={`relative overflow-hidden rounded-2xl border transition-all cursor-pointer hover:shadow-md active:scale-[0.98] group p-3.5 ${
                  isOnDelivery ? 'bg-orange-50/70 border-orange-200' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                {isOnDelivery && <div className="absolute top-0 left-0 w-1 h-full bg-orange-500 rounded-l-2xl" />}
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-[14px] flex items-center justify-center font-black text-sm shrink-0 shadow-sm ${
                      isOnDelivery ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {rider.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-sm text-slate-800 truncate">{rider.name}</p>
                    <p
                      className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${
                        isOnDelivery ? 'text-orange-500' : 'text-emerald-500'
                      }`}
                    >
                      {isOnDelivery ? '🛵 On Road' : '✓ Available'}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-orange-400 transition-colors" />
                </div>
                <div className="mt-3 flex items-center gap-4 pt-3 border-t border-slate-200/50">
                  <div>
                    <span className="text-[8px] font-black uppercase text-slate-400 block">Active</span>
                    <span className={`text-sm font-black ${isOnDelivery ? 'text-orange-600' : 'text-slate-500'}`}>
                      {activeOrders.length}
                    </span>
                  </div>
                  <div>
                    <span className="text-[8px] font-black uppercase text-slate-400 block">Trips Today</span>
                    <span className="text-sm font-black text-slate-700">{completedToday}</span>
                  </div>
                  <div className="ml-auto text-[9px] font-black text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    View Shift →
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
    {showMobile && (
      <div
        onClick={onCloseMobile}
        className="md:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 animate-in fade-in"
      />
    )}
  </>
);
