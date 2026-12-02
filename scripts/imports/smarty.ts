// Heureka XML feed import for a specs shop (Smarty.sk). Keeps desktop-PC-relevant items with a recognized category.
// The affiliate link is built for the merchant's network (Smarty.sk: eHub).
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { affiliateLink } from '../../src/lib/affiliate/links';
import { parseHeurekaFeed } from '../../src/lib/affiliate/ehub/feed';
import { classify } from '../../src/lib/catalog/classify';
import { extractSpecs } from '../../src/lib/catalog/params';
import { normEan } from '../../src/lib/matching';
import type { MerchantInfo } from '../../src/lib/merchants';
import { fromHeurekaParams, type Prebuilt } from '../../src/lib/catalog/prebuilt';
import type { RawProduct } from './state';

export async function importHeurekaFeed(m: MerchantInfo, feedUrl: string, log: (s: string) => void): Promise<{ items: number; kept: RawProduct[]; prebuilt: Prebuilt[] }> {
  let stream: Readable;
  if (feedUrl.startsWith('file://')) stream = createReadStream(new URL(feedUrl)); // local copy for testing
  else {
    const res = await fetch(feedUrl, { headers: { 'User-Agent': 'PCnamieru-import/1.0 (+https://pcnamieru.sk/zdroje-dat/)' }, signal: AbortSignal.timeout(15 * 60_000) });
    if (!res.ok || !res.body) throw new Error(`${m.id} feed HTTP ${res.status}`);
    stream = Readable.fromWeb(res.body as unknown as WebReadableStream);
  }
  const kept: RawProduct[] = [];
  const prebuilt: Prebuilt[] = [];
  const skipped: Record<string, number> = {};
  const { items } = await parseHeurekaFeed(stream, {
    shopDomain: m.domain,
    imgDomain: m.imgDomain,
    onItem: (it) => {
      const used = it.itemType !== 'new' || /^(použit|pouzit|repas)/i.test(it.params['stav tovaru'] ?? '');
      // Prebuilt desktop PCs (compared with custom builds): only items the shop ships within a week. Used PCs are kept
      // as refurbished (listed separately, never compared with a build of new parts).
      if (m.prebuilt && /(^|\|\s*)Stolné počítače\s*$/i.test(it.category)) {
        if (it.deliveryDays == null || it.deliveryDays > 7) return;
        const pc = fromHeurekaParams(it.params, it.title);
        if (pc.cpu && pc.ramGb) prebuilt.push({ shop: m.id, id: it.itemId, name: it.title, price: it.price, url: affiliateLink(m, it.url), img: it.img, dispatchDays: it.deliveryDays, ...pc, ...(used ? { refurb: true } : {}) });
        return;
      }
      if (used) return void (skipped.used = (skipped.used ?? 0) + 1);
      const cat = classify(it.category, it.title, it.params);
      if (!cat) return;
      kept.push({
        shop: m.id,
        itemId: it.itemId,
        title: it.title,
        url: affiliateLink(m, it.url),
        img: it.img,
        price: it.price,
        ean: normEan(it.ean),
        mpn: it.mpn,
        brand: it.manufacturer,
        cat,
        params: Object.entries(it.params)
          .filter(([k]) => !/^(distribuce|stav tovaru|stav zboží|trieda zariadenia|třída zařízení)$/i.test(k))
          .slice(0, 60)
          .map(([k, v]) => [k, v.slice(0, 200)]),
        specs: extractSpecs(cat, it.params, it.title),
        dispatchDays: it.deliveryDays,
      });
    },
  });
  log(`${m.id}: ${items} items in feed, ${kept.length} kept, ${prebuilt.length} prebuilt PCs (${Object.entries(skipped).map(([k, v]) => `${k} ${v}`).join(', ') || 'no used'})`);
  return { items, kept, prebuilt };
}
