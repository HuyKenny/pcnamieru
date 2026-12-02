# SEO

- Static HTML for every indexable page; canonical = self; `staging` and fixture builds are `noindex` and robots `Disallow: /`.
- Sitemaps: `/sitemap-index.xml` → `sitemap-pages`, `sitemap-kategorie`, `sitemap-poradna`, `sitemap-produkty-N` (5 000 URLs each). Only indexable URLs with real offers.
- JSON-LD: Organization, WebSite, BreadcrumbList, Product + Offer/AggregateOffer (real prices, availability only when "skladem"), ItemList (categories, facets, builds), Article. Never ratings/reviews.
- Facets (`src/lib/catalog/facets.ts`): single-attribute pages only (socket, VRAM, chip, chipset, form factor, DDR, capacity, wattage, refresh rate, size), generated from 6 products, indexable from 10, never shadowing a product URL. Filter combinations live in the URL hash — no crawlable parameters.
- Titles: "<name> od <price>" for products, "<category> – srovnání cen od <price>" for listings.
- Internal links: category → facets, product → compatible parts, alternatives, its facets; footer → categories/tools/methodology.
- Gate: `scripts/validation/seo-audit.mjs` (HARD: one h1, title, description, self canonical, og:image:alt, no noindex URL in a sitemap, sitemap coverage, broken links; WARN: title > 60, description outside 120-160, duplicate titles) and `scripts/validation/hreflang-check.mjs` (see below). Both run in ci.yml and build.yml.
- Title: the ` | PCnamieru` suffix is dropped when it would exceed 60 characters. Home: "PC na mieru: konfigurátor a porovnanie cien".
- Open Graph/Twitter: og:image:alt, twitter:title/description/image(/alt), og:type product for products, article:published_time/modified_time (poradna; slovnik only modified) via `layouts/Page.astro` props `published`/`modified`.
- Schema: Organization has `contactPoint` (SITE.email); no `sameAs` (no real profiles) and no WebSite `SearchAction` (search is client-side over /data/search.json, there is no search URL). Product offers carry `priceValidUntil` (last import + 7 days) and `shippingDetails` only when the feed gives shipping (it currently does not).
- `/llms.txt` is generated from SITE, categories and the newest poradna articles. Sitemap `lastmod`: catalog import date for data pages, `CONTENT_UPDATED` (src/lib/site.ts) for hand-written pages.
- Noindex thresholds (2. 12. 2026): categories need >= 5 products with offers (all 15 have >= 45), facets >= 10 (19 of the generated facets are noindex, 6-9 products each, all excluded from sitemaps), products without offers are noindex (0 now).
- To do after production launch: GSC + Bing verification (`scripts/pcnamieru/gsc-setup.py` in the workspace), sitemap submission, IndexNow.

## hreflang cs-CZ (slozpc.cz) <-> sk-SK (pcnamieru.sk)

- Rule (identical on both sites): `x-default` = the cs-CZ URL; hreflang only on indexable pages with a **verified counterpart**; every such page emits self + counterpart + x-default in `<head>` (`layouts/Base.astro`, default `alternatesFor(canonical path)`, override with the `alternates` prop) and as `xhtml:link` in the sitemaps (same function). No counterpart = no hreflang, none on noindex pages.
- Source of truth `src/data/hreflang-map.json` (byte-identical file on both sites): `pages` = exact `[cs, sk]` pairs (static pages, renamed slugs, poradna 32, slovnik 15, presets incl. budget `herne-pc-do-N-eur` = `herni-pc-do-(N*25)`, hotove-pc, GPU comparison pages, renamed facets), `prefixes` = category/facet path renames (cs prefix -> sk prefix) used to normalise facet keys.
- Products and other facet pages are paired at build time: each site publishes `/data/hreflang-index.json` (`{productId: path, "u:<cs-normalised facet path>": path}`; product id = sha1("ean:<EAN>")[:10], identical on both sites; only indexable items). `scripts/generation/hreflang-remote.ts` (run by `npm run build`) fetches the other site's file (browser UA, 20 s) into `src/data/gen/hreflang-remote.json`; any failure = no product/facet hreflang, the build never fails. A pair is emitted only if the id/key exists in both indexes, so both sites apply the same rule and stay reciprocal.
- **Two-pass first rollout**: slozpc.cz does not publish the index yet, so the first sk build emits hreflang only for the static pairs. After slozpc deploys the same code and publishes its index, rebuild pcnamieru.sk (pass 2, it now finds the cs index), and rebuild slozpc.cz (it finds the sk index). Until both ran, products are simply without hreflang (never one-sided for static pairs: both sides read the same JSON).
- Regenerate the map after slugs/presets change: build both sites, then `npm run hreflang-map` (compares `dist/sitemap-*.xml` with the live slozpc sitemaps, fails on unmatched poradna/slovnik/category/redirect pairs; `--live-dir <dir>` uses saved copies). Copy the resulting JSON verbatim into slozpc.
- Check: `node scripts/validation/hreflang-check.mjs dist` (3 links, self-reference = canonical, x-default = cs, head == sitemap, map pairs present and indexable, unique targets); `--live [N]` additionally fetches N counterparts on slozpc.cz and requires the back-link (run it after pass 2).

## Keyword map (Ahrefs SK, 2. 12. 2026; KD 0-2, top-10 contains DR 3-6 sites)

| Page | Head term (monthly SK volume) | Secondary |
| --- | --- | --- |
| `/komponenty/` | pc komponenty (150) | komponenty pc 70, počítačové komponenty 30 |
| `/konfigurator/` | pc konfigurator (50), pc konfigurátor (20) | konfigurátor pc 10, zostaviť / poskladaj si pc 30 |
| `/komponenty/monitory/` | monitor (4 800) | herný monitor 250 |
| `/komponenty/ssd-disky/` | ssd disk (1 600) | |
| `/komponenty/graficke-karty/` | grafické karty (200) | rtx 4060 700 (chip hub `/geforce-rtx-4060/`) |
| `/komponenty/procesory/` | procesor (600) | procesory 50, ryzen 5 7600 150 (facet) |
| `/komponenty/hdd-disky/` | pevný disk (300) | |
| `/komponenty/sluchadla/` | herné slúchadlá (200) | |
| `/komponenty/mysi/` | herná myš (150) | |
| `/komponenty/klavesnice/` | herná klávesnica (150) | |
| `/komponenty/chladice-procesora/` | chladič na procesor (80) | |
| `/komponenty/operacne-pamate/` | operačná pamäť (70) | ram pamäť 50 |
| `/komponenty/pocitacove-zdroje/` | zdroj do pc (50) | |
| `/komponenty/pc-skrine/` | pc skriňa (30) | |
| `/komponenty/zakladne-dosky/` | základné dosky (30) | |
| `/herne-pc/`, `/zostavy/` | herná pc zostava (100+50), pc zostava (80) | |

Wording lives in `src/lib/catalog/categoryGuide.ts` (`CATEGORY_SEO`: title, H1, description template, FAQ; `CATEGORY_GUIDE`: the server-rendered buying guide above the product list). Nav/footer/breadcrumb label for `/komponenty/` is "PC komponenty".
