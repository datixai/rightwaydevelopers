import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';
const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;

// Which sources the browser may load. Next.js needs inline scripts/styles; dev mode also needs
// eval and the hot-reload websocket. Firebase talks to googleapis.com; the office map is a Google Maps embed.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  "media-src 'self' https:",
  `connect-src 'self' https://*.googleapis.com${isDev ? ' ws: wss:' : ''}`,
  `frame-src https://www.google.com https://maps.google.com https://www.youtube-nocookie.com${authDomain ? ` https://${authDomain}` : ''}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Only our own images go through the optimizer; pasted links from other sites are shown
  // as-is (see components/SiteImage.tsx), so strangers can't use our server to fetch images.
  images: { formats: ['image/avif', 'image/webp'] },
  // inlineCss puts the (small) stylesheet in the HTML so the first paint doesn't wait for a CSS file
  experimental: { optimizePackageImports: ['lucide-react'], inlineCss: true },
  // Addresses from the old WordPress site keep working (and keep their Google ranking)
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
      { source: '/property', destination: '/properties', permanent: true },
      { source: '/listing-purpose/for-sale', destination: '/properties?purpose=sale', permanent: true },
      { source: '/listing-purpose/for-rent', destination: '/properties?purpose=rent', permanent: true },
      { source: '/property-location/islamabad/dha-phase-2', destination: '/properties?city=Islamabad&location=DHA%20Phase%202', permanent: true },
      { source: '/property-location/rawalpindi/bahria-town', destination: '/properties?city=Rawalpindi&location=Bahria%20Town', permanent: true },
      { source: '/property-location/lahore/gulberg', destination: '/properties?city=Lahore&location=Gulberg', permanent: true },
      { source: '/property-location/:path*', destination: '/properties', permanent: true },
      { source: '/property-type/:path*', destination: '/properties', permanent: true },
      { source: '/feed', destination: '/', permanent: true },
      { source: '/wp-admin/:path*', destination: '/', permanent: false },
      { source: '/wp-login.php', destination: '/', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        ],
      },
      { source: '/brand/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
      { source: '/videos/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
      { source: '/images/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    ];
  },
};
export default nextConfig;
