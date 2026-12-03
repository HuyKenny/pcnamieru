// Merge of the same product that two shops list without a shared EAN (Alza.sk has none): brand + distinctive model tokens must be
// identical, variants must not conflict, key specs must agree and the price must be plausible. Ambiguous matches are never merged.
import type { CategoryKey } from '@/lib/catalog/categories';
import { priceSane, variantConflicts } from './index';

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const UNIT = /^(\d+(?:[.,]\d+)?)(gb|tb|mb|mhz|ghz|mts|hz|w|mm|cm|kg|v|a|ms|pin|mah|bit|kb|rpm)$/;
const STD = /^(ddr\d|pcie\d*|usb\d*|am\d|lga\d+|gen\d|sata\d*|m2|2280|2242|2230|3200|3600|4800|5200|5600|6000|6400|1080p|1440p|2160p|4k|5k|8k|fhd|qhd|uhd|wqhd|120|140|240|280|360)$/;

const brandOf = (b: string | null, title: string) => fold(b ?? title.split(/\s+/)[0] ?? '').replace(/[^a-z0-9]/g, '');

/** Tokens that identify a model: contain a digit, are not units or standards. */
export function modelTokens(title: string): Set<string> {
  const out = new Set<string>();
  for (const raw of fold(title).split(/[\s,/()]+/)) {
    const t = raw.replace(/["'”″]/g, '').replace(/^[-–]+|[-–]+$/g, '');
    if (t.length < 3 || !/\d/.test(t)) continue;
    const k = t.replace(/[^a-z0-9]/g, '');
    if (k.length < 3 || !/[a-z]/.test(k) || UNIT.test(k) || STD.test(k) || /^\d{1,2}x$/.test(k)) continue;
    out.add(k);
  }
  return out;
}

const COLOURS: Array<[RegExp, string]> = [
  [/\b(black|cierny|cierna|cierne|cerny|cerna|onyx)\b/, 'black'],
  [/\b(white|biely|biela|biele|bily|bila)\b/, 'white'],
  [/\b(silver|strieborny|strieborna|stribrny)\b/, 'silver'],
  [/\b(grey|gray|siv[yae]|sedy|sede|space gray)\b/, 'grey'],
  [/\b(blue|modry|modra|modre)\b/, 'blue'],
  [/\b(red|cerveny|cervena|cervene)\b/, 'red'],
  [/\b(green|zeleny|zelena|zelene)\b/, 'green'],
  [/\b(pink|ruzovy|ruzova|ruzove)\b/, 'pink'],
];
/** Words that make a different product of the same model code (fan with/without PWM, OLED panel, RGB edition…). */
const VARIANT_WORDS = /\b(pwm|rgb|argb|wi-?fi|wifi6?e?|oled|qd-oled|mini ?led|evo|plus|pro|max|lite|ultra|curved|dual|mesh|nano|tuf|aorus|xl|xs|v2|ii|iii)\b/g;
const words = (title: string, rx: RegExp): string => [...new Set([...fold(title).replace(/wi-fi/g, 'wifi').matchAll(rx)].map((m) => m[0]))].sort().join(',');
const colours = (title: string): string => {
  const t = fold(title);
  return COLOURS.filter(([rx]) => rx.test(t)).map(([, c]) => c).sort().join(',');
};

const STOP = new Set(['monitor', 'herny', 'herna', 'herne', 'gaming', 'sata', 'ssd', 'hdd', 'disk', 'pevny', 'pre', 'pc', 'chladic', 'zdroj', 'ventilator', 'vodne', 'chladenie', 'graficka', 'karta', 'kit', 'a', 'the', 'inch', 's', 'so', 'with', 'for', 'pamat', 'ram', 'operacna', 'doska', 'zakladna', 'skrina', 'cpu', 'procesor', 'box', 'tray', 'oem', 'nvme', 'pcie', 'm2', 'usb', 'wireless']);
/** Content words of a title: everything except colours, generic nouns, units and sizes. */
function contentWords(title: string): Set<string> {
  let t = fold(title).replace(/wi-fi/g, 'wifi').replace(/\d+(?:[.,]\d+)?\s?(?:gb|tb|mhz|hz|w|mm|ms)\b/g, ' ').replace(/\d+(?:[.,]\d+)?\s?["'”″]/g, ' ');
  for (const [rx] of COLOURS) t = t.replace(new RegExp(rx.source, 'g'), ' ');
  return new Set(t.split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w) && !/^\d+(?:[.,]\d+)?$/.test(w) && !/^(ddr\d|moon|space)$/.test(w)));
}
const jaccard = (a: Set<string>, b: Set<string>) => {
  const i = [...a].filter((x) => b.has(x)).length;
  return i / (a.size + b.size - i || 1);
};
const inches = (t: string) => [...t.matchAll(/(\d{2}(?:[.,]\d)?)\s?["'”″]/g)].map((m) => m[1]!.replace(',', '.'));

export interface MergeRow {
  title: string;
  brand: string | null;
  cat: CategoryKey;
  price: number;
  specs: Record<string, unknown>;
}

const KEYS = ['capacityGb', 'socket', 'memoryType', 'screenInch', 'psuW', 'vramGb', 'gpuChip', 'refreshHz', 'chipset', 'ramTotalGb', 'radiatorMm'];
const specsAgree = (a: Record<string, unknown>, b: Record<string, unknown>) => KEYS.every((k) => a[k] == null || b[k] == null || a[k] === b[k]);

export function sameProduct(a: MergeRow, b: MergeRow): boolean {
  if (a.cat !== b.cat || brandOf(a.brand, a.title) !== brandOf(b.brand, b.title)) return false;
  const x = modelTokens(a.title);
  const y = modelTokens(b.title);
  if (!x.size || x.size !== y.size || [...x].some((t) => !y.has(t))) return false;
  // Colour and edition words must agree exactly ("DeepCool LT520" vs "LT520 White" are two products), price within 0.8–1.25×.
  if (colours(a.title) !== colours(b.title) || words(a.title, VARIANT_WORDS) !== words(b.title, VARIANT_WORDS)) return false;
  if (!priceSane(a.price, b.price) || b.price < a.price * 0.85 || b.price > a.price * 1.18) return false;
  if (jaccard(contentWords(a.title), contentWords(b.title)) < 0.85) return false;
  const ia = inches(a.title);
  const ib = inches(b.title);
  if (ia.length && ib.length && !ia.some((v) => ib.includes(v)) && Math.abs(Number(ia[0]) - Number(ib[0])) > 0.6) return false;
  if (variantConflicts(a.title, b.title).length || !specsAgree(a.specs, b.specs)) return false;
  return true;
}

/** For every `extra` row the index of its single matching `base` row (null = none or ambiguous). A base row is claimed by at most one extra row. */
export function matchRows(base: MergeRow[], extra: MergeRow[]): Array<number | null> {
  const byBrandCat = new Map<string, number[]>();
  base.forEach((r, i) => {
    const k = `${r.cat}|${brandOf(r.brand, r.title)}`;
    (byBrandCat.get(k) ?? byBrandCat.set(k, []).get(k)!).push(i);
  });
  const hits = extra.map((e) => (byBrandCat.get(`${e.cat}|${brandOf(e.brand, e.title)}`) ?? []).filter((i) => sameProduct(base[i]!, e)));
  const claimed = new Map<number, number>();
  for (const h of hits) if (h.length === 1) claimed.set(h[0]!, (claimed.get(h[0]!) ?? 0) + 1);
  return hits.map((h) => (h.length === 1 && claimed.get(h[0]!) === 1 ? h[0]! : null));
}
