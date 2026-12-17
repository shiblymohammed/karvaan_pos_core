import React, { useState } from 'react';
import { LayoutDashboard, LayoutTemplate, Monitor, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { canEditConfig } from '../../../services/configSnapshot';
import { Button, Input, SettingsHeader, SettingsRow, SettingsSection, Switch } from './SettingsPrimitives';

export const TvLayoutTab: React.FC = () => {
  const store = useSettingsStore();

  const [localTvLayoutMode, setLocalTvLayoutMode] = useState(store.orderTvLayoutMode);
  const [localTvOrientation, setLocalTvOrientation] = useState(store.orderTvOrientation);
  const [localTvTickerEnabled, setLocalTvTickerEnabled] = useState(store.orderTvTickerEnabled);
  const [localTvTickerMessage, setLocalTvTickerMessage] = useState(store.orderTvTickerMessage);

  const handleSave = () => {
    if (!canEditConfig(useSettingsStore.getState().serverRevision)) return;
    store.setOrderTvLayoutMode(localTvLayoutMode);
    store.setOrderTvOrientation(localTvOrientation);
    store.setOrderTvTicker(localTvTickerEnabled, localTvTickerMessage);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <SettingsHeader title="Order TV Layout" description="Configure the structural layout and orientation of the Order TV." />
      <SettingsSection>
        <SettingsRow
          label="Layout Mode"
          stackOnMobile
          description="Choose between a full queue or a split view with promotions."
          control={
            <div className="flex bg-white/50 backdrop-blur-md border border-white/40 p-1 rounded-xl w-full sm:max-w-[300px]">
              <button
                onClick={() => setLocalTvLayoutMode('FULL_QUEUE')}
                className={`relative flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[13px] font-bold transition-all active:scale-95 ${localTvLayoutMode === 'FULL_QUEUE' ? 'text-[#0f172a]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {localTvLayoutMode === 'FULL_QUEUE' && (
                  <motion.div layoutId="tvLayoutPill" className="absolute inset-0 bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] rounded-lg shadow-sm z-0" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
                <LayoutDashboard className="w-4 h-4 relative z-10" /> <span className="relative z-10">Full Queue</span>
              </button>
              <button
                onClick={() => setLocalTvLayoutMode('SPLIT_PROMO')}
                className={`relative flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[13px] font-bold transition-all active:scale-95 ${localTvLayoutMode === 'SPLIT_PROMO' ? 'text-[#0f172a]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {localTvLayoutMode === 'SPLIT_PROMO' && (
                  <motion.div layoutId="tvLayoutPill" className="absolute inset-0 bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] rounded-lg shadow-sm z-0" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
                <LayoutTemplate className="w-4 h-4 relative z-10" /> <span className="relative z-10">Split Promo</span>
              </button>
            </div>
          }
        />
        <SettingsRow
          label="Orientation"
          stackOnMobile
          description="Optimize the layout for landscape or portrait displays."
          control={
            <div className="flex bg-white/50 backdrop-blur-md border border-white/40 p-1 rounded-xl w-full sm:max-w-[300px]">
              <button
                onClick={() => setLocalTvOrientation('HORIZONTAL')}
                className={`relative flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[13px] font-bold transition-all active:scale-95 ${localTvOrientation === 'HORIZONTAL' ? 'text-[#0f172a]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {localTvOrientation === 'HORIZONTAL' && (
                  <motion.div layoutId="tvOrientationPill" className="absolute inset-0 bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] rounded-lg shadow-sm z-0" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
                <Monitor className="w-4 h-4 relative z-10" /> <span className="relative z-10">Landscape</span>
              </button>
              <button
                onClick={() => setLocalTvOrientation('VERTICAL')}
                className={`relative flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[13px] font-bold transition-all active:scale-95 ${localTvOrientation === 'VERTICAL' ? 'text-[#0f172a]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {localTvOrientation === 'VERTICAL' && (
                  <motion.div layoutId="tvOrientationPill" className="absolute inset-0 bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] rounded-lg shadow-sm z-0" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
                <Smartphone className="w-4 h-4 relative z-10" /> <span className="relative z-10">Portrait</span>
              </button>
            </div>
          }
        />
        <SettingsRow
          label="Promotional Ticker"
          description="Show a scrolling marquee text at the bottom of the screen."
          control={<Switch checked={localTvTickerEnabled} onChange={() => setLocalTvTickerEnabled(!localTvTickerEnabled)} />}
        />
        {localTvTickerEnabled && (
          <SettingsRow
            label="Ticker Message"
            stackOnMobile
            control={
              <Input
                type="text"
                value={localTvTickerMessage}
                onChange={(e) => setLocalTvTickerMessage(e.target.value)}
                placeholder="Ticker Message..."
                className="w-full sm:max-w-sm"
              />
            }
            border={false}
          />
        )}
      </SettingsSection>
      <div className="flex justify-end mt-6">
        <Button onClick={handleSave}>Save changes</Button>
      </div>
    </div>
  );
};
