import React from 'react';
import { Package } from 'lucide-react';
import { pct, TopItem } from './dashboardTypes';

interface DashboardTopItemsTabProps {
  topItems: TopItem[];
}

export const DashboardTopItemsTab: React.FC<DashboardTopItemsTabProps> = ({ topItems }) => (
  <div className="space-y-4">
    {topItems.length === 0 ? (
      <div className="py-16 text-center text-slate-500 bg-white/70 backdrop-blur-xl rounded-3xl border border-white/60">
        <Package className="h-12 w-12 mx-auto mb-3 opacity-20" />
        <p className="font-black text-lg">No item data for this date</p>
      </div>
    ) : (
      topItems.map((item, idx) => {
        const maxSold = topItems[0]?.totalSold || 1;
        return (
          <div
            key={item.productId}
            className="bg-white/70 backdrop-blur-xl rounded-3xl border border-white/60 p-4 flex items-center gap-4 hover:shadow-md transition-all"
          >
            <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center font-black text-sm text-slate-500 border border-slate-200">
              {idx + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-sm text-slate-800 truncate">{item.productName}</p>
              <div className="mt-1.5 h-2 bg-slate-200/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                  style={{ width: `${pct(item.totalSold, maxSold)}%` }}
                />
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-black text-lg text-slate-800">{item.totalSold}</p>
              <p className="text-[10px] font-bold text-slate-500">sold</p>
            </div>
          </div>
        );
      })
    )}
  </div>
);
