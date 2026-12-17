import React from 'react';
import { Receipt, RotateCcw } from 'lucide-react';
import { ReturnOrderData } from '../../../components/modals/ReturnOrderModal';
import { BillRecord, fmtCurrency } from './dashboardTypes';

interface DashboardBillsTabProps {
  bills: BillRecord[];
  onSelectReturn: (data: ReturnOrderData) => void;
}

export const DashboardBillsTab: React.FC<DashboardBillsTabProps> = ({ bills, onSelectReturn }) => (
  <div className="bg-white/70 backdrop-blur-xl rounded-3xl border border-white/60 overflow-hidden shadow-sm">
    {bills.length === 0 ? (
      <div className="py-16 text-center text-slate-500">
        <Receipt className="h-12 w-12 mx-auto mb-3 opacity-20" />
        <p className="font-black text-lg">No bills for this date</p>
      </div>
    ) : (
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-white/40 border-b border-white/60 text-[11px] uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4 font-black">Bill #</th>
              <th className="py-3 px-4 font-black">Type</th>
              <th className="py-3 px-4 font-black">Customer</th>
              <th className="py-3 px-4 font-black">Payment</th>
              <th className="py-3 px-4 font-black">Discount</th>
              <th className="py-3 px-4 font-black text-right">Total</th>
              <th className="py-3 px-4 font-black text-right">Time</th>
              <th className="py-3 px-4 font-black text-right">Return</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((b) => (
              <tr key={b.id} className="border-b border-white/40 hover:bg-white/50 transition-colors">
                <td className="py-2.5 px-4 font-bold text-sm text-slate-800">{b.billNumber}</td>
                <td className="py-2.5 px-4">
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${
                      b.orderType === 'DINE_IN'
                        ? 'bg-emerald-100 text-emerald-700'
                        : b.orderType === 'DELIVERY'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {b.orderType?.replace('_', ' ')}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-sm font-bold text-slate-500">{b.customerName || '—'}</td>
                <td className="py-2.5 px-4">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-white/60 border border-slate-200 text-slate-600">
                    {b.paymentMethod}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-sm font-bold text-rose-500">
                  {b.discount > 0 ? `-₹${b.discount.toFixed(0)}` : '—'}
                </td>
                <td className="py-2.5 px-4 font-black text-emerald-600 text-right">{fmtCurrency(b.grandTotal)}</td>
                <td className="py-2.5 px-4 text-xs font-bold text-slate-500 text-right">
                  {new Date(b.settledAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="py-2.5 px-4 text-right">
                  <button
                    onClick={() =>
                      onSelectReturn({
                        billNumber: b.billNumber,
                        orderType: b.orderType,
                        customerName: b.customerName || undefined,
                        items:
                          b.order?.items?.map((i: any) => ({
                            name: i.product?.name || i.name || 'Item',
                            quantity: i.quantity,
                            price: i.price,
                          })) || [],
                        grandTotal: b.grandTotal,
                        paymentMethod: b.paymentMethod,
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 text-[10px] font-black transition-colors cursor-pointer active:scale-95"
                    title="Process Return / Refund"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Return
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-white/60 bg-white/40">
              <td colSpan={5} className="py-3 px-4 font-black text-sm text-slate-800">
                Total ({bills.length} bills)
              </td>
              <td className="py-3 px-4 font-black text-emerald-600 text-right text-base">
                {fmtCurrency(bills.reduce((s, b) => s + b.grandTotal, 0))}
              </td>
              <td />
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    )}
  </div>
);
