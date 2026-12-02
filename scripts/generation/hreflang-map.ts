// Generates src/data/hreflang-map.json (identical file on pcnamieru.sk and slozpc.cz) by comparing the sitemaps of the
// built site (dist/) with the live sitemaps of the other site. Every page pair is verified to exist on BOTH sides.
//   npx tsx scripts/generation/hreflang-map.ts [--dist dist] [--live-dir <dir with pages.xml kategorie.xml poradna.xml>]
// Without --live-dir the Czech sitemaps are fetched from https://slozpc.cz with a browser User-Agent.
// Exit code 1 when an expected pair (redirect table, poradna, slovnik, category roots) is missing on either side.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const dist = arg('dist') ?? 'dist';
const liveDir = arg('live-dir');
const CS = 'https://slozpc.cz';
const SK = 'https://pcnamieru.sk';
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const SETS = ['pages', 'kategorie', 'poradna'] as const; // product sitemaps are paired by EAN id at build time, not here

const locs = (xml: string, host: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.replace(host, ''));
const fetchLive = (set: string) => {
  if (liveDir) return readFileSync(join(liveDir, `${set}.xml`), 'utf8');
  return execFileSync('curl', ['-sSf', '--max-time', '30', '-A', UA, `${CS}/sitemap-${set}.xml`], { encoding: 'utf8' });
};
const sk = new Set<string>();
const cs = new Set<string>();
const skBySet: Record<string, string[]> = {};
for (const set of SETS) {
  const f = join(dist, `sitemap-${set}.xml`);
  if (!existsSync(f)) throw new Error(`missing ${f}: run a production build first`);
  skBySet[set] = locs(readFileSync(f, 'utf8'), SK);
  for (const u of skBySet[set]) sk.add(u);
  for (const u of locs(fetchLive(set), CS)) cs.add(u);
}
if (cs.size < 50) throw new Error(`live slozpc sitemaps look wrong (${cs.size} URLs)`);

// cs -> sk rules from public/_redirects (exact rules and `/x/* -> /y/:splat` category splats)
const exact = new Map<string, string>();
const splat: Array<[string, string]> = [];
for (const line of readFileSync('public/_redirects', 'utf8').split('\n')) {
  const m = line.match(/^(\S+)\s+(\S+)\s+301/);
  if (!m) continue;
  const [, from, to] = m as unknown as [string, string, string];
  if (from.endsWith('/*')) splat.push([from.slice(0, -1), to.replace(/:splat$/, '')]);
  else exact.set(from, to);
}
// the plain `/sestavy/*` -> `/zostavy/*` rule is a prefix too (identical sub-slugs only; budget ones are exact rules above)
const prefixes = splat.filter(([f]) => f.startsWith('/komponenty/')).map(([f, t]) => [f, t] as [string, string]);
prefixes.push(['/sestavy/', '/zostavy/']);

const skToCs = new Map<string, string>([...exact].map(([c, s]) => [s, c]));
const prefixToCs = (p: string) => {
  for (const [c, s] of prefixes) if (p.startsWith(s)) return c + p.slice(s.length);
  return null;
};

const pairs: Array<[string, string]> = [];
const unmatchedSk: string[] = [];
const csUsed = new Set<string>();
for (const set of SETS) {
  for (const p of skBySet[set]!) {
    if (p === '/') { if (cs.has('/')) { pairs.push(['/', '/']); csUsed.add('/'); } continue; }
    // facets under /komponenty/<cat>/<slug>/ are paired at build time through hreflang-index.json (they flip indexability)
    // (renamed facets from the redirect table are verified here and also kept as exact pairs so the index keys line up)
    if (set === 'kategorie' && p.split('/').filter(Boolean).length > 2 && !skToCs.has(p)) continue;
    const c = skToCs.get(p) ?? prefixToCs(p) ?? p;
    if (cs.has(c)) { pairs.push([c, p]); csUsed.add(c); }
    else unmatchedSk.push(`${p}  (expected ${c})`);
  }
}
const unmatchedCs = [...cs].filter((u) => !csUsed.has(u) && !(u.startsWith('/komponenty/') && u.split('/').filter(Boolean).length > 2 && !/porovnani|srovnani/.test(u))
  );
// every redirect-table rule that has a live page on one side must have it on the other
const strict: string[] = [];
// (preset/ready-made pages depend on data thresholds and facets are paired through the index, so those may differ legitimately)
for (const [c, s] of exact) {
  if (/^\/(hotove-pc|sestavy)\//.test(c) || (c.startsWith('/komponenty/') && c.split('/').filter(Boolean).length > 2)) continue;
  const inCs = cs.has(c), inSk = sk.has(s);
  if (inCs !== inSk) strict.push(`redirect rule ${c} -> ${s}: cs=${inCs} sk=${inSk}`);
}
for (const set of ['poradna'] as const) {
  for (const u of skBySet[set]!) if (!pairs.some(([, s]) => s === u)) strict.push(`poradna/slovnik page on sk without cs counterpart: ${u}`);
}
for (const u of cs) if ((u.startsWith('/poradna/') || u.startsWith('/slovnik/')) && !csUsed.has(u)) strict.push(`poradna/slovnik page on cs without sk counterpart: ${u}`);

const uniq = [...new Map(pairs.map((p) => [p.join('|'), p])).values()].sort((a, b) => a[1].localeCompare(b[1]));
const out = { pages: uniq, prefixes: [...prefixes].sort((a, b) => a[0].localeCompare(b[0])) };
writeFileSync('src/data/hreflang-map.json', `${JSON.stringify(out)}\n`);

const count = (re: RegExp) => uniq.filter(([, s]) => re.test(s)).length;
console.log(`hreflang-map: ${uniq.length} page pairs (identical slug ${uniq.filter(([c, s]) => c === s).length}, renamed ${uniq.filter(([c, s]) => c !== s).length}), ${out.prefixes.length} prefixes`);
console.log(`  poradna ${count(/^\/poradna\/./)}, slovnik ${count(/^\/slovnik\/./)}, zostavy ${count(/^\/zostavy\/./)}, hotove-pc ${count(/^\/hotove-pc\//)}, komponenty ${count(/^\/komponenty\//)}`);
console.log(`  sk-only (no cs page): ${unmatchedSk.length}\n    ${unmatchedSk.slice(0, 40).join('\n    ')}`);
console.log(`  cs-only (no sk page): ${unmatchedCs.length}\n    ${unmatchedCs.slice(0, 40).join('\n    ')}`);
if (strict.length) {
  console.error(`FAILED, unmatched expected pairs (${strict.length}):\n  ${strict.join('\n  ')}`);
  process.exit(1);
}
