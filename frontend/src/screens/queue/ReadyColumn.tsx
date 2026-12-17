import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat } from 'lucide-react';
import { formatDisplayToken } from '../../utils/queueHelpers';

interface ReadyColumnProps {
  tickets: any[];
  isSplit: boolean;
  lastReadyTicket: string | null;
  chaosAnimationEnabled: boolean;
  readyBadgeEnabled: boolean;
  timeWaitingEnabled: boolean;
  showPopup: { show: boolean; ticket: any };
}

export const ReadyColumn: React.FC<ReadyColumnProps> = ({
  tickets,
  isSplit,
  lastReadyTicket,
  chaosAnimationEnabled,
  readyBadgeEnabled,
  timeWaitingEnabled,
  showPopup,
}) => (
  <div className={`flex flex-col h-full bg-kv-primary/5 relative ${isSplit ? 'ticket-container' : ''}`}>
    <div className={`bg-[#b5ef85]/20 backdrop-blur-md sticky top-0 z-10 border-b border-[#b5ef85]/40 shadow-sm flex items-center justify-between ${isSplit ? 'px-2 py-1.5' : 'p-4'}`}>
      <h2 className={`font-black text-[#2e5904] flex items-center ${isSplit ? 'column-header-title gap-1 truncate' : 'text-2xl gap-3'}`}>
        <ChefHat className={`text-[#4a8a0a] shrink-0 ${isSplit ? 'column-header-icon' : 'h-6 w-6'}`} />
        Ready
      </h2>
      <span className={`font-bold text-[#2e5904] bg-[#b5ef85]/40 rounded-full shrink-0 ${isSplit ? 'text-[9px] px-1.5 py-0.5' : 'text-xs px-3 py-1'}`}>
        {tickets.length}
      </span>
    </div>

    <div className={`flex-1 overflow-y-auto custom-scrollbar ${isSplit ? 'p-3' : 'p-4 md:p-6'}`}>
      <div className={`auto-rows-max ${isSplit ? 'ticket-grid' : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'}`}>
        <AnimatePresence mode="popLayout">
          {tickets.map((ticket, index) => (
            <motion.div
              layoutId={`ticket-${ticket.id}`}
              key={ticket.id}
              initial={{ opacity: 0, x: -30, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 250, damping: 25 }}
              style={{ animationDelay: `${index * 0.2}s` }}
              className={`relative shadow-md border-2 flex flex-col overflow-hidden w-full group ${isSplit ? 'rounded-lg' : 'rounded-xl'} ${
                ticket.id === lastReadyTicket
                  ? 'bg-[#b5ef85] border-[#a2db74] text-[#2e5904] ' +
                    (chaosAnimationEnabled
                      ? 'animate-[ticket-jump_1.5s_ease-in-out_infinite] z-20'
                      : 'animate-[pulse_1.5s_ease-in-out_4]')
                  : 'bg-white border-[#b5ef85] text-kv-dark ' +
                    (chaosAnimationEnabled ? 'animate-[ticket-shake_2s_ease-in-out_infinite]' : '')
              }`}
            >
              <div className={`absolute inset-0 z-20 pointer-events-none overflow-hidden ${isSplit ? 'rounded-lg' : 'rounded-xl'}`}>
                <div
                  className="w-full h-[200%] bg-gradient-to-r from-transparent via-white/70 to-transparent absolute top-[-50%] left-0 animate-[shimmer_4s_infinite]"
                  style={{ filter: 'blur(4px)' }}
                />
              </div>

              {!isSplit && (
                <>
                  <div className={`absolute -left-3 top-1/2 w-6 h-6 rounded-full -translate-y-1/2 border-r-2 z-10 hidden sm:block ${ticket.id === lastReadyTicket ? 'bg-kv-primary/5 border-[#a2db74]' : 'bg-kv-primary/5 border-[#b5ef85]'}`} />
                  <div className={`absolute -right-3 top-1/2 w-6 h-6 rounded-full -translate-y-1/2 border-l-2 z-10 hidden sm:block ${ticket.id === lastReadyTicket ? 'bg-kv-primary/5 border-[#a2db74]' : 'bg-kv-primary/5 border-[#b5ef85]'}`} />
                </>
              )}

              <div className={`border-b-2 border-dashed flex justify-between items-center font-black uppercase tracking-wider ${isSplit ? 'px-2 py-1 text-[9px]' : 'px-3 py-2 text-[10px]'} ${ticket.id === lastReadyTicket ? 'bg-white/30 border-[#2e5904]/20' : 'bg-[#b5ef85]/20 border-[#b5ef85]'}`}>
                <span>{ticket.orderType}</span>
                <span className="flex items-center gap-1">
                  <ChefHat className={isSplit ? 'w-2.5 h-2.5' : 'w-3 h-3'} /> READY
                </span>
              </div>

              <div className={`flex flex-col items-center justify-center overflow-hidden relative z-10 ${isSplit ? 'px-2 py-3' : 'px-2 py-4'}`}>
                <span className={`font-black tracking-tighter tabular-nums text-center break-words w-full leading-none drop-shadow-sm px-1 ${isSplit ? 'ticket-number' : 'text-2xl sm:text-3xl xl:text-4xl'}`}>
                  {formatDisplayToken(ticket.orderNumber)}
                </span>
                {ticket.orderNumber.includes('-') && (
                  <span className="text-[9px] font-bold text-[#2e5904]/70 tracking-tight mt-1 truncate max-w-full">
                    {ticket.orderNumber}
                  </span>
                )}
              </div>

              {readyBadgeEnabled && (
                <div className={`absolute rotate-12 z-30 pointer-events-none animate-[bounce_0.5s_ease-out] ${isSplit ? 'top-1 right-1' : 'top-2 right-2'}`}>
                  <div className={`border-[#3a5a14] text-[#3a5a14] font-black rounded shadow-sm bg-white/80 uppercase tracking-widest ${isSplit ? 'border-2 text-[8px] px-1.5 py-0.5' : 'border-[3px] text-[10px] px-2 py-0.5'}`}>
                    Ready!
                  </div>
                </div>
              )}

              {(ticket.customerName || timeWaitingEnabled) && (
                <div className={`border-t-2 border-dashed flex justify-between items-center font-bold truncate z-10 relative ${isSplit ? 'px-2 py-1 text-[9px]' : 'px-3 py-1.5 text-[10px]'} ${ticket.id === lastReadyTicket ? 'bg-white/30 border-[#2e5904]/20' : 'bg-[#b5ef85]/20 border-[#b5ef85]'}`}>
                  <span className="truncate flex-1">{ticket.customerName}</span>
                  {timeWaitingEnabled && ticket.readyAt && (
                    <span className={`text-[#3a5a14] whitespace-nowrap bg-white/50 rounded shadow-sm font-black flex items-center ${isSplit ? 'px-1 ml-1 text-[8px]' : 'px-1.5 ml-2'}`}>
                      Wait: {Math.floor((new Date().getTime() - new Date(ticket.readyAt).getTime()) / 60000)}m
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {tickets.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-[#3a5a14] opacity-50 py-12">
          <ChefHat className="h-12 w-12 mb-3 opacity-40" />
          <p className="text-sm font-bold">No orders ready</p>
        </div>
      )}
    </div>

    <AnimatePresence>
      {showPopup.show && showPopup.ticket && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
          transition={{ type: 'spring', bounce: 0.4, duration: 0.6 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-kv-creme/60 backdrop-blur-md"
        >
          <div className="bg-white rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.15)] border-4 border-[#b5ef85] p-10 flex flex-col items-center justify-center max-w-2xl w-[90%] text-center overflow-hidden relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center"
            >
              <div className="w-[200%] h-[200%] bg-[repeating-conic-gradient(from_0deg,#b5ef85_0deg_15deg,transparent_15deg_30deg)] rounded-full" />
            </motion.div>

            <ChefHat className="h-16 w-16 text-[#4a8a0a] mb-4 animate-bounce" />
            <h2 className="text-3xl font-black text-[#4a8a0a] uppercase tracking-widest mb-1 z-10">
              Now Serving
            </h2>
            <p className="text-lg font-bold text-kv-muted mb-6 z-10">Please collect your order</p>

            <div className="bg-kv-surface rounded-2xl py-6 px-12 border-4 border-dashed border-[#b5ef85] z-10 w-full flex flex-col items-center justify-center">
              <span className="text-7xl font-black text-kv-dark tracking-tighter tabular-nums drop-shadow-sm truncate">
                {formatDisplayToken(showPopup.ticket.orderNumber)}
              </span>
              {showPopup.ticket.orderNumber.includes('-') && (
                <span className="text-sm font-bold text-kv-muted/70 tracking-normal mt-1 truncate max-w-full">
                  Order #{showPopup.ticket.orderNumber}
                </span>
              )}
            </div>

            {showPopup.ticket.customerName && (
              <div className="mt-6 text-2xl font-bold text-kv-dark z-10 truncate w-full">
                {showPopup.ticket.customerName}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);
