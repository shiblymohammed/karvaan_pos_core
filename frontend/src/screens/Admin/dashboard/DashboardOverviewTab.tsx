import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar,
} from 'recharts';
import { TrendingUp, CreditCard, Bike, DollarSign, BarChart2 } from 'lucide-react';
import {
  BillRecord,
  DailySummary,
  fmtCurrency,
  ORDER_TYPE_COLORS,
  PAYMENT_COLORS,
} from './dashboardTypes';

const KpiCard: React.FC<{
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  color: string;
}> = ({ label, value, sub, icon, color }) => (
  <div className="bg-white/70 backdrop-blur-xl p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-lg hover:border-white transition-all flex items-center justify-between">
    <div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <h3 className={`text-2xl font-black ${color}`}>{value}</h3>
      {sub && <p className="text-xs font-bold text-slate-500 mt-0.5">{sub}</p>}
    </div>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${color.replace('text-', 'bg-').replace('-600', '-50/80').replace('-400', '-950/40')} border-current/20`}>
      {icon}
    </div>
  </div>
);

interface DashboardOverviewTabProps {
  summary: DailySummary | null;
  bills: BillRecord[];
}

export const DashboardOverviewTab: React.FC<DashboardOverviewTabProps> = ({ summary, bills }) => {
  const hourlyData = Array.from({ length: 14 }, (_, i) => ({
    time: `${i + 9}:00`,
    sales: 0,
    orders: 0,
  }));
  bills.forEach((b) => {
    const idx = new Date(b.settledAt).getHours() - 9;
    if (idx >= 0 && idx < 14) {
      hourlyData[idx].sales += b.grandTotal;
      hourlyData[idx].orders += 1;
    }
  });

  const paymentData = Object.entries(summary?.paymentBreakdown || {}).map(([name, value]) => ({
    name,
    value,
    color: PAYMENT_COLORS[name] || '#94a3b8',
  }));

  const orderTypeData = Object.entries(summary?.orderTypeBreakdown || {}).map(([name, value]) => ({
    name: name.replace('_', ' '),
    value,
    color: ORDER_TYPE_COLORS[name] || '#94a3b8',
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Gross Revenue"
          value={fmtCurrency(summary?.grossRevenue || 0)}
          sub={`${summary?.totalBills || 0} bills settled`}
          icon={<TrendingUp className="h-6 w-6" />}
          color="text-emerald-600"
        />
        <KpiCard
          label="Net Revenue"
          value={fmtCurrency(summary?.netRevenue || 0)}
          sub={`After ₹${(summary?.totalDiscount || 0).toFixed(0)} discount`}
          icon={<DollarSign className="h-6 w-6" />}
          color="text-blue-600"
        />
        <KpiCard
          label="Avg Order Value"
          value={fmtCurrency(summary && summary.totalBills > 0 ? summary.grossRevenue / summary.totalBills : 0)}
          sub="Per transaction"
          icon={<CreditCard className="h-6 w-6" />}
          color="text-amber-600"
        />
        <KpiCard
          label="Deliveries Done"
          value={`${summary?.deliveriesCompleted || 0}`}
          sub="Delivered orders"
          icon={<Bike className="h-6 w-6" />}
          color="text-purple-600"
        />
      </div>

      {summary && summary.totalGst > 0 && (
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl border border-white/60 p-5 shadow-sm">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-3">GST Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs font-bold text-slate-500 mb-1">Total GST Collected</p>
              <p className="text-xl font-black text-slate-800">{fmtCurrency(summary.totalGst)}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 mb-1">CGST (2.5%)</p>
              <p className="text-xl font-black text-blue-600">{fmtCurrency(summary.totalGst / 2)}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 mb-1">SGST (2.5%)</p>
              <p className="text-xl font-black text-indigo-600">{fmtCurrency(summary.totalGst / 2)}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-lg transition-all">
          <h3 className="text-base font-black text-slate-800 mb-4">Hourly Sales Velocity</h3>
          <div className="h-64 w-full">
            {bills.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyData.filter((h) => h.sales > 0 || h.orders > 0)}>
                  <defs>
                    <linearGradient id="colorSales2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" className="opacity-50" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderColor: '#cbd5e1', borderRadius: '16px', fontWeight: 'bold', backdropFilter: 'blur(10px)' }}
                    formatter={(v: number) => [fmtCurrency(v), 'Revenue']}
                  />
                  <Area type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSales2)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <BarChart2 className="h-10 w-10 mx-auto mb-2 opacity-20" />
                  <p className="font-bold text-sm">No sales data for this date</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-xl p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-lg transition-all">
          <h3 className="text-base font-black text-slate-800 mb-4">Payment Methods</h3>
          <div className="h-64 w-full">
            {paymentData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paymentData} cx="50%" cy="45%" innerRadius={55} outerRadius={75} paddingAngle={4} dataKey="value" stroke="none">
                    {paymentData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderColor: '#cbd5e1', borderRadius: '16px', fontWeight: 'bold', backdropFilter: 'blur(10px)' }}
                    formatter={(v: number) => [fmtCurrency(v), '']}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontWeight: 700, fontSize: 12, color: '#475569' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500">
                <p className="font-bold text-sm">No payment data</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {orderTypeData.length > 0 && (
        <div className="bg-white/70 backdrop-blur-xl p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-lg transition-all">
          <h3 className="text-base font-black text-slate-800 mb-4">Revenue by Order Type</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderTypeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#cbd5e1" className="opacity-50" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} width={70} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderColor: '#cbd5e1', borderRadius: '16px', fontWeight: 'bold', backdropFilter: 'blur(10px)' }}
                  formatter={(v: number) => [fmtCurrency(v), 'Revenue']}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {orderTypeData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
