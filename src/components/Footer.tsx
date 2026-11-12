import Link from 'next/link';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { SiteSettings } from '@/types';
import { site } from '@/config/site';
import { digits, safeEmail, safeUrl } from '@/lib/safe';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon, YouTubeIcon } from './BrandIcons';
import Logo from './Logo';

export default function Footer({ settings }: { settings: SiteSettings }) {
  const email = safeEmail(settings.email);
  const wa = digits(settings.whatsapp);
  const socials = [
    { href: safeUrl(settings.facebook), label: 'Facebook', Icon: FacebookIcon },
    { href: safeUrl(settings.instagram), label: 'Instagram', Icon: InstagramIcon },
    { href: safeUrl(settings.tiktok), label: 'TikTok', Icon: TikTokIcon },
    { href: safeUrl(settings.youtube), label: 'YouTube', Icon: YouTubeIcon },
    { href: wa ? `https://wa.me/${wa}` : '', label: 'WhatsApp', Icon: WhatsAppIcon },
  ].filter((s) => s.href);

  const explore = [
    { href: '/properties', label: 'All Properties' },
    { href: '/properties?purpose=sale', label: 'Properties for Sale' },
    { href: '/properties?purpose=rent', label: 'Properties for Rent' },
    { href: '/contact-us?interest=sell', label: 'List Your Property' },
  ];
  const company = [
    { href: '/build-with-us', label: 'Build With Us' },
    { href: '/about-us', label: 'About Us' },
    { href: '/contact-us', label: 'Contact Us' },
  ];

  return (
    <footer className="relative overflow-hidden bg-pine-950 text-white/75">
      <div className="blueprint pointer-events-none absolute inset-0 opacity-60" />
      {/* Big quiet wordmark */}
      <p aria-hidden="true" className="pointer-events-none absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[19vw] font-semibold leading-none text-white/[0.035]">Right Way</p>

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
          <div>
            <Logo />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/60">
              Construction, property sales, brokerage and rentals together under one team in Gulberg Greens, Islamabad.
            </p>
            {socials.length > 0 && (
              <ul className="mt-6 flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-white/12 text-white/70 transition hover:border-gold hover:bg-gold hover:text-pine-950">
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {[{ title: 'Explore', links: explore }, { title: 'Company', links: company }].map((col) => (
            <div key={col.title}>
              <h2 className="eyebrow text-gold">{col.title}</h2>
              <ul className="mt-5 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="transition hover:text-gold-light">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="eyebrow text-gold">Contact</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" /><span>{settings.address}</span></li>
              <li><a href={`tel:${settings.phoneDisplay.replace(/[^\d+]/g, '')}`} className="flex gap-3 transition hover:text-gold-light"><Phone className="mt-0.5 size-4 shrink-0 text-gold" />{settings.phoneDisplay}</a></li>
              {email && <li><a href={`mailto:${email}`} className="flex gap-3 break-all transition hover:text-gold-light"><Mail className="mt-0.5 size-4 shrink-0 text-gold" />{email}</a></li>}
              <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-gold" /><span className="whitespace-pre-line">{settings.hours}</span></li>
            </ul>
            {safeUrl(settings.mapUrl) && (
              <a href={safeUrl(settings.mapUrl)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-light hover:underline">
                View Gulberg Greens on Map <ArrowUpRight className="size-4" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>
            Website by{' '}
            <a href="https://datixai.com" target="_blank" rel="noopener" className="font-semibold text-gold transition hover:text-gold-light">Datix AI</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
