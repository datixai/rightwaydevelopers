/**
 * X Property: demo template for real estate and construction agencies.
 * To personalise for a client, change the values here (and the logo in public/brand),
 * or connect Firebase and edit them in the admin panel (Settings).
 */
export const site = {
  name: 'X Property',
  short: 'X Property',
  tagline: 'Build. Buy. Sell. Rent.',
  description: 'Construction, property sales, brokerage and rentals under one team.',
  city: 'Islamabad',
  // Placeholder contact details: replace for each client
  phoneDisplay: '0300 0000000',
  whatsapp: '',
  email: '',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://xproperty.vercel.app',
  address: 'Office address, Your City',
  hours: 'Monday - Friday: 9:00 AM - 6:00 PM\nSaturday: By Appointment',
  mapUrl: '',
  social: {
    facebook: '',
    instagram: '',
  },
  nav: [
    { href: '/', label: 'Home' },
    { href: '/properties?purpose=sale', label: 'Sale' },
    { href: '/properties?purpose=rent', label: 'Rent' },
    { href: '/build-with-us', label: 'Build With Us' },
    { href: '/about-us', label: 'About Us' },
    { href: '/contact-us', label: 'Contact Us' },
  ],
};
