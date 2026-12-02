// /hotove-pc/ (SEO round 2, Ahrefs CZ 29. 11. 2026: „počítač“ 7 600, „mini pc“ 2 100, „stolní počítač“ 1 500, „levná pc“ 300):
// listing pages of real prebuilt PCs from the shops' feeds (public/data/prebuilt.json). Classes come only from the feed
// (graphics chip from its parameters, "mini" only from the product name). Each gaming PC gets the honest build-vs-buy
// context: what a compatible build with the same graphics chip costs today.
import type { PrebuiltRow } from '@/types/catalog';

export interface PrebuiltPage {
  slug: string; // '' = /hotove-pc/
  h1: string;
  title: string;
  lead: string;
  match: (r: PrebuiltRow) => boolean;
}

/** Consumer gaming chips only: workstation cards (RTX A400, RTX PRO, Ada) are not gaming PCs. */
export const isGamingGpu = (g: string | null) => !!g && /^(GeForce (RTX|GTX)|Radeon RX|Intel Arc [AB]\d)/.test(g);
export const isWorkstationGpu = (g: string | null) => !!g && !isGamingGpu(g);
export const isMini = (name: string) => /(^|[^\p{L}])(mini|tiny|nuc)(?!\p{L})/iu.test(name) && !/tower/i.test(name);

export const PREBUILT_PAGES: PrebuiltPage[] = [
  {
    slug: '',
    h1: 'Hotové PC: stolné počítače zo slovenských obchodov',
    title: 'Hotové PC a stolné počítače: porovnanie cien',
    lead: 'Skutočné stolné počítače z ponuky obchodov, zoradené podľa ceny. Pri herných ukážeme, koľko by stála poskladaná zostava s rovnakou grafikou.',
    match: (r) => !r.r,
  },
  {
    slug: 'herne',
    h1: 'Hotové herné PC',
    title: 'Hotové herné PC: porovnanie cien, grafika a zloženie',
    lead: 'Stolné počítače so samostatnou hernou grafikou (GeForce RTX, Radeon RX). Pri každom vidíš, za koľko dnes poskladáš zostavu s rovnakou grafikou.',
    match: (r) => !r.r && isGamingGpu(r.gpu),
  },
  {
    slug: 'mini-pc',
    h1: 'Mini PC',
    title: 'Mini PC: malé stolné počítače, porovnanie cien',
    lead: 'Malé počítače (mini PC, NUC, Tiny), ktoré obchod tak sám označuje v názve. Úsporné, tiché a schované za monitorom.',
    match: (r) => !r.r && (!!r.m || isMini(r.n)),
  },
  {
    slug: 'kancelarske',
    h1: 'Kancelárske a domáce počítače',
    title: 'Kancelárske počítače: stolné PC do práce a domov, ceny',
    lead: 'Stolné počítače bez samostatnej grafickej karty. Na kanceláriu, štúdium, internet a video stačí grafika v procesore.',
    match: (r) => !r.r && !r.gpu,
  },
  {
    slug: 'do-800-eur',
    h1: 'Lacné počítače do 800 €',
    title: 'Lacné počítače do 800 €: hotové stolné PC',
    lead: 'Hotové stolné počítače s cenou do 800 € z dnešnej ponuky obchodov.',
    match: (r) => !r.r && r.p <= 80_000,
  },
  {
    slug: 'pracovne-stanice',
    h1: 'Pracovné stanice',
    title: 'Pracovné stanice s profesionálnou grafikou: ceny',
    lead: 'Stolné počítače s profesionálnou grafikou NVIDIA RTX (A400, Ada, PRO) na CAD, 3D a výpočty.',
    match: (r) => !r.r && isWorkstationGpu(r.gpu),
  },
  // „repasované pc“ 1 100/měs. (Ahrefs CZ): refurbished desktops from refurb shops (Počítače24.cz), never mixed with new PCs
  {
    slug: 'repasovane',
    h1: 'Repasované počítače',
    title: 'Repasované počítače: stolné PC, porovnanie cien',
    lead: 'Repasované (renovované) stolné počítače z ponuky obchodov. Ide o staršie modely, preto ich ukazujeme zvlášť a neporovnávame ich so zostavami z nových dielov. Záruku a stav uvádza obchod pri každom kuse.',
    match: (r) => !!r.r,
  },
  {
    slug: 'repasovane-herne',
    h1: 'Repasované herné PC',
    title: 'Repasované herné PC so samostatnou grafikou: ceny',
    lead: 'Repasované stolné počítače, v ktorých je podľa obchodu samostatná herná grafika (GeForce RTX, Radeon RX). Pri každom vidíš, koľko stojí samotná grafika.',
    match: (r) => !!r.r && isGamingGpu(r.gpu),
  },
  {
    slug: 'repasovane-mini-pc',
    h1: 'Repasované mini PC',
    title: 'Repasované mini PC: malé počítače, porovnanie cien',
    lead: 'Repasované malé počítače (Micro, Tiny, Mini), ktoré obchod radí medzi mini PC. Tiché, úsporné a schovajú sa za monitor.',
    match: (r) => !!r.r && (!!r.m || isMini(r.n)),
  },
];

export const MIN_PREBUILT_PAGE = 3;
export const MIN_PREBUILT_INDEX = 10;
export const PREBUILT_SHOWN = 60;
