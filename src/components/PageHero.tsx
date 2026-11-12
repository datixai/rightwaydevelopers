import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import SiteImage from './SiteImage';
import { richLine } from './Heading';

/** Banner at the top of inner pages: photo, breadcrumb, serif title. */
export default function PageHero({
  eyebrow, title, text, image, crumbs, children,
}: { eyebrow: string; title: string; text?: string; image: string; crumbs: { label: string; href?: string }[]; children?: React.ReactNode }) {
  const lines = title.split('\n').filter(Boolean);
  return (
    <section className="relative isolate overflow-hidden bg-pine-950 pb-16 pt-36 sm:pb-24 sm:pt-44">
      <SiteImage src={image} alt="" fill priority sizes="100vw" className="animate-slow-zoom -z-10 object-cover opacity-45" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-pine-950 via-pine-950/80 to-pine-950/30" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-pine-950/70 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="animate-fade-up">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white/60">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5 text-white/35" />}
                {c.href ? <Link href={c.href} className="hover:text-gold-light">{c.label}</Link> : <span aria-current="page" className="text-white/90">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <p className="eyebrow animate-fade-up mt-8 text-gold" style={{ animationDelay: '120ms' }}>{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.4rem,9vw,3rem)] font-medium leading-[1.02] tracking-[-0.02em] text-white sm:text-6xl lg:text-7xl">
          {lines.map((l, i) => (
            <span key={`${l}-${i}`} className="line hero-line" style={{ '--i': i } as React.CSSProperties}><span>{richLine(l, true)}</span></span>
          ))}
        </h1>
        {text && <p className="animate-fade-up mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg" style={{ animationDelay: '500ms' }}>{text}</p>}
        {children}
      </div>
    </section>
  );
}
