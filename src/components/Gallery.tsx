'use client';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import SiteImage from './SiteImage';

/** Listing photos: large slide with thumbnails, swipe/arrow keys, and a full-screen view. */
export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'Escape') setFull(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  useEffect(() => { document.body.style.overflow = full ? 'hidden' : ''; }, [full]);

  if (!n) return <div className="aspect-[16/10] rounded-[24px] bg-sand" />;

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => setTouchX(e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      setTouchX(null);
    },
  };

  const arrows = n > 1 && (
    <>
      <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-pine-900 shadow-lg backdrop-blur transition hover:bg-gold"><ChevronLeft className="size-5" /></button>
      <button onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-pine-900 shadow-lg backdrop-blur transition hover:bg-gold"><ChevronRight className="size-5" /></button>
    </>
  );

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-sand" {...swipe}>
        {images.map((src, k) => (
          <SiteImage key={src} src={src} alt={`${title}, photo ${k + 1}`} fill priority={k === 0} sizes="(min-width:1024px) 60vw, 100vw" className={`object-cover transition-opacity duration-700 ${k === i ? 'opacity-100' : 'opacity-0'}`} />
        ))}
        {arrows}
        <span className="absolute bottom-4 left-4 rounded-full bg-pine-950/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{i + 1} / {n}</span>
        <button onClick={() => setFull(true)} aria-label="View full screen" className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full bg-pine-950/70 text-white backdrop-blur transition hover:bg-gold hover:text-pine-950"><Expand className="size-4" /></button>
      </div>

      {n > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {images.map((src, k) => (
            <li key={src}>
              <button onClick={() => setI(k)} aria-label={`Show photo ${k + 1}`} aria-current={k === i} className={`relative block aspect-[4/3] w-full overflow-hidden rounded-xl ring-2 transition ${k === i ? 'ring-gold-dark' : 'opacity-70 ring-transparent hover:opacity-100'}`}>
                <SiteImage src={src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {full && (
        <div role="dialog" aria-modal="true" aria-label={`${title} photos`} className="fixed inset-0 z-[80] grid place-items-center bg-pine-950/95 p-4" {...swipe}>
          <button onClick={() => setFull(false)} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><X className="size-5" /></button>
          <div className="relative h-[80svh] w-full max-w-6xl">
            <SiteImage src={images[i]} alt={`${title}, photo ${i + 1}`} fill sizes="100vw" className="object-contain" />
          </div>
          {arrows}
        </div>
      )}
    </div>
  );
}
