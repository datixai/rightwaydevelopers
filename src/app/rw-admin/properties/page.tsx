'use client';
import CollectionManager from '@/components/admin/CollectionManager';
import { AMENITIES, AREA_UNITS, COMPLETION, FURNISHING, LOCATIONS, PROPERTY_TYPES } from '@/lib/defaults';
import { area, priceWords, slugify } from '@/lib/property';

const AREAS = [...new Set(Object.values(LOCATIONS).flat())];

export default function PropertiesAdmin() {
  return (
    <CollectionManager
      collectionName="properties"
      title="Properties"
      singular="property"
      emptyHint="No listings yet. Click Add property to create your first one."
      defaults={{
        title: '', slug: '', purpose: 'For Sale', type: 'House / Villa', city: 'Islamabad', location: 'Gulberg Greens',
        price: 0, areaValue: 0, areaUnit: 'Marla', beds: 0, baths: 0, completion: 'Ready', furnishing: 'Unfurnished',
        amenities: [], image: '', gallery: [], description: '', featured: true, active: true,
      }}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, hint: 'e.g. 10 Marla Modern House in Gulberg Greens' },
        { name: 'purpose', label: 'Purpose', type: 'select', options: ['For Sale', 'For Rent'], half: true },
        { name: 'type', label: 'Property type', type: 'select', options: PROPERTY_TYPES, half: true, allowOther: true },
        { name: 'city', label: 'City', type: 'select', options: Object.keys(LOCATIONS), half: true, allowOther: true },
        { name: 'location', label: 'Area / society', type: 'select', options: AREAS, half: true, allowOther: true },
        { name: 'price', label: 'Price in Rupees (monthly rent for rentals)', type: 'number', hint: 'Digits only, e.g. 65000000 shows as 6.5 Crore', half: true },
        { name: 'areaValue', label: 'Size', type: 'number', half: true },
        { name: 'areaUnit', label: 'Size unit', type: 'select', options: AREA_UNITS, half: true },
        { name: 'beds', label: 'Bedrooms (0 to hide)', type: 'number', half: true },
        { name: 'baths', label: 'Bathrooms (0 to hide)', type: 'number', half: true },
        { name: 'completion', label: 'Completion status', type: 'select', options: COMPLETION, half: true },
        { name: 'furnishing', label: 'Furnishing', type: 'select', options: FURNISHING, half: true },
        { name: 'amenities', label: 'Amenities', type: 'multi', options: AMENITIES },
        { name: 'image', label: 'Main photo', type: 'image' },
        { name: 'gallery', label: 'More photos', type: 'images' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'slug', label: 'Web address (optional)', type: 'link', hint: 'Leave empty and it is made from the title. Changing it later breaks old links to this listing.' },
        { name: 'featured', label: 'Show in Featured Properties on the home page', type: 'checkbox' },
        { name: 'active', label: 'Show on the website (untick to hide without deleting)', type: 'checkbox' },
        { name: 'order', label: 'Display order', type: 'number', half: true },
      ]}
      prepare={(data, others) => {
        // Every listing needs its own web address
        let slug = slugify(String(data.slug || data.title || 'property')) || 'property';
        const taken = new Set(others.map((o) => String(o.slug)));
        for (let n = 2; taken.has(slug); n++) slug = `${slugify(String(data.slug || data.title))}-${n}`;
        return { ...data, slug, gallery: ((data.gallery as string[]) ?? []).filter(Boolean) };
      }}
      display={(r) => ({
        primary: String(r.title),
        secondary: [r.purpose, r.type, r.location, `Rs ${priceWords(Number(r.price))}`, area({ areaValue: Number(r.areaValue), areaUnit: String(r.areaUnit) }), r.active === false ? 'hidden' : '']
          .filter(Boolean).join(' · '),
        image: String(r.image ?? ''),
      })}
    />
  );
}
