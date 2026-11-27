/**
 * X Property lockup: house-and-X emblem beside the wordmark.
 * To personalise for a client, replace public/brand/xp-mark*.svg and the two text lines below.
 * `tone="light"` is for dark backgrounds.
 */
export default function Logo({ tone = 'light', compact = false, className = '' }: { tone?: 'light' | 'dark'; compact?: boolean; className?: string }) {
  const light = tone === 'light';
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={light ? '/brand/xp-mark-light.svg' : '/brand/xp-mark.svg'}
        alt=""
        width={60}
        height={50}
        className={`w-auto shrink-0 ${compact ? 'h-9' : 'h-10 sm:h-12'}`}
      />
      <span className="leading-none">
        <span className={`block text-[19px] font-extrabold tracking-[0.12em] sm:text-[22px] ${light ? 'text-white' : 'text-pine-800'}`}>
          <span className="text-gilded">X</span> PROPERTY
        </span>
        <span className={`mt-1.5 block text-[7.5px] font-bold tracking-[0.26em] sm:text-[8.5px] ${light ? 'text-white/65' : 'text-pine-800/70'}`}>
          REAL ESTATE &amp; CONSTRUCTION
        </span>
      </span>
    </span>
  );
}
