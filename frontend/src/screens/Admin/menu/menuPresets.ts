export const COLOR_MAP: Record<string, { bg: string; text: string; border: string; pill: string }> = {
  slate:   { bg: 'bg-slate-100',   text: 'text-slate-700',   border: 'border-slate-300',   pill: 'bg-slate-500' },
  amber:   { bg: 'bg-amber-100',   text: 'text-amber-700',   border: 'border-amber-300',   pill: 'bg-amber-500' },
  cyan:    { bg: 'bg-cyan-100',    text: 'text-cyan-700',    border: 'border-cyan-300',    pill: 'bg-cyan-500' },
  orange:  { bg: 'bg-orange-100',  text: 'text-orange-700',  border: 'border-orange-300',  pill: 'bg-orange-500' },
  red:     { bg: 'bg-red-100',     text: 'text-red-700',     border: 'border-red-300',     pill: 'bg-red-500' },
  yellow:  { bg: 'bg-yellow-100',  text: 'text-yellow-700',  border: 'border-yellow-300',  pill: 'bg-yellow-500' },
  pink:    { bg: 'bg-pink-100',    text: 'text-pink-700',    border: 'border-pink-300',    pill: 'bg-pink-500' },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-300', pill: 'bg-emerald-500' },
  purple:  { bg: 'bg-purple-100',  text: 'text-purple-700',  border: 'border-purple-300',  pill: 'bg-purple-500' },
  blue:    { bg: 'bg-blue-100',    text: 'text-blue-700',    border: 'border-blue-300',    pill: 'bg-blue-500' },
};

export const inputCls = 'w-full px-4 py-3 bg-white/60 border border-slate-200/80 rounded-2xl text-slate-700 text-sm font-bold focus:outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/20 shadow-sm transition-all';
export const labelCls = 'block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2';
