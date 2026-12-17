import React from 'react';

interface KpiCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  color: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({ label, value, sub, icon, color }) => (
  <div className="bg-white/70 backdrop-blur-xl p-4 sm:p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-lg hover:border-white transition-all flex items-center justify-between">
    <div>
      <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <h3 className={`text-xl sm:text-2xl font-black ${color}`}>{value}</h3>
      {sub && <p className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5">{sub}</p>}
    </div>
    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border ${color.replace('text-', 'bg-').replace('-600', '-50/80').replace('-400', '-950/40')} border-current/20`}>
      {icon}
    </div>
  </div>
);
