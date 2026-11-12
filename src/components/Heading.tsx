/**
 * Eyebrow + serif heading, revealed line by line on scroll.
 * `title`: one heading line per line of text; wrap words in _underscores_ to set them
 * in gold italic, e.g. "Property Shouldn't Feel\n_Complicated._"
 */
export function richLine(line: string, dark: boolean) {
  return line.split(/(_[^_]+_)/g).map((part, i) =>
    part.startsWith('_') && part.endsWith('_') ? (
      <em key={i} className={`font-normal italic ${dark ? 'text-gilded' : 'text-gold-dark'}`}>{part.slice(1, -1)}</em>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export default function Heading({
  eyebrow, title, text, dark = false, center = false, as: Tag = 'h2', className = '',
}: { eyebrow?: string; title: string; text?: string; dark?: boolean; center?: boolean; as?: 'h1' | 'h2'; className?: string }) {
  const lines = title.split('\n').filter(Boolean);
  return (
    <div className={`${center ? 'mx-auto text-center' : ''} ${className}`}>
      {eyebrow && (
        <p className={`eyebrow mb-5 ${dark ? 'text-gold' : 'text-gold-ink'} ${center ? 'justify-center' : ''}`}>{eyebrow}</p>
      )}
      <Tag data-lines className={`font-display text-[clamp(2rem,8vw,2.6rem)] font-medium leading-[1.04] tracking-[-0.015em] sm:text-5xl lg:text-[3.6rem] ${dark ? 'text-white' : 'text-pine-900'}`}>
        {lines.map((l, i) => (
          <span key={`${l}-${i}`} className="line"><span>{richLine(l, dark)}</span></span>
        ))}
      </Tag>
      {text && <p data-reveal className={`mt-6 max-w-2xl text-base leading-relaxed sm:text-lg ${center ? 'mx-auto' : ''} ${dark ? 'text-white/70' : 'text-ink/70'}`}>{text}</p>}
    </div>
  );
}
