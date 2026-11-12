import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageHero from '@/components/PageHero';
import PropertyBrowser from '@/components/PropertyBrowser';
import ListWithUs from '@/components/ListWithUs';
import { getPropertiesServer } from '@/lib/firestore-server';
import { AMENITIES, COMPLETION, FURNISHING, LOCATIONS, PROPERTY_TYPES } from '@/lib/defaults';
import { breadcrumbJsonLd, jsonLd } from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Properties for Sale & Rent in Islamabad',
  description: 'Browse homes, apartments, villas, plots and commercial property for sale and rent in Islamabad and Rawalpindi, with filters for type, location, bedrooms and amenities.',
  alternates: { canonical: '/properties' },
};

export default async function PropertiesPage() {
  const properties = await getPropertiesServer();

  // Filter options: the standard lists plus anything new the admin has used
  const locations: Record<string, string[]> = Object.fromEntries(Object.entries(LOCATIONS).map(([c, a]) => [c, [...a]]));
  for (const p of properties) {
    if (!p.city) continue;
    locations[p.city] ??= [];
    if (p.location && !locations[p.city].includes(p.location)) locations[p.city].push(p.location);
  }
  const uniq = (base: string[], extra: string[]) => [...new Set([...base, ...extra.filter(Boolean)])];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Properties', path: '/properties' }]))} />
      <PageHero
        eyebrow="Properties"
        title={'All _Properties_'}
        text="Browse premium homes and luxury properties across every premier community in Islamabad."
        image="/images/site/villa-trees.webp"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Properties' }]}
      />
      <section className="bg-ivory">
        <Suspense>
          <PropertyBrowser
            properties={properties}
            options={{
              types: uniq(PROPERTY_TYPES, properties.map((p) => p.type)),
              locations,
              amenities: uniq(AMENITIES, properties.flatMap((p) => p.amenities)),
              completion: uniq(COMPLETION, properties.map((p) => p.completion)),
              furnishing: uniq(FURNISHING, properties.map((p) => p.furnishing)),
            }}
          />
        </Suspense>
      </section>
      <ListWithUs />
    </>
  );
}
