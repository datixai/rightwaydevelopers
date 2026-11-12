import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="blueprint relative grid min-h-svh place-items-center overflow-hidden bg-pine-950 px-4 text-center text-white">
      <span aria-hidden="true" className="pointer-events-none absolute select-none font-display text-[38vw] leading-none text-transparent [-webkit-text-stroke:1px_rgba(231,194,78,0.14)]">404</span>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/rw-mark-tight-light.svg" alt="Right Way Developers and Real Estate" className="mx-auto h-20 w-auto" />
        <h1 className="mt-8 font-display text-4xl sm:text-5xl">
          This address is <em className="text-gilded italic">not on our map</em>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-white/70">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-gold">Back to Home</Link>
          <Link href="/properties" className="btn-ghost">Browse Properties</Link>
        </div>
      </div>
    </main>
  );
}
