import React from 'react';

export const SettingsHeader: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <div className="mb-8 border-b border-white/20 pb-6">
    <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">{title}</h1>
    <p className="text-[14px] text-slate-500 mt-1">{description}</p>
  </div>
);

export const SettingsSection: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="border border-white/40 rounded-[24px] overflow-hidden bg-white/60 backdrop-blur-xl mb-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
    {children}
  </div>
);

export const SettingsRow: React.FC<{
  label: string;
  description?: string;
  control: React.ReactNode;
  border?: boolean;
  stackOnMobile?: boolean;
}> = ({ label, description, control, border = true, stackOnMobile = false }) => (
  <div className={`p-4 sm:p-5 flex ${stackOnMobile ? 'flex-col sm:flex-row sm:items-center items-start' : 'flex-row items-center'} justify-between gap-4 sm:gap-6 ${border ? 'border-b border-white/40 last:border-b-0' : ''}`}>
    <div className="flex-1 pr-2 sm:pr-4">
      <h3 className="text-[14px] font-bold text-slate-800">{label}</h3>
      {description && <p className="text-[13px] text-slate-500 mt-1 leading-relaxed hidden sm:block">{description}</p>}
      {description && stackOnMobile && <p className="text-[12px] text-slate-500 mt-1 leading-relaxed sm:hidden block">{description}</p>}
      {description && !stackOnMobile && <p className="text-[12px] text-slate-500 mt-0.5 leading-tight sm:hidden block">{description}</p>}
    </div>
    <div className={`shrink-0 flex justify-end ${stackOnMobile ? 'w-full sm:w-auto sm:min-w-[200px]' : ''}`}>
      {control}
    </div>
  </div>
);

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input
    ref={ref}
    {...props}
    className={`w-full px-4 py-2.5 bg-white/50 backdrop-blur-md border border-white/40 rounded-xl text-slate-900 text-[14px] font-medium focus:outline-none focus:border-[#8cc63f] focus:ring-4 focus:ring-[#8cc63f]/20 shadow-sm transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${props.className || ''}`}
  />
));

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...props }, ref) => (
  <div className={`relative ${className || 'w-full'}`}>
    <select
      ref={ref}
      {...props}
      className="w-full appearance-none px-4 py-2.5 bg-white/50 backdrop-blur-md border border-white/40 rounded-xl text-slate-900 text-[14px] font-bold focus:outline-none focus:border-[#8cc63f] focus:ring-4 focus:ring-[#8cc63f]/20 shadow-sm transition-all pr-10 cursor-pointer"
    >
      {children}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
    </div>
  </div>
));

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }> = ({
  children, variant = 'primary', className = '', ...props
}) => {
  const base = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[14px] font-bold rounded-xl transition-all focus:outline-none active:scale-95';
  const variants = {
    primary: 'bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] text-[#0f172a] shadow-[0_4px_12px_rgba(140,198,63,0.3)] hover:shadow-[0_6px_16px_rgba(140,198,63,0.4)]',
    secondary: 'bg-white/60 backdrop-blur-md text-slate-700 border border-white/60 hover:bg-white/80 shadow-sm',
    danger: 'bg-gradient-to-r from-rose-500 to-rose-400 text-white shadow-[0_4px_12px_rgba(244,63,94,0.3)] hover:shadow-[0_6px_16px_rgba(244,63,94,0.4)]',
    ghost: 'bg-transparent text-slate-500 hover:bg-white/40 hover:text-slate-900',
  };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props}>{children}</button>;
};

export const Switch: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-4 focus:ring-[#8cc63f]/20 transition-colors duration-300 ease-in-out shadow-inner ${checked ? 'bg-[#8cc63f]' : 'bg-slate-200'}`}
  >
    <span aria-hidden="true" className={`pointer-events-none absolute left-0.5 inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);
