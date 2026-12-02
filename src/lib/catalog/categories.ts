// Category registry: one source of truth for URLs, names, configurator slots and how shop feeds map into categories.
// Keep slugs stable — they are public URLs.

export const CATEGORY_KEYS = [
  'cpu',
  'cooler',
  'aio',
  'motherboard',
  'ram',
  'gpu',
  'ssd',
  'hdd',
  'psu',
  'case',
  'fan',
  'os',
  'monitor',
  'keyboard',
  'mouse',
  'headset',
] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export interface Category {
  key: CategoryKey;
  slug: string; // /komponenty/<slug>/
  name: string; // plural, nominative ("Procesory")
  one: string; // singular ("Procesor")
  icon: string; // lucide-static icon name
  /** Configurator slot this category fills. Air and liquid coolers share the "cooler" slot. */
  slot: SlotKey;
  /** true = part of the computer itself (power estimate, compatibility); false = peripheral. */
  core: boolean;
  intro: string; // one factual sentence for the category page
  /** H1/title wording with the head search term where it differs from the menu name (Ahrefs CZ: „monitor k pc“ 3 100) */
  seo?: string;
}

export const SLOT_KEYS = ['cpu', 'cooler', 'motherboard', 'ram', 'gpu', 'ssd', 'hdd', 'psu', 'case', 'fan', 'os', 'monitor', 'keyboard', 'mouse', 'headset'] as const;
export type SlotKey = (typeof SLOT_KEYS)[number];

export interface Slot {
  key: SlotKey;
  name: string;
  cats: CategoryKey[];
  /** Max quantity of one item in the slot (RAM kits are counted as kits). */
  maxQty: number;
  /** Several different items allowed (e.g. two SSDs of different models). */
  multi: boolean;
  required: boolean; // needed for a bootable computer
}

export const CATEGORIES: Category[] = [
  { key: 'cpu', slug: 'procesory', name: 'Procesory', one: 'Procesor', icon: 'cpu', slot: 'cpu', core: true, intro: 'Mozog mašiny. Procesory AMD Ryzen a Intel Core s päticou, počtom jadier a TDP, nech vieš, ku ktorej doske patria.' },
  { key: 'cooler', slug: 'chladice-procesora', name: 'Chladiče procesora', one: 'Chladič procesora', icon: 'fan', slot: 'cooler', core: true, intro: 'Nech procesor nehreje ako kachle. Vzduchové chladiče s výškou a päticami, ktoré podporujú.' },
  { key: 'aio', slug: 'vodne-chladenie', name: 'Vodné chladenie', one: 'Vodné chladenie', icon: 'droplets', slot: 'cooler', core: true, intro: 'Uzavreté vodné chladenie (AIO) pre výkonné procesory a čistý look. S veľkosťou radiátora a päticami.' },
  { key: 'motherboard', slug: 'zakladne-dosky', name: 'Základné dosky', one: 'Základná doska', icon: 'circuit-board', slot: 'motherboard', core: true, intro: 'Chrbtica celej zostavy. Základné dosky podľa pätice, čipsetu, formátu a typu pamätí.' },
  { key: 'ram', slug: 'operacne-pamate', name: 'Operačné pamäte', one: 'Operačná pamäť', icon: 'memory-stick', slot: 'ram', core: true, intro: 'Pamäte DDR4 a DDR5 do stolného PC. Podľa kapacity, počtu modulov a rýchlosti, nech sa nič nezasekne.' , seo: 'Operačné pamäte RAM' },
  { key: 'gpu', slug: 'graficke-karty', name: 'Grafické karty', one: 'Grafická karta', icon: 'gpu', slot: 'gpu', core: true, intro: 'Tu sa rodí FPS. Grafické karty NVIDIA GeForce, AMD Radeon a Intel Arc s dĺžkou karty a odporúčaným zdrojom.' },
  { key: 'ssd', slug: 'ssd-disky', name: 'SSD disky', one: 'SSD disk', icon: 'hard-drive', slot: 'ssd', core: true, intro: 'Koniec načítavacích obrazoviek. Interné SSD M.2 NVMe a SATA podľa kapacity a rozhrania.' , seo: 'SSD disky M.2 NVMe aj SATA' },
  { key: 'hdd', slug: 'hdd-disky', name: 'HDD disky', one: 'HDD disk', icon: 'database', slot: 'hdd', core: true, intro: 'Veľké a lacné miesto na zálohy, fotky a filmy. Interné pevné disky 3,5" a 2,5".' },
  { key: 'psu', slug: 'pocitacove-zdroje', name: 'Počítačové zdroje', one: 'Počítačový zdroj', icon: 'plug-zap', slot: 'psu', core: true, intro: 'Na zdroji sa nešetrí. Zdroje ATX a SFX podľa výkonu, účinnosti a konektorov pre grafiku.' , seo: 'PC zdroje (napájacie zdroje)' },
  { key: 'case', slug: 'pc-skrine', name: 'PC skrine', one: 'PC skriňa', icon: 'box', slot: 'case', core: true, intro: 'Domov pre tvoje diely. Skrine s podporovanými formátmi dosiek, maximálnou dĺžkou grafiky a výškou chladiča.' },
  { key: 'fan', slug: 'ventilatory', name: 'Ventilátory', one: 'Ventilátor', icon: 'wind', slot: 'fan', core: true, intro: 'Viac vzduchu, menej stupňov. Skriňové ventilátory 120 a 140 mm.' },
  { key: 'os', slug: 'operacne-systemy', name: 'Operačné systémy', one: 'Operačný systém', icon: 'app-window', slot: 'os', core: false, intro: 'Licencie operačných systémov.' },
  { key: 'monitor', slug: 'monitory', name: 'Monitory', one: 'Monitor', icon: 'monitor', slot: 'monitor', core: false, intro: 'Nech vidíš, čo grafika vie. Monitory podľa uhlopriečky, rozlíšenia a obnovovacej frekvencie.' , seo: 'Monitory k PC' },
  { key: 'keyboard', slug: 'klavesnice', name: 'Klávesnice', one: 'Klávesnica', icon: 'keyboard', slot: 'keyboard', core: false, intro: 'Klávesnice k počítaču, od kancelárskych po herné.' , seo: 'Klávesnice k PC' },
  { key: 'mouse', slug: 'mysi', name: 'Myši', one: 'Myš', icon: 'mouse', slot: 'mouse', core: false, intro: 'Myši drôtové aj bezdrôtové, od kancelárie po headshoty.' , seo: 'Myši k PC' },
  { key: 'headset', slug: 'sluchadla', name: 'Headsety', one: 'Headset', icon: 'headphones', slot: 'headset', core: false, intro: 'Slúchadlá s mikrofónom na hranie, Discord aj porady.' , seo: 'Slúchadlá a headsety k PC' },
];

export const SLOTS: Slot[] = [
  { key: 'cpu', name: 'Procesor', cats: ['cpu'], maxQty: 1, multi: false, required: true },
  { key: 'cooler', name: 'Chladič procesora', cats: ['cooler', 'aio'], maxQty: 1, multi: false, required: false },
  { key: 'motherboard', name: 'Základná doska', cats: ['motherboard'], maxQty: 1, multi: false, required: true },
  { key: 'ram', name: 'Operačná pamäť', cats: ['ram'], maxQty: 4, multi: false, required: true },
  { key: 'gpu', name: 'Grafická karta', cats: ['gpu'], maxQty: 1, multi: false, required: false },
  { key: 'ssd', name: 'SSD disk', cats: ['ssd'], maxQty: 4, multi: true, required: false },
  { key: 'hdd', name: 'HDD disk', cats: ['hdd'], maxQty: 4, multi: true, required: false },
  { key: 'psu', name: 'Počítačový zdroj', cats: ['psu'], maxQty: 1, multi: false, required: true },
  { key: 'case', name: 'PC skriňa', cats: ['case'], maxQty: 1, multi: false, required: true },
  { key: 'fan', name: 'Ventilátory', cats: ['fan'], maxQty: 10, multi: true, required: false },
  { key: 'os', name: 'Operačný systém', cats: ['os'], maxQty: 1, multi: false, required: false },
  { key: 'monitor', name: 'Monitor', cats: ['monitor'], maxQty: 3, multi: true, required: false },
  { key: 'keyboard', name: 'Klávesnica', cats: ['keyboard'], maxQty: 1, multi: false, required: false },
  { key: 'mouse', name: 'Myš', cats: ['mouse'], maxQty: 1, multi: false, required: false },
  { key: 'headset', name: 'Headset', cats: ['headset'], maxQty: 1, multi: false, required: false },
];

export const CAT: Record<CategoryKey, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.key, c])) as Record<CategoryKey, Category>;
export const SLOT: Record<SlotKey, Slot> = Object.fromEntries(SLOTS.map((s) => [s.key, s])) as Record<SlotKey, Slot>;
export const catBySlug = (slug: string): Category | undefined => CATEGORIES.find((c) => c.slug === slug);
export const isCategoryKey = (v: unknown): v is CategoryKey => typeof v === 'string' && (CATEGORY_KEYS as readonly string[]).includes(v);
