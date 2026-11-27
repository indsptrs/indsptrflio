export const CONTACT_INTERESTS = ['UI/UX Design', 'Web Design', 'Mobile App', 'Something else'];

export const site = {
  indexable: false,
  name: 'INDRA.',
  ownerName: 'Indra Putra Setiyawan',
  role: 'UI/UX Designer',
  location: 'Bogor, Indonesia',
  defaultOgImage: '/og/default.png',
  socials: [
    { label: 'Dribbble', url: 'https://dribbble.com/Indraptrs' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/indraptrs' },
    { label: 'Instagram', url: 'https://www.instagram.com/visualbyinds/' },
  ],
  hero: {
    greeting: { initials: 'IN', name: 'Indra' },
    headlineAccent: '.',
    primaryCta: { href: '#selected-works' },
    secondaryCta: { href: '/contact' },
    cursors: [
      { label: 'Indra', tone: 'accent' },
      { label: 'Wireframe', tone: 'light' },
      { label: 'User flow', tone: 'light' },
      { label: 'Prototype', tone: 'accent' },
    ],
  },
  aboutPreview: {
    href: '/about',
    portraitAlt: 'Portrait of Indra Putra Setiyawan',
    skills: ['UX Research', 'Wireframing', 'UI Design', 'Prototyping', 'Design Systems', 'Responsive Design'],
  },
  selectedWorks: {
    href: '/works',
  },
  works: {
    // TODO(owner): provide optional description for /works. Omitted while empty.
    description: '',
    filters: [
      { value: 'all' },
      { value: 'project' },
      { value: 'case-study' },
      { value: 'exploration' },
    ],
  },
  journey: {
    href: '/about',
  },
  footer: {
    ctaHref: '/contact',
    ownerName: 'Indra',
  },
  about: {
    // TODO(owner): provide meta description for /about; falls back to the first sentence of about.body.
    description: '',
  },
  // 4-step Work Process (text lives in src/i18n/ui.js in EN & ID).
  process: [0, 1, 2, 3],
  contactInterests: CONTACT_INTERESTS,
  contactForm: {
    fields: {
      interest: { defaultValue: 'UI/UX Design' },
    },
  },
};
