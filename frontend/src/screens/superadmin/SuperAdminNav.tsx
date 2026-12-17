import React from 'react';
import { motion } from 'framer-motion';
import { Building, ChevronLeft, ChevronRight, Lock, LogOut, ShieldCheck, Users } from 'lucide-react';

interface SuperAdminNavProps {
  activeTab: 'RESTAURANTS' | 'OWNERS';
  onTabChange: (tab: 'RESTAURANTS' | 'OWNERS') => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  currentUser: { name?: string; role?: string } | null;
  onLock: () => void;
  onLogout: () => void;
}

export const SuperAdminSidebar: React.FC<SuperAdminNavProps> = ({
  activeTab,
  onTabChange,
  isSidebarOpen,
  onToggleSidebar,
  currentUser,
  onLock,
  onLogout,
}) => (
  <aside
    className={`${
      isSidebarOpen ? 'w-20 md:w-[220px] translate-x-0 opacity-100' : 'w-16 md:w-[64px] translate-x-0 opacity-100'
    } hidden md:flex bg-transparent flex-col shrink-0 transition-all duration-300 z-30 relative`}
  >
    <button
      onClick={onToggleSidebar}
      className="hidden md:flex items-center justify-center h-32 w-5 rounded-r-xl bg-[#0d212b] bg-carbon-lines text-slate-400 hover:bg-[#8cc63f] hover:text-[#0f172a] active:scale-95 transition-all absolute -right-5 top-1/2 -translate-y-1/2 z-50 cursor-pointer drop-shadow-2xl group/notch select-none touch-manipulation"
    >
      {isSidebarOpen ? <ChevronLeft className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
    </button>

    <div className="h-16 flex items-center justify-between md:px-5 shrink-0 border-b border-white/5 relative">
      <div className="flex items-center gap-2 overflow-hidden">
        <img
          src="/logo/karvaan_logo_main.png"
          alt="Karvaan POS"
          className={`h-6 md:h-7 object-contain drop-shadow-sm transition-all duration-300 ${
            isSidebarOpen ? 'opacity-100 min-w-[120px]' : 'opacity-0 min-w-0 w-0 hidden md:block'
          }`}
        />
        {!isSidebarOpen && (
          <span className="hidden md:block text-[#8cc63f] font-black text-2xl tracking-tighter w-full text-center">
            K.
          </span>
        )}
      </div>
    </div>

    <nav className="flex-1 overflow-visible py-4 px-1.5 md:px-2 flex flex-col gap-2 items-center md:items-stretch relative z-40 overscroll-none touch-pan-y scroll-smooth">
      {[
        { id: 'RESTAURANTS' as const, label: 'Restaurants', Icon: Building },
        { id: 'OWNERS' as const, label: 'Platform Owners', Icon: Users },
      ].map(({ id, label, Icon }) => (
        <div key={id} className="relative group/navitem w-full flex justify-center">
          <button
            onClick={() => onTabChange(id)}
            className={`relative group/btn flex items-center gap-3.5 rounded-xl text-[15px] font-bold transition-all duration-300 ease-out cursor-pointer overflow-hidden select-none touch-manipulation active:scale-95 ${
              isSidebarOpen ? 'px-3 py-2.5 w-full justify-start' : 'w-12 h-12 justify-center shrink-0 p-0 hover:scale-[1.15] hover:z-50'
            } ${activeTab === id ? 'text-white' : 'text-slate-400 hover:text-white'}`}
          >
            {activeTab === id && (
              <div className="absolute inset-0 z-0 rounded-xl bg-gradient-to-br from-[#8cc63f] to-[#6a9a2a] shadow-[0_4px_12px_rgba(140,198,63,0.4)] border border-[#8cc63f]/50" />
            )}
            <Icon className="h-6 w-6 shrink-0 relative z-10" />
            <span className={`whitespace-nowrap relative z-10 transition-all duration-300 ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden'}`}>
              {label}
            </span>
          </button>
        </div>
      ))}

      <div className="mt-auto" />

      <div className="flex flex-col gap-2 pt-4 border-t border-white/5 w-full">
        <div className="relative group/navitem w-full flex justify-center mb-2">
          <div className={`relative flex items-center gap-3.5 rounded-xl transition-all duration-300 cursor-default select-none overflow-hidden ${isSidebarOpen ? 'px-3 py-2.5 w-full justify-start' : 'w-12 h-12 justify-center shrink-0 p-0'}`}>
            <div className="h-9 w-9 rounded-full bg-[#151e32] border border-white/10 flex items-center justify-center shrink-0 shadow-inner">
              <ShieldCheck className="h-5 w-5 text-[#8cc63f]" />
            </div>
            <div className={`flex-col items-start shrink-0 truncate transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 w-auto flex' : 'opacity-0 w-0 hidden'}`}>
              <span className="text-sm font-bold text-white leading-tight block truncate">{currentUser?.name}</span>
              <span className="text-[10px] uppercase font-black text-[#8cc63f] tracking-wide block">{currentUser?.role}</span>
            </div>
          </div>
        </div>

        <div className="relative group/navitem w-full flex justify-center">
          <button
            onClick={onLock}
            className={`relative group/btn flex items-center gap-3.5 rounded-xl text-[15px] font-bold transition-all duration-300 ease-out cursor-pointer overflow-hidden select-none touch-manipulation active:scale-95 ${
              isSidebarOpen ? 'px-3 py-2.5 w-full justify-start' : 'w-12 h-12 justify-center shrink-0 p-0'
            } text-amber-500/80 hover:text-amber-400 hover:bg-amber-500/10`}
          >
            <Lock className="h-6 w-6 shrink-0 relative z-10" />
            <span className={`whitespace-nowrap relative z-10 transition-all duration-300 ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden'}`}>
              Lock Terminal
            </span>
          </button>
        </div>

        <div className="relative group/navitem w-full flex justify-center">
          <button
            onClick={onLogout}
            className={`relative group/btn flex items-center gap-3.5 rounded-xl text-[15px] font-bold transition-all duration-300 ease-out cursor-pointer overflow-hidden select-none touch-manipulation active:scale-95 ${
              isSidebarOpen ? 'px-3 py-2.5 w-full justify-start' : 'w-12 h-12 justify-center shrink-0 p-0'
            } text-rose-500/80 hover:text-rose-400 hover:bg-rose-500/10`}
          >
            <LogOut className="h-6 w-6 shrink-0 relative z-10" />
            <span className={`whitespace-nowrap relative z-10 transition-all duration-300 ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden'}`}>
              Logout
            </span>
          </button>
        </div>
      </div>
    </nav>
  </aside>
);

export const SuperAdminMobileNav: React.FC<
  Pick<SuperAdminNavProps, 'activeTab' | 'onTabChange' | 'onLock' | 'onLogout'>
> = ({ activeTab, onTabChange, onLock, onLogout }) => (
  <div className="md:hidden fixed bottom-0 left-0 right-0 p-3 z-30 pointer-events-none transition-all duration-500">
    <nav className="flex items-center justify-around bg-[#0d212b]/90 backdrop-blur-3xl pb-safe pt-2 pb-2 px-2 rounded-[28px] border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.4)] pointer-events-auto">
      <button
        onClick={() => onTabChange('RESTAURANTS')}
        className="relative flex flex-col items-center justify-center w-[72px] h-[64px] rounded-2xl touch-manipulation active:scale-95 transition-transform"
      >
        {activeTab === 'RESTAURANTS' && (
          <motion.div layoutId="mobileSuperAdminTabs" className="absolute inset-0 bg-gradient-to-br from-[#8cc63f] to-[#6a9a2a] rounded-2xl shadow-sm z-0" />
        )}
        <Building className={`h-6 w-6 relative z-10 mb-1 ${activeTab === 'RESTAURANTS' ? 'text-white drop-shadow-sm' : 'text-slate-400'}`} />
        <span className={`text-[10px] font-bold relative z-10 tracking-tight leading-none ${activeTab === 'RESTAURANTS' ? 'text-white' : 'text-slate-400'}`}>Resto</span>
      </button>

      <button
        onClick={() => onTabChange('OWNERS')}
        className="relative flex flex-col items-center justify-center w-[72px] h-[64px] rounded-2xl touch-manipulation active:scale-95 transition-transform"
      >
        {activeTab === 'OWNERS' && (
          <motion.div layoutId="mobileSuperAdminTabs" className="absolute inset-0 bg-gradient-to-br from-[#8cc63f] to-[#6a9a2a] rounded-2xl shadow-sm z-0" />
        )}
        <Users className={`h-6 w-6 relative z-10 mb-1 ${activeTab === 'OWNERS' ? 'text-white drop-shadow-sm' : 'text-slate-400'}`} />
        <span className={`text-[10px] font-bold relative z-10 tracking-tight leading-none ${activeTab === 'OWNERS' ? 'text-white' : 'text-slate-400'}`}>Owners</span>
      </button>

      <div className="w-[1px] h-10 bg-white/10 mx-1" />

      <button
        onClick={onLock}
        className="relative flex flex-col items-center justify-center w-[72px] h-[64px] rounded-2xl touch-manipulation active:scale-95 transition-transform hover:bg-white/5"
      >
        <Lock className="h-6 w-6 relative z-10 mb-1 text-amber-500" />
        <span className="text-[10px] font-bold relative z-10 tracking-tight leading-none text-amber-500/80">Lock</span>
      </button>

      <button
        onClick={onLogout}
        className="relative flex flex-col items-center justify-center w-[72px] h-[64px] rounded-2xl touch-manipulation active:scale-95 transition-transform hover:bg-white/5"
      >
        <LogOut className="h-6 w-6 relative z-10 mb-1 text-rose-500" />
        <span className="text-[10px] font-bold relative z-10 tracking-tight leading-none text-rose-500/80">Logout</span>
      </button>
    </nav>
  </div>
);
