'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { site } from '@/config/site';
import Logo from './Logo';

/**
 * Transparent over the hero on pages that start with a dark image (`overlay`), solid
 * ivory-on-pine glass once scrolled. Hides while scrolling down, returns when scrolling up.
 */
export default function Header({ phone }: { phone: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const pathname = usePathname();
  const params = useSearchParams();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      setHidden(y > 500 && y > lastY.current);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  useEffect(() => { setOpen(false); }, [pathname, params]);

  const isActive = (href: string) => {
    const [path, query] = href.split('?');
    if (path === '/') return pathname === '/';
    if (query) return pathname === path && `purpose=${params.get('purpose')}` === query;
    return pathname.startsWith(path);
  };

  const tel = phone.replace(/[^\d+]/g, '');

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ${hidden && !open ? '-translate-y-full' : ''}`}>
        <div className={`transition-all duration-500 ${scrolled || open ? 'bg-pine-950/90 shadow-xl shadow-black/20 backdrop-blur-xl' : 'bg-gradient-to-b from-pine-950/85 via-pine-950/40 to-transparent'}`}>
          <nav className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 transition-all duration-500 sm:px-6 ${scrolled ? 'h-[72px]' : 'h-20 sm:h-24'}`} aria-label="Main">
            <Link href="/" aria-label={`${site.name}, home`}><Logo /></Link>

            <ul className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1.5 lg:flex">
              {site.nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(n.href) ? 'page' : undefined}
                    className={`block rounded-full px-4 py-2 text-[13.5px] font-semibold transition ${isActive(n.href) ? 'bg-ivory text-pine-900' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="hidden items-center gap-3 lg:flex">
              <a href={`tel:${tel}`} className="flex items-center gap-2 text-sm font-semibold text-white/85 transition hover:text-gold-light">
                <span className="grid size-9 place-items-center rounded-full border border-white/15"><Phone className="size-4" /></span>
                <span className="hidden xl:inline">{phone}</span>
              </a>
              <Link href="/properties" className="btn-gold !px-5 !py-2.5">
                Properties <ArrowUpRight className="size-4" />
              </Link>
            </div>

            <button onClick={() => setOpen(!open)} className="relative z-[60] grid size-11 place-items-center rounded-full border border-white/15 text-white lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      <div className={`blueprint fixed inset-0 z-[45] flex flex-col bg-pine-950 transition-all duration-500 lg:hidden ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}>
        <ul className="mt-28 space-y-1 px-6">
          {site.nav.map((n, i) => (
            <li key={n.href} className={`transition-all duration-500 ${open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: open ? `${80 + i * 55}ms` : '0ms' }}>
              <Link href={n.href} className={`flex items-center justify-between border-b border-white/10 py-4 font-display text-3xl ${isActive(n.href) ? 'text-gold-light' : 'text-white'}`}>
                {n.label}
                <ArrowUpRight className="size-5 text-white/40" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-3 p-6">
          <a href={`tel:${tel}`} className="btn-ghost w-full"><Phone className="size-4" /> {phone}</a>
          <Link href="/properties" className="btn-gold w-full">Browse Properties</Link>
        </div>
      </div>
    </>
  );
}
