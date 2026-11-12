export type Purpose = 'For Sale' | 'For Rent';

export interface Property {
  id: string;
  /** Web address of the listing: /property/<slug> */
  slug: string;
  title: string;
  purpose: Purpose;
  type: string;
  /** Area or society, e.g. DHA Phase 2 */
  location: string;
  city: string;
  /** Rupees. For rentals, the monthly rent. */
  price: number;
  areaValue: number;
  areaUnit: string;
  beds?: number;
  baths?: number;
  completion: string;
  furnishing: string;
  amenities: string[];
  image: string;
  gallery?: string[];
  description: string;
  /** Shown in Featured Properties on the home page */
  featured?: boolean;
  /** Hidden from the website when false */
  active?: boolean;
  order?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  order?: number;
}

export interface Message {
  id: string;
  name: string;
  phone: string;
  email?: string;
  interest?: string;
  source?: string;
  message: string;
  read: boolean;
  createdAt?: { seconds: number };
}

export interface SiteSettings {
  phoneDisplay: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  mapUrl: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
}
