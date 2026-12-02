// Content of the build guide steps: why the part matters and what to look at. Factual, short, no performance promises.
// Used by the guide island (client) and by the static assembly guide page.
import type { SlotKey } from '@/lib/catalog/categories';

export interface GuideStep {
  slot: SlotKey;
  title: string;
  icon: string; // /images/categories/<icon>.webp
  why: string;
  lookAt: string[];
  tip?: string;
  article?: { href: string; label: string };
  optional?: boolean;
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    slot: 'cpu',
    title: 'Procesor',
    icon: 'cpu',
    why: 'Procesor je mozog mašiny a zároveň rozhoduje o pätici. Tá určí, akú dosku a aké pamäte môžeš použiť. Preto začíname tu.',
    lookAt: [
      'Pätica (AM5, AM4, LGA1700, LGA1851) — doska musí mať rovnakú.',
      'Počet jadier — viac jadier pomáha pri strihu videa, 3D a programovaní.',
      'Integrovaná grafika — bez nej potrebuješ grafickú kartu, inak monitor zostane čierny.',
      'Chladič v balení — keď chýba, pridáš ho v kroku Chladič.',
    ],
    tip: 'Na hranie zvyčajne stačí šesť až osem jadier. Ušetrené peniaze daj do grafiky, tá robí FPS.',
    article: { href: '/poradna/ako-vybrat-procesor/', label: 'Ako vybrať procesor' },
  },
  {
    slot: 'motherboard',
    title: 'Základná doska',
    icon: 'motherboard',
    why: 'Doska je chrbtica, do ktorej sa všetko zapojí. Musí mať rovnakú päticu ako procesor a určuje typ pamätí (DDR4, alebo DDR5), počet diskov M.2 aj veľkosť skrine.',
    lookAt: [
      'Pätica a čipová sada — ponúkame len dosky, ktoré k procesoru pasujú.',
      'Formát: ATX (veľká), Micro-ATX (stredná), Mini-ITX (malá skriňa).',
      'Typ pamäte DDR4, alebo DDR5 — rozhoduje aj o tom, koľko dáš za pamäte.',
      'Wi-Fi a počet slotov M.2, ak ich potrebuješ.',
    ],
    tip: 'Novší procesor na staršej doske môže chcieť aktualizáciu BIOSu. Upozorníme ťa skôr, než to zistíš čiernou obrazovkou.',
    article: { href: '/poradna/ako-vybrat-zakladnu-dosku/', label: 'Ako vybrať základnú dosku' },
  },
  {
    slot: 'ram',
    title: 'Operačná pamäť',
    icon: 'ram',
    why: 'RAM je pracovný stôl počítača. Keď dôjde, všetko sa začne sekať. Typ (DDR4, alebo DDR5) musí sedieť s doskou.',
    lookAt: [
      'Kapacita — 16 GB pre kanceláriu a hry, 32 GB pre strih, 3D a vývoj.',
      'Sada dvoch modulov (2 × 8 GB, 2 × 16 GB) využije dvojkanálový režim.',
      'Rýchlosť (MT/s) a profil XMP/EXPO sa zapína v BIOSe.',
    ],
    tip: 'Kúp rovno jednu sadu s potrebnou kapacitou. Miešané moduly nemusia bežať na plnú rýchlosť.',
    article: { href: '/poradna/kolko-ram-potrebujem/', label: 'Koľko RAM potrebujem' },
  },
  {
    slot: 'gpu',
    title: 'Grafická karta',
    icon: 'gpu',
    why: 'Grafika kreslí obraz a v hrách robí FPS. Na hranie a strih videa je to najdrahší a najdôležitejší diel, na kanceláriu ju často vôbec nepotrebuješ.',
    lookAt: [
      'Grafická pamäť (VRAM) — pre Full HD 8 GB, pre QHD 12 GB, pre 4K 16 GB a viac.',
      'Dĺžka karty — musí sa zmestiť do skrine (strážime v kroku Skriňa).',
      'Napájacie konektory a odporúčaný zdroj od výrobcu.',
    ],
    tip: 'Keď má procesor integrovanú grafiku a nehráš, pokojne tento krok preskoč.',
    optional: true,
    article: { href: '/poradna/ako-vybrat-graficku-kartu/', label: 'Ako vybrať grafickú kartu' },
  },
  {
    slot: 'ssd',
    title: 'Disk',
    icon: 'ssd',
    why: 'Na disku je systém, hry aj tvoje dáta. Rýchle SSD M.2 NVMe skráti štart počítača aj načítavacie obrazovky.',
    lookAt: [
      'Kapacita — 1 TB je rozumný základ, pre hry a video 2 TB.',
      'M.2 NVMe je rýchlejšie ako SATA; doska musí mať voľný slot M.2.',
    ],
    tip: 'Na zálohy a archív fotiek môžeš pridať lacnejší HDD.',
    article: { href: '/poradna/ssd-nvme-alebo-sata/', label: 'SSD: NVMe, alebo SATA?' },
  },
  {
    slot: 'cooler',
    title: 'Chladič procesora',
    icon: 'cooler',
    why: 'Chladič drží procesor v pokoji. Niektoré procesory ho majú v krabici, iné nie.',
    lookAt: [
      'Podporovaná pätica procesora.',
      'Chladiaci výkon (TDP) aspoň ako TDP procesora — s rezervou bude tichší.',
      'Výška chladiča — musí sa zmestiť do skrine.',
    ],
    tip: 'Keď má procesor chladič v balení, krok preskoč. Chceš tichú mašinu? Vezmi chladič s rezervou výkonu.',
    article: { href: '/poradna/teplovodiva-pasta-a-chladenie/', label: 'Pasta a chladenie procesora' },
    optional: true,
  },
  {
    slot: 'psu',
    title: 'Napájací zdroj',
    icon: 'psu',
    why: 'Na zdroji sa nešetrí. Slabý zdroj alebo zdroj bez správnych konektorov znamená pády v hrách, alebo grafiku vôbec nezapojíš.',
    lookAt: [
      'Výkon — počítame odhad spotreby a odporúčanie výrobcu grafiky.',
      'Konektory pre grafickú kartu (8pin, 16pin 12V-2x6).',
      'Účinnosť 80 PLUS — Gold a lepšia znamená menej tepla a nižšiu spotrebu.',
    ],
    article: { href: '/poradna/ako-vybrat-zdroj/', label: 'Ako vybrať zdroj' },
  },
  {
    slot: 'case',
    title: 'Skriňa',
    icon: 'case',
    why: 'Skriňa musí pojať dosku, grafiku, chladič aj zdroj. Ukazujeme len skrine, do ktorých sa tvoje diely podľa rozmerov zmestia.',
    lookAt: [
      'Podporovaný formát dosky.',
      'Maximálna dĺžka grafiky a výška chladiča.',
      'Počet ventilátorov v balení — čím lepšie prúdi vzduch, tým tichšia a chladnejšia mašina.',
    ],
    article: { href: '/poradna/ako-vybrat-pc-skrinu/', label: 'Ako vybrať PC skriňu' },
  },
];

/** Optional extras after the core steps. */
export const EXTRA_SLOTS: SlotKey[] = ['hdd', 'fan', 'monitor', 'keyboard', 'mouse', 'headset', 'os'];

export const PURPOSE_INFO: Record<string, { label: string; text: string; img: string }> = {
  office: { label: 'Kancelária', text: 'Tabuľky, maily, videohovory', img: 'office' },
  study: { label: 'Štúdium', text: 'Úlohy, výučba, ľahšie programy', img: 'study' },
  gaming: { label: 'Hranie', text: 'Full HD, QHD alebo 4K', img: 'gaming' },
  streaming: { label: 'Streamovanie', text: 'Hráš a vysielaš súčasne', img: 'streaming' },
  video: { label: 'Strih videa', text: 'Strih, farby, rýchly export', img: 'video' },
  '3d': { label: '3D modelovanie', text: 'Modelovanie, rendering, CAD', img: '3d' },
  dev: { label: 'Programovanie', text: 'Kód, kontajnery, virtuálky', img: 'dev' },
  server: { label: 'Domáci server', text: 'Zálohy, NAS, filmy, nízka spotreba', img: 'server' },
  ai: { label: 'Lokálna AI', text: 'Modely na vlastnej grafike', img: 'ai' },
};
