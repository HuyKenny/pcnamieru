// Alza.sk (eHub "products" feed: id/name/price/category/manufacturer/url/picture/shipping/availability/part_number) as an
// "offers" shop. The feed has no EAN, so an item is matched to a catalog product only when its part number equals a
// model code that appears in the catalog product's title (1–3 consecutive tokens, unambiguous, brand and variant checked).
// Anything uncertain is dropped, never guessed.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import sax from 'sax';
import { affiliateLink } from '../../src/lib/affiliate/links';
import { safeHttpUrl } from '../../src/lib/affiliate/ehub/feed';
import { variantConflicts, priceSane } from '../../src/lib/matching';
import { plainText } from '../../src/lib/security/text';
import type { MerchantInfo } from '../../src/lib/merchants';
import type { RawProduct } from './state';

const KEEP_CATEGORY = /^Počítače a notebooky\|(Komponenty|Monitory|Počítače|Príslušenstvo)(\||$)/;
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const modelKey = (s: string) => fold(s).replace(/[^a-z0-9]/g, '');
const usable = (k: string) => k.length >= 6 && /\d/.test(k) && /[a-z]/.test(k);

/** model code → catalog EAN, only for codes that identify exactly one catalog product. */
export function buildModelIndex(ref: Map<string, RawProduct>): Map<string, string> {
  const idx = new Map<string, string | null>();
  for (const [ean, p] of ref) {
    const toks = p.title.split(/\s+/).filter(Boolean);
    const keys = new Set<string>();
    for (let i = 0; i < toks.length; i++) {
      let acc = '';
      for (let n = 0; n < 3 && i + n < toks.length; n++) {
        acc += modelKey(toks[i + n]!);
        if (usable(acc)) keys.add(acc);
      }
    }
    if (p.mpn && usable(modelKey(p.mpn))) keys.add(modelKey(p.mpn));
    for (const k of keys) idx.set(k, idx.has(k) && idx.get(k) !== ean ? null : ean);
  }
  return new Map([...idx].filter((e): e is [string, string] => e[1] != null));
}

interface AlzaItem {
  id: string;
  title: string;
  url: string;
  price: number;
  category: string;
  brand: string | null;
  img: string | null;
  shipping: number | null;
  days: number | null;
  pn: string;
}

const cents = (v: string | undefined) => {
  const n = Number((v ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
};

async function parseAlza(stream: Readable, domain: string, onItem: (it: AlzaItem) => void): Promise<number> {
  const parser = sax.createStream(true, { trim: false });
  let cur: Record<string, string> | null = null;
  let field: string | null = null;
  let buf = '';
  let items = 0;
  parser.on('opentag', (node) => {
    if (node.name === 'product') cur = {};
    else if (cur) {
      field = node.name;
      buf = '';
    }
  });
  const onText = (t: string) => {
    if (field) buf += t;
  };
  parser.on('text', onText);
  parser.on('cdata', onText);
  parser.on('closetag', (n) => {
    if (!cur) return;
    if (n === 'product') {
      const c = cur;
      cur = null;
      items++;
      const category = c.category ?? '';
      if (!KEEP_CATEGORY.test(category)) return;
      const url = safeHttpUrl(c.url, domain);
      const price = cents(c.price);
      const pn = (c.part_number ?? '').trim();
      const title = plainText(c.name ?? '', 300);
      if (!url || !price || !pn || !title) return;
      const d = Number((c.availability ?? '').trim());
      onItem({
        id: plainText(c.id ?? url, 100),
        title,
        url,
        price,
        category,
        brand: c.manufacturer ? plainText(c.manufacturer, 100) : null,
        img: safeHttpUrl(c.picture, 'alza.cz'),
        shipping: cents(c.shipping) ?? (c.shipping?.trim() === '0.0' ? 0 : null),
        days: Number.isInteger(d) && d >= 0 && d <= 60 ? d : null,
        pn,
      });
      return;
    }
    if (field === n) {
      if (!(n in cur)) (cur as Record<string, string>)[n] = buf;
      field = null;
    }
  });
  await new Promise<void>((resolve, reject) => {
    parser.on('end', resolve);
    parser.on('error', reject);
    stream.on('error', reject);
    stream.pipe(parser);
  });
  return items;
}

export async function importAlzaOffers(m: MerchantInfo, feedUrl: string, ref: Map<string, RawProduct>, log: (s: string) => void): Promise<{ items: number; kept: RawProduct[] }> {
  let stream: Readable;
  if (feedUrl.startsWith('file://')) stream = createReadStream(new URL(feedUrl));
  else {
    const res = await fetch(feedUrl, { headers: { 'User-Agent': 'PCnamieru-import/1.0 (+https://pcnamieru.sk/zdroje-dat/)' }, signal: AbortSignal.timeout(25 * 60_000) });
    if (!res.ok || !res.body) throw new Error(`${m.id} feed HTTP ${res.status}`);
    stream = Readable.fromWeb(res.body as unknown as WebReadableStream);
  }
  const idx = buildModelIndex(ref);
  const best = new Map<string, RawProduct>();
  let rejected = 0;
  const items = await parseAlza(stream, m.domain, (it) => {
    if (it.days == null || it.days > 14) return;
    const key = modelKey(it.pn);
    const ean = usable(key) ? idx.get(key) : undefined;
    if (!ean) return;
    const p = ref.get(ean)!;
    if (it.brand && p.brand && modelKey(it.brand) !== modelKey(p.brand) && !fold(p.title).includes(fold(it.brand))) return void rejected++;
    if (variantConflicts(p.title, it.title).length || !priceSane(p.price, it.price)) return void rejected++;
    const cur = best.get(ean);
    if (cur && cur.price <= it.price) return;
    best.set(ean, {
      shop: m.id,
      itemId: it.id,
      title: it.title,
      url: affiliateLink(m, it.url),
      img: null,
      price: it.price,
      ean,
      mpn: it.pn,
      brand: it.brand,
      cat: p.cat,
      params: [],
      specs: {},
      dispatchDays: it.days,
      shipping: it.shipping,
    });
  });
  const kept = [...best.values()];
  log(`${m.id}: ${items} items in feed, ${kept.length} matched to catalog products by model code, ${rejected} rejected (brand/variant/price)`);
  return { items, kept };
}
