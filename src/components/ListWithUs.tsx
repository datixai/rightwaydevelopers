import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import SiteImage from './SiteImage';

/** "Thinking about selling?" banner, shown at the bottom of the home and listings pages. */
export default function ListWithUs() {
  return (
    <section className="bg-ivory px-4 pb-24 sm:px-6 sm:pb-32">
      <div data-reveal className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-pine-900">
        <SiteImage src="/images/site/modern-facade.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-pine-950 via-pine-900/85 to-pine-900/30" />
        <div className="grid gap-10 px-6 py-14 sm:px-12 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-gold">List with us</p>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] text-white sm:text-5xl lg:text-6xl">
              Thinking About <em className="text-gilded font-normal italic">Selling</em> Your Property?
            </h2>
            <p className="mt-6 max-w-xl leading-relaxed text-white/75">
              Reach buyers looking for property in Islamabad and let our team help you manage the process from listing to enquiry. We provide an
              authoritative, transparent journey tailored for high-end real estate.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
            <Link href="/contact-us?interest=sell" className="btn-gold">List Your Property <ArrowRight className="size-4" /></Link>
            <Link href="/contact-us" className="btn-ghost"><MessageCircle className="size-4" /> Speak With Our Team</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
