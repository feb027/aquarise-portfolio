export interface PortalCardDef {
  id: 'projects' | 'lab' | 'about' | 'now' | 'contact';
  title: string;
  subtitle: string;
  href: string;
  accent: string;
  shortcut: string;
}

export const PORTAL_CARDS: PortalCardDef[] = [
  {
    id: 'about',
    title: 'About',
    subtitle: 'Profile, stack, and PC gaming loadout.',
    href: '/about',
    accent: '#23A9FA',
    shortcut: 'A',
  },
  {
    id: 'lab',
    title: 'Lab',
    subtitle: 'Interactive physics strings, gravity orbs, and aim sandbox.',
    href: '/lab',
    accent: '#049AF4',
    shortcut: 'L',
  },
  {
    id: 'projects',
    title: 'Projects',
    subtitle: 'Selected software, tools, and engineering work.',
    href: '/projects',
    accent: '#0484D1',
    shortcut: 'P',
  },
  {
    id: 'now',
    title: 'Now & Notes',
    subtitle: 'Current focus and short engineering write-ups.',
    href: '/now',
    accent: '#38BDF8',
    shortcut: 'N',
  },
  {
    id: 'contact',
    title: 'Contact',
    subtitle: 'Direct email, links, and collaboration.',
    href: '/contact',
    accent: '#0EA5E9',
    shortcut: 'C',
  },
];

export const PROFILE = {
  name: 'Febnawan Fatur Rochman',
  shortName: 'Febnawan',
  handle: 'aquarise',
  alias: 'Aqua',
  location: 'Tasikmalaya, Indonesia',
  role: 'Informatics Student & Software Engineer',
  headline: 'Interactive code, built to feel alive.',
  bio: 'Final-year Informatics student at Universitas Siliwangi building fast web interfaces, low-latency desktop tools, and edge AI systems. Drawn to clean engineering, tactile motion, and competitive PC games.',
  email: 'febnawanrochman2@gmail.com',
  availability: 'Open for frontend engineering, creative web, and software roles.',
  links: {
    github: 'https://github.com/feb027',
    linkedin: 'https://www.linkedin.com/in/febnawan-fr/',
    steam: 'https://steamcommunity.com/id/feb07_',
    osu: 'https://osu.ppy.sh/users/16110534',
    portfolio: 'https://febnawanfr.my.id',
  },
  stack: [
    {
      group: 'Web & UI',
      items: ['TypeScript', 'React', 'Astro', 'Next.js', 'Svelte', 'Tailwind CSS', 'Motion'],
    },
    {
      group: 'Systems & Backend',
      items: ['Rust', 'WASAPI', 'FastAPI', 'Bun', 'PostgreSQL', 'SQLite', 'Docker'],
    },
    {
      group: 'Vision & Edge',
      items: ['Python', 'OpenVINO', 'ONNX Runtime', 'YOLO26', 'NNCF INT8', 'ESP32 / C++'],
    },
  ],
  gaming: {
    steamHandle: 'Aqua (feb07_)',
    osuHandle: 'Feb07 (osu!std · 6-digit)',
    rotation: ['Counter-Strike 2', 'Valorant', 'Overwatch', 'Destiny 2', 'GTA V', 'osu!'],
    cs2Config: {
      dpi: 1300,
      sens: 2.91,
      edpi: 3783,
      resolution: '4:3 1280x960',
      crosshair: 'CSGO-eHo7O-N8EAs-QiK3A-RDS9j-VYq3B',
    },
    favoriteTrack: 'Sanji Juunihun by Suisei Hoshimachi & TAKU INOUE',
  },
  now: {
    updated: 'December 2026',
    items: [
      'Finishing final-year Informatics thesis on INT8 quantization of YOLO26 for CPU-only people counting.',
      'Running febnawanfr.my.id on a self-hosted Caddy + Cloudflare Tunnel edge with Astro 7, procedural Web Audio, and agent-ready Markdown endpoints.',
      'Shipping low-latency Rust audio utilities and web tooling between CS2, Valorant, Destiny 2, and osu! sessions.',
    ],
  },
} as const;
