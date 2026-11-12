import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Bath, BedDouble, Building2, CalendarCheck, Check, ChevronRight, MapPin, Phone, Ruler, Sofa, Tag } from 'lucide-react';
import Gallery from '@/components/Gallery';
import EnquiryForm from '@/components/EnquiryForm';
import PropertyCard from '@/components/PropertyCard';
import { WhatsAppIcon } from '@/components/BrandIcons';
import { getPropertiesServer, getPropertyServer, getSettingsServer } from '@/lib/firestore-server';
import { area, isRent, photos, priceExact, priceWords, propertyPath, purposeSlug } from '@/lib/property';
import { breadcrumbJsonLd, jsonLd, propertyJsonLd } from '@/lib/seo';
import { digits } from '@/lib/safe';

export const revalidate = 60;
// Listings added later from the admin panel are rendered on first visit
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getPropertiesServer()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPropertyServer((await params).slug);
  if (!p) return { title: 'Property not found' };
  const price = p.price ? ` Rs ${priceWords(p.price)}${isRent(p) ? ' per month' : ''}.` : '';
  return {
    title: p.title,
    description: `${p.purpose}: ${p.title}, ${p.location}, ${p.city}.${price} ${p.description}`.slice(0, 160),
    alternates: { canonical: propertyPath(p) },
    openGraph: { title: p.title, description: p.description.slice(0, 200), images: photos(p).slice(0, 1).map((url) => ({ url })), type: 'website' },
  };
}

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, all, settings] = await Promise.all([getPropertyServer(slug), getPropertiesServer(), getSettingsServer()]);
  if (!p) notFound();

  const rent = isRent(p);
  const wa = digits(settings.whatsapp);
  const tel = settings.phoneDisplay.replace(/[^\d+]/g, '');
  const waLink = `https://wa.me/${wa}?text=${encodeURIComponent(`Hello Right Way, I'm interested in "${p.title}".`)}`;
  const similar = all.filter((x) => x.id !== p.id).sort((a, b) => Number(b.type === p.type) - Number(a.type === p.type) || Number(b.purpose === p.purpose) - Number(a.purpose === p.purpose)).slice(0, 3);

  const facts = [
    { label: 'Property type', value: p.type, Icon: Building2 },
    { label: 'Purpose', value: p.purpose, Icon: Tag },
    { label: 'Bedrooms', value: p.beds ? String(p.beds) : '', Icon: BedDouble },
    { label: 'Bathrooms', value: p.baths ? String(p.baths) : '', Icon: Bath },
    { label: 'Area', value: area(p), Icon: Ruler },
    { label: 'Completion', value: p.completion, Icon: CalendarCheck },
    { label: 'Furnishing', value: p.furnishing, Icon: Sofa },
  ].filter((f) => f.value);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(propertyJsonLd(p))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Properties', path: '/properties' }, { name: p.title, path: propertyPath(p) }]))} />

      {/* Dark band so the transparent header stays readable */}
      <div className="h-24 bg-pine-950 sm:h-28" />

      <article className="bg-ivory pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="py-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink/55">
              <li><Link href="/" className="hover:text-gold-dark">Home</Link></li>
              <li><ChevronRight className="size-3.5" /></li>
              <li><Link href={`/properties?purpose=${purposeSlug(p.purpose)}`} className="hover:text-gold-dark">{p.purpose}</Link></li>
              <li><ChevronRight className="size-3.5" /></li>
              <li aria-current="page" className="text-pine-900">{p.title}</li>
            </ol>
          </nav>

          <header className="flex flex-wrap items-end justify-between gap-6 pb-8">
            <div className="max-w-3xl">
              <p className="flex items-center gap-2 text-sm font-semibold text-gold-ink"><MapPin className="size-4" /> {[p.location, p.city].filter(Boolean).join(', ')}</p>
              <h1 className="mt-3 font-display text-[clamp(2rem,7vw,2.4rem)] leading-[1.08] text-pine-900 sm:text-5xl">{p.title}</h1>
            </div>
            <div className="text-left sm:text-right">
              <span className={`inline-block rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] ${rent ? 'bg-sand text-pine-800' : 'bg-gold text-pine-950'}`}>{p.purpose}</span>
              <p className="mt-2 font-display text-4xl text-pine-900 sm:text-5xl">
                <span className="text-lg text-ink/50">Rs </span>{priceWords(p.price)}{rent && <span className="text-lg text-ink/50"> / month</span>}
              </p>
              <p className="text-sm text-ink/55">{priceExact(p.price)}</p>
            </div>
          </header>

          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            <div className="min-w-0">
              <Gallery images={photos(p)} title={p.title} />

              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {facts.map(({ label, value, Icon }) => (
                  <li key={label} className="rounded-2xl border border-pine-900/8 bg-white p-4">
                    <Icon className="size-5 text-gold-dark" />
                    <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">{label}</p>
                    <p className="mt-0.5 font-semibold text-pine-900">{value}</p>
                  </li>
                ))}
              </ul>

              <section className="mt-12">
                <h2 className="font-display text-3xl text-pine-900">Description</h2>
                <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-ink/75">{p.description}</p>
              </section>

              {p.amenities.length > 0 && (
                <section className="mt-12">
                  <h2 className="font-display text-3xl text-pine-900">Amenities</h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {p.amenities.map((a) => (
                      <li key={a} className="flex items-center gap-3 rounded-xl bg-sand/70 px-4 py-3 text-ink/80">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-pine-800 text-gold-light"><Check className="size-3.5" /></span>{a}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[24px] bg-pine-900 p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Interested?</p>
                <p className="mt-2 font-display text-2xl leading-snug">Speak to our team about this property</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <a href={`tel:${tel}`} className="btn-ghost !px-4"><Phone className="size-4" /> Call</a>
                  {wa && <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5"><WhatsAppIcon className="size-4" /> WhatsApp</a>}
                </div>
              </div>
              <div className="mt-4">
                <EnquiryForm variant="property" whatsapp={settings.whatsapp} propertyTitle={p.title} />
              </div>
            </aside>
          </div>

          {similar.length > 0 && (
            <section className="mt-24">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-4xl text-pine-900">More <em className="italic text-gold-dark">properties</em></h2>
                <Link href="/properties" className="inline-flex items-center gap-2 text-sm font-bold text-pine-700 hover:text-gold-dark"><ArrowLeft className="size-4" /> Back to all properties</Link>
              </div>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {similar.map((s) => <li key={s.id}><PropertyCard p={s} /></li>)}
              </ul>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
