import React from 'react';
import { Edit2 } from 'lucide-react';

interface OwnersTableProps {
  owners: any[];
  onManage: (owner: any) => void;
}

export const OwnersTable: React.FC<OwnersTableProps> = ({ owners, onManage }) => (
  <div className="bg-white/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/60 shadow-sm overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[600px]">
        <thead>
          <tr className="bg-white/40 border-b border-white/60 text-slate-500 text-[10px] sm:text-xs uppercase tracking-wider font-bold">
            <th className="p-3 sm:p-4 pl-4 sm:pl-6">Owner Name</th>
            <th className="p-3 sm:p-4">Username</th>
            <th className="p-3 sm:p-4 hidden sm:table-cell">Joined Date</th>
            <th className="p-3 sm:p-4 text-center">Status</th>
            <th className="p-3 sm:p-4 text-right pr-4 sm:pr-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/40">
          {owners.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-6 sm:p-8 text-center text-slate-500 font-medium text-sm sm:text-base">
                No owners found.
              </td>
            </tr>
          ) : (
            owners.map((owner) => (
              <tr key={owner.id} className="hover:bg-white/40 transition-colors">
                <td className="p-3 sm:p-4 pl-4 sm:pl-6 font-black text-slate-800 text-sm sm:text-base">{owner.name}</td>
                <td className="p-3 sm:p-4 font-mono text-slate-600 text-xs sm:text-sm font-bold bg-white/50 px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg inline-block mt-1 sm:mt-3 border border-slate-200">
                  {owner.username}
                </td>
                <td className="p-3 sm:p-4 text-slate-600 font-bold text-xs sm:text-sm hidden sm:table-cell">
                  {new Date(owner.createdAt).toLocaleDateString()}
                </td>
                <td className="p-3 sm:p-4 text-center">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-black tracking-widest uppercase ${
                      owner.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {owner.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="p-3 sm:p-4 text-right pr-4 sm:pr-6">
                  <button
                    onClick={() => onManage(owner)}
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
