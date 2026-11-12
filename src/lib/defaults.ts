import type { Property, SiteSettings, TeamMember } from '@/types';
import { site } from '@/config/site';

/**
 * Built-in content, copied from the client's current website. The public site shows this
 * until Firebase is connected; the admin panel then imports it so it can be edited there.
 */

export const PROPERTY_TYPES = [
  'Apartment', 'Commercial / Retail', 'Farmhouse', 'House / Villa', 'Lower Portion',
  'Office Space', 'Penthouse', 'Plot / Land', 'Upper Portion',
];

/** City and the areas listed under it */
export const LOCATIONS: Record<string, string[]> = {
  Islamabad: ['Gulberg Greens', 'DHA Phase 2'],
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
    slug: '500-sq-yds-modern-designer-villa-in-bahria-town',
    title: '500 Sq Yds Modern Designer Villa in Bahria Town',
    purpose: 'For Sale',
    type: 'House / Villa',
    location: 'Bahria Town',
    city: 'Rawalpindi',
    price: 65_000_000,
    areaValue: 1,
    areaUnit: 'Kanal',
    beds: 5,
    baths: 6,
    completion: 'Ready',
    furnishing: 'Unfurnished',
    amenities: ['Built-in Wardrobes', 'Covered Parking', 'Electricity Backup (Generator / UPS / Solar)', 'Lawn / Garden', 'Security Staff / CCTV'],
    image: '/images/properties/villa-bahria-1.webp',
    gallery: ['/images/properties/villa-bahria-2.webp', '/images/properties/villa-bahria-3.webp'],
    description:
      'Brand new, architect-designed 5-bedroom villa available for sale. Features double-height lobby, imported tile flooring, two fully equipped kitchens, and a beautifully landscaped garden. Located in a secure gated community near commercial hubs.',
    featured: true,
  },
  {
    id: 'p2',
    slug: 'luxury-2-bed-furnished-apartment-in-dha-phase-2',
    title: 'Luxury 2 Bed Furnished Apartment in DHA Phase 2',
    purpose: 'For Rent',
    type: 'Apartment',
    location: 'DHA Phase 2',
    city: 'Islamabad',
    price: 120_000,
    areaValue: 10,
    areaUnit: 'Marla',
    beds: 2,
    baths: 2,
    completion: 'Ready',
    furnishing: 'Furnished',
    amenities: ['Built-in Wardrobes', 'Central Air Conditioning / Heating', 'Electricity Backup (Generator / UPS / Solar)', 'Mosque Nearby', 'Waste Disposal'],
    image: '/images/properties/apartment-dha-1.webp',
    gallery: ['/images/properties/apartment-dha-2.webp', '/images/properties/apartment-dha-3.webp'],
    description:
      'Fully furnished executive apartment available for rent. High-floor unit with scenic city views, high-speed elevator access, basement parking, and 24/7 solar backup support.',
    featured: true,
  },
  {
    id: 'p3',
    slug: '4-marla-commercial-plot-in-gulberg-main-boulevard',
    title: '4 Marla Commercial Plot in Gulberg Main Boulevard',
    purpose: 'For Rent',
    type: 'Plot / Land',
    location: 'Gulberg',
    city: 'Lahore',
    price: 45_000_000,
    areaValue: 4,
    areaUnit: 'Marla',
    completion: 'Off-Plan / Under Construction',
    furnishing: 'Unfurnished',
    amenities: ['Mosque Nearby', 'Waste Disposal'],
    image: '/images/properties/plot-gulberg-1.webp',
    gallery: [],
    description:
      'Prime commercial plot available in the heart of Gulberg. Ideal investment for retail shops, corporate offices, or multi-story plazas. Direct access from main boulevard with high footfall.',
    featured: true,
  },
];

export const defaultTeam: TeamMember[] = [
  {
    id: 't1',
    name: 'Syed Wajid Ali Shah',
    role: 'Founder & Chairman',
    bio: 'Leading with strategic vision, operational excellence, and a commitment to sustainable business growth and transformation.',
    image: '/images/team/syed-wajid-ali-shah.webp',
  },
  {
    id: 't2',
    name: 'Syed Asad Ali Shah',
    role: 'CEO',
    bio: 'Defining strategic vision, scaling core ventures, and spearheading long-term market expansion.',
    image: '/images/team/syed-asad-ali-shah.webp',
  },
  {
    id: 't3',
    name: 'Syed Abdul Bari Gardezi',
    role: 'Managing Director',
    bio: 'Driving operational excellence, strategic growth, and sustainable business transformation.',
    image: '/images/team/syed-abdul-bari-gardezi.webp',
  },
];
