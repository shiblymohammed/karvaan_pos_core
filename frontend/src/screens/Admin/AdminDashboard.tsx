import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Download, RefreshCw, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { authorizedFetch } from '../../services/authFetch';
import { businessDate } from '../../services/businessDate';
import { DatePickerPopover } from '../../components/shared/DatePickerPopover';
import { ReturnOrderModal, ReturnOrderData } from '../../components/modals/ReturnOrderModal';
import { BillRecord, DailySummary, TopItem } from './dashboard/dashboardTypes';
import { DashboardOverviewTab } from './dashboard/DashboardOverviewTab';
import { DashboardBillsTab } from './dashboard/DashboardBillsTab';
import { DashboardTopItemsTab } from './dashboard/DashboardTopItemsTab';

export const AdminDashboard: React.FC = () => {
  const [viewDate, setViewDate] = useState(businessDate(new Date()));
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [bills, setBills] = useState<BillRecord[]>([]);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'BILLS' | 'ITEMS'>('OVERVIEW');
  const [returnModalData, setReturnModalData] = useState<ReturnOrderData | null>(null);

  const load = useCallback(async (date: string) => {
    setLoading(true);
    try {
      const [sumRes, billsRes, itemsRes] = await Promise.all([
        authorizedFetch(`/history/daily-summary?date=${date}`),
        authorizedFetch(`/history/bills?startDate=${date}&endDate=${date}&limit=100`),
        authorizedFetch(`/history/top-items?startDate=${date}&endDate=${date}&limit=10`),
      ]);
      if (sumRes.ok) setSummary(await sumRes.json());
      if (billsRes.ok) {
        const d = await billsRes.json();
        setBills(d.data || []);
      }
      if (itemsRes.ok) setTopItems(await itemsRes.json());
    } catch {
      // Backend offline — show empty state gracefully
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load(viewDate);
  }, [viewDate, load]);

  const shiftDate = (days: number) => {
    const d = new Date(viewDate);
    d.setDate(d.getDate() + days);
    if (businessDate(d) <= businessDate()) setViewDate(businessDate(d));
  };

  const isToday = viewDate === businessDate(new Date());

  const handleExportCSV = () => {
    if (!bills.length) return;
    const rows = [
      ['Bill #', 'Order Type', 'Customer', 'Payment', 'Subtotal', 'Discount', 'GST', 'Grand Total', 'Time'],
      ...bills.map((b) => [
        b.billNumber,
        b.orderType,
        b.customerName || 'Walk-in',
        b.paymentMethod,
        b.subtotal,
        b.discount,
        Math.max(0, b.grandTotal - (b.subtotal - b.discount)).toFixed(2),
        b.grandTotal,
        new Date(b.settledAt).toLocaleTimeString(),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Karvaan-Sales-${viewDate}.csv`;
    a.click();
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto overflow-x-hidden p-3 xl:px-4 xl:pt-4 xl:pb-6 pb-28 space-y-4 bg-[linear-gradient(135deg,#ecfccb,#ede9fe_35%,#e0f2fe_65%,#ecfccb)] transition-colors duration-300 text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-800">Sales Dashboard</h2>
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5">
            {isToday
              ? "Today's live performance"
              : `Report for ${new Date(viewDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
          </p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:w-auto pb-1 -mx-1 px-1">
          <div className="flex items-center gap-1 bg-white/70 backdrop-blur-xl border border-white/60 rounded-xl p-1 shadow-sm shrink-0">
            <button
              onClick={() => shiftDate(-1)}
              className="p-1.5 sm:p-2 rounded-lg hover:bg-white/50 transition-colors cursor-pointer text-slate-500 hover:text-slate-800"
            >
              <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            </button>
            <div className="flex items-center px-1">
              <DatePickerPopover date={viewDate} onChange={setViewDate} maxDate={businessDate(new Date())} />
            </div>
            <button
              onClick={() => shiftDate(1)}
              disabled={isToday}
              className="p-1.5 sm:p-2 rounded-lg hover:bg-white/50 transition-colors cursor-pointer text-slate-500 hover:text-slate-800 disabled:opacity-30"
            >
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </button>
          </div>
          <button
            onClick={() => void load(viewDate)}
            className="p-2 sm:p-2.5 bg-white/70 backdrop-blur-xl border border-white/60 rounded-xl hover:bg-white transition-colors cursor-pointer text-slate-500 shadow-sm shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 bg-[#b5ef85] hover:bg-[#a2db74] text-[#0d212b] font-extrabold rounded-xl shadow-sm transition-transform active:scale-95 cursor-pointer text-xs sm:text-sm border border-[#b5ef85]/50 shrink-0"
          >
            <Download className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" /> <span className="hidden sm:inline">Export</span> CSV
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8 gap-3 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="font-bold text-sm">Loading report data…</span>
        </div>
      )}

      {!loading && (
        <>
          <div className="flex bg-white/70 backdrop-blur-xl rounded-xl p-1 border border-white/60 w-full sm:w-fit shadow-sm overflow-x-auto no-scrollbar shrink-0 relative">
            {(['OVERVIEW', 'BILLS', 'ITEMS'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap z-10 ${
                  activeTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="adminTabsPill"
                    className="absolute inset-0 bg-slate-800 rounded-lg shadow-sm -z-10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                {tab === 'OVERVIEW' ? '📊 Overview' : tab === 'BILLS' ? '🧾 Bills' : '🍽️ Top Items'}
              </button>
            ))}
          </div>

          {activeTab === 'OVERVIEW' && <DashboardOverviewTab summary={summary} bills={bills} />}
          {activeTab === 'BILLS' && <DashboardBillsTab bills={bills} onSelectReturn={setReturnModalData} />}
          {activeTab === 'ITEMS' && <DashboardTopItemsTab topItems={topItems} />}
        </>
      )}

      <ReturnOrderModal isOpen={!!returnModalData} onClose={() => setReturnModalData(null)} orderData={returnModalData} />
    </div>
  );
};
