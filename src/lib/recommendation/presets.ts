// Recommended builds (/zostavy/<slug>/): fixed requests run through the same rule engine at build time on real offers.
// A preset is published only when the engine finds a complete build within budget with no conflict or unknown value.
import type { Request } from './index';

export interface Preset {
  slug: string;
  name: string;
  short: string;
  req: Request;
  lead: string;
}

// `k` is the legacy thousand-CZK step (kept for ordering); `eur` is the real budget shown, used and put in the slug.
const g = (k: number, eur: number, res: Request['resolution']): Preset => {
  const fmt = eur.toLocaleString('sk-SK');
  return {
    slug: `herne-pc-do-${eur}-eur`,
    name: `Herný PC do ${fmt}\u00a0€`,
    short: `do ${fmt}\u00a0€`,
    req: { budget: eur * 100, purpose: 'gaming', resolution: res, size: 'any' },
    lead: `Herná zostava s rozpočtom ${fmt}\u00a0€, cieľové rozlíšenie ${res === 'fhd' ? 'Full HD (1080p)' : res === 'qhd' ? 'QHD (1440p)' : '4K'}.`,
  };
};

export const PRESETS: Preset[] = [
  g(10, 400, 'fhd'),
  g(15, 600, 'fhd'),
  g(20, 800, 'fhd'),
  g(25, 1000, 'fhd'),
  g(30, 1200, 'qhd'),
  g(35, 1400, 'qhd'),
  g(40, 1600, 'qhd'),
  g(45, 1800, 'qhd'),
  g(50, 2000, '4k'),
  g(60, 2400, '4k'),
  { slug: 'kancelarske-pc', name: 'Kancelárske PC', short: 'kancelária', req: { budget: 60_000, purpose: 'office', size: 'compact' }, lead: 'Počítač na kancelársku prácu, prehliadač a videohovory. Bez grafickej karty, obraz zabezpečí grafika v procesore.' },
  { slug: 'pocitac-pre-studentov', name: 'Počítač pre študentov', short: 'študent', req: { budget: 72_000, purpose: 'study', size: 'any', wifi: true }, lead: 'Lacný počítač na štúdium s Wi-Fi na doske, bez grafickej karty.' },
  { slug: 'kompaktny-mini-itx-pc', name: 'Kompaktný Mini-ITX PC', short: 'Mini-ITX', req: { budget: 140_000, purpose: 'gaming', resolution: 'fhd', size: 'itx' }, lead: 'Malý herný počítač v Mini-ITX skrini.' },
  { slug: 'tiche-pc', name: 'Tiché PC', short: 'tiché', req: { budget: 120_000, purpose: 'gaming', resolution: 'fhd', quiet: true }, lead: 'Zostava s chladičom s veľkou rezervou chladiaceho výkonu, aby ventilátory nemuseli bežať naplno.' },
  { slug: 'pracovna-stanica', name: 'Pracovná stanica', short: 'pracovná stanica', req: { budget: 240_000, purpose: '3d', upgrade: true }, lead: 'Výkonný počítač na 3D a náročnú prácu s 32 GB RAM a 8+ jadrami.' },
  { slug: 'pocitac-na-strih-videa', name: 'Počítač na strih videa', short: 'strih videa', req: { budget: 180_000, purpose: 'video' }, lead: 'Zostava na strih videa: 8+ jadier, 32 GB RAM, 2 TB SSD a grafika s 12+ GB pamäte.' },
  { slug: 'pocitac-pre-programatorov', name: 'Počítač pre programátorov', short: 'programovanie', req: { budget: 120_000, purpose: 'dev', wifi: true }, lead: 'Počítač na vývoj: 8+ jadier, 32 GB RAM, rýchly SSD, bez hernej grafiky.' },
];
