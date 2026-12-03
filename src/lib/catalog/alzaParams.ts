// Alza.sk products carry no PARAM fields. Two sources of real values remain:
//   1. the product category path (socket, chipset, GPU chip, memory generation are branches of Alza's own tree), and
//   2. the label/value block at the end of the description intro ("27"Uhlopriečka2 560 × 1 440 (Quad HD)RozlíšenieVATyp displeja"),
//      where every value is glued in front of its label.
// Both are turned into the Smarty-style parameter names that `extractSpecs` already reads, so classification, plausibility,
// compatibility and filters work unchanged. Only values literally present in the source are returned; anything unclear is dropped.
import { normFormFactor, type Params } from './params';

const NBSP = / /g;
const clean = (s: string) => s.replace(NBSP, ' ').replace(/\s+/g, ' ').replace(/^[:;,.\-–\s]+/, '').trim();
const digits = (s: string) => Number(s.replace(/[\s.](?=\d{3}(?:\D|$))/g, '').replace(',', '.'));

export type AlzaClass = { leaf: string; extra: Params };

/** Alza category path → the Smarty-style leaf the shared classifier knows (+ params implied by the branch). */
export function alzaClass(path: string): AlzaClass | null {
  const s = path.split(/\s*\|\s*/).map((x) => x.trim());
  if (s[0] !== 'Počítače a notebooky') return null;
  if (s[1] === 'Monitory') return s.length === 2 ? { leaf: 'Monitory', extra: {} } : null;
  if (s[1] !== 'Komponenty') return null;
  const [, , a, b, c] = s;
  if (/Príslušenstvo|Pre server|Pre notebook/.test(s.slice(2).join('|'))) return null;
  switch (a) {
    case 'Procesory':
      return { leaf: 'Procesory', extra: {} };
    case 'Základné dosky':
      return { leaf: 'Základné dosky', extra: {} };
    case 'Grafické karty':
      return { leaf: 'Grafické karty', extra: {} };
    case 'Pamäte RAM':
      return { leaf: 'Operačné pamäte', extra: b && /^DDR\d$/.test(b) ? { 'typ operačnej pamäte': b } : {} };
    case 'Skrinky a zdroje':
      if (b === 'Zdroje') return { leaf: 'Zdroje', extra: {} };
      return null; // cases carry no spec block in Alza's description: nothing reliable to filter by

    case 'Chladenie':
      if (b === 'Vodné' && c === 'Kompletné sety') return { leaf: 'Chladiče', extra: { 'typ chladiča procesora': 'Vodný' } };
      if (b === 'Do PC skriniek') return { leaf: 'Ventilátory', extra: {} };
      return null;
    case 'Disky a SSD':
      if (!b) return { leaf: 'SSD disky', extra: { 'typ úložiska': 'SSD' } };
      if (b === 'Interné' && c === 'HDD') return { leaf: 'Pevné disky', extra: { 'typ úložiska': 'HDD' } };
      return null;
    default:
      return null;
  }
}

/** Value readers: take the glued text before a label (already cut to the value's neighbourhood) and return a clean value. */
type Reader = (raw: string) => string | undefined;
const tail = (re: RegExp): Reader => (raw) => {
  const m = clean(raw).match(re);
  return m ? clean(m[1] ?? m[0]) : undefined;
};
const capacity: Reader = (raw) => {
  const m = clean(raw).match(/(\d+(?: ?\d{3})*(?:[.,]\d+)?)\s*(TB|GB)\s*$/i);
  if (!m?.[1]) return undefined;
  const n = digits(m[1]) * (m[2]!.toUpperCase() === 'TB' ? 1000 : 1);
  return Number.isFinite(n) && n > 0 ? `${Math.round(n)} GB` : undefined;
};
const word: Reader = (raw) => {
  const v = clean(raw);
  return v && v.length <= 40 && v.split(' ').length <= 5 ? v : undefined;
};

interface Label {
  label: string;
  param: string;
  read: Reader;
}

const ignore: Reader = () => undefined;
const LABELS: Label[] = [
  // labels we do not use but that must still end the previous value ("…L2/L3" glued to "148 W" gave a 3148 W TDP)
  { label: 'Veľkosť cache L2/L3', param: '_cache', read: ignore },
  { label: 'Veľkosť cache (L2 a L3)', param: '_cache', read: ignore },
  { label: 'Taktovacia frekvencia', param: '_clock', read: ignore },
  { label: 'Životnosť disku', param: '_tbw', read: ignore },
  { label: 'Odozva', param: '_resp', read: ignore },
  { label: 'Hlučnosť', param: '_noise', read: ignore },
  // storage
  { label: 'Kapacita disku', param: 'kapacita disku', read: capacity },
  { label: 'Kapacita', param: 'kapacita disku', read: capacity },
  { label: 'Typ disku', param: 'typ úložiska', read: tail(/\b(SSD|HDD)\s*$/i) },
  { label: 'Typ úložiska', param: 'typ úložiska', read: tail(/\b(SSD|HDD)\s*$/i) },
  { label: 'Rozhranie', param: 'rozhranie disku', read: word },
  { label: 'Formát', param: 'formát', read: word },
  { label: 'Rýchlosť čítania / zápisu', param: 'rýchlosť čítania disku', read: tail(/(\d[\d ]*)\s*\/\s*\d[\d ]*\s*MB\/s\s*$/i) },
  { label: 'Rýchlosť čítania/zápisu', param: 'rýchlosť čítania disku', read: tail(/(\d[\d ]*)\s*\/\s*\d[\d ]*\s*MB\/s\s*$/i) },
  { label: 'Rýchlosť čítania', param: 'rýchlosť čítania disku', read: tail(/(\d[\d ]*)\s*MB\/s\s*$/i) },
  // motherboard / cpu
  { label: 'Čipset', param: 'chipset základnej dosky', read: word },
  { label: 'Socket', param: 'socket', read: word },
  { label: 'Typ pamäte', param: 'typ pamäte', read: tail(/(DDR\d)\s*$/i) },
  { label: 'Počet slotov RAM', param: 'počet slotov pre operačné pamäte', read: tail(/(\d+)\s*[×x]\s*$/i) },
  { label: 'Počet jadier + počet vlákien', param: 'jadra/vlákna', read: tail(/(\d+\s*\/\s*\d+)\s*$/) },
  { label: 'Tepelný výkon', param: 'tdp', read: tail(/(\d+)\s*W\s*$/i) },
  // memory modules
  { label: 'Kapacita pamäte', param: 'konfigurácia pamäte', read: tail(/((?:\d+\s*[×x]\s*)?\d+\s*GB)\s*$/i) },
  { label: 'Latencia', param: 'časovanie', read: tail(/(CL\d+)\s*$/i) },
  { label: 'Určenie', param: 'určenie', read: word },
  // graphics
  { label: 'Operačná pamäť', param: 'operačná pamäť gpu', read: tail(/(\d+)\s*GB\s*$/i) },
  { label: 'Rozhranie zbernice', param: 'rozhranie zbernice', read: tail(/(PCIe\s*\d(?:\.\d)?\s*x\s*\d+)\s*$/i) },
  { label: 'Prídavné napájanie', param: 'napájací konektor', read: word },
  { label: 'Odporúčaný výkon zdroja', param: 'odporúčaný výkon zdroja', read: tail(/(\d+)\s*W\s*$/i) },
  // psu
  { label: 'Výkon', param: 'výkon zdroja', read: tail(/(\d+)\s*W\s*$/i) },
  { label: 'Certifikácia', param: 'certifikácia účinnosti', read: tail(/(80 ?PLUS(?: \w+)?)\s*$/i) },
  { label: 'Modularita', param: 'modulárna kabeláž', read: word },
  // monitor
  { label: 'Uhlopriečka', param: 'uhlopriečka', read: tail(/(\d{2}(?:[.,]\d)?)\s*(?:"|''|-?palcov)/i) },
  { label: 'Rozlíšenie', param: 'rozlíšenie displeja', read: tail(/(\d[\d ]{2,5}\s*[×x]\s*\d[\d ]{2,5})(?:\s*px)?(\s*\([^)]*\))?\s*$/i) },
  { label: 'Typ displeja', param: 'typ displeja', read: tail(/\b(IPS|VA|TN|OLED|QD-OLED|Mini ?LED|PLS|Nano ?IPS)\b(?: panel)?\s*$/i) },
  { label: 'Obnovovacia frekvencia', param: 'maximálna obnovovacia frekvencia displeja', read: tail(/(\d{2,3})\s*Hz\s*$/i) },
];
const LABEL_RE = new RegExp(`(${[...LABELS].sort((a, b) => b.label.length - a.label.length).map((l) => l.label.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|')})`, 'g');
const BY_LABEL = new Map(LABELS.map((l) => [l.label, l]));

/** The last cluster of labels near the end of the intro. Returns label → raw text in front of it. */
export function labelPairs(text: string): Array<[string, string]> {
  const cut = text.indexOf('Kľúčov');
  const zone = cut > 0 ? text.slice(0, cut) : text;
  const hits = [...zone.matchAll(LABEL_RE)].map((m) => ({ label: m[1]!, start: m.index!, end: m.index! + m[1]!.length }));
  if (!hits.length) return [];
  // keep the last run in which the values between labels are short (a block, not prose)
  let from = hits.length - 1;
  while (from > 0 && hits[from]!.start - hits[from - 1]!.end <= 60) from--;
  const run = hits.slice(from);
  // a label in prose (capitalised after a full stop) is not the start of a block when only one hit and long gap before it
  const out: Array<[string, string]> = [];
  run.forEach((h, i) => {
    let raw = zone.slice(i === 0 ? Math.max(0, h.start - 60) : run[i - 1]!.end, h.start);
    if (i === 0) raw = raw.split(/[.!?]\s+(?=\S)/).pop() ?? raw;
    out.push([h.label, raw]);
  });
  return out;
}

const SOCKET_PATH = /^Socket\s+(.+)$/i;
const CHIPSET_BRANDS = /^(?:AMD|Intel)$/;

/** Smarty-style parameters (lower-cased names) for one Alza product. */
export function alzaParams(path: string, title: string, text: string): Params {
  const cls = alzaClass(path);
  if (!cls) return {};
  const p: Params = { ...cls.extra };
  const pairs = labelPairs(text);
  const got: Record<string, string> = {};
  for (const [label, raw] of pairs) {
    const l = BY_LABEL.get(label)!;
    const v = l.read(raw);
    if (v && !(l.param in got)) got[l.param] = v;
  }
  // One Alza description often serves a whole product series: when the block contradicts a figure written in the product name
  // (capacity, watts, inches) the block describes a sibling variant and is discarded, the name's own figure is used instead.
  const titleGb = [...title.matchAll(/(\d+(?:[.,]\d+)?)\s*(TB|GB)\b/gi)].map((m) => Math.round(Number(m[1]!.replace(',', '.')) * (m[2]!.toUpperCase() === 'TB' ? 1000 : 1)));
  const titleW = title.match(/\b(\d{3,4})\s?W\b/i)?.[1];
  const titleInch = title.match(/^(\d{2}(?:[.,]\d)?)\s*"/)?.[1];
  const blockGb = got['kapacita disku'] ? Number(got['kapacita disku'].replace(/\D/g, '')) : undefined;
  const conflict =
    (blockGb != null && titleGb.length > 0 && !titleGb.includes(blockGb)) ||
    (got['výkon zdroja'] != null && titleW != null && got['výkon zdroja'] !== titleW) ||
    (got['uhlopriečka'] != null && titleInch != null && Number(got['uhlopriečka'].replace(',', '.')) !== Number(titleInch.replace(',', '.')));
  if (conflict) for (const k of Object.keys(got)) delete got[k];
  if (/SSD disky|Pevné disky/.test(cls.leaf) && !got['kapacita disku'] && titleGb.length === 1) got['kapacita disku'] = `${titleGb[0]} GB`;
  if (cls.leaf === 'Zdroje' && !got['výkon zdroja'] && titleW) got['výkon zdroja'] = titleW;
  const seg = path.split(/\s*\|\s*/).map((x) => x.trim());
  const set = (k: string, v: string | undefined) => {
    if (v) p[k] = v;
  };
  switch (cls.leaf) {
    case 'Základné dosky': {
      const vendor = seg[3];
      const sock = seg.slice(3).map((x) => x.match(SOCKET_PATH)?.[1]).find(Boolean);
      set('socket pre procesory', sock ? (vendor && CHIPSET_BRANDS.test(vendor) && !sock.startsWith(vendor) ? `${vendor} ${sock}` : sock) : got.socket);
      const last = seg[seg.length - 1];
      let chip = got['chipset základnej dosky'] ? got['chipset základnej dosky'].replace(/^(AMD|Intel)\s+/i, '') : last && seg.length >= 6 ? last : undefined;
      // chipsets with a trailing letter (A620A, B650E) are named in the product name; "…M" is the form factor, not part of the chipset
      const named = title.toUpperCase().match(/\b([A-Z]\d{3}[AE])(?=M?[-\s]|$)/)?.[1];
      if (named && (!chip || named.startsWith(chip))) chip = named;
      set('chipset základnej dosky', chip);
      // the block describes the series; a form factor that contradicts the model suffix (Z890M-… = Micro-ATX, …-I = Mini-ITX) is dropped
      const expect = /\b[A-Z]\d{3}[A-Z]?M[-\s]/i.test(title) ? 'mATX' : /-I\b|\bITX\b/i.test(title) ? 'ITX' : undefined;
      const ff = got.formát ? normFormFactor(got.formát) : undefined;
      set('formát dosky', ff && (!expect || ff === expect) ? got.formát : undefined);
      set('typ pamäte', got['typ pamäte']);
      set('počet slotov pre operačné pamäte', got['počet slotov pre operačné pamäte']);
      break;
    }
    case 'Procesory': {
      set('socket procesora (pätica)', got.socket);
      const jt = got['jadra/vlákna']?.match(/^(\d+)\s*\/\s*(\d+)$/);
      if (jt) {
        set('počet jadier', jt[1]);
        set('počet vlákien', jt[2]);
      }
      set('tdp', got.tdp && Number(got.tdp) >= 15 && Number(got.tdp) <= 400 ? `${got.tdp} W` : undefined);
      break;
    }
    case 'Operačné pamäte': {
      set('typ operačnej pamäte', got['typ pamäte'] ?? p['typ operačnej pamäte']);
      const cfg = got['konfigurácia pamäte']?.replace(/\s*[×x]\s*/, ' x ').replace(/\s*GB/i, 'GB');
      set('konfigurácia pamäte', cfg && /x/.test(cfg) ? cfg : cfg ? `1 x ${cfg}` : undefined);
      // 'Frekvencia' in the block is the real clock for some modules and the marketing figure for others: speed comes from the title only
      const spd = title.match(/\b(\d{4})\s*(?:MHz|MT\/s)\b/i)?.[1];
      set('priepustnosť', spd && Number(spd) >= 1066 ? `${spd} MT/s` : undefined);
      set('časovanie', got['časovanie']);
      if (/pre notebook/i.test(got['určenie'] ?? '')) set('vykonanie pamäte ram', 'SO-DIMM');
      else if (/pre počítač/i.test(got['určenie'] ?? '')) set('vykonanie pamäte ram', 'DIMM');
      break;
    }
    case 'Grafické karty': {
      const vendor = seg[3];
      const leafChip = seg[seg.length - 1] ?? '';
      if (vendor === 'NVIDIA' && seg.length >= 6 && /RTX|GTX/.test(leafChip)) set('model grafického čipu', `GeForce ${leafChip.replace(/^GF\s+/, '')}`);
      else if (vendor === 'AMD' && seg.length >= 6 && /^RX\s/.test(leafChip)) set('model grafického čipu', `Radeon ${leafChip}`);
      if (vendor === 'NVIDIA' || vendor === 'AMD') set('výrobca grafického čipu', vendor);
      set('kapacita grafickej pamäte', got['operačná pamäť gpu'] ? `${got['operačná pamäť gpu']} GB` : undefined);
      set('rozhranie zbernice', got['rozhranie zbernice']?.replace(/^PCIe/i, 'PCI Express').replace(/\s*x\s*\d+$/, ''));
      set('odporúčaný výkon zdroja', got['odporúčaný výkon zdroja'] ? `${got['odporúčaný výkon zdroja']} W` : undefined);
      const pw = got['napájací konektor']?.match(/(\d)\s*[×x]\s*(\d+)-?\s*pin/i);
      set('napájací konektor', pw ? `${pw[1]}x ${pw[2]}pin` : undefined);
      break;
    }
    case 'SSD disky':
    case 'Pevné disky': {
      set('typ úložiska', got['typ úložiska'] ? got['typ úložiska'].toUpperCase() : p['typ úložiska']);
      set('kapacita disku', got['kapacita disku']);
      set('rozhranie disku', got['rozhranie disku']);
      set('formát disku', got.formát);
      set('rýchlosť čítania disku', got['rýchlosť čítania disku'] ? `${got['rýchlosť čítania disku'].replace(/\s/g, '')} MB/s` : undefined);
      break;
    }
    case 'Zdroje': {
      set('výkon zdroja', got['výkon zdroja'] ? `${got['výkon zdroja']} W` : undefined);
      set('formát zdroja', got.formát?.match(/^(ATX|SFX(?:-L)?|TFX|Flex ATX)\b/i)?.[1]);
      set('certifikácia účinnosti', got['certifikácia účinnosti']);
      const mod = got['modulárna kabeláž'];
      set('modulárna kabeláž', mod ? (/^pln/i.test(mod) ? 'Plne (Full-modular)' : /^(čiasto|ciasto)/i.test(mod) ? 'Čiastočne (Semi-modular)' : /^nie/i.test(mod) ? 'Nie' : undefined) : undefined);
      break;
    }
    case 'Monitory': {
      set('veľkosť displeja', got['uhlopriečka'] ? `${got['uhlopriečka'].replace('.', ',')}"` : undefined);
      const wh = got['rozlíšenie displeja']?.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*px\s*$/i, '').replace(/\s*[×x]\s*/g, ' x ').replace(/(\d) (\d{3})/g, '$1$2').trim();
      // same wording as the Smarty feed, so one resolution is one filter value
      const CLASS: Record<string, string> = { '1280 x 720': 'HD', '1920 x 1080': 'Full HD', '1920 x 1200': 'Full HD+', '2560 x 1440': 'QHD', '3440 x 1440': 'UW-QHD', '3840 x 2160': '4K UHD', '5120 x 1440': 'DQHD', '5120 x 2160': '5K2K' };
      set('rozlíšenie displeja', wh ? (CLASS[wh] ? `${wh} (${CLASS[wh]})` : wh) : undefined);
      set('typ displeja', got['typ displeja']?.toUpperCase().replace(/^(QD-OLED|WOLED)$/, 'OLED').replace('MINI LED', 'Mini LED'));
      set('maximálna obnovovacia frekvencia displeja', got['maximálna obnovovacia frekvencia displeja'] ? `${got['maximálna obnovovacia frekvencia displeja']} Hz` : undefined);
      break;
    }
    default:
      break;
  }
  void title;
  return p;
}

// ---------------------------------------------------------------- AlzaPC prebuilt computers
// The description of an AlzaPC starts with "Konfigurácia zostavy:" followed by glued "label value" parts
// ("Základná doska …Procesor …Grafická karta …Operačná pamäť …SSD …"). Only what that list literally says is read.
const PC_LABELS = ['Základná doska', 'Procesor', 'Grafická karta', 'Operačná pamäť', 'SSD', 'HDD', 'Chladič na procesor', 'Počítačová skriňa', 'Zdroj', 'Operačný systém', 'Vodné chladenie', 'Ventilátor', 'Ventilátory', 'Káble', 'Príslušenstvo', 'Wi-Fi', 'Mechanika'];
const PC_RE = new RegExp(`(${[...PC_LABELS].sort((a, b) => b.length - a.length).map((l) => l.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')).join('|')})`, 'g');

export interface AlzaPcSpec {
  cpu: string | null;
  gpuRaw: string | null;
  ramGb: number | null;
  storageGb: number | null;
  windows: boolean | null;
  aio: boolean;
}

const gbOf = (v: number, unit: string) => Math.round(v * (unit.toUpperCase() === 'TB' ? 1000 : 1));

export function alzaPrebuilt(text: string): AlzaPcSpec | null {
  const i = text.indexOf('Konfigurácia zostavy:');
  if (i < 0) return null;
  const body = text.slice(i + 'Konfigurácia zostavy:'.length, text.indexOf('Kľúčov', i) > 0 ? text.indexOf('Kľúčov', i) : undefined);
  const hits = [...body.matchAll(PC_RE)].map((m) => ({ label: m[1]!, start: m.index!, end: m.index! + m[1]!.length }));
  const parts = new Map<string, string[]>();
  hits.forEach((h, k) => {
    const v = clean(body.slice(h.end, hits[k + 1]?.start ?? body.length));
    if (v) (parts.get(h.label) ?? parts.set(h.label, []).get(h.label)!).push(v);
  });
  const one = (l: string) => parts.get(l)?.[0] ?? null;
  const ramTxt = one('Operačná pamäť');
  const kit = ramTxt?.match(/(\d+)\s?[x×]\s?(\d+)\s?GB/i);
  const ramGb = ramTxt ? (kit ? Number(kit[1]) * Number(kit[2]) : (() => { const m = ramTxt.match(/(\d+)\s?GB/i); return m ? Number(m[1]) : null; })()) : null;
  let storage = 0;
  for (const d of [...(parts.get('SSD') ?? []), ...(parts.get('HDD') ?? [])]) {
    const m = d.match(/(\d+(?:[.,]\d+)?)\s?(TB|GB)\b/i);
    if (m) storage += gbOf(Number(m[1]!.replace(',', '.')), m[2]!);
  }
  const os = one('Operačný systém');
  const cpu = one('Procesor');
  if (!cpu) return null;
  return {
    cpu,
    gpuRaw: one('Grafická karta'),
    ramGb,
    storageGb: storage || null,
    windows: os ? (/windows/i.test(os) ? true : /bez |linux|free ?dos/i.test(os) ? false : null) : null,
    aio: !!parts.get('Vodné chladenie')?.length || /\baio\b|vodn/i.test(one('Chladič na procesor') ?? ''),
  };
}

// ---------------------------------------------------------------- HAL3000 / LYNX gaming desktops
// These two PC makers put processor and graphics card in the product name; the description repeats the parts and adds RAM and SSD.
// Only a computer where processor, graphics card, RAM and storage each appear as exactly one value is accepted — free text is
// otherwise ambiguous (series descriptions list several variants), and a wrong spec would mislead a buyer who cannot check it.
const CPU_TXT = /\b(AMD Ryzen [3579] \d{4}(?:X3D|XT|X|G|F)?|Intel Core Ultra [3579] \d{3}(?:KF|K|F)?|Intel Core i[3579]-\d{4,5}(?:KF|K|F)?)(?![A-Za-z0-9])/g;
const GPU_TXT = /\b(?:NVIDIA )?(GeForce (?:RTX|GTX) ?\d{3,4}(?: Ti Super| Ti| Super)?|Radeon RX ?\d{4}(?: XTX| XT| GRE)?)(?![A-Za-z0-9])/g;
const uniq = (re: RegExp, t: string) => [...new Set([...t.matchAll(re)].map((m) => clean(m[1]!)))];

export function alzaBrandPc(title: string, text: string): AlzaPcSpec | null {
  if (!/^(HAL3000|LYNX)\b/i.test(title)) return null;
  const body = text.replace(/\s+/g, ' ');
  const cpu = uniq(CPU_TXT, body);
  const gpu = uniq(GPU_TXT, `${title} ${body}`).map((g) => g.replace(/(RTX|GTX|RX)(\d)/, '$1 $2'));
  const ram = [...new Set([...body.matchAll(/(\d{1,3}) ?GB (?:pamäte|RAM|DDR\d)|(?:operačná pamäť|RAM|pamäť)[^.]{0,20}?(\d{1,3}) ?GB/gi)].map((m) => Number(m[1] ?? m[2])))].filter((n) => n >= 4 && n <= 256);
  const ssd = [...new Set([...body.matchAll(/(\d(?:[.,]\d)?) ?(TB|GB) ?(?:SSD|NVMe)/gi)].map((m) => gbOf(Number(m[1]!.replace(',', '.')), m[2]!)))];
  if (cpu.length !== 1 || gpu.length !== 1 || ram.length !== 1 || ssd.length !== 1) return null;
  // the processor named in the title (R7 7800X3D, i5-14400F …) must be the one the description lists
  const num = cpu[0]!.match(/\d{3,5}[A-Z0-9]*$/)?.[0] ?? '';
  if (num && !title.replace(/\s/g, '').toUpperCase().includes(num.toUpperCase())) return null;
  return { cpu: cpu[0]!, gpuRaw: gpu[0]!, ramGb: ram[0]!, storageGb: ssd[0]!, windows: /\bW1[01]\b|Windows 1[01]/i.test(`${title} ${body}`) ? true : null, aio: /\b(AIO|vodn\w+ chladen)/i.test(body) };
}
