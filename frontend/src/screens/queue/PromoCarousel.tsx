import React, { useEffect, useState } from 'react';

interface PromoCarouselProps {
  media: any[];
  interval: number;
  bgColor: string;
  textOverlay: string;
  qrUrl: string;
}

export const PromoCarousel: React.FC<PromoCarouselProps> = ({ media, interval, bgColor, textOverlay, qrUrl }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (media.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % media.length);
    }, Math.max(2, interval) * 1000);
    return () => clearInterval(timer);
  }, [media.length, interval]);

  const safeIndex = currentIndex >= media.length ? 0 : currentIndex;
  const currentItem = media[safeIndex];

  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden transition-colors duration-1000" style={{ backgroundColor: bgColor || '#000000' }}>
      {currentItem && (
        <div key={currentItem.id} className="absolute inset-0 flex items-center justify-center animate-in fade-in duration-1000">
          {currentItem.type === 'IMAGE' ? (
            <img src={currentItem.url} alt="Promo" className="w-full h-full object-contain drop-shadow-xl" />
          ) : (
            <video src={currentItem.url} className="w-full h-full object-cover" autoPlay muted loop playsInline />
          )}
        </div>
      )}

      <div className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center justify-end p-8 sm:p-12">
        {qrUrl && (
          <div className="absolute bottom-8 right-8 bg-white p-2 rounded-2xl shadow-2xl flex flex-col items-center gap-1.5 border-4 border-white/80">
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrUrl)}`} alt="QR Code" className="w-20 h-20 sm:w-28 sm:h-28 rounded-lg" />
            <span className="text-[10px] sm:text-xs font-black text-slate-800 uppercase tracking-widest">Scan Me</span>
          </div>
        )}

        {textOverlay && (
          <div className="bg-black/60 backdrop-blur-xl px-8 py-5 rounded-[2rem] border-2 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] mb-4 sm:mb-8 max-w-4xl w-full">
            <h2 className="text-white text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-center drop-shadow-lg leading-tight">
              {textOverlay}
            </h2>
          </div>
        )}
      </div>
    </div>
  );
};
