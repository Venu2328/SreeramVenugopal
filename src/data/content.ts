/**
 * The facts the home page prints.
 *
 * Only things that can be stood behind belong here: no paper titles, award
 * names or numbers that have not been supplied.
 */
export const name = 'Sreeram Venugopal';
export const email = 'sreeram23db@gmail.com';

export const roles = [
  'Academically acclaimed author',
  'Founder & CEO',
  'Cryptography researcher',
  'Keynote speaker',
];

export const intro = [
  { mark: '👋', text: 'Hello, internet. Glad you found me.' },
  {
    mark: '🧑‍💻',
    text: 'I research cryptography and LLM watermarking with a research team at IIT Kanpur, and I write computer science and physics books for high schoolers.',
  },
  {
    mark: '💼',
    text: 'I build Neukee, a developer tool, and founded SciPhyLabs, an edtech platform. I speak 7 languages and 11 dialects.',
  },
  { mark: '🎒', text: 'Incoming student, BS in Data Science & Applications, IIT Madras.' },
];

export type Venture = {
  name: string;
  kicker: string;
  line: string;
  body: string;
  href: string;
  link: string;
  /** Which line art and colours the card takes. */
  art: 'tangle' | 'atom';
  /** Runs around the round seal. */
  seal: string;
};

export const ventures: Venture[] = [
  {
    name: 'Neukee',
    kicker: '001 · Featured · Developer & CEO',
    line: 'Evidence for every upgrade, before it reaches production.',
    body: 'An open-source, local-first scanner that shows what may break in a Node.js or Next.js upgrade. Version 0.1.0 is in development, with early access open.',
    href: 'https://neukee.github.io/',
    link: 'Visit neukee.github.io',
    art: 'tangle',
    seal: 'LOCAL-FIRST · OPEN SOURCE · NEUKEE · ',
  },
  {
    name: 'SciPhyLabs',
    kicker: '002 · Founder · Est. 2023',
    line: 'Physics, rebuilt from scratch.',
    body: '400+ interactive simulations, chapter notes, formulas and PYQs for Class 11–12, JEE, NEET, CUET, AP and SAT, built for schools.',
    href: 'https://sciphylabs.com',
    link: 'Visit sciphylabs.com',
    art: 'atom',
    seal: 'PUDUCHERRY · INDIA · EST. 2023 · ',
  },
];

export const books = [
  {
    subject: 'Computer science',
    text: 'Better computer science books for high schoolers, on learning in the age of AI.',
  },
  {
    subject: 'Physics',
    text: 'Physics for Grade 11 and 12, built for competitive exam preparation.',
  },
];

export type Achievement = {
  title: string;
  issuer: string;
  year: string | null;
  /** Issuer's mark in /public. */
  logo: string;
  detail?: string;
  /** Scan of the certificate in /public, where one exists. */
  scan?: string;
  /** The issuer's own verification page. */
  verify?: string;
};

const iitm = '/logos/iit-madras.png';

/* Printed in this order: Stanford, Google, Microsoft, IIT Madras, Duke,
   Government of India, then the rest. */
export const achievements: Achievement[] = [
  {
    title: 'Code in Place (CS106A)',
    issuer: 'Stanford University',
    year: '2026',
    logo: '/logos/stanford.svg',
    detail: "Based on Stanford's CS106A curriculum. Algorithms and code review.",
  },
  {
    title: 'Fundamentals of Digital Marketing',
    issuer: 'Google Digital Garage',
    year: '2025',
    logo: '/logos/google.svg',
    scan: '/certificates-images/googledigitalgarage-certified.png',
  },
  {
    title: 'Build a computer vision app with Azure Cognitive Services',
    issuer: 'Microsoft, through Coursera',
    year: '2026',
    logo: '/logos/microsoft.svg',
    scan: '/icons-institutions/certificate-microsoftazure.jpeg',
    verify: 'https://coursera.org/verify/X0QS1J8A1EX8',
  },
  { title: 'CS in Data Science & AI', issuer: 'IIT Madras, School Connect', year: '2024', logo: iitm },
  { title: 'Economic Finance & Money Matters', issuer: 'IIT Madras, School Connect', year: '2024', logo: iitm },
  { title: 'Python Fundamentals', issuer: 'Duke University', year: null, logo: '/logos/duke.png' },
  {
    title: 'First prize, Hindi elocution',
    issuer: 'Government of India, Department of Official Language',
    year: '2023',
    logo: '/icons-institutions/goi.svg',
    scan: '/certificates-images/jimper-certificate.jpeg',
  },
  {
    title: 'Introduction to Robotics & STEM',
    issuer: 'India STEM Foundation',
    year: '2026',
    logo: '/logos/irise.png',
    scan: '/certificates-images/INDIAstem-certificate.jpeg',
  },
];
