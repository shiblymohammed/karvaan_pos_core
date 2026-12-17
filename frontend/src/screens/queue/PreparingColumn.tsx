import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils } from 'lucide-react';
import { formatDisplayToken } from '../../utils/queueHelpers';

interface PreparingColumnProps {
  tickets: any[];
  isSplit: boolean;
  waterFillEnabled: boolean;
  waterColor: string;
}

export const PreparingColumn: React.FC<PreparingColumnProps> = ({
  tickets,
  isSplit,
  waterFillEnabled,
  waterColor,
}) => (
  <div className={`flex flex-col h-full border-r border-kv-border bg-kv-creme/30 relative ${isSplit ? 'ticket-container' : ''}`}>
    <div className={`bg-kv-surface/50 backdrop-blur-md sticky top-0 z-10 border-b border-kv-border flex items-center justify-between ${isSplit ? 'px-2 py-1.5' : 'p-4'}`}>
      <h2 className={`font-black text-kv-dark flex items-center ${isSplit ? 'column-header-title gap-1 truncate' : 'text-2xl gap-3'}`}>
        <Utensils className={`text-amber-500 shrink-0 ${isSplit ? 'column-header-icon' : 'h-6 w-6'}`} />
        Preparing
      </h2>
      <span className={`font-bold text-kv-muted bg-white rounded-full border border-kv-border shrink-0 ${isSplit ? 'text-[9px] px-1.5 py-0.5' : 'text-xs px-3 py-1'}`}>
        {tickets.length}
      </span>
    </div>

    <div className={`flex-1 overflow-y-auto custom-scrollbar bg-kv-surface/30 ${isSplit ? 'p-3' : 'p-4 md:p-6'}`}>
      <div className={`auto-rows-max ${isSplit ? 'ticket-grid' : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'}`}>
        <AnimatePresence mode="popLayout">
          {tickets.map((ticket) => (
            <motion.div
              layoutId={`ticket-${ticket.id}`}
              key={ticket.id}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className={`relative bg-white shadow-md border border-kv-border/50 flex flex-col overflow-hidden w-full ${isSplit ? 'rounded-lg' : 'rounded-xl'}`}
            >
              {!isSplit && (
                <>
                  <div className="absolute -left-3 top-1/2 w-6 h-6 bg-kv-surface/30 rounded-full -translate-y-1/2 border-r border-kv-border/50 z-10 hidden sm:block" />
                  <div className="absolute -right-3 top-1/2 w-6 h-6 bg-kv-surface/30 rounded-full -translate-y-1/2 border-l border-kv-border/50 z-10 hidden sm:block" />
                </>
              )}

              {waterFillEnabled && (
                <div
                  className="absolute bottom-0 left-0 w-full transition-all duration-1000 ease-in-out z-0"
                  style={{ height: `${Math.min(100, (ticket.elapsedMinutes / 15) * 100)}%` }}
                >
                  <div
                    className="absolute inset-0 backdrop-blur-sm"
                    style={{ backgroundColor: waterColor || '#fbbf24', opacity: 0.7 }}
                  />
                  <div
                    className="absolute left-0 w-[200%] -top-[23px] h-[24px] pointer-events-none animate-[wave_3s_linear_infinite]"
                    style={{ color: waterColor || '#fbbf24', opacity: 0.9 }}
                  >
                    <svg className="w-full h-full" viewBox="0 0 2400 120" preserveAspectRatio="none" fill="currentColor">
                      <path d="M0,60 C150,120 300,0 600,60 C900,120 1050,0 1200,60 L1200,120 L0,120 Z" />
                      <path transform="translate(1200,0)" d="M0,60 C150,120 300,0 600,60 C900,120 1050,0 1200,60 L1200,120 L0,120 Z" />
                    </svg>
                  </div>
                </div>
              )}

              <div className={`bg-kv-creme/50 border-b-2 border-dashed border-kv-border/60 flex justify-between items-center font-black text-kv-muted uppercase tracking-wider relative z-10 ${isSplit ? 'px-2 py-1 text-[9px]' : 'px-3 py-2 text-[10px]'}`}>
                <span>{ticket.orderType}</span>
                <span>Wait: {ticket.elapsedMinutes}m</span>
              </div>

              <div className={`flex flex-col items-center justify-center overflow-hidden relative z-10 ${isSplit ? 'px-2 py-3' : 'px-2 py-4'}`}>
                <span className={`font-black text-kv-dark tracking-tighter tabular-nums text-center break-words w-full leading-none px-1 ${isSplit ? 'ticket-number' : 'text-2xl sm:text-3xl xl:text-4xl'}`}>
                  {formatDisplayToken(ticket.orderNumber)}
                </span>
                {ticket.orderNumber.includes('-') && (
                  <span className="text-[9px] font-bold text-kv-muted/70 tracking-tight mt-1 truncate max-w-full">
                    {ticket.orderNumber}
                  </span>
                )}
              </div>

              {ticket.customerName && (
                <div className={`bg-kv-creme/30 border-t-2 border-dashed border-kv-border/60 text-center font-bold text-kv-muted truncate relative z-10 ${isSplit ? 'px-2 py-1 text-[10px]' : 'px-3 py-2 text-xs'}`}>
                  {ticket.customerName}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {tickets.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-kv-muted opacity-50 py-12">
          <Utensils className="h-12 w-12 mb-3 opacity-40" />
          <p className="text-sm font-bold">No orders preparing</p>
        </div>
      )}
    </div>
  </div>
);
