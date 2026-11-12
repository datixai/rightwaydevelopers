import type { Property, SiteSettings, TeamMember } from '@/types';
import { site } from '@/config/site';
import { digits, safeEmail, safeUrl } from './safe';
import { area, photos, propertyPath } from './property';

export const KEYWORDS = [
  'real estate Islamabad', 'property for sale Islamabad', 'property for rent Islamabad',
  'Gulberg Greens Islamabad', 'real estate agent Gulberg Greens', 'construction company Islamabad',
  'house construction Islamabad', 'plots for sale Islamabad', 'DHA Islamabad apartments for rent',
  'Bahria Town villa for sale', 'property dealer Islamabad', 'Right Way Developers',
];

/** Safe way to put JSON-LD in a <script>: `<` can't close the tag early. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });

const abs = (path: string) => (path.startsWith('http') ? path : `${site.url}${path}`);

export function businessJsonLd(s: SiteSettings, team: TeamMember[]) {
  const sameAs = [s.facebook, s.instagram, s.tiktok, s.youtube].map(safeUrl).filter(Boolean);
  const wa = digits(s.whatsapp);
  return {
    '@context': 'https://schema.org',
    '@type': ['RealEstateAgent', 'GeneralContractor'],
    '@id': `${site.url}/#business`,
    name: site.name,
    alternateName: 'Right Way',
    url: site.url,
    logo: `${site.url}/brand/rw-logo-full.svg`,
    image: `${site.url}/og-image.jpg`,
    description: site.description,
    telephone: wa ? `+${wa}` : s.phoneDisplay,
    email: safeEmail(s.email) || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Office No 01, Plaza# 11, GLC-RBS Gulberg Greens',
      addressLocality: 'Islamabad',
      addressRegion: 'Islamabad Capital Territory',
      addressCountry: 'PK',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 33.6025, longitude: 73.1561 },
    areaServed: ['Islamabad', 'Rawalpindi'].map((name) => ({ '@type': 'City', name })),
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' }],
    knowsAbout: ['Residential construction', 'Property sales', 'Property brokerage', 'Property rentals'],
    employee: team.map((m) => ({ '@type': 'Person', name: m.name, jobTitle: m.role })),
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

export function propertyJsonLd(p: Property) {
  const rent = p.purpose === 'For Rent';
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.title,
    url: abs(propertyPath(p)),
    description: p.description,
    image: photos(p).map(abs),
    about: {
      '@type': p.type === 'Apartment' ? 'Apartment' : p.type === 'Plot / Land' ? 'Landform' : 'House',
      name: p.title,
      address: { '@type': 'PostalAddress', addressLocality: p.location, addressRegion: p.city, addressCountry: 'PK' },
      ...(p.beds ? { numberOfRooms: p.beds, numberOfBedrooms: p.beds } : {}),
      ...(p.baths ? { numberOfBathroomsTotal: p.baths } : {}),
      ...(area(p) ? { floorSize: { '@type': 'QuantitativeValue', value: p.areaValue, unitText: p.areaUnit } } : {}),
    },
    ...(p.price
      ? {
          offers: {
            '@type': 'Offer',
            price: p.price,
            priceCurrency: 'PKR',
            businessFunction: rent ? 'http://purl.org/goodrelations/v1#LeaseOut' : 'http://purl.org/goodrelations/v1#Sell',
            availability: 'https://schema.org/InStock',
            seller: { '@id': `${site.url}/#business` },
          },
        }
      : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}
