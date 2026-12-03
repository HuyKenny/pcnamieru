// Alza.sk (eHub "products" feed: id/name/price/category/manufacturer/url/picture/shipping/availability/part_number) as an
// "offers" shop. The feed has no EAN, so an item is matched to a catalog product only when its part number equals a
// model code that appears in the catalog product's title (1–3 consecutive tokens, unambiguous, brand and variant checked).
// Anything uncertain is dropped, never guessed.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import sax from 'sax';
import { affiliateLink } from '../../src/lib/affiliate/links';
import { safeHttpUrl, stripHtml } from '../../src/lib/affiliate/ehub/feed';
import { classify } from '../../src/lib/catalog/classify';
import { chipName } from '../../src/lib/catalog/gpuChip';
import type { Prebuilt } from '../../src/lib/catalog/prebuilt';
import { extractSpecs } from '../../src/lib/catalog/params';
import { alzaBrandPc, alzaClass, alzaParams, alzaPrebuilt } from '../../src/lib/catalog/alzaParams';
import { variantConflicts, priceSane } from '../../src/lib/matching';
import { plainText } from '../../src/lib/security/text';
import { matchRows } from '../../src/lib/matching/crossShop';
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
      if (!url || !price || !title) return;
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

const ALZAPC = /^Počítače a notebooky\s*\|\s*Počítače\s*\|\s*AlzaPC/;
const PC_ROOT = /^Počítače a notebooky\s*\|\s*Počítače\s*$/;
const dId = (u: string) => u.match(/-d(\d+)\.htm/)?.[1] ?? null;

async function openStream(m: MerchantInfo, url: string, minutes: number): Promise<Readable> {
  if (url.startsWith('file://')) return createReadStream(new URL(url));
  const res = await fetch(url, { headers: { 'User-Agent': 'PCnamieru-import/1.0 (+https://pcnamieru.sk/zdroje-dat/)' }, signal: AbortSignal.timeout(minutes * 60_000) });
  if (!res.ok || !res.body) throw new Error(`${m.id} feed HTTP ${res.status}`);
  return Readable.fromWeb(res.body as unknown as WebReadableStream);
}

/** datadepo export of the same Alza catalogue: only used for the long description (spec block) per product id, never stored. */
async function readDescriptions(stream: Readable): Promise<Map<string, string>> {
  const parser = sax.createStream(true, { trim: false });
  const out = new Map<string, string>();
  let cur: Record<string, string> | null = null;
  let field: string | null = null;
  let buf = '';
  parser.on('opentag', (n) => {
    if (n.name === 'SHOPITEM') cur = {};
    else if (cur) {
      field = n.name;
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
    if (n === 'SHOPITEM') {
      const c = cur;
      cur = null;
      if (!alzaClass(c.CATEGORY_FULL ?? '') && !ALZAPC.test(c.CATEGORY_FULL ?? '') && !PC_ROOT.test(c.CATEGORY_FULL ?? '')) return;
      const id = dId(decodeURIComponent((c.URL ?? '').split('desturl=')[1] ?? ''));
      if (id && c.DESCRIPTION) out.set(id, stripHtml(c.DESCRIPTION).slice(0, 2500));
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
  return out;
}

/**
 * Alza.sk as a specs shop without EAN: items whose model code identifies exactly one Smarty catalog product are added as an
 * extra offer (and lend their photo); every other PC component / monitor becomes its own catalog product with parameters
 * read from Alza's category path and description block (`alzaParams`). Anything not clearly a desktop part is skipped.
 */
export async function importAlzaCatalog(m: MerchantInfo, feeds: { main: string; descriptions?: string }, ref: Map<string, RawProduct>, log: (s: string) => void, opts: { merge?: boolean } = {}): Promise<{ items: number; kept: RawProduct[]; prebuilt: Prebuilt[] }> {
  const descr = feeds.descriptions ? await readDescriptions(await openStream(m, feeds.descriptions, 15)).catch((e: Error) => (log(`${m.id}: description feed failed (${e.message}) — parameters from the category path and title only`), new Map<string, string>())) : new Map<string, string>();
  log(`${m.id}: ${descr.size} descriptions read`);
  const idx = buildModelIndex(ref);
  const best = new Map<string, RawProduct>();
  const own: RawProduct[] = [];
  const prebuilt: Prebuilt[] = [];
  let rejected = 0;
  let unclassified = 0;
  const items = await parseAlza(await openStream(m, feeds.main, 25), m.domain, (it) => {
    if (it.days == null || it.days > 14) return;
    const key = modelKey(it.pn);
    const ean = it.pn && usable(key) ? idx.get(key) : undefined;
    if (ean) {
      const p = ref.get(ean)!;
      if (it.brand && p.brand && modelKey(it.brand) !== modelKey(p.brand) && !fold(p.title).includes(fold(it.brand))) return void rejected++;
      if (variantConflicts(p.title, it.title).length || !priceSane(p.price, it.price)) return void rejected++;
      const cur = best.get(ean);
      if (cur && cur.price <= it.price) return;
      best.set(ean, { shop: m.id, itemId: it.id, title: it.title, url: affiliateLink(m, it.url), img: it.img, price: it.price, ean, mpn: it.pn || null, brand: it.brand, cat: p.cat, params: [], specs: {}, dispatchDays: it.days, shipping: it.shipping });
      return;
    }
    // AlzaPC desktop computers: parts list from the long description ("Konfigurácia zostavy: …"), shipped within a week
    if (ALZAPC.test(it.category)) {
      const pc = alzaPrebuilt(descr.get(dId(it.url) ?? '') ?? '');
      // the parts list is shared across a series on some listings: a graphics card named in the title must match the list
      const gk = (t: string) => t.match(/\b(?:RTX|RX|GTX)\s?(\d{3,4})\s?(Ti Super|Ti|Super|XTX|XT|GRE)?\b/i)?.slice(1).map((x) => (x ?? '').replace(/\s/g, '').toLowerCase()).join('');
      const titleGpu = gk(it.title);
      const consistent = !titleGpu || !pc?.gpuRaw || gk(pc.gpuRaw) === titleGpu;
      if (pc?.cpu && pc.ramGb && it.days <= 7 && consistent) {
        const gpu = pc.gpuRaw ? chipName(pc.gpuRaw) : null;
        prebuilt.push({ shop: m.id, id: it.id, name: it.title, price: it.price, url: affiliateLink(m, it.url), img: it.img, cpu: pc.cpu, gpu, gpuRaw: pc.gpuRaw, ramGb: pc.ramGb, storageGb: pc.storageGb, windows: pc.windows, aio: pc.aio, dispatchDays: it.days });
      }
      return;
    }
    if (PC_ROOT.test(it.category)) {
      const pc = alzaBrandPc(it.title, descr.get(dId(it.url) ?? '') ?? '');
      if (pc && it.days <= 7) prebuilt.push({ shop: m.id, id: it.id, name: it.title, price: it.price, url: affiliateLink(m, it.url), img: it.img, cpu: pc.cpu, gpu: chipName(pc.gpuRaw), gpuRaw: pc.gpuRaw, ramGb: pc.ramGb, storageGb: pc.storageGb, windows: pc.windows, aio: pc.aio, dispatchDays: it.days });
      return;
    }
    const cls = alzaClass(it.category);
    if (!cls) return;
    const params = alzaParams(it.category, it.title, descr.get(dId(it.url) ?? '') ?? '');
    const cat = classify(cls.leaf, it.title, params);
    if (!cat) return void unclassified++;
    own.push({
      shop: m.id,
      itemId: it.id,
      title: it.title,
      url: affiliateLink(m, it.url),
      img: it.img,
      price: it.price,
      ean: null,
      mpn: it.pn || null,
      brand: it.brand,
      cat,
      params: Object.entries(params),
      specs: extractSpecs(cat, params, it.title),
      dispatchDays: it.days,
      shipping: it.shipping,
    });
  });
  // Alza lists some products twice under one name (box/tray, second item id): keep the cheapest row of each name.
  const norm = (r: RawProduct) => `${r.cat}|${modelKey(r.brand ?? '')}|${modelKey(r.title)}`;
  const cheapest = new Map<string, RawProduct>();
  for (const o of own) {
    const cur = cheapest.get(norm(o));
    if (!cur || o.price < cur.price) cheapest.set(norm(o), o);
  }
  const dupes = own.length - cheapest.size;
  own.length = 0;
  own.push(...cheapest.values());
  if (dupes) log(`${m.id}: ${dupes} duplicate rows of the same name dropped`);
  // Same product listed by Smarty without a shared EAN: fold the Alza row into the Smarty product as an extra offer.
  const base = [...ref.values()];
  const link = opts.merge === false ? [] : matchRows(
    base.map((r) => ({ title: r.title, brand: r.brand, cat: r.cat, price: r.price, specs: r.specs as Record<string, unknown> })),
    own.map((r) => ({ title: r.title, brand: r.brand, cat: r.cat, price: r.price, specs: r.specs as Record<string, unknown> })),
  );
  const standalone: RawProduct[] = [];
  let folded = 0;
  own.forEach((o, i) => {
    const bi = link[i];
    const target = bi == null ? undefined : base[bi];
    if (!target?.ean || best.has(target.ean)) return void standalone.push(o);
    best.set(target.ean, { ...o, ean: target.ean, cat: target.cat, params: [], specs: {} });
    folded++;
  });
  own.length = 0;
  own.push(...standalone);
  log(`${m.id}: ${folded} own products merged into Smarty products (same brand + model, no EAN)`);
  const kept = [...best.values(), ...own];
  const byCat: Record<string, number> = {};
  for (const o of own) byCat[o.cat] = (byCat[o.cat] ?? 0) + 1;
  log(`${m.id}: ${items} items in feed, ${best.size} offers matched to Smarty products by model code, ${own.length} own products (${Object.entries(byCat).map(([k, v]) => `${k} ${v}`).join(', ')}), ${rejected} rejected, ${unclassified} not a desktop part`);
  log(`${m.id}: ${prebuilt.length} AlzaPC prebuilt computers`);
  return { items, kept, prebuilt };
}
