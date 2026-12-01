// All text, links and contact fields for shyamkotnana.com live here.
// Edit a value, save, and the page (including the HTML search engines read) updates.

export const content = {
  seo: {
    title: 'Shyamkiran Kotnana · Tech for market research, websites, AI video and free tools',
    description:
      'Shyamkiran Kotnana: 15+ years across software delivery and digital marketing. Tech for market research agencies, websites and local SEO, AI videos and training through Digital Veda, and free tools for everyone. Based in Mumbai.',
    url: 'https://shyamkotnana.com/',
    image: 'https://shyamkotnana.com/og.png',
    name: 'Shyamkiran Kotnana',
    siteName: 'Shyam Kotnana',
  },

  hero: {
    logo: 'SHYAM KOTNANA',
    kicker: 'Welcome to Shyam\u2019s City · Mumbai',
    headline: 'BUILDER OF USEFUL THINGS',
    line: 'Tech for market research, websites and AI videos for local businesses, and free tools for everyone.',
    primary: { label: 'Play with the free tools', href: '/tools/' },
    secondary: { label: 'See my work', href: '#work' },
    mapHint: 'Tap a building to explore the city',
  },

  // The five buildings on the map. "section" is the part of this page that earns the passport stamp.
  districts: [
    {
      id: 'tools',
      name: 'TOOLS ARCADE',
      href: '/tools/',
      section: 'arcade',
      mission: 'Free calculators, radios and research helpers. No sign-up, just play.',
      color: 'flamingo',
    },
    {
      id: 'work',
      name: 'WORK HQ',
      href: '#work',
      section: 'work',
      mission: 'Survey tech, websites and AI video, built for real businesses.',
      color: 'sky',
    },
    {
      id: 'lab',
      name: 'THE LAB',
      href: '#lab',
      section: 'lab',
      mission: 'Shodaa, a survey engine for research agencies, is cooking here.',
      color: 'lagoon',
    },
    {
      id: 'studio',
      name: 'STUDIO',
      href: '#studio',
      section: 'studio',
      mission: 'Promo films, reels and posters made with AI video tools.',
      color: 'sunset',
    },
    {
      id: 'contact',
      name: 'CONTACT PIER',
      href: '#contact',
      section: 'contact',
      mission: 'Drop a line in the mailbox. I read every message.',
      color: 'mango',
    },
  ],

  tour: {
    title: 'CITY TOUR',
    intro: 'Scroll to fly over the five districts.',
    enter: 'ENTER',
  },

  about: {
    title: 'PLAYER PROFILE',
    line: '15+ years across software delivery and digital marketing. Founding partner of Digitalveda Marketing Concepts since 2017.',
    stats: [
      { value: 45, suffix: '+', label: 'clients' },
      { value: 39, suffix: '', label: 'websites built' },
      { value: 114, suffix: '+', label: 'students trained' },
    ],
    historyTitle: 'LEVEL HISTORY',
    // Newest first.
    history: [
      { org: 'Digitalveda Marketing Concepts LLP', role: 'Founding Partner', when: 'June 2017 to now' },
      { org: 'Mowbly', role: 'Release and Delivery Manager', when: 'Jan 2016 to May 2017' },
      { org: 'Virtusa', role: 'Release Manager', when: 'Nov 2015 to Jan 2016' },
      { org: 'Cordys (OpenText)', role: 'Situation Manager / Team Lead', when: 'May 2012 to Jul 2015' },
      { org: 'Accenture Technology Solutions', role: 'Software Engineer', when: 'Apr 2008 to May 2012' },
    ],
    badgesTitle: 'BADGES',
    badges: ['PRINCE2 Practitioner', 'ITIL V3 Foundation', 'SCJP', 'Knowledge-Centered Support'],
    education: [
      { title: 'MBA (HRM)', place: 'Vinayaka Mission\u2019s Research Foundation', years: '2010-2012' },
      { title: 'B.Sc. Statistics, Mathematics and Computer Science', place: 'Andhra University', years: '2004-2007' },
    ],
  },

  work: {
    title: 'WHAT I DO',
    intro: 'Four things, done properly.',
    cards: [
      {
        title: 'Tech for market research',
        text: 'Survey and data-collection apps, dashboards and export tools for research agencies.',
      },
      {
        title: 'Websites and local SEO',
        text: 'Fast websites, Google Business Profile and map rankings for clinics, shops and brands.',
      },
      {
        title: 'AI video and content',
        text: 'Promo films, reels and posters made with AI video tools, for local businesses.',
      },
      {
        title: 'Training',
        text: 'Digital marketing and AI-for-marketing training for students, colleges and teams.',
      },
    ],
  },

  cases: {
    title: 'CASE FILES',
    intro: 'Mission log. Real projects, real links.',
    items: [
      {
        title: 'Pixel Diagnostics and Imaging',
        place: 'Kharghar, Navi Mumbai',
        text: 'Website, local SEO and promo videos since 2021. The first branch ranked on Google Maps, then a second branch opened.',
        status: 'COMPLETED',
        link: 'https://pixeldiagnostic.in/',
        linkLabel: 'pixeldiagnostic.in',
      },
      {
        title: 'synthetic-people.ai',
        place: '2026',
        text: 'Designed and built the website.',
        status: 'COMPLETED',
        link: 'https://synthetic-people.ai/',
        linkLabel: 'synthetic-people.ai',
      },
      {
        title: 'Digital Veda',
        place: 'My studio',
        text: 'My digital marketing studio for local businesses and colleges.',
        status: 'IN PROGRESS',
        link: 'https://digitalveda.in/',
        linkLabel: 'digitalveda.in',
      },
      {
        title: 'AI marketing bootcamp',
        place: 'Under Digital Veda',
        text: 'A hands-on AI-for-marketing bootcamp for college students, run under Digital Veda.',
        status: 'IN PROGRESS',
        link: '',
        linkLabel: '',
      },
    ],
  },

  lab: {
    title: 'THE LAB',
    name: 'Shodaa',
    status: 'IN THE LAB',
    text: 'A reusable survey engine for research agencies: a mobile field app for interviewers and a web console for the team running the study.',
    points: ['Mobile field app', 'Web console', 'Built to reuse across studies'],
    link: 'https://shodaa.in/',
    linkLabel: 'Visit shodaa.in',
  },

  arcade: {
    title: 'FREE TOOLS ARCADE',
    intro: 'Insert no coin. Every tool is free.',
    unlocked: 'TOOLS UNLOCKED',
    cta: { label: 'Open the arcade', href: '/tools/' },
    tools: [
      { slug: 'world-radio', title: 'World Radio', text: 'Tap a cartoon globe and hear live local radio.' },
      { slug: 'mumbai-local', title: 'Local Radar', text: 'Next Mumbai local train near you.' },
      { slug: 'ruthuvulu', title: 'Ruthuvulu', text: 'India\u2019s six seasons, the monsoon race and crop calendar.' },
      { slug: 'income-tax-calculator', title: 'Income Tax Calculator', text: 'Old vs new regime, tax year 2026-27.' },
      { slug: '8th-pay-commission', title: '8th Pay Commission', text: 'Salary and arrears estimator.' },
      { slug: 'sample-size', title: 'Sample Size Planner', text: 'Sample size, margin of error and quotas.' },
      { slug: 'sig-test', title: 'Significance Tester', text: 'Significance tests for survey crosstabs.' },
    ],
  },

  studio: {
    title: 'STUDIO',
    text: 'I make promo films, reels and posters with AI video tools, so a neighbourhood clinic or shop can look as good as a big brand.',
    formats: ['Promo films', 'Reels', 'Posters'],
    cta: { label: 'Work with Digital Veda', href: 'https://digitalveda.in/' },
  },

  contact: {
    title: 'CONTACT PIER',
    intro: 'Say hello. Projects, questions, or a tool idea.',
    // How to fill these in:
    //  - email: just the address, e.g. 'hello@shyamkotnana.com'
    //  - linkedin / instagram: the full profile link, e.g. 'https://www.linkedin.com/in/your-name/'
    //  - whatsapp: the number with country code, digits only, e.g. '919876543210'
    // Any field left as '' (empty) is hidden from the page automatically.
    github: 'https://github.com/shyamkirankotnana',
    digitalVeda: 'https://digitalveda.in/',
    email: 'shyamkiran.kotnana@gmail.com',
    linkedin: 'https://www.linkedin.com/in/shyamkirankotnana',
    instagram: '',
    whatsapp: '',
  },

  passport: {
    title: 'PASSPORT',
    hint: 'Visit all five districts',
    stamped: 'STAMPED',
    done: 'CITY EXPLORED',
  },

  footer: {
    text: '\u00a9 2026 Shyamkiran Kotnana \u00b7 Built in Mumbai',
    links: [
      { label: 'Free tools', href: '/tools/' },
      { label: 'GitHub', href: 'https://github.com/shyamkirankotnana' },
    ],
  },
};
