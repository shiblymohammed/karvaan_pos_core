import React, { useEffect, useState, useRef } from 'react';
import { useKdsStore } from '../store/useKdsStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { MonitorSpeaker, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playAudioTone, playTtsAnnouncement } from '../utils/audioHelper';
import { getTtsToken } from '../utils/queueHelpers';
import { PromoCarousel } from './queue/PromoCarousel';
import { PreparingColumn } from './queue/PreparingColumn';
import { ReadyColumn } from './queue/ReadyColumn';
import './queue/queue-screen.css';

export const QueueScreen: React.FC = () => {
  const { tickets, updateElapsedTimes } = useKdsStore();
  const {
    orderTvEnabled,
    orderTvShowPopup, orderTvPlayAudio, orderTvAudioTone, orderTvCustomAudioData, setOrderTvAudio,
    orderTvTickerEnabled, orderTvTickerMessage, orderTvConfettiEnabled, orderTvTtsEnabled, orderTvTtsVoiceName,
    orderTvWaterColor, orderTvWaterFillEnabled, orderTvReadyBadgeEnabled, orderTvTimeWaitingEnabled,
    orderTvChaosAnimationEnabled, orderTvShowDelivery, orderTvLayoutMode, orderTvOrientation, orderTvPromoInterval, orderTvPromoMedia,
    orderTvSplitRatio, setOrderTvSplitRatio, orderTvPromoText, orderTvPromoQrUrl, orderTvPromoBgColor,
  } = useSettingsStore();

  const [lastReadyTicket, setLastReadyTicket] = useState<string | null>(null);
  const [showPopup, setShowPopup] = useState<{ show: boolean; ticket: any }>({ show: false, ticket: null });
  const [isDraggingDivider, setIsDraggingDivider] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isDraggingDivider) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const rawRatio = orderTvOrientation === 'HORIZONTAL'
        ? ((e.clientX - rect.left) / rect.width) * 100
        : ((e.clientY - rect.top) / rect.height) * 100;
      setOrderTvSplitRatio(Math.min(Math.max(rawRatio, 20), 80));
    };

    const handleMouseUp = () => setIsDraggingDivider(false);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
    };
  }, [isDraggingDivider, orderTvOrientation, setOrderTvSplitRatio]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen().catch(console.error);
    } else {
      await document.exitFullscreen().catch(console.error);
    }
  };

  useEffect(() => {
    updateElapsedTimes();
    const timer = setInterval(() => updateElapsedTimes(), 30000);
    return () => clearInterval(timer);
  }, []);

  const activeTickets = tickets.filter(
    (t) => t.status !== 'SERVED' && (orderTvShowDelivery || t.orderType !== 'DELIVERY'),
  );
  const preparingTickets = activeTickets
    .filter((t) => t.status === 'RECEIVED' || t.status === 'COOKING')
    .sort((a, b) => b.elapsedMinutes - a.elapsedMinutes);
  const readyTickets = activeTickets
    .filter((t) => t.status === 'READY')
    .sort((a, b) => b.elapsedMinutes - a.elapsedMinutes);

  const isSplit = orderTvLayoutMode === 'SPLIT_PROMO';

  useEffect(() => {
    if (!orderTvEnabled || readyTickets.length === 0) return;

    const newestReady = readyTickets[0];
    if (newestReady.id === lastReadyTicket) return;

    setLastReadyTicket(newestReady.id);
    if (orderTvPlayAudio) playAudioTone(orderTvAudioTone, orderTvCustomAudioData);
    if (orderTvTtsEnabled) {
      const spokenToken = getTtsToken(newestReady.orderNumber);
      playTtsAnnouncement(`Token ${spokenToken} is ready for pickup`, orderTvTtsVoiceName);
    }
    if (orderTvConfettiEnabled) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#fcd34d', '#f59e0b'],
        zIndex: 9999,
      });
    }
    if (orderTvShowPopup) setShowPopup({ show: true, ticket: newestReady });
  }, [readyTickets, lastReadyTicket]);

  useEffect(() => {
    if (!showPopup.show) return;
    const timer = setTimeout(() => setShowPopup((prev) => ({ ...prev, show: false })), 3000);
    return () => clearTimeout(timer);
  }, [showPopup.show]);

  if (!orderTvEnabled) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-64px)] bg-kv-creme text-kv-muted font-bold text-xl">
        <MonitorSpeaker className="h-16 w-16 mb-4 opacity-40 text-slate-400" />
        Order TV Screen is Disabled
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col h-[calc(100vh-64px)] bg-kv-creme overflow-hidden transition-colors duration-300 relative">
      <div className={`flex-1 flex overflow-hidden relative ${
        isSplit ? (orderTvOrientation === 'VERTICAL' ? 'flex-col' : 'flex-row') : 'flex-col'
      }`}>
        <div
          className={`flex flex-col relative z-30 shadow-[4px_0_24px_rgba(0,0,0,0.1)] bg-kv-creme/90 backdrop-blur-md ${isSplit ? 'flex-none' : 'flex-1'}`}
          style={isSplit ? { [orderTvOrientation === 'VERTICAL' ? 'height' : 'width']: `${orderTvSplitRatio}%` } : {}}
        >
          <div className={`flex items-center justify-between bg-kv-surface/90 backdrop-blur-sm border-b border-kv-border shadow-sm z-10 shrink-0 relative overflow-hidden ${isSplit ? 'px-2 py-1' : 'px-4 py-2'}`}>
            <button
              onClick={toggleFullscreen}
              className={`relative group flex items-center justify-center rounded-full border transition-all duration-200 cursor-pointer overflow-hidden bg-pos-input border-pos-border hover:bg-pos-card text-slate-500 shrink-0 ${isSplit ? 'w-6 h-6' : 'w-8 h-8'}`}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize className="w-[14px] h-[14px]" strokeWidth={2.5} /> : <Maximize className="w-[14px] h-[14px]" strokeWidth={2.5} />}
            </button>

            <div className={`flex items-center gap-2 absolute left-1/2 -translate-x-1/2 ${isSplit ? 'max-w-[60%]' : ''}`}>
              {!isSplit && (
                <div className="p-1.5 bg-kv-primary/10 text-kv-primary rounded-xl">
                  <MonitorSpeaker className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className={`font-black text-kv-dark tracking-tight leading-none truncate ${isSplit ? 'text-xs' : 'text-lg'}`}>
                  Order Status
                </h1>
                {!isSplit && (
                  <p className="text-kv-muted font-bold mt-0.5 text-[10px] text-center uppercase tracking-wider">
                    Please wait until your order number appears
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setOrderTvAudio(!orderTvPlayAudio, orderTvAudioTone, orderTvCustomAudioData)}
              className={`relative group flex items-center justify-center rounded-full border transition-all duration-200 cursor-pointer overflow-hidden shrink-0 ${isSplit ? 'w-6 h-6' : 'w-8 h-8'} ${
                orderTvPlayAudio
                  ? 'bg-pos-card border-emerald-500/30 hover:border-emerald-500/60 shadow-[0_2px_10px_rgba(16,185,129,0.1)]'
                  : 'bg-pos-input border-pos-border hover:bg-pos-card text-slate-500'
              }`}
              title={orderTvPlayAudio ? 'Mute Audio' : 'Enable Audio'}
            >
              <div className={`transition-transform duration-300 ${orderTvPlayAudio ? 'text-emerald-500 scale-100' : 'text-slate-400 scale-90'}`}>
                {orderTvPlayAudio ? <Volume2 className="w-[14px] h-[14px]" strokeWidth={2.5} /> : <VolumeX className="w-[14px] h-[14px]" strokeWidth={2.5} />}
              </div>
            </button>
          </div>

          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-60">
            <div
              className="absolute inset-0 animate-pan-bg"
              style={{
                backgroundImage: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.025) 0, rgba(0,0,0,0.025) 2px, transparent 2px, transparent 16px)',
                backgroundSize: '22.62px 22.62px',
              }}
            />
          </div>

          <div className={`flex-1 overflow-hidden relative z-10 ${isSplit ? 'queue-main-grid-container' : 'grid grid-cols-1 md:grid-cols-2 gap-0'}`}>
            <div className={isSplit ? 'queue-main-grid h-full' : 'contents'}>
              <PreparingColumn
                tickets={preparingTickets}
                isSplit={isSplit}
                waterFillEnabled={orderTvWaterFillEnabled}
                waterColor={orderTvWaterColor}
              />
              <ReadyColumn
                tickets={readyTickets}
                isSplit={isSplit}
                lastReadyTicket={lastReadyTicket}
                chaosAnimationEnabled={orderTvChaosAnimationEnabled}
                readyBadgeEnabled={orderTvReadyBadgeEnabled}
                timeWaitingEnabled={orderTvTimeWaitingEnabled}
                showPopup={showPopup}
              />
            </div>
          </div>
        </div>

        {isSplit && (
          <div
            className={`absolute z-40 flex items-center justify-center transition-colors duration-200 ${
              orderTvOrientation === 'VERTICAL'
                ? 'w-full h-8 -mt-4 cursor-row-resize hover:bg-white/10'
                : 'h-full w-8 -ml-4 cursor-col-resize hover:bg-white/10'
            }`}
            style={{ [orderTvOrientation === 'VERTICAL' ? 'top' : 'left']: `${orderTvSplitRatio}%` }}
            onMouseDown={() => setIsDraggingDivider(true)}
          >
            <div className={`rounded-full bg-white/40 backdrop-blur-md shadow-sm border border-white/20 ${orderTvOrientation === 'VERTICAL' ? 'w-16 h-1.5' : 'w-1.5 h-16'}`} />
          </div>
        )}

        {isSplit && (
          <div className="relative z-20 bg-black overflow-hidden flex-1 shadow-2xl">
            <PromoCarousel
              media={orderTvPromoMedia}
              interval={orderTvPromoInterval}
              bgColor={orderTvPromoBgColor}
              textOverlay={orderTvPromoText}
              qrUrl={orderTvPromoQrUrl}
            />
          </div>
        )}
      </div>

      {orderTvTickerEnabled && orderTvTickerMessage && (
        <div className="flex-none bg-white/80 backdrop-blur-xl border-t border-kv-border shadow-[0_-4px_25px_rgba(0,0,0,0.04)] relative z-50 flex items-center h-[52px]">
          <div className="flex-1 overflow-hidden relative h-full flex items-center">
            <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#fefaf3]/95 to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#fefaf3]/95 to-transparent z-10 pointer-events-none" />
            <div className="animate-marquee whitespace-nowrap inline-block text-kv-dark font-bold text-[15px] tracking-wide">
              {orderTvTickerMessage} <span className="text-emerald-500 mx-12 opacity-50">•</span> {orderTvTickerMessage} <span className="text-emerald-500 mx-12 opacity-50">•</span> {orderTvTickerMessage} <span className="text-emerald-500 mx-12 opacity-50">•</span> {orderTvTickerMessage} <span className="text-emerald-500 mx-12 opacity-50">•</span> {orderTvTickerMessage}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
