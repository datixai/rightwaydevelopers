import type { Metadata } from 'next';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import PageHero from '@/components/PageHero';
import EnquiryForm from '@/components/EnquiryForm';
import { WhatsAppIcon } from '@/components/BrandIcons';
import { getSettingsServer } from '@/lib/firestore-server';
import { breadcrumbJsonLd, jsonLd } from '@/lib/seo';
import { digits, safeEmail, safeUrl } from '@/lib/safe';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact Right Way Developers and Real Estate in Gulberg Greens, Islamabad, to build, buy, sell or rent property. Call or WhatsApp 0310 6488886.',
  alternates: { canonical: '/contact-us' },
};

export default async function ContactUs({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const [settings, { interest = '' }] = await Promise.all([getSettingsServer(), searchParams]);
  const email = safeEmail(settings.email);
  const wa = digits(settings.whatsapp);
  const tel = settings.phoneDisplay.replace(/[^\d+]/g, '');

  const cards = [
    { label: 'Location', value: settings.address, href: safeUrl(settings.mapUrl), Icon: MapPin, external: true },
    { label: 'Direct line', value: settings.phoneDisplay, href: `tel:${tel}`, Icon: Phone },
    { label: 'WhatsApp', value: settings.phoneDisplay, href: wa ? `https://wa.me/${wa}` : '', Icon: WhatsAppIcon, external: true },
    { label: 'Email inquiry', value: email, href: email ? `mailto:${email}` : '', Icon: Mail },
  ].filter((c) => c.value);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact Us', path: '/contact-us' }]))} />
      <PageHero
        eyebrow="Contact us"
        title={'Start Your\n_Journey._'}
        text="Whether you are looking to build a masterpiece, invest in premium land, or find your next luxury home in Islamabad, our team is ready to assist."
        image="/images/site/gulberg-greens-aerial.webp"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact Us' }]}
      />

      <section className="bg-ivory py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] [&>*]:min-w-0">
          <ul data-stagger className="grid content-start gap-4">
            {cards.map(({ label, value, href, Icon, external }) => (
              <li key={label}>
                <a href={href || undefined} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className="group flex items-start gap-5 rounded-[22px] border border-pine-900/8 bg-white p-6 transition hover:border-gold-dark/40 hover:shadow-xl hover:shadow-pine-900/8">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-pine-800 text-gold-light transition group-hover:bg-gold group-hover:text-pine-950"><Icon className="size-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold uppercase tracking-[0.18em] text-ink/50">{label}</span>
                    <span className="mt-1 block font-semibold [overflow-wrap:anywhere] text-pine-900">{value}</span>
                  </span>
                  {href && <ArrowUpRight className="size-5 shrink-0 text-ink/30 transition group-hover:text-gold-dark" />}
                </a>
              </li>
            ))}
            <li className="rounded-[22px] bg-sand p-6 text-sm leading-relaxed text-ink/70">
              <strong className="block font-display text-lg font-normal text-pine-900">Office hours</strong>
              <span className="whitespace-pre-line">{settings.hours}</span>
            </li>
          </ul>
          <div data-reveal>
            <EnquiryForm variant="contact" whatsapp={settings.whatsapp} defaultInterest={interest} />
          </div>
        </div>
      </section>
    </>
  );
}
