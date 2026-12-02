// Display normalisation of feed VALUES. The Smarty.sk feed mixes Slovak and Czech wording ("Uzavřená" next to "Uzavretá"), so
// the same value would show up twice in specs, filters and facets. Everything shown to users goes through skValue():
// 1) whole-value / phrase rules for values that are not a simple word swap, 2) a word dictionary Czech -> Slovak
// (case preserving), 3) a few unit rules. Values that are already Slovak, codes, model names and numbers pass unchanged.
// The feed itself is never edited; apply this where specs/params are produced (params.ts, scripts/generation/catalog.ts).

/** Phrase rules, matched case-insensitively on the whole value or inside it (first character case is kept). */
const PHRASES: Array<[RegExp, string]> = [
  [/^herní střed$/i, 'Herná stredná trieda'],
  [/^herní základ$/i, 'Herná základná trieda'],
  [/^herní špička$/i, 'Herná špička'],
  [/^světle fialová$/i, 'Svetlofialová'],
  [/^šeříkovo modrá$/i, 'Orgovánovo modrá'],
  [/^jedna barva$/i, 'Jedna farba'],
  [/^bez podsvícení$/i, 'Bez podsvietenia'],
  [/^mezinárodní angličtina$/i, 'Medzinárodná angličtina'],
  [/^přes uši$/i, 'Cez uši'],
  [/^kolem uší$/i, 'Okolo uší'],
  [/^na kabelu$/i, 'Na kábli'],
  [/^monitor se stojanem\b/i, 'Monitor so stojanom'],
  [/^(plně|plne) \(full-modular\)$/i, 'Plne (Full-modular)'],
  [/^(částečně|čiastočne) \(semi-modular\)$/i, 'Čiastočne (Semi-modular)'],
  [/^kompaktní tkl\b/i, 'Kompaktný TKL'],
  [/^kompaktná tkl\b/i, 'Kompaktný TKL'],
  [/^kompaktní standard\b/i, 'Kompaktný štandard'],
  [/^(standard|štandardný) \(/i, 'Štandard ('],
  [/^kompaktní \(/i, 'Kompaktný ('],
  [/^(\d{5,}) (milionů|milióna) hodin$/i, '$1 hodín'], // feed bug: "1750000 milionů hodin" is already the full number
  [/^1 (milionů|milióna) hodin$/i, '1 milión hodín'],
  [/^2 (milionů|milióna) hodin$/i, '2 milióny hodín'],
  [/^(\d+,\d+) milionů hodin$/i, '$1 milióna hodín'],
  [/^(herný|herní) stred$/i, 'Herná stredná trieda'],
  [/^herný základ(ná trieda)?$/i, 'Herná základná trieda'],
  [/^jednoradový$/i, 'Jednoriadkový'],
  [/^ano$/i, 'Áno'],
  [/^mini veža$/i, 'Mini Tower'],
  // 80 PLUS spelled "Bronz" in the feed, "Bronze" is the certification name
  [/^80 plus bronz$/i, '80 PLUS Bronze'],
  [/^(stredná veža|middle tower)$/i, 'Mid Tower'],
];

/** Word dictionary, lower case Czech -> Slovak. Unknown words are left alone. */
const WORDS: Record<string, string> = {
  bezdrátové: 'bezdrôtové', bezdrátový: 'bezdrôtový', bezdrátová: 'bezdrôtová', bezdrátu: 'bezdrôtovo',
  drátové: 'drôtové', drátový: 'drôtový', drátová: 'drôtová',
  uzavřená: 'uzavretá', uzavřené: 'uzavreté', uzavřený: 'uzavretý',
  otevřená: 'otvorená', otevřené: 'otvorené', otevřený: 'otvorený',
  jednořádkový: 'jednoriadkový', dvouřádkový: 'dvojriadkový', úzký: 'úzky',
  směrové: 'smerové', všesměrové: 'všesmerové', snímání: 'snímanie', snímaní: 'snímanie',
  sklápěcí: 'sklápací', vysouvací: 'vysúvací', odnímatelný: 'odnímateľný',
  ruměná: 'ružovkastá', šeříková: 'orgovánová', šeříkovo: 'orgovánovo', šeřík: 'orgován',
  světle: 'svetlo', svetle: 'svetlo', břidlicově: 'bridlicovo', fialovorůžová: 'fialovoružová',
  kancelářská: 'kancelárska', kancelářský: 'kancelársky', profesionální: 'profesionálna',
  herní: 'herný', náhlavní: 'náhlavné',
  aktivní: 'aktívne', pasivní: 'pasívne', interní: 'interný', externí: 'externý',
  kompaktní: 'kompaktný', vertikální: 'vertikálny', horizontální: 'horizontálny', prohnutý: 'prehnutý',
  dlouhý: 'dlhý', krátký: 'krátky', levý: 'ľavý', pravý: 'pravý',
  jednobarevné: 'jednofarebné', barva: 'farba', barevné: 'farebné',
  kabel: 'kábel', kabelu: 'kábla', kabely: 'káble', kabeláž: 'kabeláž', napájecí: 'napájací',
  příručka: 'príručka', návod: 'návod', záruční: 'záručný', broužura: 'brožúra', prožura: 'brožúra', brožura: 'brožúra',
  stojanem: 'stojanom', hodin: 'hodín', milionů: 'miliónov', nitů: 'nitov',
  není: 'nie je', plně: 'plne', plný: 'plný', částečně: 'čiastočne',
  ocel: 'oceľ', dřevo: 'drevo', sklo: 'sklo', přes: 'cez', kolem: 'okolo',
  bílá: 'biela', černá: 'čierna', šedá: 'sivá', žlutá: 'žltá', zelená: 'zelená', růžová: 'ružová', fialová: 'fialová',
  stříbrná: 'strieborná', hnědá: 'hnedá', oranžová: 'oranžová', průhledná: 'priehľadná',
  střed: 'stredná trieda', špička: 'špička', základ: 'základná trieda',
  podsvícení: 'podsvietenie', rozlišení: 'rozlíšenie', nastavitelný: 'nastaviteľný', nastavitelná: 'nastaviteľná',
  také: 'tiež', nebo: 'alebo', jsou: 'sú', který: 'ktorý', když: 'keď', jako: 'ako', pro: 'pre', bez: 'bez',
  ano: 'áno', ne: 'nie', ještě: 'ešte', jen: 'iba', nejsou: 'nie sú',
  mezinárodní: 'medzinárodná', angličtina: 'angličtina', čeština: 'čeština',
  mikrofonem: 'mikrofónom', sluchátka: 'slúchadlá', sluchátek: 'slúchadiel', myš: 'myš', klávesnice: 'klávesnica',
  se: 'so',
};
// 'se' / 'pro' / 'ano' / 'ne' / 'nebo' are only swapped inside multi-word texts, never as a whole one-word value
const AMBIGUOUS = new Set(['se', 'ne', 'ano', 'bez', 'pro', 'nebo']);

const matchCase = (src: string, out: string): string =>
  src.length > 1 && src === src.toUpperCase() ? out.toUpperCase() : src[0] !== src[0]!.toLowerCase() ? out[0]!.toUpperCase() + out.slice(1) : out;

const CZ_CHARS = /[řěůŘĚŮ]/;
const WORD_RE = /[\p{L}]+/gu;

/** Czech -> Slovak for one displayed value. Idempotent; returns the input unchanged when nothing Czech is found. */
export function skValue(v: string): string {
  if (!v) return v;
  const t = v.trim();
  let cur = t;
  for (const [re, to] of PHRASES) if (re.test(cur)) { cur = cur.replace(re, to); break; }
  cur = cur.replace(/záruční (broužura|prožura|brožura)/gi, 'záručná brožúra');
  const single = !/\s/.test(cur);
  const out = cur.replace(WORD_RE, (w) => {
    const k = w.toLowerCase();
    const to = WORDS[k];
    if (!to || to === k) return w;
    if (single && AMBIGUOUS.has(k)) return w;
    return matchCase(w, to);
  });
  return out;
}

/** True when a text still contains letters that exist only in Czech. */
export const hasCzechLetters = (s: string): boolean => CZ_CHARS.test(s);
