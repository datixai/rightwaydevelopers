import type { Metadata } from 'next';
import { BadgeCheck, ClipboardList, HardHat, KeyRound, MessagesSquare, Receipt, UserRoundCheck } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Heading from '@/components/Heading';
import EnquiryForm from '@/components/EnquiryForm';
import SiteImage from '@/components/SiteImage';
import { getSettingsServer } from '@/lib/firestore-server';
import { breadcrumbJsonLd, jsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Build With Us: House Construction in Islamabad',
  description: 'Premium construction of bespoke residential villas and commercial spaces in Islamabad, from consultation and planning to build and final handover. Request a quote.',
  alternates: { canonical: '/build-with-us' },
};

const steps = [
  { title: 'Consultation & Vision', text: 'We begin by understanding your unique requirements, lifestyle, and aesthetic preferences. Our experts work with you to conceptualize the initial framework of your bespoke property.', image: '/images/site/consultation.webp', Icon: MessagesSquare },
  { title: 'Detailed Planning', text: 'Our architects and engineers develop comprehensive blueprints, ensuring structural integrity and optimizing space. We secure all necessary approvals to guarantee a seamless build.', image: '/images/site/planning-screens.webp', Icon: ClipboardList },
  { title: 'Master Construction', text: 'Our verified contractors bring the blueprints to life using premium materials. A dedicated project manager oversees every detail, ensuring the build adheres to our strict quality standards.', image: '/images/site/construction-towers.webp', Icon: HardHat },
  { title: 'Final Handover', text: 'After a rigorous final inspection, we present you with the keys to your new property. We ensure every finish is flawless, providing a truly turnkey, premium experience.', image: '/images/site/modern-house.webp', Icon: KeyRound },
];

const perks = [
  { title: 'Transparent Pricing', text: 'Clear, detailed quotes with no hidden costs.', Icon: Receipt },
  { title: 'Dedicated Manager', text: 'A single point of contact throughout your project.', Icon: UserRoundCheck },
  { title: 'Verified Contractors', text: 'Only the most skilled and reliable professionals.', Icon: BadgeCheck },
];

export default async function BuildWithUs() {
  const settings = await getSettingsServer();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Build With Us', path: '/build-with-us' }]))} />
      <PageHero
        eyebrow="Build with us"
        title={'From Blueprint\nto _Handover_'}
        text="Elevate your vision with our premium construction services. We specialize in bespoke residential villas and high-end commercial spaces, ensuring meticulous attention to detail at every phase of the build."
        image="/images/site/sketch-plans.webp"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Build With Us' }]}
      >
        <a href="#quote" className="btn-gold animate-fade-up mt-9" style={{ animationDelay: '650ms' }}>Start Your Project</a>
      </PageHero>

      <section className="bg-ivory py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Heading center eyebrow="Our method" title={'The Building _Process_'} text="A transparent, step-by-step journey designed to turn your architectural dreams into tangible luxury." className="max-w-3xl" />

          <ol className="mt-20 space-y-20 sm:space-y-28">
            {steps.map(({ title, text, image, Icon }, i) => (
              <li key={title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
                <div data-curtain className={`relative aspect-[4/3] overflow-hidden rounded-[28px] ${i % 2 ? 'lg:order-2' : ''}`}>
                  <SiteImage src={image} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                </div>
                <div data-reveal>
                  <div className="flex items-center gap-4">
                    <span className="font-display text-7xl leading-none text-gold-dark/35">0{i + 1}</span>
                    <span className="grid size-12 place-items-center rounded-full bg-pine-800 text-gold-light"><Icon className="size-5" /></span>
                  </div>
                  <h3 className="mt-6 font-display text-4xl text-pine-900">{title}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink/70">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="quote" className="blueprint relative scroll-mt-24 bg-pine-900 py-24 text-white sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <Heading dark eyebrow="Ready to build?" title={'Request a\n_Quote_'} text="Partner with Right Way Developers and Real Estate for a construction experience defined by transparency, quality, and dedication." />
            <ul data-stagger className="mt-10 space-y-4">
              {perks.map(({ title, text, Icon }) => (
                <li key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold"><Icon className="size-5" /></span>
                  <div>
                    <h3 className="font-display text-xl">{title}</h3>
                    <p className="mt-1 text-sm text-white/65">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <EnquiryForm variant="quote" whatsapp={settings.whatsapp} />
          </div>
        </div>
      </section>
    </>
  );
}
