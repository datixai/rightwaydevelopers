'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, HardHat, KeyRound, Search, Tag } from 'lucide-react';

const tabs = [
  { id: 'sale', label: 'Buy', Icon: Tag },
  { id: 'rent', label: 'Rent', Icon: KeyRound },
  { id: 'build', label: 'Build', Icon: HardHat },
] as const;

/** Glass search panel in the hero: Buy / Rent go to the filtered listings, Build to the construction page. */
export default function HeroSearch({ types, cities }: { types: string[]; cities: string[] }) {
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('sale');
  const router = useRouter();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (tab === 'build') return router.push('/build-with-us#quote');
    const data = new FormData(e.currentTarget);
    const q = new URLSearchParams({ purpose: tab });
    for (const k of ['type', 'city']) { const v = String(data.get(k) ?? ''); if (v) q.set(k, v); }
    router.push(`/properties?${q}`);
  };

  const select = 'w-full appearance-none bg-transparent text-[15px] font-semibold text-white outline-none [&>option]:text-ink';

  return (
    <div className="w-full max-w-3xl">
      <div role="tablist" aria-label="What are you looking for?" className="flex gap-1">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-t-2xl px-5 py-3 text-sm font-bold transition ${tab === id ? 'bg-white/[0.14] text-white backdrop-blur-xl' : 'text-white/60 hover:text-white'}`}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="grid gap-px overflow-hidden rounded-2xl rounded-tl-none border border-white/15 bg-white/[0.14] shadow-2xl shadow-black/30 backdrop-blur-xl sm:grid-cols-[1fr_1fr_auto]">
        {tab === 'build' ? (
          <p className="px-5 py-4 text-sm text-white/85 sm:col-span-2">
            Have a plot? Tell us about it and our construction team will plan the build with you.
          </p>
        ) : (
          <>
            <label className="block px-5 py-3.5">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light">Property type</span>
              <select name="type" className={select} defaultValue="">
                <option value="">Any type</option>
                {types.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="block border-white/10 px-5 py-3.5 sm:border-l">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light">City</span>
              <select name="city" className={select} defaultValue="">
                <option value="">Any city</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          </>
        )}
        <div className="p-2">
          <button className="btn-gold h-full w-full !rounded-xl !px-6">
            {tab === 'build' ? <>Start Your Build <ArrowRight className="size-4" /></> : <><Search className="size-4" /> Search</>}
          </button>
        </div>
      </form>
    </div>
  );
}
