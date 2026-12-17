import React from 'react';
import { Edit2 } from 'lucide-react';

interface RestaurantsTableProps {
  restaurants: any[];
  onManage: (restaurant: any) => void;
}

export const RestaurantsTable: React.FC<RestaurantsTableProps> = ({ restaurants, onManage }) => (
  <div className="bg-white/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/60 shadow-sm overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[600px]">
        <thead>
          <tr className="bg-white/40 border-b border-white/60 text-slate-500 text-[10px] sm:text-xs uppercase tracking-wider font-bold">
            <th className="p-3 sm:p-4 pl-4 sm:pl-6">Restaurant Info</th>
            <th className="p-3 sm:p-4">Plan & Pricing</th>
            <th className="p-3 sm:p-4 hidden sm:table-cell">Expiry</th>
            <th className="p-3 sm:p-4 text-center">Status</th>
            <th className="p-3 sm:p-4 text-right pr-4 sm:pr-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/40">
          {restaurants.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-6 sm:p-8 text-center text-slate-500 font-medium text-sm sm:text-base">
                No restaurants found on network.
              </td>
            </tr>
          ) : (
            restaurants.map((rest) => (
              <tr key={rest.id} className="hover:bg-white/40 transition-colors">
                <td className="p-3 sm:p-4 pl-4 sm:pl-6">
                  <div className="font-black text-slate-800 text-sm sm:text-base tracking-tight truncate max-w-[150px] sm:max-w-[250px]">
                    {rest.name}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-500 font-bold mt-0.5 truncate max-w-[150px] sm:max-w-[250px]">
                    {rest.owner?.name || 'No Owner'}
                  </div>
                </td>
                <td className="p-3 sm:p-4">
                  <div className="font-black text-emerald-600 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                    {rest.subscriptionPlan || 'TRIAL'}
                    <span className="text-slate-700 bg-white/80 border border-slate-200 px-1.5 py-0.5 rounded-md sm:rounded-lg text-[9px] sm:text-[10px] font-mono inline-block w-fit">
                      ₹{rest.subscriptionPrice || 0}
                    </span>
                  </div>
                </td>
                <td className="p-3 sm:p-4 text-slate-600 font-bold text-xs sm:text-sm hidden sm:table-cell">
                  {rest.subscriptionExpiry ? new Date(rest.subscriptionExpiry).toLocaleDateString() : 'N/A'}
                </td>
                <td className="p-3 sm:p-4 text-center">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-black tracking-widest uppercase ${
                      rest.subscriptionStatus === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {rest.subscriptionStatus || 'ACTIVE'}
                  </span>
                </td>
                <td className="p-3 sm:p-4 text-right pr-4 sm:pr-6">
                  <button
                    onClick={() => onManage(rest)}
                    className="text-slate-600 hover:text-slate-900 bg-white/80 hover:bg-white shadow-sm px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl font-bold text-[10px] sm:text-xs transition-all border border-slate-200 active:scale-95 flex items-center gap-1 sm:gap-1.5 ml-auto"
                  >
                    <Edit2 className="h-3 w-3" /> <span className="hidden sm:inline">Manage</span>
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
