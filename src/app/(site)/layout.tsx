import { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import BackToTop from '@/components/BackToTop';
import Motion from '@/components/Motion';
import { getSettingsServer, getTeamServer } from '@/lib/firestore-server';
import { businessJsonLd, jsonLd } from '@/lib/seo';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, team] = await Promise.all([getSettingsServer(), getTeamServer()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(businessJsonLd(settings, team))} />
      <a href="#main" className="sr-only z-[100] rounded-full bg-gold px-4 py-2 font-semibold text-pine-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <Suspense fallback={null}>
        <Header phone={settings.phoneDisplay} />
      </Suspense>
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <aside aria-label="Quick actions">
        <BackToTop />
        <WhatsAppFloat whatsapp={settings.whatsapp} />
      </aside>
      <Motion />
    </>
  );
}
