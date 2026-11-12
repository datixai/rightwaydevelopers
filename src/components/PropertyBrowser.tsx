'use client';
import { useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Check, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Property } from '@/types';
import PropertyCard from './PropertyCard';

type Options = { types: string[]; locations: Record<string, string[]>; amenities: string[]; completion: string[]; furnishing: string[] };

const PURPOSES = [
  { id: '', label: 'All' },
  { id: 'sale', label: 'For Sale' },
  { id: 'rent', label: 'For Rent' },
];

const SORTS = [
  { id: '', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

/**
 * Listings with filters. Every filter lives in the address bar (?purpose=rent&type=Apartment...),
 * so filtered views can be shared, bookmarked and linked from the menu.
 */
export default function PropertyBrowser({ properties, options }: { properties: Property[]; options: Options }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);

  const get = (k: string) => params.get(k) ?? '';
  const amenities = get('amenities').split(',').filter(Boolean);

  const update = (changes: Record<string, string>) => {
    const q = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) (v ? q.set(k, v) : q.delete(k));
    const s = q.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };

  const toggleAmenity = (a: string) =>
    update({ amenities: (amenities.includes(a) ? amenities.filter((x) => x !== a) : [...amenities, a]).join(',') });

  const list = useMemo(() => {
    const purpose = get('purpose');
    const q = get('q').toLowerCase().trim();
    const min = Number(get('min')) || 0;
    const max = Number(get('max')) || 0;
    const beds = Number(get('beds')) || 0;
    const baths = Number(get('baths')) || 0;
    const out = properties.filter((p) =>
      (!purpose || (purpose === 'rent' ? p.purpose === 'For Rent' : p.purpose === 'For Sale'))
      && (!get('type') || p.type === get('type'))
      && (!get('city') || p.city === get('city'))
      && (!get('location') || p.location === get('location'))
      && (!get('completion') || p.completion === get('completion'))
      && (!get('furnishing') || p.furnishing === get('furnishing'))
      && (!beds || (p.beds ?? 0) >= beds)
      && (!baths || (p.baths ?? 0) >= baths)
      && (!min || p.price >= min)
      && (!max || p.price <= max)
      && amenities.every((a) => p.amenities.includes(a))
      && (!q || `${p.title} ${p.location} ${p.city} ${p.type} ${p.description}`.toLowerCase().includes(q)));
    const sort = get('sort');
    if (sort === 'price-asc') out.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') out.sort((a, b) => b.price - a.price);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [properties, params]);

  const active = ['type', 'city', 'location', 'completion', 'furnishing', 'beds', 'baths', 'min', 'max', 'q'].filter((k) => get(k)).length + amenities.length;
  // Typed fields keep their own text, so remount them on reset to clear it
  const [resetKey, setResetKey] = useState(0);
  const reset = () => {
    setResetKey((k) => k + 1);
    router.replace(get('purpose') ? `${pathname}?purpose=${get('purpose')}` : pathname, { scroll: false });
  };

  const locationValue = get('location') ? `${get('city')}|${get('location')}` : get('city');
  const setLocation = (v: string) => {
    const [city, location] = v.split('|');
    update({ city: city ?? '', location: location ?? '' });
  };

  const filters = (
    <div key={resetKey} className="space-y-5">
      <label className="block">
        <span className="field-label">Keyword</span>
        <span className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
          <input defaultValue={get('q')} onChange={(e) => update({ q: e.target.value })} placeholder="Villa, DHA, plot..." className="field !pl-11" />
        </span>
      </label>
      <label className="block">
        <span className="field-label">Type</span>
        <select value={get('type')} onChange={(e) => update({ type: e.target.value })} className="field">
          <option value="">Any type</option>
          {options.types.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="field-label">Location</span>
        <select value={locationValue} onChange={(e) => setLocation(e.target.value)} className="field">
          <option value="">Anywhere</option>
          {Object.entries(options.locations).map(([city, areas]) => (
            <optgroup key={city} label={city}>
              <option value={city}>All of {city}</option>
              {areas.map((a) => <option key={a} value={`${city}|${a}`}>{a}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        {(['beds', 'baths'] as const).map((k) => (
          <label key={k} className="block">
            <span className="field-label">{k === 'beds' ? 'Bedrooms' : 'Bathrooms'}</span>
            <select value={get(k)} onChange={(e) => update({ [k]: e.target.value })} className="field">
              <option value="">Any</option>
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(['min', 'max'] as const).map((k) => (
          <label key={k} className="block">
            <span className="field-label">{k === 'min' ? 'Min price (Rs)' : 'Max price (Rs)'}</span>
            <input inputMode="numeric" defaultValue={get(k)} onChange={(e) => update({ [k]: e.target.value.replace(/\D/g, '') })} placeholder={k === 'min' ? 'No min' : 'No max'} className="field" />
          </label>
        ))}
      </div>
      <label className="block">
        <span className="field-label">Completion status</span>
        <select value={get('completion')} onChange={(e) => update({ completion: e.target.value })} className="field">
          <option value="">Any</option>
          {options.completion.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="field-label">Furnishing</span>
        <select value={get('furnishing')} onChange={(e) => update({ furnishing: e.target.value })} className="field">
          <option value="">Any</option>
          {options.furnishing.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <fieldset>
        <legend className="field-label">Amenities</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {options.amenities.map((a) => {
            const on = amenities.includes(a);
            return (
              <button key={a} type="button" aria-pressed={on} onClick={() => toggleAmenity(a)} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${on ? 'border-pine-800 bg-pine-800 text-white' : 'border-pine-900/15 bg-white text-ink/75 hover:border-pine-800/50'}`}>
                {on && <Check className="size-3" />}{a}
              </button>
            );
          })}
        </div>
      </fieldset>
      {active > 0 && (
        <button type="button" onClick={reset} className="flex items-center gap-2 text-sm font-bold text-pine-700 hover:text-gold-dark">
          <RotateCcw className="size-4" /> Reset filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {/* Purpose tabs + sort */}
      <div className="sticky top-[72px] z-30 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-pine-900/8 bg-ivory/90 px-4 py-4 backdrop-blur-lg sm:-mx-6 sm:px-6">
        <div role="tablist" aria-label="Purpose" className="flex rounded-full bg-sand p-1">
          {PURPOSES.map((p) => (
            <button key={p.id} role="tab" aria-selected={get('purpose') === p.id} onClick={() => update({ purpose: p.id })} className={`rounded-full px-4 py-2 text-sm font-bold transition sm:px-5 ${get('purpose') === p.id ? 'bg-pine-800 text-white shadow' : 'text-pine-800/70 hover:text-pine-800'}`}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <p className="hidden text-sm text-ink/60 sm:block" aria-live="polite"><strong className="text-pine-900">{list.length}</strong> {list.length === 1 ? 'listing' : 'listings'}</p>
          <label className="sr-only" htmlFor="sort">Sort</label>
          <select id="sort" value={get('sort')} onChange={(e) => update({ sort: e.target.value })} className="field !w-auto !rounded-full !py-2.5 text-sm">
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <button onClick={() => setDrawer(true)} className="btn-pine !px-4 !py-2.5 lg:hidden">
            <SlidersHorizontal className="size-4" /> Filters{active ? ` (${active})` : ''}
          </button>
        </div>
      </div>

      <div className="grid gap-10 py-10 lg:grid-cols-[300px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-44 max-h-[calc(100svh-12rem)] overflow-y-auto overscroll-contain rounded-[22px] border border-pine-900/8 bg-sand/60 p-6" data-lenis-prevent>
            <h2 className="mb-5 flex items-center gap-2 font-display text-xl text-pine-900"><SlidersHorizontal className="size-4" /> Filter properties</h2>
            {filters}
          </div>
        </aside>

        <div>
          <p className="mb-5 text-sm text-ink/60 sm:hidden" aria-live="polite"><strong className="text-pine-900">{list.length}</strong> {list.length === 1 ? 'listing' : 'listings'} shown</p>
          {list.length ? (
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p, i) => <li key={p.id}><PropertyCard p={p} priority={i < 3} /></li>)}
            </ul>
          ) : (
            <div className="rounded-[22px] border border-dashed border-pine-900/20 p-12 text-center">
              <p className="font-display text-2xl text-pine-900">No properties match these filters</p>
              <p className="mt-2 text-ink/60">Try fewer filters, or tell us what you need and we&apos;ll find it for you.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button onClick={reset} className="btn-line"><RotateCcw className="size-4" /> Reset filters</button>
                <a href="/contact-us?interest=buy" className="btn-pine">Ask Our Team</a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <div className={`fixed inset-0 z-[70] lg:hidden ${drawer ? 'visible' : 'invisible'}`} aria-hidden={!drawer}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-pine-950/60 backdrop-blur-sm transition-opacity ${drawer ? 'opacity-100' : 'opacity-0'}`} />
        <div role="dialog" aria-modal="true" aria-label="Filters" className={`absolute inset-x-0 bottom-0 max-h-[88svh] overflow-y-auto rounded-t-[28px] bg-ivory p-6 transition-transform duration-500 ${drawer ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-2xl text-pine-900">Filters</h2>
            <button onClick={() => setDrawer(false)} aria-label="Close filters" className="grid size-10 place-items-center rounded-full bg-sand"><X className="size-5" /></button>
          </div>
          {filters}
          <button onClick={() => setDrawer(false)} className="btn-gold sticky bottom-0 mt-8 w-full">Show {list.length} {list.length === 1 ? 'listing' : 'listings'}</button>
        </div>
      </div>
    </div>
  );
}
