import React, { useState } from 'react';
import {
  Wifi,
  MonitorSpeaker,
  Play,
  LayoutDashboard,
  LayoutTemplate,
  MessageSquare,
  Database,
  Printer,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SettingsHeader } from './settings/SettingsPrimitives';
import { NetworkSyncTab } from './settings/NetworkSyncTab';
import { BackupSettingsTab } from './settings/BackupSettingsTab';
import { PosConfigTab } from './settings/PosConfigTab';
import { WorkspaceSettingsTab } from './settings/WorkspaceSettingsTab';
import { TvBehaviorsTab } from './settings/TvBehaviorsTab';
import { TvLayoutTab } from './settings/TvLayoutTab';
import { TvMediaTab } from './settings/TvMediaTab';

const MOBILE_TABS = [
  { id: 'general-network', label: 'Network', icon: Wifi },
  { id: 'general-workspace', label: 'Workspace', icon: LayoutDashboard },
  { id: 'hardware', label: 'Hardware', icon: Printer },
  { id: 'tv-behaviors', label: 'TV Behaviors', icon: MonitorSpeaker },
  { id: 'tv-layout', label: 'TV Layout', icon: LayoutTemplate },
  { id: 'tv-media', label: 'Promo Media', icon: Play },
  { id: 'pos-config', label: 'POS Config', icon: MessageSquare },
  { id: 'backup', label: 'Backup', icon: Database },
];

export const AdminSettingsManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState('general-network');

  const renderNavButton = (id: string, label: string, Icon: any) => (
    <button
      key={id}
      onClick={() => setActiveTab(id)}
      className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-bold transition-all active:scale-95 ${
        activeTab === id ? 'text-[#0f172a]' : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
      }`}
    >
      {activeTab === id && (
        <motion.div
          layoutId="sidebarActiveTab"
          className="absolute inset-0 bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] rounded-xl shadow-[0_4px_12px_rgba(140,198,63,0.3)] z-0"
          initial={false}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
      <Icon className={`w-4 h-4 relative z-10 ${activeTab === id ? 'text-[#0f172a]' : 'text-slate-400'}`} />
      <span className="relative z-10">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col md:flex-row h-full bg-transparent overflow-hidden text-slate-900 font-sans">
      <div className="md:hidden bg-white/60 backdrop-blur-xl border-b border-white/40 shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 p-3 min-w-max">
          {MOBILE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-bold transition-all active:scale-95 ${
                  isActive ? 'text-[#0f172a]' : 'bg-white/40 text-slate-600 border border-white/40'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveTab"
                    className="absolute inset-0 bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] rounded-full shadow-md z-0"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className={`w-3.5 h-3.5 relative z-10 ${isActive ? 'text-[#0f172a]' : 'text-slate-400'}`} />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <aside className="w-64 bg-white/40 backdrop-blur-xl border-r border-white/20 flex-col shrink-0 overflow-y-auto hidden md:flex">
        <div className="p-5 pb-3">
          <h2 className="text-[22px] font-bold text-slate-900 tracking-tight">Settings</h2>
        </div>
        <nav className="flex-1 px-3 space-y-6 pb-6">
          <div>
            <h3 className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">System</h3>
            <div className="space-y-0.5">
              {renderNavButton('general-network', 'Network & Sync', Wifi)}
              {renderNavButton('general-workspace', 'Workspace', LayoutDashboard)}
              {renderNavButton('hardware', 'Hardware & Printers', Printer)}
              {renderNavButton('backup', 'Backup & Restore', Database)}
            </div>
          </div>
          <div>
            <h3 className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Order TV</h3>
            <div className="space-y-0.5">
              {renderNavButton('tv-behaviors', 'Behaviors', MonitorSpeaker)}
              {renderNavButton('tv-layout', 'Layout', LayoutTemplate)}
              {renderNavButton('tv-media', 'Promo Media', Play)}
            </div>
          </div>
          <div>
            <h3 className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">POS Config</h3>
            <div className="space-y-0.5">
              {renderNavButton('pos-config', 'Quick Notes & Discounts', MessageSquare)}
            </div>
          </div>
        </nav>
      </aside>

      <main className="flex-1 bg-transparent overflow-y-auto w-full pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto p-4 md:p-12 pb-32">
          {activeTab === 'general-network' && <NetworkSyncTab />}
          {activeTab === 'general-workspace' && <WorkspaceSettingsTab />}
          {activeTab === 'hardware' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <SettingsHeader
                title="Printer & Hardware"
                description="Open Printing in the sidebar to upload your logo, edit restaurant details, choose checkout printing and configure printers."
              />
            </div>
          )}
          {activeTab === 'tv-behaviors' && <TvBehaviorsTab />}
          {activeTab === 'tv-layout' && <TvLayoutTab />}
          {activeTab === 'tv-media' && <TvMediaTab />}
          {activeTab === 'pos-config' && <PosConfigTab />}
          {activeTab === 'backup' && <BackupSettingsTab />}
        </div>
      </main>
    </div>
  );
};
