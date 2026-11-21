export const site = {
  name: 'INDRA.',
  location: 'Bogor, Indonesia',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Works', href: '/works' },
    { label: 'About', href: '/about' },
  ],
  contactLabel: 'Contact',
  socials: [
    { label: 'Dribbble', url: 'https://dribbble.com/Indraptrs' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/indraptrs' },
    { label: 'Instagram', url: 'https://www.instagram.com/visualbyinds/' },
  ],
  contactForm: {
    heading: 'Get in touch',
    submitLabel: 'Send Inquiry',
    fields: {
      name: { label: 'Name', error: 'Enter your name.' },
      email: { label: 'Email', error: 'Enter a valid email address.' },
      message: { label: 'Message', error: 'Enter a message.' },
    },
  },
};
