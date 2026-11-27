export const CONTACT_INTERESTS = ['UI/UX Design', 'Web Design', 'Mobile App', 'Something else'];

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
  hero: {
    greeting: { initials: 'IN', prefix: "Hi! I'm ", name: 'Indra', suffix: ', UI/UX Designer' },
    headlineLines: ['Designing with purpose,', 'crafting clear experiences', 'and usable interfaces'],
    headlineAccent: '.',
    primaryCta: { label: 'Explore Works', href: '#selected-works' },
    secondaryCta: { label: "Let's Collaborate!", href: '/contact' },
    cursors: [
      { label: 'Indra', tone: 'accent' },
      { label: 'Wireframe', tone: 'light' },
      { label: 'User flow', tone: 'light' },
      { label: 'Prototype', tone: 'accent' },
    ],
  },
  // Paragraph and skill list are the v1 About copy (v1 screenshot and DESIGN.md). Not rewritten.
  aboutPreview: {
    eyebrow: 'About Me',
    headingLead: 'Who is ',
    headingAccent: 'Indra',
    headingTail: '?',
    body: "I'm a UI/UX designer and Informatics Engineering Education graduate from Universitas Negeri Yogyakarta, based in Bogor. I turn research and stakeholder feedback into clear wireframes, interactive prototypes, and polished interfaces for government services, university systems, and community products.",
    linkLabel: 'More About Me',
    href: '/about',
    portraitAlt: 'Portrait of Indra Putra Setiyawan',
    skills: ['UX Research', 'Wireframing', 'UI Design', 'Prototyping', 'Design Systems', 'Responsive Design'],
    // TODO(owner): provide the true numbers. A stat without a value is not shown; the row hides until at least one is set.
    stats: [
      { label: 'Digital projects', value: null },
      { label: 'Internships', value: null },
      { label: 'Years of experience', value: null },
    ],
  },
  selectedWorks: {
    eyebrow: 'Selected Works',
    heading: 'Selected Works',
    allLabel: 'See All Work',
    openLabel: 'Open',
    href: '/works',
  },
  works: {
    title: 'Selected Work — INDRA.',
    // TODO(owner): provide description for /works (meta and intro row). Omitted while empty.
    description: '',
    headingLead: 'Selected ',
    headingAccent: 'Work',
    filters: [
      { value: 'all', label: 'All' },
      { value: 'project', label: 'Projects' },
      { value: 'case-study', label: 'Case Studies' },
      { value: 'exploration', label: 'Explorations' },
    ],
    typeLabels: {
      project: 'Projects',
      'case-study': 'Case Studies',
      exploration: 'Explorations',
    },
    detail: {
      backLabel: '← All work',
      yearLabel: '(YEAR)',
      timelineLabel: '(TIMELINE)',
      servicesLabel: '(SERVICES)',
      liveLabel: '(LIVE)',
      visitSiteLabel: 'Visit site ↗',
      logoHeading: 'Logo construction',
      designSystemHeading: 'Design system',
      challengesHeading: 'Challenges',
      solutionsHeading: 'Solutions',
      resultsHeading: 'Results',
      moreWorksHeading: 'More works',
      seeAllLabel: 'See all',
    },
  },
  journey: {
    eyebrow: 'Experience',
    headingLead: 'My Growth & ',
    headingAccent: 'Career Journey',
    description: 'Five chapters across design, IT, and study.',
    linkLabel: 'View full journey',
    href: '/about',
  },
  footer: {
    ctaLead: 'Got a project?',
    ctaAccent: "Let's talk.",
    ctaLabel: 'Start a conversation',
    ctaHref: '/contact',
    ownerName: 'Indra',
    links: [
      { label: 'Works', href: '/works' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  about: {
    title: 'About — INDRA.',
    // TODO(owner): provide meta description for /about; falls back to the first sentence of aboutPreview.body.
    description: '',
    processEyebrow: 'My Work Process',
    processHeadingLead: 'The Way I ',
    processHeadingAccent: 'Design Experiences',
  },
  // Verbatim v1 Work Process copy (DESIGN.md "Work Process").
  process: [
    {
      title: 'Research & Analyze',
      text: 'Understanding users, business goals, and product requirements before any pixel is drawn.',
    },
    {
      title: 'Plan & Structure',
      text: 'Mapping user flows and information structure so the experience feels clear and logical.',
    },
    {
      title: 'Design & Prototype',
      text: 'Turning ideas into wireframes, polished interfaces, and clickable prototypes.',
    },
    {
      title: 'Refine & Deliver',
      text: 'Improving the design with feedback, then handing over clean files and design systems.',
    },
  ],
  contactInterests: CONTACT_INTERESTS,
  contactForm: {
    title: 'Contact — INDRA.',
    eyebrow: 'Contact',
    headingLead: "Let's talk about your ",
    headingAccent: 'next project.',
    stayConnectedHeading: 'Stay connected',
    submitLabel: 'Send message',
    sendingLabel: 'Sending…',
    success: 'Message sent.',
    error: 'Could not send message.',
    rateLimited: 'Too many requests. Try again later.',
    retryLabel: 'Try again',
    fields: {
      name: { label: 'Your name *', placeholder: 'Your name', error: 'Enter your name.' },
      email: { label: 'Email *', placeholder: 'you@company.com', error: 'Enter a valid email address.' },
      interest: { label: "I'm interested in", defaultValue: 'UI/UX Design' },
      message: {
        label: 'Your message *',
        placeholder: 'Tell me about your project, timeline, and goals',
        error: 'Enter a message (10–2000 characters).',
      },
    },
  },
};
