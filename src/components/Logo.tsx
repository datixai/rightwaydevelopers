/**
 * Right Way lockup: the client's RW house emblem (redrawn from their logo file) beside a
 * clean wordmark, so the name stays readable at nav-bar size instead of a shrunken stacked logo.
 * `tone="light"` is for dark backgrounds.
 */
export default function Logo({ tone = 'light', compact = false, className = '' }: { tone?: 'light' | 'dark'; compact?: boolean; className?: string }) {
  const light = tone === 'light';
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={light ? '/brand/rw-mark-tight-light.svg' : '/brand/rw-mark-tight.svg'}
        alt=""
        width={68}
        height={50}
        className={`w-auto shrink-0 ${compact ? 'h-9' : 'h-10 sm:h-12'}`}
      />
      <span className="leading-none">
        <span className={`block text-[19px] font-extrabold tracking-[0.12em] sm:text-[22px] ${light ? 'text-white' : 'text-pine-800'}`}>
          RIGHT <span className="text-gilded">WAY</span>
        </span>
        <span className={`mt-1.5 block text-[7.5px] font-bold tracking-[0.26em] sm:text-[8.5px] ${light ? 'text-white/65' : 'text-pine-800/70'}`}>
          DEVELOPERS AND REAL ESTATE
        </span>
      </span>
    </span>
  );
}
