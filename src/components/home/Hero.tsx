import { preload } from 'react-dom';
import { MapPin } from 'lucide-react';
import BgVideo from '../BgVideo';
import HeroSearch from './HeroSearch';

const POSTER = '/videos/hero-aerial-poster.webp';

export default function Hero({ types, cities }: { types: string[]; cities: string[] }) {
  // The poster is the first big thing painted, so fetch it at top priority
  preload(POSTER, { as: 'image', fetchPriority: 'high' });
  const lines = ['Build. Buy.', 'Sell. _Rent._'];

  return (
    <section id="top" className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-pine-950">
      {/* Drone footage over Gulberg Greens, Islamabad (poster shows instantly, video starts after load) */}
      <BgVideo eager src="/videos/hero-aerial.mp4" mobileSrc="/videos/hero-aerial-mobile.mp4" poster={POSTER} className="absolute inset-0 -z-10 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-pine-950/90 via-pine-950/55 to-pine-950/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-pine-950 via-pine-950/60 to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-36 sm:px-6 lg:pb-20">
        <p className="eyebrow animate-fade-up text-gold">Real Estate & Construction · Islamabad</p>
        <h1 className="mt-6 font-display text-[clamp(3.2rem,15vw,4.5rem)] font-medium leading-[0.95] tracking-[-0.03em] text-white sm:text-8xl lg:text-[8.5rem]">
          {lines.map((l, i) => (
            <span key={l} className="line hero-line" style={{ '--i': i } as React.CSSProperties}>
              <span>
                {l.split(/(_[^_]+_)/).map((part) =>
                  part.startsWith('_') ? <em key={part} className="text-gilded font-normal italic">{part.slice(1, -1)}</em> : part,
                )}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div className="animate-fade-up" style={{ animationDelay: '650ms' }}>
            <p className="mb-8 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Experience an effortless, gallery-like journey through Islamabad&apos;s high-end property market. From finding and building
              to selling or renting, our dedicated team turns complex real estate decisions into plain clarity.
            </p>
            <HeroSearch types={types} cities={cities} />
          </div>

          <div className="animate-fade-up hidden w-64 rounded-2xl border border-white/15 bg-white/[0.08] p-5 text-white backdrop-blur-xl lg:block" style={{ animationDelay: '900ms' }}>
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light"><MapPin className="size-3.5" /> Our office</p>
            <p className="mt-3 font-display text-2xl leading-tight">Gulberg Greens, Islamabad</p>
            <p className="mt-2 text-xs leading-relaxed text-white/60">One team for building, buying, selling and renting.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
