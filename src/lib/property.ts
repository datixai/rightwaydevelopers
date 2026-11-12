import type { Property } from '@/types';

/** Rupees in the way buyers in Pakistan read them: 6.5 Crore, 1.2 Lakh, 85,000. */
export function priceWords(rs: number): string {
  if (!rs) return 'Price on request';
  if (rs >= 10_000_000) return `${trim(rs / 10_000_000)} Crore`;
  if (rs >= 100_000) return `${trim(rs / 100_000)} Lakh`;
  return rs.toLocaleString('en-PK');
}

const trim = (n: number) => (Math.round(n * 100) / 100).toString();

/** Exact figure, e.g. Rs 65,000,000 */
export const priceExact = (rs: number) => (rs ? `Rs ${rs.toLocaleString('en-PK')}` : 'Price on request');

export const isRent = (p: Pick<Property, 'purpose'>) => p.purpose === 'For Rent';

export const area = (p: Pick<Property, 'areaValue' | 'areaUnit'>) => (p.areaValue ? `${p.areaValue} ${p.areaUnit}` : '');

export const propertyPath = (p: Pick<Property, 'slug'>) => `/property/${p.slug}`;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .slice(0, 90);
}

/** Every photo of a listing, main photo first, no blanks or repeats. */
export const photos = (p: Pick<Property, 'image' | 'gallery'>) =>
  [...new Set([p.image, ...(p.gallery ?? [])].filter(Boolean))];

export const purposeSlug = (p: Property['purpose']) => (p === 'For Rent' ? 'rent' : 'sale');
