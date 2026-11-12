import Link from 'next/link';
import { ArrowRight, ArrowUpRight, HardHat, Handshake, KeyRound, LifeBuoy, MapPinned, Tag, UserRound } from 'lucide-react';
import type { Property } from '@/types';
import Heading from '../Heading';
import PropertyCard from '../PropertyCard';
import SiteImage from '../SiteImage';

/* ── Everything Property. One Team. ─────────────────────────────── */

const services = [
  { title: 'Build', text: 'From plot to completion, we bring your property vision to life.', cta: 'Build With Us', href: '/build-with-us', image: '/images/site/construction-towers.webp', Icon: HardHat },
  { title: 'Buy', text: 'Islamabad homes, plots and investments, guided by local experts.', cta: 'Browse Properties', href: '/properties?purpose=sale', image: '/images/site/villa-sky.webp', Icon: Tag },
  { title: 'Sell', text: 'Reach the right buyers with complete support, from pricing to closing.', cta: 'List Your Property', href: '/contact-us?interest=sell', image: '/images/site/modern-facade.webp', Icon: Handshake },
  { title: 'Rent', text: 'Find the right rental with expert guidance and tailored property listings.', cta: 'View Rentals', href: '/properties?purpose=rent', image: '/images/properties/apartment-dha-1.webp', Icon: KeyRound },
];

export function Services() {
  return (
    <section className="relative bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_1fr]">
          <Heading eyebrow="What we do" title={'Everything Property.\n_One Team._'} />
          <p data-reveal className="max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg lg:justify-self-end">
            Real estate doesn&apos;t stop at buying and selling. That&apos;s why we bring construction, property sales, brokerage and rentals together,
            helping you move from one stage to the next without starting over with someone new.
          </p>
        </div>

        <ul data-stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ title, text, cta, href, image, Icon }, i) => (
            <li key={title}>
              <Link href={href} className="group relative flex h-[26rem] flex-col justify-end overflow-hidden rounded-[22px] bg-pine-900 p-6 text-white">
                <SiteImage src={image} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover opacity-55 transition duration-[1.2s] ease-out group-hover:scale-105 group-hover:opacity-40" />
                <div className="absolute inset-0 bg-gradient-to-t from-pine-950 via-pine-950/50 to-transparent" />
                <span className="absolute left-6 top-6 font-display text-sm text-white/60">0{i + 1}</span>
                <span className="absolute right-6 top-6 grid size-12 place-items-center rounded-full bg-white/10 text-gold-light backdrop-blur transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-gold group-hover:text-pine-950">
                  <Icon className="size-5" />
                </span>
                <div className="relative">
                  <h3 className="font-display text-4xl">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/75">{text}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold-light">
                    {cta} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Property Shouldn't Feel Complicated ────────────────────────── */

export function Story() {
  return (
    <section className="relative overflow-hidden bg-sand py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20">
        <div className="relative">
          <div data-curtain className="relative aspect-[4/5] overflow-hidden rounded-[28px] sm:aspect-[5/5]">
            <div data-parallax data-speed="8" className="absolute -inset-y-[10%] inset-x-0">
              <SiteImage src="/images/site/luxury-pool-villa.webp" alt="Luxury villa with a reflecting pool" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div data-reveal className="absolute -bottom-8 right-4 max-w-xs rounded-[22px] bg-pine-800 p-6 text-white shadow-2xl shadow-pine-950/30 sm:-right-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Build. Buy. Sell. Rent.</p>
            <p className="mt-3 font-display text-2xl leading-snug">One team from start to finish.</p>
          </div>
        </div>

        <div>
          <Heading eyebrow="Our approach" title={"Property Shouldn't Feel\n_Complicated._"} />
          <div data-reveal className="mt-8 space-y-5 text-base leading-relaxed text-ink/75 sm:text-lg">
            <p>
              We&apos;re based in Gulberg Greens, Islamabad, and work across the full property journey. Our approach is straightforward:
              understand what you&apos;re trying to achieve, connect you with the right part of our team, and stay involved until the job is done.
            </p>
            <p>
              Whether you&apos;re beginning with an empty plot, searching for your next home, preparing to sell or looking for a rental,
              you shouldn&apos;t have to figure everything out alone.
            </p>
          </div>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            <Link href="/about-us" className="btn-pine">About Right Way <ArrowRight className="size-4" /></Link>
            <Link href="/contact-us" className="btn-line">Talk to Our Team</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Featured Properties ────────────────────────────────────────── */

export function Featured({ properties }: { properties: Property[] }) {
  if (!properties.length) return null;
  return (
    <section className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Heading
            eyebrow="Properties worth exploring"
            title={'Featured\n_Properties_'}
            text="Discover a selection of homes, plots and investment opportunities currently available through Right Way Developers and Real Estate."
          />
          <Link data-reveal href="/properties" className="btn-line">View All Properties <ArrowUpRight className="size-4" /></Link>
        </div>
        <ul data-stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => <li key={p.id}><PropertyCard p={p} /></li>)}
        </ul>
      </div>
    </section>
  );
}

/* ── One Company. Four Services. ────────────────────────────────── */

const reasons = [
  { title: 'One Point of Contact', text: 'Clear communication without being passed between unrelated companies.', Icon: UserRound },
  { title: 'Local Understanding', text: 'A team based in Gulberg Greens, with a deep understanding of the local market.', Icon: MapPinned },
  { title: 'Support Beyond', text: "Our relationship doesn't have to end once a property is bought or sold.", Icon: LifeBuoy },
];

/** The property lifecycle as a ring: one company at the centre of all four stages. */
function LifecycleRing() {
  const stages = ['Build', 'Buy', 'Sell', 'Rent'];
  const r = 150;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]" aria-hidden="true">
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd95f" />
            <stop offset="100%" stopColor="#bf8b1d" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="200" cy="200" r={r} fill="none" stroke="url(#ring)" strokeWidth="2" strokeDasharray="6 10" className="origin-center animate-[spin_60s_linear_infinite]" />
        <circle cx="200" cy="200" r="95" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/rw-mark-tight-light.svg" alt="" className="mx-auto h-16 w-auto" />
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">One company</p>
        </div>
      </div>
      {stages.map((s, i) => {
        const a = (i / stages.length) * Math.PI * 2 - Math.PI / 2;
        const x = 50 + (Math.cos(a) * r * 100) / 400;
        const y = 50 + (Math.sin(a) * r * 100) / 400;
        return (
          <span key={s} className="absolute grid size-[4.6rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold/40 bg-pine-800 font-display text-lg text-white shadow-xl shadow-black/30 sm:size-20" style={{ left: `${x}%`, top: `${y}%` }}>
            {s}
          </span>
        );
      })}
    </div>
  );
}

export function OneCompany() {
  return (
    <section className="blueprint relative overflow-hidden bg-pine-900 py-24 text-white sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr]">
        <div data-reveal><LifecycleRing /></div>
        <div>
          <Heading dark eyebrow="Why one company" title={'One Company.\nFour Services.\n_A Simpler Journey._'} />
          <div data-reveal className="mt-8 space-y-4 text-base leading-relaxed text-white/70">
            <p>Property decisions often involve several different people: one for construction, another for buying or selling, and someone else for rentals. We take a more connected approach.</p>
            <p>At Right Way Developers and Real Estate, the same team can support you across the property lifecycle. Whether you&apos;re buying land today, building tomorrow or managing the property later, you have one place to come back to.</p>
          </div>
          <ul data-stagger className="mt-10 grid gap-4 sm:grid-cols-3">
            {reasons.map(({ title, text, Icon }) => (
              <li key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <Icon className="size-6 text-gold" />
                <h3 className="mt-4 font-display text-lg leading-snug">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
              </li>
            ))}
          </ul>
          <Link data-reveal href="/contact-us" className="btn-gold mt-10">Start Your Journey <ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ── Have a Plot? ───────────────────────────────────────────────── */

const steps = [
  { title: 'Discuss Your Requirements', text: 'Tell us about your plot, goals, budget and the kind of property you want to create.' },
  { title: 'Plan the Project', text: 'We work with you to shape the project and establish the right direction before construction begins.' },
  { title: 'Build With Confidence', text: 'Our team manages the construction journey with one clear point of communication.' },
];

export function BuildTeaser() {
  return (
    <section className="relative bg-ivory py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Heading eyebrow="Build with us" title={"Have a Plot?\nLet's Build\n_What Comes Next._"} />
          <p data-reveal className="mt-6 max-w-lg text-base leading-relaxed text-ink/70 sm:text-lg">
            Buying land is only the beginning. Our construction team works with property owners who want to turn their plot into a home or
            investment property, giving you a clear path from the first conversation through to the completed build.
          </p>
          <div data-reveal className="mt-10 overflow-hidden rounded-[22px]">
            <div className="relative aspect-[16/10]">
              <SiteImage src="/images/site/sketch-plans.webp" alt="Architectural sketches of a modern house" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <ol className="relative space-y-6">
            {steps.map((s, i) => (
              <li key={s.title} data-reveal className="group relative rounded-[22px] border border-pine-900/10 bg-white p-7 transition duration-500 hover:border-gold-dark/40 hover:shadow-xl hover:shadow-pine-900/8 sm:p-9">
                <span className="font-display text-6xl leading-none text-gold-dark/30 transition group-hover:text-gold-dark">0{i + 1}</span>
                <h3 className="mt-4 font-display text-2xl text-pine-900">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/70">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link data-reveal href="/build-with-us" className="btn-pine mt-10 self-start">
            Start Construction Inquiry <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
