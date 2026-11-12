import type { Metadata, Viewport } from 'next';
import { Fraunces, Manrope } from 'next/font/google';
import './globals.css';
import { site } from '@/config/site';
import { KEYWORDS } from '@/lib/seo';

// Kept within what Google shows in results (~60 / ~160 characters)
const title = 'Right Way Developers & Real Estate | Islamabad Property';
const description =
  'Build, buy, sell or rent property in Islamabad with one team. Construction, sales, brokerage and rentals from Gulberg Greens, Islamabad.';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap', style: ['normal', 'italic'], axes: ['opsz'] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  alternates: { canonical: '/' },
  title: { default: title, template: `%s | ${site.short}` },
  description,
  keywords: KEYWORDS,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: 'Datix AI',
  publisher: site.name,
  category: 'Real Estate',
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  // Search Console / Bing: set these in Vercel > Settings > Environment Variables
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  other: { 'geo.region': 'PK-IS', 'geo.placename': 'Gulberg Greens, Islamabad', 'geo.position': '33.6025;73.1561', ICBM: '33.6025, 73.1561' },
  openGraph: {
    title,
    description,
    url: '/',
    siteName: site.name,
    type: 'website',
    locale: 'en_PK',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: `${site.name}, Gulberg Greens, Islamabad` }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
};

export const viewport: Viewport = { themeColor: '#0f2b15', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
