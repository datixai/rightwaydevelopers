import type { Property, SiteSettings, TeamMember } from '@/types';
import { site } from '@/config/site';

/**
 * Built-in demo content. The public site shows this until Firebase is connected; the admin
 * panel then imports it so it can be edited there. Listings are demo data and the photos are
 * free stock images (Unsplash / Pixabay licence).
 */

export const PROPERTY_TYPES = [
  'Apartment', 'Commercial / Retail', 'Farmhouse', 'House / Villa', 'Lower Portion',
  'Office Space', 'Penthouse', 'Plot / Land', 'Upper Portion',
];

/** City and the areas listed under it */
export const LOCATIONS: Record<string, string[]> = {
  Islamabad: ['Blue Area', 'DHA Phase 2', 'F-7', 'E-11'],
  Rawalpindi: ['Bahria Town'],
  Lahore: ['Gulberg'],
  Karachi: ['Clifton'],
};

export const AMENITIES = [
  'Built-in Wardrobes', 'Central Air Conditioning / Heating', 'Covered Parking',
  'Electricity Backup (Generator / UPS / Solar)', 'Gym', 'Lawn / Garden', 'Mosque Nearby',
  'Security Staff / CCTV', 'Servant Quarter', 'Swimming Pool', 'Waste Disposal',
];

export const COMPLETION = ['Ready', 'Off-Plan / Under Construction'];
export const FURNISHING = ['Furnished', 'Unfurnished'];
export const AREA_UNITS = ['Marla', 'Kanal', 'Sq Ft', 'Sq Yd'];

export const defaultSettings: SiteSettings = {
  phoneDisplay: site.phoneDisplay,
  whatsapp: site.whatsapp,
  email: site.email,
  address: site.address,
  hours: site.hours,
  mapUrl: site.mapUrl,
  facebook: site.social.facebook,
  instagram: site.social.instagram,
  tiktok: '',
  youtube: '',
};

export const defaultProperties: Property[] = [
  {
    id: 'p1',
    slug: 'modern-5-bed-villa-with-garden',
    title: 'Modern 5 Bed Villa with Garden',
    purpose: 'For Sale',
    type: 'House / Villa',
    location: 'DHA Phase 2',
    city: 'Islamabad',
    price: 72_500_000,
    areaValue: 1,
    areaUnit: 'Kanal',
    beds: 5,
    baths: 6,
    completion: 'Ready',
    furnishing: 'Unfurnished',
    amenities: ['Built-in Wardrobes', 'Covered Parking', 'Electricity Backup (Generator / UPS / Solar)', 'Lawn / Garden', 'Security Staff / CCTV'],
    image: '/images/properties/villa-garden-1.webp',
    gallery: ['/images/properties/villa-garden-2.webp'],
    description:
      'Demo listing. A newly built family villa with a double-height entrance, open-plan kitchen and dining, five en-suite bedrooms and a landscaped garden, in a secure gated community close to schools and shopping.',
    featured: true,
  },
  {
    id: 'p2',
    slug: 'furnished-2-bed-apartment-with-city-views',
    title: 'Furnished 2 Bed Apartment with City Views',
    purpose: 'For Rent',
    type: 'Apartment',
    location: 'Blue Area',
    city: 'Islamabad',
    price: 150_000,
    areaValue: 1450,
    areaUnit: 'Sq Ft',
    beds: 2,
    baths: 2,
    completion: 'Ready',
    furnishing: 'Furnished',
    amenities: ['Built-in Wardrobes', 'Central Air Conditioning / Heating', 'Covered Parking', 'Electricity Backup (Generator / UPS / Solar)', 'Gym'],
    image: '/images/properties/apartment-1.webp',
    gallery: ['/images/properties/apartment-2.webp', '/images/properties/apartment-3.webp'],
    description:
      'Demo listing. A fully furnished high-floor apartment with city views, lift access, basement parking and round-the-clock power backup. Ideal for professionals and small families.',
    featured: true,
  },
  {
    id: 'p3',
    slug: 'luxury-pool-villa',
    title: 'Luxury Pool Villa',
    purpose: 'For Sale',
    type: 'House / Villa',
    location: 'F-7',
    city: 'Islamabad',
    price: 185_000_000,
    areaValue: 2,
    areaUnit: 'Kanal',
    beds: 6,
    baths: 7,
    completion: 'Ready',
    furnishing: 'Furnished',
    amenities: ['Swimming Pool', 'Lawn / Garden', 'Servant Quarter', 'Security Staff / CCTV', 'Covered Parking', 'Central Air Conditioning / Heating'],
    image: '/images/site/luxury-pool-villa.webp',
    gallery: [],
    description:
      'Demo listing. A grand residence with a reflecting pool, formal lawns, staff quarters and generous entertaining spaces, finished to a very high standard.',
    featured: true,
  },
  {
    id: 'p4',
    slug: 'contemporary-4-bed-house',
    title: 'Contemporary 4 Bed House',
    purpose: 'For Sale',
    type: 'House / Villa',
    location: 'Bahria Town',
    city: 'Rawalpindi',
    price: 38_000_000,
    areaValue: 10,
    areaUnit: 'Marla',
    beds: 4,
    baths: 5,
    completion: 'Off-Plan / Under Construction',
    furnishing: 'Unfurnished',
    amenities: ['Covered Parking', 'Mosque Nearby', 'Waste Disposal'],
    image: '/images/site/modern-house.webp',
    gallery: [],
    description: 'Demo listing. A modern house with clean lines, large windows and a rooftop terrace, nearing completion. Choose your own finishes.',
    featured: false,
  },
  {
    id: 'p5',
    slug: 'corner-house-for-rent',
    title: 'Corner House for Rent',
    purpose: 'For Rent',
    type: 'House / Villa',
    location: 'E-11',
    city: 'Islamabad',
    price: 250_000,
    areaValue: 1,
    areaUnit: 'Kanal',
    beds: 5,
    baths: 5,
    completion: 'Ready',
    furnishing: 'Unfurnished',
    amenities: ['Lawn / Garden', 'Servant Quarter', 'Covered Parking', 'Mosque Nearby'],
    image: '/images/site/villa-sky.webp',
    gallery: ['/images/site/villa-trees.webp'],
    description: 'Demo listing. A bright corner house with a front lawn, separate drawing and dining rooms, and a servant quarter.',
    featured: false,
  },
  {
    id: 'p6',
    slug: 'commercial-office-floor',
    title: 'Commercial Office Floor',
    purpose: 'For Rent',
    type: 'Office Space',
    location: 'Blue Area',
    city: 'Islamabad',
    price: 450_000,
    areaValue: 3200,
    areaUnit: 'Sq Ft',
    completion: 'Ready',
    furnishing: 'Unfurnished',
    amenities: ['Central Air Conditioning / Heating', 'Electricity Backup (Generator / UPS / Solar)', 'Covered Parking', 'Security Staff / CCTV'],
    image: '/images/site/modern-facade.webp',
    gallery: [],
    description: 'Demo listing. An open-plan office floor on a main road, ready for fit-out, with lifts, parking and full power backup.',
    featured: false,
  },
];

/** Placeholder team (no photos): replace with the client's people. */
export const defaultTeam: TeamMember[] = [
  { id: 't1', name: 'Your Name', role: 'Founder & Chairman', bio: 'A short line about the founder and the vision behind the company.', image: '' },
  { id: 't2', name: 'Your Name', role: 'Chief Executive', bio: 'A short line about how the business is run day to day.', image: '' },
  { id: 't3', name: 'Your Name', role: 'Head of Construction', bio: 'A short line about the construction team and its experience.', image: '' },
];
