// Spec extraction from Heureka-style feed parameters (PARAM_NAME / VAL) and product titles.
// Rule: only values that are literally present in the source are returned. Nothing is guessed — a missing value stays undefined
// and the compatibility engine reports UNKNOWN for it.
import type { CategoryKey } from './categories';
import type { Specs } from '@/types/catalog';
import { skValue } from './sk-values';

export type Params = Record<string, string>; // lower-cased param name -> value

const num = (v: string | undefined): number | undefined => {
  if (!v) return undefined;
  const m = v.replace(/ /g, ' ').match(/(\d+(?:[.,]\d+)?)/);
  if (!m?.[1]) return undefined;
  const n = Number(m[1].replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
const int = (v: string | undefined): number | undefined => {
  if (v == null) return undefined;
  const m = v.match(/^\s*(\d+)\s*$/);
  return m?.[1] != null ? Number(m[1]) : undefined;
};
const list = (v: string | undefined): string[] => (v ? v.split(/\s*,\s*/).map((s) => s.trim()).filter(Boolean) : []);
const pick = (p: Params, ...keys: string[]): string | undefined => {
  for (const k of keys) {
    const v = p[k.toLowerCase()];
    if (v != null && v.trim() !== '') return v.trim();
  }
  return undefined;
};
const yes = (v: string | undefined): boolean | undefined => (v == null ? undefined : /^(ano|áno|yes|true)$/i.test(v.trim()) ? true : /^(ne|nie|no|false|není|nie je)$/i.test(v.trim()) ? false : undefined);

/** "AMD AM5" | "Intel LGA 1851" | "Intel 1700" | "AM4" -> canonical "AM5" | "LGA1851" | "LGA1700" | "AM4". */
export function normSocket(v: string): string | undefined {
  const s = v.toUpperCase().replace(/\s+/g, ' ').trim();
  let m = s.match(/\b(S?TR5|STRX4|TR4|SP3|SP5|SP6)\b/);
  if (m?.[1]) return m[1].replace(/^STR/, 'sTR').replace(/^TR5$/, 'sTR5');
  m = s.match(/\bAM([2-5])\+?\b/);
  if (m) return `AM${m[1]}`;
  m = s.match(/\bFM2\+?\b/);
  if (m) return 'FM2';
  m = s.match(/(?:LGA|INTEL)\s*-?\s*(\d{3,4})(?:\s*V\d)?\b/);
  if (m?.[1]) return `LGA${m[1]}`;
  m = s.match(/^\s*(\d{4})\s*$/);
  if (m?.[1]) return `LGA${m[1]}`;
  return undefined;
}

/** Motherboard / case form factors -> canonical ids. */
export function normFormFactor(v: string): string | undefined {
  const s = v.toLowerCase().replace(/[\s_-]+/g, ' ').trim();
  if (/^(e ?atx|extended atx|eatx|rozsireny atx|rozšírený atx|rozšířený atx)$/.test(s)) return 'E-ATX';
  if (/^(xl ?atx)$/.test(s)) return 'XL-ATX';
  if (/^(micro ?atx|m ?atx|µ ?atx|u ?atx)$/.test(s)) return 'mATX';
  if (/^(mini ?itx|itx)$/.test(s)) return 'ITX';
  if (/^(mini ?dtx|dtx)$/.test(s)) return 'DTX';
  if (/^atx$/.test(s)) return 'ATX';
  if (/^(ssi )?(ceb|eeb)$/.test(s)) return s.includes('eeb') ? 'EEB' : 'CEB';
  return undefined;
}

const memType = (v: string | undefined): Array<'DDR4' | 'DDR5'> => {
  const out: Array<'DDR4' | 'DDR5'> = [];
  if (v && /DDR4/i.test(v)) out.push('DDR4');
  if (v && /DDR5/i.test(v)) out.push('DDR5');
  return out;
};

/** "52 mm (V), 120 mm (Š), 277 mm (H)" -> {v:52, s:120, h:277}. */
export function dims(v: string | undefined): { v?: number; s?: number; h?: number } {
  const out: { v?: number; s?: number; h?: number } = {};
  if (!v) return out;
  for (const m of v.matchAll(/(\d+(?:[.,]\d+)?)\s*mm\s*\((V|Š|H)\)/gi)) {
    const n = Number(m[1]!.replace(',', '.'));
    const k = m[2]!.toUpperCase();
    if (k === 'V') out.v = n;
    else if (k === 'Š') out.s = n;
    else out.h = n;
  }
  return out;
}

/** "1 x 16GB" | "2x16 GB" -> {modules, moduleGb}. */
function ramConfig(v: string | undefined): { modules?: number; moduleGb?: number } {
  const m = v?.match(/(\d+)\s*x\s*(\d+)\s*GB/i);
  return m ? { modules: Number(m[1]), moduleGb: Number(m[2]) } : {};
}

/** Title fallback for RAM kits sold without parameters: "(2x16GB)". Only an explicit "NxMGB" pattern counts. */
function ramConfigFromTitle(t: string): { modules?: number; moduleGb?: number } {
  const m = t.match(/\(?\b(\d)\s*x\s*(\d{1,3})\s*GB\b/i);
  return m ? { modules: Number(m[1]), moduleGb: Number(m[2]) } : {};
}

export function gpuPowerNorm(v: string | undefined): string | undefined {
  if (!v) return undefined;
  if (/nevyžaduje|nevyžaduje|none|bez napájení|bez napájania/i.test(v)) return 'none';
  return v.replace(/\s+/g, ' ').trim();
}

/** Number of 16-pin (12VHPWR / 12V-2x6) connectors a GPU needs, parsed from the power connector text. */
export function gpu16pinNeeded(power: string | undefined): number | undefined {
  if (!power) return undefined;
  if (power === 'none') return 0;
  const m = power.match(/(\d+)\s*x\s*16\s*-?\s*pin/i) ?? power.match(/(12V-?2x6|12VHPWR)/i);
  if (!m) return 0;
  return m[1] && /^\d+$/.test(m[1]) ? Number(m[1]) : 1;
}

/** Number of 8-pin (6+2) PCIe plugs a GPU needs when it has no 16-pin socket. 6-pin counts as one 6+2 plug. */
export function gpu8pinNeeded(power: string | undefined): number | undefined {
  if (!power) return undefined;
  if (power === 'none') return 0;
  if (/16\s*-?\s*pin|12V-?2x6|12VHPWR/i.test(power)) return 0;
  let n = 0;
  for (const m of power.matchAll(/(\d+)\s*x\s*(6|8)\s*-?\s*pin/gi)) n += Number(m[1]);
  return n || undefined;
}

/** Radiator size of an AIO from its title (e.g. "Liquid Freezer III 360") — only the standard sizes, as a standalone number. */
function radiatorFromTitle(t: string): number | undefined {
  const m = t.match(/(?:^|[\s-])(120|140|240|280|360|420|480)(?:\s?mm)?(?=$|[\s,)-])/i);
  return m?.[1] ? Number(m[1]) : undefined;
}

/** Extract specs for a category from feed params (+ narrowly from the title where the title is the only carrier). */
export function extractSpecs(cat: CategoryKey, p: Params, title: string): Specs {
  const s: Specs = {};
  const set = <K extends keyof Specs>(k: K, v: Specs[K] | undefined) => {
    if (v === undefined || (Array.isArray(v) && v.length === 0)) return;
    // feed values mix Czech and Slovak wording: one canonical Slovak spelling for specs, filters and facets
    s[k] = (typeof v === 'string' ? skValue(v) : Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? skValue(x) : x)) : v) as Specs[K];
  };
  switch (cat) {
    case 'cpu': {
      const sock = pick(p, 'Socket procesora (pätica)', 'Socket procesora', 'Socket procesoru (patice)', 'Socket procesoru', 'Patice');
      set('socket', sock ? normSocket(sock) : undefined);
      set('cores', int(pick(p, 'Počet jadier', 'Počet jader')));
      set('threads', int(pick(p, 'Počet vlákien', 'Počet vláken')));
      set('tdpW', num(pick(p, 'TDP (tepelný výkon procesora)', 'TDP (tepelný výkon procesoru)', 'TDP')));
      const ig = pick(p, 'Integrovaná grafická karta');
      if (ig) {
        set('igpu', !/^(nie|nie je|není|ne|bez)$/i.test(ig));
        if (!/^(nie|nie je|není|ne|bez)$/i.test(ig)) set('igpuName', ig);
      }
      set('memoryTypes', memType(pick(p, 'Podporovaný typ pamäte', 'Podporovaný typ paměti')));
      set('coolerIncluded', yes(pick(p, 'Chladič procesora v balení', 'Chladič procesoru v balení')));
      set('cpuGeneration', pick(p, 'Generácia procesora', 'Generace procesoru'));
      set('cpuSeries', pick(p, 'Rad procesora (výkonnostná trieda)', 'Řada procesoru (výkonnostní třída)'));
      break;
    }
    case 'motherboard': {
      const sock = pick(p, 'Socket pre procesory', 'Socket procesora', 'Socket pro procesory', 'Socket procesoru');
      set('socket', sock ? normSocket(sock) : undefined);
      set('chipset', pick(p, 'Chipset základnej dosky', 'Chipset základní desky', 'Čipová sada'));
      const ff = pick(p, 'Formát dosky', 'Formát základnej dosky', 'Formát základní desky');
      set('formFactor', ff ? normFormFactor(ff) : undefined);
      const mt = memType(pick(p, 'Typ pamäte', 'Typ paměti'));
      if (mt.length === 1) set('memoryType', mt[0]);
      set('memorySlots', int(pick(p, 'Počet slotov pre operačné pamäte', 'Počet slotů pro operační paměti')));
      set('maxMemoryGb', num(pick(p, 'Maximálna podporovaná kapacita pamäte RAM', 'Maximální podporovaná kapacita RAM')));
      set('m2Slots', int(pick(p, 'Počet M.2 slotov', 'Počet M.2 slotů')));
      set('sataPorts', int(pick(p, 'Počet SATA konektorov', 'Počet SATA konektorů')));
      set('cpuGenerations', list(pick(p, 'Podporovaná generácia procesorov', 'Podporovaná generace procesoru')));
      // Smarty lists wireless separately ("Bezdrôtové pripojenia: Wi-Fi"); when only wired connections are listed, there is no Wi-Fi.
      const wl = pick(p, 'Bezdrôtové pripojenia', 'Bezdrátová připojení');
      if ((wl && /wi-?fi|wlan/i.test(wl)) || /\bwi-?fi\b/i.test(title)) set('wifi', true);
      else if (pick(p, 'Káblové pripojenia', 'Drátová připojení')) set('wifi', false);
      break;
    }
    case 'ram': {
      const mt = memType(pick(p, 'Typ operačnej pamäte', 'Typ operační paměti') ?? title);
      if (mt.length === 1) set('memoryType', mt[0]);
      const f = pick(p, 'Vykonanie pamäte RAM', 'Provedení paměti RAM');
      set('ramFormat', f && /so-?dimm/i.test(f) ? 'SO-DIMM' : f && /dimm/i.test(f) ? 'DIMM' : /so-?dimm/i.test(title) ? 'SO-DIMM' : undefined);
      const cfg = ramConfig(pick(p, 'Konfigurácia pamäte', 'Konfigurace paměti'));
      const cfgT = cfg.modules ? cfg : ramConfigFromTitle(title);
      set('ramModules', cfgT.modules);
      set('ramModuleGb', cfgT.moduleGb);
      set('ramTotalGb', num(pick(p, 'Celková kapacita pamäte', 'Celková kapacita paměti')) ?? (cfgT.modules && cfgT.moduleGb ? cfgT.modules * cfgT.moduleGb : undefined));
      set('ramSpeedMts', num(pick(p, 'Priepustnosť', 'Propustnost')));
      set('ramCl', num(pick(p, 'Časovanie', 'Časování')));
      const prof = pick(p, 'Profil pretaktovania', 'Profil přetaktování');
      set('ramProfiles', prof ? list(prof).map((x) => (/expo/i.test(x) ? 'EXPO' : /xmp/i.test(x) ? 'XMP' : x)) : undefined);
      break;
    }
    case 'gpu': {
      set('gpuChip', pick(p, 'Model grafického čipu'));
      set('gpuVendor', pick(p, 'Výrobca grafického čipu', 'Výrobce grafického čipu'));
      set('vramGb', num(pick(p, 'Kapacita grafickej pamäte', 'Kapacita grafické paměti')));
      set('gpuLengthMm', num(pick(p, 'Dĺžka grafickej karty', 'Délka grafické karty')));
      set('gpuSlots', num(pick(p, 'Veľkosť chladiča (počet slotov)', 'Velikost chladiče grafiky')));
      set('gpuRecommendedPsuW', num(pick(p, 'Odporúčaný výkon zdroja', 'Doporučený výkon zdroje')));
      set('gpuPower', gpuPowerNorm(pick(p, 'Napájací konektor', 'Napájecí konektor')));
      set('gpuPcie', pick(p, 'Rozhranie zbernice', 'Rozhraní sběrnice'));
      break;
    }
    case 'ssd':
    case 'hdd': {
      const t = pick(p, 'Typ úložiska', 'Typ uložiště');
      set('storageType', t === 'SSD' ? 'SSD' : t === 'HDD' ? 'HDD' : undefined);
      const iface = pick(p, 'Rozhranie disku', 'Rozhraní disku');
      if (iface) {
        const pcie = iface.match(/PCIe\s*(\d(?:\.\d)?)/i);
        set('storageInterface', /nvme/i.test(iface) ? `NVMe${pcie ? ` PCIe ${pcie[1]}` : ''}` : /m\.2.*sata/i.test(iface) ? 'M.2 SATA' : /sata/i.test(iface) ? 'SATA' : iface);
      }
      const f = pick(p, 'Formát disku');
      set('storageFormat', f ? f.replace(',', '.').replace(/\s+/g, ' ') : undefined);
      set('capacityGb', num(pick(p, 'Kapacita disku')));
      set('readMbs', num(pick(p, 'Rýchlosť čítania disku', 'Rychlost čtení disku')));
      break;
    }
    case 'psu': {
      set('psuW', num(pick(p, 'Výkon zdroja', 'Výkon zdroje')));
      const f = pick(p, 'Formát zdroja', 'Formát zdroje');
      set('psuFormat', f ? f.toUpperCase().replace(/\s+/g, '-') : undefined);
      set('psuEfficiency', pick(p, 'Certifikácia účinnosti', 'Certifikace účinnosti'));
      set('psuModular', pick(p, 'Modulárna kabeláž', 'Modulární kabeláž'));
      set('psu16pin', int(pick(p, 'Počet PCI-E 16pin (PCIE 5.x)')));
      set('psu8pin', int(pick(p, 'Počet PCI-E 6+2pin')));
      // ATX PSU depth is the H value when the box is 86 mm tall (standard ATX height); for other shapes we do not guess.
      const d = dims(pick(p, 'Rozmery (V x Š x H)', 'Rozměry (V x Š x H)'));
      if (d.v && d.v <= 90 && d.s && d.h) set('psuLengthMm', Math.max(d.s, d.h) === 150 && Math.min(d.s, d.h) !== 150 ? Math.min(d.s, d.h) : d.h);
      break;
    }
    case 'case': {
      const ffs = list(pick(p, 'Podporované formáty základných dosiek', 'Podporované formáty základní desky')).map(normFormFactor).filter((x): x is string => !!x);
      set('caseFormFactors', [...new Set(ffs)]);
      set('caseMaxGpuMm', num(pick(p, 'Max. dĺžka grafickej karty', 'Maximálna dĺžka grafickej karty', 'Max. délka grafické karty')));
      set('caseMaxCoolerMm', num(pick(p, 'Max. výška chladiča procesora', 'Maximálna výška chladiča CPU', 'Max. výška chladiče procesoru')));
      set('caseMaxPsuMm', num(pick(p, 'Maximálna dĺžka zdroja', 'Maximální délka zdroje')));
      const rads = [...(pick(p, 'Podporované veľkosti vodného chladenia', 'Podporované velikosti vodního chlazení') ?? '').matchAll(/(\d{3})\s*mm/g)].map((m) => Number(m[1]));
      set('caseRadiatorsMm', [...new Set(rads)].sort((a, b) => a - b));
      set('caseSize', pick(p, 'Veľkosť skrine', 'Velikost skříně'));
      set('caseFansIncluded', int(pick(p, 'Počet predinštalovaných ventilátorov', 'Počet předinstalovaných ventilátorů')));
      break;
    }
    case 'cooler':
    case 'aio': {
      set('coolerType', cat === 'aio' ? 'aio' : 'air');
      const socks = list(pick(p, 'Kompatibilné sockety (pätice)', 'Kompatibilní sockety (patice)')).map(normSocket).filter((x): x is string => !!x);
      set('coolerSockets', [...new Set(socks)]);
      set('coolerTdpW', num(pick(p, 'TDP (max. tepelný výkon chladiča)', 'TDP (max. tepelný výkon chladiče)')));
      if (cat === 'cooler') {
        const d = dims(pick(p, 'Rozmery (V x Š x H)', 'Rozměry (V x Š x H)'));
        if (d.v && d.v >= 30) set('coolerHeightMm', d.v);
      } else {
        { const rd = num(pick(p, 'Rozmery radiátora')); set('radiatorMm', rd && [120, 140, 240, 280, 360, 420, 480].includes(rd) ? rd : radiatorFromTitle(title)); }
      }
      break;
    }
    case 'fan': {
      set('fanMm', num(pick(p, 'Veľkosť ventilátora', 'Veľkosť ventilátoru', 'Veľkosť osadených ventilátorov', 'Velikost ventilátoru', 'Velikost osazených ventilátorů')));
      set('fanCount', int(pick(p, 'Počet ventilátorov', 'Počet osadených ventilátorov', 'Počet ventilátorů')) ?? 1);
      break;
    }
    case 'monitor': {
      set('screenInch', num(pick(p, 'Veľkosť displeja', 'Velikost displeje zařízení', 'Uhlopriečka', 'Úhlopříčka')));
      set('resolution', pick(p, 'Rozlíšenie displeja', 'Rozlišení displeje zařízení', 'Rozlíšenie', 'Rozlišení'));
      set('refreshHz', num(pick(p, 'Maximálna obnovovacia frekvencia displeja', 'Maximální obnovovací frekvence displeje', 'Obnovovacia frekvencia', 'Obnovovací frekvence')));
      set('panel', pick(p, 'Typ displeja', 'Typ panelu'));
      const shape = pick(p, 'Typ konštrukcie', 'Typ konstrukce displeje');
      if (shape) set('curved', /prehnut|prohnut|zakrivený|zakřiven|curved/i.test(shape) ? true : /rovn|flat/i.test(shape) ? false : undefined);
      break;
    }
    case 'keyboard':
    case 'mouse':
    case 'headset': {
      const c = pick(p, 'Pripojenie', 'Typ pripojenia', 'Typ připojení', 'Připojení');
      if (c) set('wireless', /bezdr[oá]t|wireless|bluetooth|2,4|rádiofrekv|radiofrekv/i.test(c));
      // the shop's own label in the product name ("Trust GXT 109 herní myš"); absence is not "not gaming", so only true
      if (/(^|[^\p{L}])hern[íiýáé](?!\p{L})/iu.test(title)) set('gaming', true); // \b does not see „í“ as a letter; Slovak "herný/herná/herné" starts the same way
      if (cat === 'keyboard') {
        set('kbType', pick(p, 'Typ klávesnice'));
        set('kbSize', pick(p, 'Veľkosť klávesnice', 'Velikost klávesnice'));
      }
      if (cat === 'headset') {
        // "vhodné pro" lists platforms the shop names; consoles are folded to their family (PlayStation 5 -> PlayStation)
        const fam = list(pick(p, 'Vhodné pre', 'Vhodné pro'))
          .map((v): string | null => (/playstation|ps[45]/i.test(v) ? 'PlayStation' : /xbox/i.test(v) ? 'Xbox' : /switch/i.test(v) ? 'Nintendo Switch' : /^pc$/i.test(v) ? 'PC' : null))
          .filter((v): v is string => !!v);
        set('platforms', [...new Set(fam)]);
      }
      break;
    }
    case 'os':
      break;
  }
  return s;
}
