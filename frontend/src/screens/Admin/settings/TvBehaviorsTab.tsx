import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { canEditConfig } from '../../../services/configSnapshot';
import { Button, Select, SettingsHeader, SettingsRow, SettingsSection, Switch } from './SettingsPrimitives';

export const TvBehaviorsTab: React.FC = () => {
  const store = useSettingsStore();

  const [localTvEnabled, setLocalTvEnabled] = useState(store.orderTvEnabled);
  const [localTvPopup, setLocalTvPopup] = useState(store.orderTvShowPopup);
  const [localTvAudio, setLocalTvAudio] = useState(store.orderTvPlayAudio);
  const [localTvAudioTone, setLocalTvAudioTone] = useState(store.orderTvAudioTone);
  const [localTvTtsEnabled, setLocalTvTtsEnabled] = useState(store.orderTvTtsEnabled);
  const [localTvTtsVoiceName, setLocalTvTtsVoiceName] = useState(store.orderTvTtsVoiceName);
  const [localTvConfetti, setLocalTvConfetti] = useState(store.orderTvConfettiEnabled);
  const [localTvWaterFill, setLocalTvWaterFill] = useState(store.orderTvWaterFillEnabled);
  const [localTvWaterColor, setLocalTvWaterColor] = useState(store.orderTvWaterColor);
  const [localTvReadyBadge, setLocalTvReadyBadge] = useState(store.orderTvReadyBadgeEnabled);
  const [localTvTimeWaiting, setLocalTvTimeWaiting] = useState(store.orderTvTimeWaitingEnabled);
  const [localTvChaos, setLocalTvChaos] = useState(store.orderTvChaosAnimationEnabled);
  const [localTvShowDelivery, setLocalTvShowDelivery] = useState(store.orderTvShowDelivery);

  const handleSave = () => {
    if (!canEditConfig(useSettingsStore.getState().serverRevision)) return;
    store.setOrderTvEnabled(localTvEnabled);
    if (localTvPopup !== store.orderTvShowPopup) store.toggleOrderTvPopup();
    store.setOrderTvAudio(localTvAudio, localTvAudioTone, store.orderTvCustomAudioData);
    store.setOrderTvTts(localTvTtsEnabled, localTvTtsVoiceName);
    store.setOrderTvConfetti(localTvConfetti);
    store.setOrderTvWaterFill(localTvWaterFill);
    store.setOrderTvWaterColor(localTvWaterColor);
    store.setOrderTvReadyBadge(localTvReadyBadge);
    store.setOrderTvTimeWaiting(localTvTimeWaiting);
    store.setOrderTvChaosAnimation(localTvChaos);
    store.setOrderTvShowDelivery(localTvShowDelivery);
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      store.setOrderTvAudio(localTvAudio, 'custom', event.target?.result as string);
      setLocalTvAudioTone('custom');
    };
    reader.readAsDataURL(file);
  };

  const playTestAudio = () => {
    import('../../../utils/audioHelper').then(({ playAudioTone }) => {
      playAudioTone(localTvAudioTone, store.orderTvCustomAudioData);
    });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <SettingsHeader title="Order TV Behaviors" description="Configure alerts, sounds, and animations for the customer-facing Order TV." />
      <SettingsSection>
        <SettingsRow
          label="Enable Order TV Screen"
          description="Turn the customer-facing Order TV screen on or off entirely."
          control={<Switch checked={localTvEnabled} onChange={() => setLocalTvEnabled(!localTvEnabled)} />}
        />
        <SettingsRow
          label="Now Serving Popup"
          description="Show a massive alert when an order is marked ready."
          control={<Switch checked={localTvPopup} onChange={() => setLocalTvPopup(!localTvPopup)} />}
        />
        <SettingsRow
          label="Audio Chime"
          description="Play a sound over speakers when an order is ready."
          control={<Switch checked={localTvAudio} onChange={() => setLocalTvAudio(!localTvAudio)} />}
        />
        {localTvAudio && (
          <SettingsRow
            label="Chime Tone"
            stackOnMobile
            control={
              <div className="flex flex-col gap-3 w-full sm:max-w-[400px]">
                <div className="grid grid-cols-2 gap-1 p-1 bg-white/50 backdrop-blur-md border border-white/40 rounded-xl">
                  {[
                    { id: 'bell', label: 'Classic Bell' },
                    { id: 'chime', label: 'Soft Chime' },
                    { id: 'digital', label: 'Digital Beep' },
                    { id: 'custom', label: 'Custom File' },
                  ].map((tone) => (
                    <button
                      key={tone.id}
                      onClick={() => setLocalTvAudioTone(tone.id)}
                      className={`relative flex items-center justify-center py-2 px-3 rounded-lg text-[13px] font-bold transition-all active:scale-95 ${localTvAudioTone === tone.id ? 'text-[#0f172a]' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      {localTvAudioTone === tone.id && (
                        <motion.div
                          layoutId="chimeTonePill"
                          className="absolute inset-0 bg-gradient-to-r from-[#8cc63f] to-[#b5ef85] rounded-lg shadow-sm z-0"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{tone.label}</span>
                    </button>
                  ))}
                </div>
                <Button variant="secondary" onClick={playTestAudio} className="w-full flex justify-center items-center gap-2">
                  <Play className="w-4 h-4" /> Test Sound
                </Button>
                {localTvAudioTone === 'custom' && (
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="text-[13px] text-slate-500 w-full px-3 py-2 bg-white/50 border border-white/40 rounded-xl file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-[13px] file:font-bold file:bg-gradient-to-r file:from-[#8cc63f] file:to-[#b5ef85] file:text-[#0f172a] hover:file:opacity-90 transition-all cursor-pointer file:cursor-pointer file:shadow-sm"
                  />
                )}
              </div>
            }
          />
        )}
        <SettingsRow
          label="Voice Announcements (TTS)"
          description="Speak the order number when ready."
          control={<Switch checked={localTvTtsEnabled} onChange={() => setLocalTvTtsEnabled(!localTvTtsEnabled)} />}
        />
        {localTvTtsEnabled && (
          <SettingsRow
            label="TTS Voice"
            stackOnMobile
            control={
              <Select value={localTvTtsVoiceName} onChange={(e) => setLocalTvTtsVoiceName(e.target.value)} className="w-full sm:max-w-sm">
                <option value="">Default System Voice</option>
                {typeof window !== 'undefined' &&
                  'speechSynthesis' in window &&
                  window.speechSynthesis.getVoices().map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name}
                    </option>
                  ))}
              </Select>
            }
          />
        )}
        <SettingsRow
          label="Confetti Celebration"
          description="Burst confetti on the screen when an order is ready."
          control={<Switch checked={localTvConfetti} onChange={() => setLocalTvConfetti(!localTvConfetti)} />}
        />
        <SettingsRow
          label="Water Fill Animation"
          description="Show liquid filling up on prep tickets."
          control={<Switch checked={localTvWaterFill} onChange={() => setLocalTvWaterFill(!localTvWaterFill)} />}
        />
        {localTvWaterFill && (
          <SettingsRow
            label="Liquid Color"
            control={
              <input
                type="color"
                value={localTvWaterColor || '#fbbf24'}
                onChange={(e) => setLocalTvWaterColor(e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer border border-white/40 p-1 bg-white/50 shadow-sm"
              />
            }
          />
        )}
        <SettingsRow
          label="Ready Badge"
          description="Show a stamped badge on ready orders."
          control={<Switch checked={localTvReadyBadge} onChange={() => setLocalTvReadyBadge(!localTvReadyBadge)} />}
        />
        <SettingsRow
          label="Time Waiting"
          description="Show wait times on active tickets."
          control={<Switch checked={localTvTimeWaiting} onChange={() => setLocalTvTimeWaiting(!localTvTimeWaiting)} />}
        />
        <SettingsRow
          label="Chaos Animation"
          description="Tickets jump and shake intensely when ready."
          control={<Switch checked={localTvChaos} onChange={() => setLocalTvChaos(!localTvChaos)} />}
        />
        <SettingsRow
          label="Show Delivery Orders"
          description="Display delivery orders on the Order TV screen."
          control={<Switch checked={localTvShowDelivery} onChange={() => setLocalTvShowDelivery(!localTvShowDelivery)} />}
          border={false}
        />
      </SettingsSection>
      <div className="flex justify-end mt-6">
        <Button onClick={handleSave}>Save changes</Button>
      </div>
    </div>
  );
};
