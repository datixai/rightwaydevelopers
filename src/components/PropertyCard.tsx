import Link from 'next/link';
import { ArrowUpRight, Bath, BedDouble, MapPin, Ruler } from 'lucide-react';
import type { Property } from '@/types';
import { area, isRent, priceExact, priceWords, propertyPath } from '@/lib/property';
import SiteImage from './SiteImage';

export default function PropertyCard({ p, priority = false }: { p: Property; priority?: boolean }) {
  const rent = isRent(p);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-pine-900/8 bg-white shadow-[0_1px_0_rgba(15,43,21,0.04)] transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-pine-900/12">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {p.image && (
          <SiteImage src={p.image} alt={p.title} fill priority={priority} sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-[1.2s] ease-out group-hover:scale-[1.06]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-pine-950/70 via-transparent to-transparent" />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] ${rent ? 'bg-ivory text-pine-800' : 'bg-gold text-pine-950'}`}>
          {p.purpose}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-pine-950/60 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">{p.type}</span>
        <div className="absolute inset-x-4 bottom-4 text-white">
          <p className="font-display text-[1.7rem] leading-none">
            <span className="text-sm font-sans font-semibold text-white/70">Rs </span>{priceWords(p.price)}
            {rent && <span className="text-sm font-sans font-medium text-white/70"> / month</span>}
          </p>
          <p className="mt-1 text-xs text-white/65">{priceExact(p.price)}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-gold-ink"><MapPin className="size-3.5" /> {[p.location, p.city].filter(Boolean).join(', ')}</p>
        <h3 className="mt-2 font-display text-xl leading-snug text-pine-900">
          <Link href={propertyPath(p)} className="after:absolute after:inset-0">{p.title}</Link>
        </h3>
        <ul className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-pine-900/8 pt-4 text-sm text-ink/70">
          {!!p.beds && <li className="flex items-center gap-1.5"><BedDouble className="size-4 text-pine-600" />{p.beds} Beds</li>}
          {!!p.baths && <li className="flex items-center gap-1.5"><Bath className="size-4 text-pine-600" />{p.baths} Baths</li>}
          {area(p) && <li className="flex items-center gap-1.5"><Ruler className="size-4 text-pine-600" />{area(p)}</li>}
          <li className="ml-auto grid size-9 place-items-center rounded-full bg-sand text-pine-800 transition duration-300 group-hover:bg-pine-800 group-hover:text-gold-light" aria-hidden="true">
            <ArrowUpRight className="size-4" />
          </li>
        </ul>
      </div>
    </article>
  );
}
