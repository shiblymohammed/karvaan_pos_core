export const DELIVERY_STATUS_CONFIG: Record<string, { label: string; bar: string; badge: string; text: string }> = {
  RECEIVED:         { label: 'Received',  bar: 'bg-blue-500',    badge: 'bg-blue-100 border-blue-200 text-blue-700',       text: 'text-blue-700' },
  PREPARING:        { label: 'Preparing', bar: 'bg-amber-400',   badge: 'bg-amber-50 border-amber-200 text-amber-700',     text: 'text-amber-700' },
  READY:            { label: 'Ready',     bar: 'bg-emerald-500', badge: 'bg-emerald-50 border-emerald-200 text-emerald-700', text: 'text-emerald-700' },
  OUT_FOR_DELIVERY: { label: 'On Road',   bar: 'bg-orange-500',  badge: 'bg-orange-50 border-orange-200 text-orange-700',  text: 'text-orange-700' },
  DELIVERED:        { label: 'Delivered', bar: 'bg-slate-300',   badge: 'bg-slate-100 border-slate-200 text-slate-500',    text: 'text-slate-500' },
  CANCELLED:        { label: 'Cancelled', bar: 'bg-rose-400',    badge: 'bg-rose-50 border-rose-200 text-rose-600',        text: 'text-rose-600' },
};
