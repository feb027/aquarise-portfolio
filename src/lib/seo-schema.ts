import { PROFILE } from '@/data/profile';

export const SITE_URL = 'https://febnawanfr.my.id';
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function buildPersonEntity() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: PROFILE.name,
    alternateName: ['Aqua', 'Aquarise', 'feb027', 'Febnawan'],
    url: SITE_URL,
    image: `${SITE_URL}/og-card.png`,
    jobTitle: 'Full-Stack Web, Low-Latency Systems & CPU Edge AI Engineer',
    description:
      'Final-year Informatics undergraduate at Universitas Siliwangi (GPA 3.81/4.00), BPS Kabupaten Tasikmalaya Software Developer Intern, former Computer Vision Research Assistant (Mar–Sep 2026), and 2nd Place National Software Development winner at ICONFEST 2026.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Tasikmalaya',
      addressRegion: 'West Java',
      addressCountry: 'ID',
    },
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'Universitas Siliwangi',
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Universitas Siliwangi',
    },
    award: [
      '2nd Place National Software Development — ICONFEST 2026 (Universitas Siliwangi)',
    ],
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', name: 'Red Hat Academy UNSIL Batch 2' },
      { '@type': 'EducationalOccupationalCredential', name: 'MikroTik Certified Network Associate (MTCNA)' },
      { '@type': 'EducationalOccupationalCredential', name: 'Google Cloud Engineering Certificate' },
      { '@type': 'EducationalOccupationalCredential', name: 'Microsoft Fabric Data Science (Dicoding)' },
      { '@type': 'EducationalOccupationalCredential', name: 'Software Development Internship — BPS Kabupaten Tasikmalaya' },
    ],
    knowsAbout: [
      'TypeScript',
      'React',
      'Next.js',
      'Astro',
      'Rust',
      'WASAPI Low-Latency Audio',
      'Computer Vision',
      'YOLO26 INT8 Quantization',
      'OpenVINO',
      'PostgreSQL',
      'ESP32 FreeRTOS Embedded Systems',
    ],
    sameAs: [
      PROFILE.links.github,
      PROFILE.links.linkedin,
      PROFILE.links.steam,
      PROFILE.links.osu,
    ],
  };
}

export function buildHomeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonEntity(),
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: SITE_URL,
        name: 'aquarise | Febnawan Fatur Rochman',
        description: PROFILE.bio,
        inLanguage: 'en',
        author: { '@id': PERSON_ID },
        publisher: { '@id': PERSON_ID },
      },
    ],
  };
}

export function buildProfilePageJsonLd(pagePath: string, title: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonEntity(),
      {
        '@type': 'ProfilePage',
        url: `${SITE_URL}${pagePath}`,
        name: title,
        description,
        mainEntity: { '@id': PERSON_ID },
      },
    ],
  };
}

export function buildProjectJsonLd(params: {
  slug: string;
  title: string;
  tagline: string;
  year: number;
  category: string;
  stack: string[];
  repo?: string;
  live?: string;
  image?: string;
}) {
  const url = `${SITE_URL}/work/${params.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${url}#software`,
        name: params.title,
        description: params.tagline,
        url,
        codeRepository: params.repo,
        applicationCategory: params.category,
        programmingLanguage: params.stack,
        datePublished: `${params.year}-01-01`,
        image: params.image ? `${SITE_URL}${params.image}` : `${SITE_URL}/og-card.png`,
        author: { '@id': PERSON_ID },
        creator: { '@id': PERSON_ID },
        ...(params.live ? { sameAs: params.live } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/projects/` },
          { '@type': 'ListItem', position: 3, name: params.title, item: url },
        ],
      },
    ],
  };
}

export function buildNoteJsonLd(params: {
  slug: string;
  title: string;
  summary: string;
  date: Date;
  topic: string;
  wordCount: number;
  image?: string;
}) {
  const url = `${SITE_URL}/notes/${params.slug}/`;
  const isoDate = params.date.toISOString();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: params.title,
        description: params.summary,
        url,
        datePublished: isoDate,
        dateModified: isoDate,
        articleSection: params.topic,
        wordCount: params.wordCount,
        image: params.image ? `${SITE_URL}${params.image}` : `${SITE_URL}/og-card.png`,
        author: { '@id': PERSON_ID },
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Now & Notes', item: `${SITE_URL}/now/` },
          { '@type': 'ListItem', position: 3, name: params.title, item: url },
        ],
      },
    ],
  };
}
