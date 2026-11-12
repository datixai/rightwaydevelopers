import Hero from '@/components/home/Hero';
import { BuildTeaser, Featured, OneCompany, Services, Story } from '@/components/home/Sections';
import ListWithUs from '@/components/ListWithUs';
import { getPropertiesServer } from '@/lib/firestore-server';
import { LOCATIONS, PROPERTY_TYPES } from '@/lib/defaults';

// Static page, regenerated in the background at most once a minute (admin edits show up within 60s)
export const revalidate = 60;

export default async function Home() {
  const properties = await getPropertiesServer();
  const featured = properties.filter((p) => p.featured !== false).slice(0, 6);
  const cities = [...new Set([...Object.keys(LOCATIONS), ...properties.map((p) => p.city)].filter(Boolean))];
  return (
    <>
      <Hero types={PROPERTY_TYPES} cities={cities} />
      <Services />
      <Featured properties={featured.length ? featured : properties.slice(0, 3)} />
      <Story />
      <OneCompany />
      <BuildTeaser />
      <ListWithUs />
    </>
  );
}
