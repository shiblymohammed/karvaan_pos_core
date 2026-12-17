export interface DailySummary {
  date: string;
  totalBills: number;
  grossRevenue: number;
  totalDiscount: number;
  totalGst: number;
  netRevenue: number;
  deliveriesCompleted: number;
  paymentBreakdown: Record<string, number>;
  orderTypeBreakdown: Record<string, number>;
}

export interface BillRecord {
  id: string;
  billNumber: string;
  orderType: string;
  subtotal: number;
  discount: number;
  grandTotal: number;
  paymentMethod: string;
  settledAt: string;
  customerName: string | null;
  cashier?: { name: string };
  order?: { orderNumber: string; items: any[] };
}

export interface TopItem {
  productId: string;
  productName: string;
  totalSold: number;
}

export const fmtCurrency = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
export const pct = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);

export const PAYMENT_COLORS: Record<string, string> = {
  CASH: '#f59e0b',
  UPI: '#10b981',
  CARD: '#3b82f6',
  CREDIT: '#8b5cf6',
  SPLIT: '#ec4899',
};

export const ORDER_TYPE_COLORS: Record<string, string> = {
  DINE_IN: '#10b981',
  PARCEL: '#f59e0b',
  DELIVERY: '#3b82f6',
};
