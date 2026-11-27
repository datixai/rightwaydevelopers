import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Clock, Layers, MapPin, MessagesSquare } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Heading from '@/components/Heading';
import SiteImage from '@/components/SiteImage';
import { getSettingsServer, getTeamServer } from '@/lib/firestore-server';
import { breadcrumbJsonLd, jsonLd } from '@/lib/seo';
import { safeUrl } from '@/lib/safe';
import { site } from '@/config/site';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'About Us: Real Estate & Construction Team',
  description: 'X Property brings construction, real estate sales, brokerage and rental services together under one team.',
  alternates: { canonical: '/about-us' },
};

// Map shown on the About page: the city from site config until the client's address is set
const mapEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=13&output=embed`;

export default async function AboutUs() {
  const [team, settings] = await Promise.all([getTeamServer(), getSettingsServer()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about-us' }]))} />
      <PageHero
        eyebrow="About us"
        title={'Property,\n_Simplified._'}
        text="Based in the heart of the city, we provide an integrated approach to luxury real estate. Experience seamless transactions guided by seasoned professionals who value your time and investment."
        image="/images/site/modern-house.webp"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About Us' }]}
      />

      {/* Mission */}
      <section className="bg-ivory py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20">
          <div>
            <Heading eyebrow="Our mission & core philosophy" title={'Four Companies\nWorth of Help.\n_One Team._'} />
            <p data-reveal className="mt-8 text-lg leading-relaxed text-ink/75">
              X Property brings construction, real estate sales, brokerage, and rental services together under one team in
              Islamabad. We built this company around a simple idea: property decisions shouldn&apos;t require juggling four different companies with
              four different sets of incentives.
            </p>
          </div>
          <div data-curtain className="relative aspect-[5/4] overflow-hidden rounded-[28px]">
            <SiteImage src="/images/site/documents-stamp.webp" alt="Property documents being stamped" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* The All-In-One Edge */}
      <section className="bg-sand py-24 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Heading eyebrow="What sets us apart" title={'The _All-In-One_ Edge'} />
            <p data-reveal className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">
              Whether you&apos;re building from the ground up, buying your next home, listing a property you already own, or looking for a place to
              rent, you&apos;re working with people who understand every side of the transaction, because we handle all of them.
            </p>
          </div>
          <ul data-stagger className="grid gap-4 self-end">
            <li className="flex gap-5 rounded-[22px] bg-white p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-pine-800 text-gold-light"><Layers className="size-5" /></span>
              <div><h3 className="font-display text-2xl text-pine-900">Unified Strategy</h3><p className="mt-1 text-ink/65">One cohesive plan tailored to your exact property goals.</p></div>
            </li>
            <li className="flex gap-5 rounded-[22px] bg-white p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-pine-800 text-gold-light"><MessagesSquare className="size-5" /></span>
              <div><h3 className="font-display text-2xl text-pine-900">Transparent Communication</h3><p className="mt-1 text-ink/65">Direct access to experts across all disciplines without runarounds.</p></div>
            </li>
          </ul>
        </div>
      </section>

      {/* Leadership */}
      {team.length > 0 && (
        <section className="bg-ivory py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Heading
              center
              eyebrow="Leadership & trust"
              title={'The People Behind\n_X Property_'}
              text="A named contractor's credentials or a named agent's licensing carries far more weight than a generic company claim. We believe in putting faces to our promises."
              className="max-w-3xl"
            />
            <ul data-stagger className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((m) => (
                <li key={m.id} className="group overflow-hidden rounded-[24px] bg-white shadow-[0_1px_0_rgba(15,43,21,0.05)] transition duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-pine-900/10">
                  <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                    {m.image ? (
                      <SiteImage src={m.image} alt={m.name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover object-top transition duration-[1.2s] group-hover:scale-105" />
                    ) : (
                      // No photo yet: monogram on the blueprint grid
                      <div className="blueprint absolute inset-0 grid place-items-center bg-pine-800">
                        <span className="grid size-32 place-items-center rounded-full border border-gold/40 font-display text-5xl text-gold-light">
                          {m.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-pine-950/85 to-transparent" />
                    <div className="absolute inset-x-6 bottom-5 text-white">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{m.role}</p>
                      <h3 className="mt-1 font-display text-2xl">{m.name}</h3>
                    </div>
                  </div>
                  {m.bio && <p className="p-6 text-sm leading-relaxed text-ink/70">{m.bio}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Visit our office */}
      <section className="bg-pine-900 py-24 text-white sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Heading dark eyebrow="Our office" title={'Visit Our\n_Office_'} />
            <dl data-reveal className="mt-10 space-y-6">
              <div className="flex gap-4">
                <MapPin className="mt-1 size-5 shrink-0 text-gold" />
                <div><dt className="text-xs font-bold uppercase tracking-[0.18em] text-white/50">Address</dt><dd className="mt-1 text-lg">{settings.address}</dd></div>
              </div>
              <div className="flex gap-4">
                <Clock className="mt-1 size-5 shrink-0 text-gold" />
                <div><dt className="text-xs font-bold uppercase tracking-[0.18em] text-white/50">Hours</dt><dd className="mt-1 whitespace-pre-line text-lg">{settings.hours}</dd></div>
              </div>
            </dl>
            <div data-reveal className="mt-10 flex flex-wrap gap-3">
              {safeUrl(settings.mapUrl) && <a href={safeUrl(settings.mapUrl)} target="_blank" rel="noopener noreferrer" className="btn-gold">View on Map <ArrowUpRight className="size-4" /></a>}
              <Link href="/contact-us" className="btn-ghost">Book a Visit</Link>
            </div>
          </div>
          <div data-reveal className="overflow-hidden rounded-[28px] border border-white/10">
            <iframe title="Office location map" src={mapEmbed(settings.address.includes('Your City') ? site.city : settings.address)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[420px] w-full grayscale-[35%]" />
          </div>
        </div>
      </section>
    </>
  );
}
