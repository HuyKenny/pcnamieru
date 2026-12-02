// Programmatic landing pages ("fasety"): only a hand-picked set of single-attribute pages, and only when enough real
// products exist. No filter combinations, no parameter URLs — prevents doorway pages and index bloat.
import type { CategoryKey } from './categories';
import type { Product, Specs } from '@/types/catalog';
import { HZ_144, HZ_240, hzClass, panelTech, resClass, ssdKind } from './classes';

export interface Facet {
  cat: CategoryKey;
  slug: string;
  h1: string;
  title: string;
  lead: string;
  /** spec key, 'brand', or a derived class key from classes.ts (matches a filter key in filters.ts) */
  key: keyof Specs | 'brand' | 'ssdKind' | 'resClass' | 'hzClass' | 'panelTech';
  value: string;
  /** Filters locked on the page (defaults to { [key]: value }); compound pages lock two. */
  preset?: Record<string, string>;
}

/** Generated only from MIN_PAGE products; indexable from MIN_INDEX (thinner pages are noindex, follow). */
export const MIN_PAGE = 6;
export const MIN_INDEX = 10;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const FFN: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX' };
const tb = (gb: number) => (gb >= 1000 && gb % 1000 === 0 ? `${gb / 1000} TB` : `${gb} GB`);

/** Shop brand spelling "DELL"/"IIYAMA" -> "Dell"/"Iiyama"; short acronyms (AOC, MSI, LG, HP) stay. */
const brandLabel = (b: string) => (b.length >= 4 && b === b.toUpperCase() ? b.charAt(0) + b.slice(1).toLowerCase() : b);

type Gen = (v: string) => Omit<Facet, 'cat' | 'key' | 'value'> | null;
/** min = generate AND index from this many products (rich data pages: GPU chip hubs carry specs, FPS and FAQ of their own). */
const RULES: Array<{ cat: CategoryKey; key: Facet['key']; gen: Gen; min?: number }> = [
  { cat: 'cpu', key: 'socket', gen: (v) => ({ slug: `socket-${slugify(v)}`, h1: `Procesory pre päticu ${v}`, title: `Procesory ${v} – porovnanie cien`, lead: `Procesory s päticou ${v}. Do dosky sa zmestí iba procesor s rovnakou päticou.` }) },
  // series pages ("amd ryzen 5" 1 400/měs., "intel core i5" 800): the CPU category is small (~40 models), so from 5
  { cat: 'cpu', key: 'cpuSeries', min: 5, gen: (v) => ({ slug: slugify(v), h1: `Procesory ${v}`, title: `${v}: ceny procesorov a porovnanie modelov`, lead: `Všetky procesory radu ${v}, ktoré porovnávame: pätica, počet jadier, TDP, chladič v balení a dnešné ceny v slovenských obchodoch.` }) },
  { cat: 'cpu', key: 'brand', gen: (v) => (/^(amd|intel)$/i.test(v) ? { slug: slugify(v), h1: `Procesory ${v}`, title: `Procesory ${v} – ceny a parametre`, lead: `Procesory ${v} pre stolné počítače.` } : null) },
  { cat: 'gpu', key: 'vramGb', gen: (v) => ({ slug: `${v}-gb`, h1: `Grafické karty s ${v} GB pamäte`, title: `Grafické karty ${v} GB – porovnanie cien`, lead: `Grafické karty s ${v} GB grafickej pamäte.` }) },
  { cat: 'gpu', key: 'gpuVendor', gen: (v) => ({ slug: slugify(v), h1: `Grafické karty ${v}`, title: `Grafické karty ${v} – ceny a parametre`, lead: `Grafické karty s čipom ${v}.` }) },
  { cat: 'gpu', key: 'gpuChip', min: 3, gen: (v) => ({ slug: slugify(v), h1: `${v}: ceny a porovnanie kariet`, title: `${v} – cena, porovnanie kariet a FPS`, lead: `Všetky grafické karty s čipom ${v}, ktoré porovnávame: ceny, dĺžka karty, napájanie a namerané FPS v hrách.` }) },
  { cat: 'motherboard', key: 'socket', gen: (v) => ({ slug: `socket-${slugify(v)}`, h1: `Základné dosky pre päticu ${v}`, title: `Základné dosky ${v} – porovnanie cien`, lead: `Základné dosky s päticou ${v}.` }) },
  { cat: 'motherboard', key: 'chipset', gen: (v) => ({ slug: slugify(v), h1: `Základné dosky s čipsetom ${v}`, title: `Základné dosky ${v} – ceny a parametre`, lead: `Základné dosky s čipsetom ${v}.` }) },
  { cat: 'motherboard', key: 'formFactor', gen: (v) => (FFN[v] ? { slug: slugify(FFN[v]!), h1: `Základné dosky ${FFN[v]}`, title: `Základné dosky ${FFN[v]} – porovnanie cien`, lead: `Základné dosky vo formáte ${FFN[v]}.` } : null) },
  { cat: 'motherboard', key: 'memoryType', gen: (v) => ({ slug: slugify(v), h1: `Základné dosky s ${v}`, title: `Základné dosky ${v} – ceny`, lead: `Základné dosky pre pamäte ${v}.` }) },
  { cat: 'ram', key: 'memoryType', gen: (v) => ({ slug: slugify(v), h1: `Operačné pamäte ${v}`, title: `Pamäte ${v} – porovnanie cien`, lead: `Pamäte ${v} pre stolné počítače.` }) },
  { cat: 'ram', key: 'ramTotalGb', gen: (v) => ({ slug: `${v}-gb`, h1: `Operačné pamäte ${v} GB`, title: `RAM ${v} GB – porovnanie cien`, lead: `Pamäťové sady s celkovou kapacitou ${v} GB.` }) },
  { cat: 'ssd', key: 'capacityGb', gen: (v) => ({ slug: slugify(tb(Number(v))), h1: `SSD disky ${tb(Number(v))}`, title: `SSD ${tb(Number(v))} – porovnanie cien`, lead: `Interné SSD disky s kapacitou ${tb(Number(v))}.` }) },
  { cat: 'psu', key: 'psuW', gen: (v) => ({ slug: `${v}-w`, h1: `Počítačové zdroje ${v} W`, title: `Zdroje ${v} W – porovnanie cien`, lead: `Počítačové zdroje s výkonom ${v} W.` }) },
  { cat: 'case', key: 'caseFormFactors', gen: (v) => (v === 'ITX' || v === 'mATX' ? { slug: `pre-${slugify(FFN[v]!)}`, h1: `PC skrine pre ${FFN[v]}`, title: `Skrine ${FFN[v]} – porovnanie cien`, lead: `Skrine, pri ktorých výrobca uvádza podporu dosiek ${FFN[v]}.` } : null) },
  { cat: 'monitor', key: 'refreshHz', gen: (v) => (Number(v) >= 100 ? { slug: `${v}-hz`, h1: `Monitory ${v} Hz`, title: `Monitory ${v} Hz – porovnanie cien`, lead: `Monitory s obnovovacou frekvenciou ${v} Hz.` } : null) },
  { cat: 'monitor', key: 'brand', gen: (v) => ({ slug: slugify(v), h1: `Monitory ${brandLabel(v)}`, title: `Monitory ${brandLabel(v)}: porovnanie cien`, lead: `Monitory značky ${brandLabel(v)}: uhlopriečka, rozlíšenie, panel a obnovovacia frekvencia pri každom modeli.` }) },
  { cat: 'monitor', key: 'screenInch', gen: (v) => ({ slug: `${slugify(v)}-palcov`, h1: `Monitory ${v.replace('.', ',')}"`, title: `Monitory ${v.replace('.', ',')} palcov – ceny`, lead: `Monitory s uhlopriečkou ${v.replace(".", ",")} palcov.` }) },
];

const DERIVED: Record<string, (s: Specs) => string[]> = { ssdKind, resClass, hzClass, panelTech };
const valuesOf = (p: Product, key: Facet['key']): string[] => {
  if (key === 'brand') return p.brand ? [p.brand.trim()] : [];
  if (DERIVED[key]) return DERIVED[key](p.specs);
  const v = p.specs[key as keyof Specs];
  return v === undefined || v === null ? [] : Array.isArray(v) ? v.map(String) : [String(v)];
};

const cls = (cat: CategoryKey, k: Facet['key'], value: string, of: (s: Specs) => unknown[], slug: string, h1: string, title: string, lead: string) => ({
  cat,
  slug,
  h1,
  title,
  lead,
  k,
  of,
  preset: { [k]: value } as Record<string, string>,
  value,
});
const bool = (k: keyof Specs) => (s: Specs) => (s[k] == null ? [] : [String(s[k])]);
const has = (k: keyof Specs) => (s: Specs) => (Array.isArray(s[k]) ? (s[k] as unknown[]) : s[k] == null ? [] : [s[k]]);
const CLASS_PAGES = [
  // monitors: "herní monitor" 2 900, "oled monitor" 2 100, "4k monitor" 1 500, "144hz monitor" 1 000, "240hz" 450, "ultrawide" 350, "qhd" 200
  cls('monitor', 'hzClass', HZ_144, hzClass, 'herne-144-hz', 'Herné monitory (144 Hz a viac)', 'Herné monitory 144 Hz a viac: porovnanie cien', 'Monitory s obnovovacou frekvenciou aspoň 144 Hz. Plynulý obraz v hrách, ak grafika dá toľko snímok.'),
  cls('monitor', 'hzClass', HZ_240, hzClass, '240-hz-a-viac', 'Monitory 240 Hz a viac', 'Monitory 240 Hz a viac: porovnanie cien', 'Monitory s obnovovacou frekvenciou 240 Hz a viac pre rýchle strieľačky a esport.'),
  cls('monitor', 'panelTech', 'OLED', panelTech, 'oled', 'OLED monitory', 'OLED monitory: porovnanie cien', 'Monitory s panelom OLED, QD-OLED alebo WOLED: dokonalá čierna, vysoký kontrast a rýchla odozva.'),
  cls('monitor', 'resClass', '4K', resClass, '4k', '4K monitory', '4K monitory (3840 × 2160): porovnanie cien', 'Monitory s rozlíšením 3840 × 2160 bodov. Ostrý obraz na prácu aj filmy; na hranie vo 4K potrebuješ silnú grafiku.'),
  cls('monitor', 'resClass', 'QHD', resClass, 'qhd-1440p', 'QHD monitory (1440p)', 'QHD monitory 2560 × 1440: porovnanie cien', 'Monitory s rozlíšením 2560 × 1440 bodov, zlatá stredná cesta pre hranie aj prácu.'),
  cls('monitor', 'resClass', 'Full HD', resClass, 'full-hd', 'Full HD monitory', 'Full HD monitory: porovnanie cien', 'Monitory s rozlíšením 1920 × 1080 (a 1920 × 1200) bodov. Najlacnejšia cesta k vysokým FPS.'),
  cls('monitor', 'resClass', 'Ultrawide', resClass, 'ultrawide', 'Ultrawide monitory', 'Ultrawide monitory (21:9 a 32:9): porovnanie cien', 'Širokouhlé monitory s pomerom strán 21:9 a 32:9, napríklad 3440 × 1440 bodov.'),
  cls('monitor', 'curved', 'true', bool('curved'), 'zakrivene', 'Zakrivené monitory', 'Zakrivené monitory: porovnanie cien', 'Monitory so zakriveným panelom, ktoré výrobca uvádza ako zakrivené.'),
  // SSD: "nvme ssd" 700+600, "m2 ssd" 600+450+400, "sata ssd" 450
  cls('ssd', 'ssdKind', 'NVMe', ssdKind, 'nvme', 'SSD disky NVMe', 'NVMe SSD: porovnanie cien rýchlych diskov', 'SSD disky s rozhraním NVMe (PCIe). Niekoľkonásobne rýchlejšie ako SATA, do slotu M.2 na doske.'),
  cls('ssd', 'ssdKind', 'M.2', ssdKind, 'm-2', 'SSD disky M.2', 'M.2 SSD: porovnanie cien', 'SSD disky vo formáte M.2, ktoré sa zacvaknú priamo do dosky. Väčšina je NVMe, niektoré M.2 SATA.'),
  cls('ssd', 'ssdKind', 'SATA', ssdKind, 'sata', 'SSD disky SATA', 'SATA SSD: porovnanie cien', 'SSD disky s rozhraním SATA, typicky 2,5". Pre staršie počítače bez slotu M.2 alebo ako lacné úložisko.'),
  cls('ssd', 'ssdKind', 'PCIe 5.0', ssdKind, 'pcie-5-0', 'SSD disky PCIe 5.0', 'PCIe 5.0 SSD: porovnanie cien', 'Najrýchlejšie NVMe disky PCIe 5.0. Plnú rýchlosť dajú len v doske so slotom M.2 PCIe 5.0.'),
  cls('ssd', 'ssdKind', 'PCIe 4.0', ssdKind, 'pcie-4-0', 'SSD disky PCIe 4.0', 'PCIe 4.0 SSD: porovnanie cien', 'NVMe disky PCIe 4.0, dnes najbežnejšia voľba do herného PC.'),
  // gaming peripherals ("herní myš" 3 800, "herní sluchátka" 3 400, "herní klávesnice" 3 300): only products the shop names „herní“
  cls('mouse', 'gaming', 'true', bool('gaming'), 'herne', 'Herné myši', 'Herné myši: porovnanie cien', 'Myši, ktoré obchod sám označuje ako herné: vyššia citlivosť senzora, rýchlejšia odozva a viac tlačidiel.'),
  cls('keyboard', 'gaming', 'true', bool('gaming'), 'herne', 'Herné klávesnice', 'Herné klávesnice: porovnanie cien', 'Klávesnice, ktoré obchod označuje ako herné, mechanické aj membránové, často s podsvietením.'),
  cls('headset', 'gaming', 'true', bool('gaming'), 'herne', 'Herné slúchadlá', 'Herné slúchadlá a headsety: porovnanie cien', 'Slúchadlá s mikrofónom, ktoré obchod označuje ako herné, pre PC aj konzoly.'),
  // peripherals: "bezdrátová myš" 2 700, "mechanická klávesnice" 1 400, "bezdrátová klávesnice" 1 300
  cls('mouse', 'wireless', 'true', bool('wireless'), 'bezdrotove', 'Bezdrôtové myši', 'Bezdrôtové myši k PC: porovnanie cien', 'Myši s bezdrôtovým pripojením (2,4 GHz prijímač alebo Bluetooth), ako ich uvádza obchod.'),
  cls('keyboard', 'wireless', 'true', bool('wireless'), 'bezdrotove', 'Bezdrôtové klávesnice', 'Bezdrôtové klávesnice k PC: porovnanie cien', 'Klávesnice s bezdrôtovým pripojením (2,4 GHz prijímač alebo Bluetooth).'),
  cls('keyboard', 'kbType', 'Mechanické', has('kbType'), 'mechanicke', 'Mechanické klávesnice', 'Mechanické klávesnice: porovnanie cien', 'Klávesnice s mechanickými spínačmi: jasná odozva, dlhá životnosť a často vymeniteľné spínače.'),
  cls('keyboard', 'kbType', 'Magnetická', has('kbType'), 'magneticke', 'Magnetické klávesnice', 'Magnetické klávesnice (Hall effect): porovnanie cien', 'Klávesnice s magnetickými spínačmi, pri ktorých ide nastaviť bod spínania.'),
  cls('keyboard', 'kbSize', 'TKL (80%)', has('kbSize'), 'tkl', 'TKL klávesnice (bez numerickej časti)', 'TKL klávesnice: porovnanie cien', 'Klávesnice vo formáte TKL (80 %) bez numerickej časti. Viac miesta pre myš.'),
  cls('headset', 'wireless', 'true', bool('wireless'), 'bezdrotove', 'Bezdrôtové slúchadlá k PC', 'Bezdrôtové slúchadlá a headsety k PC: porovnanie cien', 'Headsety s bezdrôtovým pripojením (2,4 GHz alebo Bluetooth) a mikrofónom.'),
  cls('headset', 'platforms', 'PlayStation', has('platforms'), 'pre-playstation', 'Headsety pre PlayStation', 'Headsety pre PS5 a PlayStation: porovnanie cien', 'Headsety, pri ktorých obchod uvádza podporu PlayStationu.'),
  cls('headset', 'platforms', 'Xbox', has('platforms'), 'pre-xbox', 'Headsety pre Xbox', 'Headsety pre Xbox: porovnanie cien', 'Headsety, pri ktorých obchod uvádza podporu konzoly Xbox.'),
];

/** Two-attribute pages only where people search the combination (Ahrefs CZ 29. 11. 2026: „ddr5 32gb“ 1 700/měs.,
 * „ssd disk 1tb“ 1 500). Same thresholds as single facets. */
const COMBOS: Array<{ cat: CategoryKey; slug: string; h1: string; title: string; lead: string; preset: Record<string, string>; match: (s: Specs) => boolean }> = [
  ...([['DDR5', 32], ['DDR5', 16], ['DDR5', 64], ['DDR4', 16], ['DDR4', 32]] as const).map(([t, gb]) => ({
    cat: 'ram' as const,
    slug: `${t.toLowerCase()}-${gb}-gb`,
    h1: `Pamäte ${t} ${gb} GB`,
    title: `${t} ${gb} GB: porovnanie cien pamätí`,
    lead: `Sady pamätí ${t} s celkovou kapacitou ${gb} GB pre stolné PC.`,
    preset: { memoryType: t, ramTotalGb: String(gb) },
    match: (s: Specs) => s.memoryType === t && s.ramTotalGb === gb,
  })),
  ...([1000, 2000] as const).map((gb) => ({
    cat: 'ssd' as const,
    slug: `nvme-${tb(gb).replace(' ', '-').toLowerCase()}`,
    h1: `SSD disky ${tb(gb)} NVMe`,
    title: `SSD ${tb(gb)} NVMe: porovnanie cien`,
    lead: `Rýchle SSD disky M.2 NVMe s kapacitou ${tb(gb)}.`,
    preset: { capacityGb: String(gb) },
    match: (s: Specs) => s.capacityGb === gb && /nvme/i.test(s.storageInterface ?? ''),
  })),
  // Class pages (SEO round 2, Ahrefs CZ 29. 11. 2026): grouped parameter values, one locked derived filter each.
  ...CLASS_PAGES.map((c) => ({ cat: c.cat, slug: c.slug, h1: c.h1, title: c.title, lead: c.lead, preset: c.preset, match: (s: Specs) => c.of(s).map(String).includes(c.value) })),
];

export function buildFacets(products: Product[], productSlugs: Set<string>): Array<Facet & { products: Product[]; index: boolean }> {
  const out: Array<Facet & { products: Product[]; index: boolean }> = [];
  const seen = new Set<string>();
  for (const r of RULES) {
    const groups = new Map<string, Product[]>();
    for (const p of products) if (p.cat === r.cat && p.offers.length) for (const v of valuesOf(p, r.key)) (groups.get(v) ?? groups.set(v, []).get(v)!).push(p);
    for (const [v, ps] of groups) {
      if (ps.length < (r.min ?? MIN_PAGE)) continue;
      const g = r.gen(v);
      if (!g || !g.slug) continue;
      const id = `${r.cat}/${g.slug}`;
      if (seen.has(id) || productSlugs.has(id)) continue; // never shadow a product URL
      seen.add(id);
      out.push({ ...g, cat: r.cat, key: r.key, value: v, products: ps, index: ps.length >= (r.min ?? MIN_INDEX) });
    }
  }
  for (const c of COMBOS) {
    const ps = products.filter((p) => p.cat === c.cat && p.offers.length && c.match(p.specs));
    const id = `${c.cat}/${c.slug}`;
    if (ps.length < MIN_PAGE || seen.has(id) || productSlugs.has(id)) continue;
    seen.add(id);
    const [key, value] = Object.entries(c.preset)[0]!;
    out.push({ cat: c.cat, slug: c.slug, h1: c.h1, title: c.title, lead: c.lead, key: key as Facet['key'], value, preset: c.preset, products: ps, index: ps.length >= MIN_INDEX });
  }
  return out;
}
