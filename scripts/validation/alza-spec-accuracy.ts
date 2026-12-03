// Quality gate for the Alza parameter reader: Alza products that Smarty lists too (same brand + model) are the ground truth —
// every spec both sides publish is compared. Run locally on feed copies or in CI after an import:
//   npx tsx scripts/validation/alza-spec-accuracy.ts file:///path/smarty.xml file:///path/alza.xml file:///path/datadepo.xml
// Exits 1 when a key compatibility field agrees below 95 % (warning only elsewhere).
import { MERCHANT } from '../../src/lib/merchants';
import { matchRows } from '../../src/lib/matching/crossShop';
import { importAlzaCatalog } from '../imports/alza';
import { importHeurekaFeed } from '../imports/smarty';

const [smarty, alza, dd] = process.argv.slice(2);
if (!smarty || !alza) {
  console.error('usage: alza-spec-accuracy.ts <smarty feed> <alza feed> [datadepo feed]');
  process.exit(2);
}
const quiet = () => {};
const sm = await importHeurekaFeed(MERCHANT.smarty!, smarty, quiet);
const ref = new Map(sm.kept.filter((p) => p.ean).map((p) => [p.ean!, p]));
const az = await importAlzaCatalog(MERCHANT.alza!, { main: alza, descriptions: dd }, ref, quiet, { merge: false });
const base = sm.kept;
const extra = az.kept.filter((p) => !p.ean);
const toRow = (r: (typeof base)[number]) => ({ title: r.title, brand: r.brand, cat: r.cat, price: r.price, specs: r.specs as Record<string, unknown> });
const link = matchRows(base.map(toRow), extra.map(toRow));
const stat: Record<string, [number, number]> = {};
link.forEach((i, j) => {
  if (i == null) return;
  const b = base[i]!;
  const a = extra[j]!;
  for (const [k, v] of Object.entries(a.specs)) {
    const w = (b.specs as Record<string, unknown>)[k];
    if (w == null) continue;
    const key = `${a.cat}.${k}`;
    (stat[key] ??= [0, 0])[JSON.stringify(v) === JSON.stringify(w) ? 0 : 1]++;
  }
});
const KEY = /^(cpu\.socket|motherboard\.(socket|memoryType|formFactor)|ram\.memoryType|ssd\.capacityGb|hdd\.capacityGb|psu\.psuW|cpu\.tdpW)$/;
let fail = false;
for (const [k, [ok, no]] of Object.entries(stat).sort()) {
  const pct = Math.round((100 * ok) / (ok + no));
  const bad = KEY.test(k) && pct < 95;
  fail ||= bad;
  console.log(`${bad ? 'FAIL' : '    '} ${k.padEnd(28)} ${ok}/${ok + no} (${pct} %)`);
}
console.log(`pairs compared: ${link.filter((x) => x != null).length}`);
process.exit(fail ? 1 : 0);
