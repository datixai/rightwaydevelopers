import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { getPropertiesServer } from '@/lib/firestore-server';
import { propertyPath } from '@/lib/property';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const properties = await getPropertiesServer();
  return [
    { url: site.url, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${site.url}/properties`, lastModified, changeFrequency: 'daily', priority: 0.9 },
    { url: `${site.url}/build-with-us`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${site.url}/about-us`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${site.url}/contact-us`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    ...properties.map((p) => ({
      url: `${site.url}${propertyPath(p)}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      images: p.image.startsWith('/') ? [`${site.url}${p.image}`] : undefined,
    })),
  ];
}
