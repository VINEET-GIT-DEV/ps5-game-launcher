import portedGames from './portedGames.json';

export type TopTab = 'games' | 'categories';

export type TileKind = 'explore' | 'store' | 'game' | 'library';

export interface PlayLink {
  n: string;
  u: string;
  a: string;
  c: string;
  k: string;
}

interface RawPortedGame {
  id: number;
  t: string;
  p: string;
  pg?: string;
  g: string;
  y: string;
  s: string;
  hr?: number;
  tr?: number;
  nr?: number;
  nd?: string;
  img: string | null;
  heroImg?: string | null;
  l: PlayLink[];
}

export interface LobbyItem {
  id: string;
  gameNumber?: number;
  kind: TileKind;
  title: string;
  subtitle: string;
  studio?: string;
  publisher?: string;
  platformGroup?: string;
  genre?: string;
  year?: string;
  controls?: string;
  description: string;
  ctaLabel: string;
  platformBadge: string;
  accentColor: string;
  secondaryColor: string;
  gradientBg: string;
  coverImage?: string;
  heroImage?: string;
  directoryUrl?: string;
  playLinks?: PlayLink[];
  hotRank?: number;
  trendingRank?: number;
  newRank?: number;
  newDate?: string;
  category: 'games';
  artworkVariant: 'explore' | 'store' | 'library' | 'generic';
}

const GENRE_COLORS: Record<string, { accent: string; secondary: string }> = {
  Racing: { accent: '#f59e0b', secondary: '#7c2d12' },
  Shooter: { accent: '#ef4444', secondary: '#450a0a' },
  FPS: { accent: '#ef4444', secondary: '#1e293b' },
  Strategy: { accent: '#3b82f6', secondary: '#1e1b4b' },
  Arcade: { accent: '#ec4899', secondary: '#500724' },
  Puzzle: { accent: '#06b6d4', secondary: '#083344' },
  Fighting: { accent: '#f97316', secondary: '#431407' },
  Adventure: { accent: '#10b981', secondary: '#022c22' },
  Platformer: { accent: '#38bdf8', secondary: '#0c4a6e' },
  Horror: { accent: '#dc2626', secondary: '#18181b' },
  Simulation: { accent: '#14b8a6', secondary: '#042f2e' },
  Action: { accent: '#eab308', secondary: '#422006' },
  RPG: { accent: '#8b5cf6', secondary: '#2e1065' },
  Rhythm: { accent: '#d946ef', secondary: '#4a044e' },
  Sports: { accent: '#22c55e', secondary: '#052e16' },
  Quiz: { accent: '#6366f1', secondary: '#1e1b4b' },
  Party: { accent: '#f43f5e', secondary: '#4c0519' },
};

function formatPlatformBadge(platform: string): string {
  const p = platform.toLowerCase();
  if (p.includes('playstation 5') || p === 'ps5') return 'PS5';
  if (p.includes('playstation 4') || p === 'ps4') return 'PS4';
  if (p.includes('playstation 3') || p === 'ps3') return 'PS3';
  if (p.includes('playstation 2') || p === 'ps2') return 'PS2';
  if (p.includes('playstation portable') || p === 'psp') return 'PSP';
  if (p.includes('playstation')) return 'PS1';
  if (p.includes('nintendo 64') || p === 'n64') return 'N64';
  if (p.includes('super nintendo') || p === 'snes') return 'SNES';
  if (p.includes('game boy advance') || p === 'gba') return 'GBA';
  if (p.includes('game boy color') || p === 'gbc') return 'GBC';
  if (p.includes('game boy')) return 'GB';
  if (p.includes('nintendo ds') || p === 'nds') return 'NDS';
  if (p.includes('gamecube')) return 'GC';
  if (p.includes('wii')) return 'WII';
  if (p.includes('switch')) return 'NSW';
  if (p.includes('nes')) return 'NES';
  if (p.includes('dreamcast')) return 'DC';
  if (p.includes('genesis') || p.includes('mega drive')) return 'GEN';
  if (p.includes('xbox')) return 'XBOX';
  if (p.includes('web')) return 'WEB';
  if (p.includes('dos')) return 'DOS';
  if (p.includes('arcade') || p.includes('mame')) return 'ARCADE';
  return platform.length > 8 ? platform.slice(0, 8).toUpperCase() : platform.toUpperCase();
}

export const IMPORTED_GAMES: LobbyItem[] = (portedGames as RawPortedGame[]).map((g) => {
  const colors = GENRE_COLORS[g.g] ?? { accent: '#60a5fa', secondary: '#0f172a' };
  const primary = g.l[0];
  const yearPart = g.y && g.y !== 'Not documented' ? ` • ${g.y}` : '';
  const authorPart = primary?.a ? `Ported by ${primary.a}` : 'Browser Port';

  return {
    id: `game-${g.id}`,
    gameNumber: g.id,
    kind: 'game',
    title: g.t,
    subtitle: `${g.p} • ${g.g}${yearPart}`,
    studio: primary?.a || 'Community Port',
    publisher: g.p,
    platformGroup: g.pg || 'Computers & browser',
    genre: g.g,
    year: g.y,
    controls: primary?.c || 'Keyboard',
    description: `${authorPart}${primary?.c ? ` • Controls: ${primary.c}` : ''}`,
    ctaLabel: 'Play',
    platformBadge: formatPlatformBadge(g.p),
    accentColor: colors.accent,
    secondaryColor: colors.secondary,
    gradientBg: `radial-gradient(circle at 70% 30%, ${colors.accent}44 0%, ${colors.secondary} 55%, #04060e 100%)`,
    coverImage: g.img || undefined,
    heroImage: g.heroImg || undefined,
    directoryUrl: g.s,
    playLinks: g.l,
    hotRank: g.hr || 0,
    trendingRank: g.tr || 0,
    newRank: g.nr || 0,
    newDate: g.nd || '',
    category: 'games',
    artworkVariant: 'generic',
  };
});

export const GAMES_COUNT = IMPORTED_GAMES.length;

export const GAMES_CAROUSEL: LobbyItem[] = [
  {
    id: 'explore',
    kind: 'explore',
    title: 'Explore',
    subtitle: 'Welcome Hub',
    description: 'View your stats, captures, friends, storage, and launcher updates.',
    ctaLabel: 'Open',
    platformBadge: 'PS5',
    accentColor: '#60a5fa',
    secondaryColor: '#1e293b',
    gradientBg: 'radial-gradient(circle at 60% 35%, #1e293b 0%, #091024 65%, #04060e 100%)',
    category: 'games',
    artworkVariant: 'explore',
  },
  {
    id: 'steam-store',
    kind: 'store',
    title: 'Ported2Browser',
    subtitle: `${IMPORTED_GAMES.length} Direct Browser Games`,
    description: `Browse all ${IMPORTED_GAMES.length} browser-ported games by platform, genre, and status.`,
    ctaLabel: 'Open Library',
    platformBadge: 'WEB',
    accentColor: '#2563eb',
    secondaryColor: '#1d4ed8',
    gradientBg: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    category: 'games',
    artworkVariant: 'store',
  },
  ...IMPORTED_GAMES,
  {
    id: 'game-library',
    kind: 'library',
    title: 'Game Library',
    subtitle: `All ${IMPORTED_GAMES.length} Games`,
    description: `Browse and filter all ${IMPORTED_GAMES.length} imported games.`,
    ctaLabel: 'Open Library',
    platformBadge: 'PS5',
    accentColor: '#64748b',
    secondaryColor: '#0f172a',
    gradientBg: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    category: 'games',
    artworkVariant: 'library',
  },
];

export const SETTINGS_LIST = [
  'User Guide',
  'Users and Accounts',
  'System',
  'Storage',
  'Sound',
  'Screen and Video',
  'Accessories',
  'Bluetooth',
  'Library',
  'Home Screen',
  'Notifications',
  'Captures',
  'About',
] as const;
