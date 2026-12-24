// hreflang gate on the built site (cs-CZ slozpc.cz <-> sk-SK pcnamieru.sk, x-default = cs):
//   node scripts/validation/hreflang-check.mjs dist [--live [N]]
// Checks: exactly cs-CZ + sk-SK + x-default, self-reference == canonical, x-default == cs URL, no hreflang on noindex pages,
// head links == sitemap xhtml:link entries, every own-site page that carries hreflang is in a sitemap, every pair of
// src/data/hreflang-map.json exists here as an indexable page that links to its counterpart (reciprocity within this site's
// data). With --live the counterpart on slozpc.cz is fetched (N pages, default 40) and must link back (needs network).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist';
const SK = 'https://pcnamieru.sk';
const CS = 'https://slozpc.cz';
const hard = [];
// staging/fixture builds are noindex everywhere: the noindex assertions only apply to a production build
const PROD = existsSync(join(dist, 'index.html')) && !/<meta name="robots" content="noindex/.test(readFileSync(join(dist, 'index.html'), 'utf8'));
const pages = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (n === 'index.html') pages.push(p);
  }
};
walk(dist);
const urlOf = (p) => `/${relative(dist, p).replace(/index\.html$/, '')}`.replace(/\/+$/, '/') || '/';
const sitemap = new Map(); // path -> xhtml links
for (const n of readdirSync(dist).filter((n) => /^sitemap-.*\.xml$/.test(n) && n !== 'sitemap-index.xml')) {
  for (const m of readFileSync(join(dist, n), 'utf8').matchAll(/<url>(.*?)<\/url>/gs)) {
    const loc = m[1].match(/<loc>([^<]+)<\/loc>/)[1].replace(SK, '');
    const links = [...m[1].matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)].map((x) => `${x[1]} ${x[2]}`).sort();
    sitemap.set(loc, links);
  }
}
const head = new Map(); // path -> {links, noindex, canon}
for (const p of pages) {
  const html = readFileSync(p, 'utf8');
  const url = urlOf(p);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const links = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`).sort();
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  head.set(url, { links, noindex, canon });
}
let withHreflang = 0;
for (const [url, h] of head) {
  if (!h.links.length) continue;
  withHreflang++;
  const self = `${SK}${url}`;
  const by = Object.fromEntries(h.links.map((l) => l.split(' ')));
  if (h.links.length !== 3 || !by['cs-CZ'] || !by['sk-SK'] || !by['x-default']) hard.push(`${url}: needs exactly cs-CZ, sk-SK, x-default (${h.links.join(' | ')})`);
  if (by['sk-SK'] !== self) hard.push(`${url}: sk-SK is not self-referencing (${by['sk-SK']})`);
  if (h.canon !== self) hard.push(`${url}: canonical ${h.canon} differs from the hreflang self URL`);
  if (by['x-default'] !== by['cs-CZ']) hard.push(`${url}: x-default must equal the cs-CZ URL`);
  if (!by['cs-CZ']?.startsWith(`${CS}/`)) hard.push(`${url}: cs-CZ target is not on ${CS}`);
  if (PROD && h.noindex) hard.push(`${url}: hreflang on a noindex page`);
  if (!sitemap.has(url)) hard.push(`${url}: has hreflang but is not in a sitemap`);
}
// sitemap xhtml == head
for (const [url, links] of sitemap) {
  const h = head.get(url);
  if (!h) continue;
  if (JSON.stringify(links) !== JSON.stringify(h.links)) hard.push(`${url}: sitemap xhtml:link entries differ from <head> (${links.length} vs ${h.links.length})`);
  if (PROD && h.noindex) hard.push(`${url}: noindex page is listed in a sitemap`);
}
// reciprocity within this site's data: every pair of the shared map must exist here and point to its cs counterpart
const map = JSON.parse(readFileSync('src/data/hreflang-map.json', 'utf8'));
let pairsHere = 0;
// staging/fixture builds are noindex, so pages carry no hreflang and data-driven pages may be missing: pairs are checked on production builds
for (const [cs, sk] of PROD ? map.pages : []) {
  const h = head.get(sk);
  if (!h) { hard.push(`map pair ${cs} <-> ${sk}: page ${sk} does not exist in this build`); continue; }
  if (PROD && h.noindex) { hard.push(`map pair ${cs} <-> ${sk}: ${sk} is noindex`); continue; }
  if (!h.links.includes(`cs-CZ ${CS}${cs}`)) hard.push(`map pair ${cs} <-> ${sk}: ${sk} does not link to ${cs}`);
  if (!sitemap.has(sk)) hard.push(`map pair ${cs} <-> ${sk}: ${sk} is not in a sitemap`);
  pairsHere++;
}
// each counterpart must be unique (no two sk pages claiming the same cs URL)
const seen = new Map();
for (const [url, h] of head) {
  const cs = h.links.find((l) => l.startsWith('cs-CZ '))?.slice(6);
  if (!cs) continue;
  if (seen.has(cs)) hard.push(`${url} and ${seen.get(cs)} both claim ${cs}`);
  seen.set(cs, url);
}
const live = process.argv.includes('--live');
if (live) {
  const n = Number(process.argv[process.argv.indexOf('--live') + 1]) || 40;
  const sample = [...head].filter(([, h]) => h.links.length).sort(() => Math.random() - 0.5).slice(0, n);
  const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
  for (const [url, h] of sample) {
    const cs = h.links.find((l) => l.startsWith('cs-CZ '))?.slice(6);
    try {
      const r = await fetch(cs, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      const html = await r.text();
      if (r.status !== 200) hard.push(`live ${cs}: HTTP ${r.status}`);
      else if (!html.includes(`hreflang="sk-SK" href="${SK}${url}"`)) hard.push(`live ${cs}: does not link back to ${SK}${url}`);
    } catch (e) {
      hard.push(`live ${cs}: ${e.message}`);
    }
  }
}
console.log(`hreflang-check: ${head.size} pages, ${withHreflang} with hreflang, ${pairsHere}/${map.pages.length} map pairs verified${live ? ', live reciprocity sampled' : ''}`);
if (hard.length) {
  console.error(`HARD (${hard.length}):\n  ${[...new Set(hard)].slice(0, 60).join('\n  ')}`);
  process.exit(1);
}
