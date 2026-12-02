// "Ušetríš X €" / "Za +X €" alternatives for one part of a build. Deterministic: the nearest cheaper and the nearest
// pricier compatible model, with the differences described from the parameters only — never a performance claim.
import { CAT, SLOT, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import { candidateStatus, type Build, type Part } from '@/lib/compatibility';
import type { Specs } from '@/types/catalog';
import type { Cand } from './index';

export interface Alt {
  cand: Cand;
  /** Price difference against the current part, haléře (negative = cheaper). */
  delta: number;
  /** Slovak, human-readable differences, e.g. "16 GB namiesto 8 GB pamäte". */
  diffs: string[];
}

const toPart = (c: Cand): Part => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 });
const gb = (n: number) => (n >= 1000 && n % 1000 === 0 ? `${n / 1000} TB` : `${n} GB`);
const plural = (n: number, one: string, few: string, many: string) => (Math.abs(n) === 1 ? one : Math.abs(n) <= 4 ? few : many);

/** Model key: products of the same model (e.g. different GPU brands with the same chip) count as one choice. */
export function modelKey(c: Cand): string {
  if (c.cat === 'gpu') return `${c.sp.gpuChip ?? c.n} ${c.sp.vramGb ?? ''}`;
  if (c.cat === 'cpu')
    return c.n
      .toLowerCase()
      .replace(/\b(box|tray|oem|mpk|wof)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return c.id;
}

const EFF = ['80 plus', 'bronze', 'silver', 'gold', 'platinum', 'titanium'];
const modRank = (v?: string) => (/plně|plne|full/i.test(v ?? '') ? 2 : /částečně|čiastočne|ciastocne|semi/i.test(v ?? '') ? 1 : v ? 0 : -1);
const n = (v: number) => String(v).replace('.', ',');
const effRank = (v?: string) => EFF.findIndex((x) => (v ?? '').toLowerCase().endsWith(x));

/** Differences of `b` against `a`, from the parameters that matter for the category. */
export function specDiff(cat: CategoryKey, a: Specs, b: Specs): string[] {
  const out: string[] = [];
  const num = (k: keyof Specs, fmt: (x: number, y: number) => string | null) => {
    const x = a[k] as number | undefined;
    const y = b[k] as number | undefined;
    if (x != null && y != null && x !== y) {
      const s = fmt(x, y);
      if (s) out.push(s);
    }
  };
  switch (cat) {
    case 'cpu':
      num('cores', (x, y) => `${y > x ? '+' : '−'}${Math.abs(y - x)} ${plural(y - x, 'jadro', 'jadrá', 'jadier')} (${y} namiesto ${x})`);
      num('threads', (x, y) => `${y} vlákien namiesto ${x}`);
      if (a.igpu !== b.igpu && b.igpu != null) out.push(b.igpu ? 'má integrovanú grafiku' : 'nemá integrovanú grafiku');
      num('tdpW', (x, y) => `TDP ${y} W namiesto ${x} W`);
      if (a.coolerIncluded !== b.coolerIncluded && b.coolerIncluded != null) out.push(b.coolerIncluded ? 'chladič v balení' : 'bez chladiča v balení');
      break;
    case 'gpu':
      if (a.gpuChip !== b.gpuChip && b.gpuChip) out.push(`čip ${b.gpuChip} namiesto ${a.gpuChip ?? '?'}`);
      num('vramGb', (x, y) => `${y} GB namiesto ${x} GB grafickej pamäte`);
      num('boardPowerW', (x, y) => `príkon ${y} W namiesto ${x} W`);
      num('gpuLengthMm', (x, y) => (Math.abs(y - x) >= 15 ? `dĺžka ${n(y)} mm namiesto ${n(x)} mm` : null));
      break;
    case 'motherboard':
      if (a.chipset !== b.chipset && b.chipset) out.push(`čipová sada ${b.chipset} namiesto ${a.chipset ?? '?'}`);
      num('m2Slots', (x, y) => `${y} ${plural(y, 'slot', 'sloty', 'slotov')} M.2 namiesto ${x}`);
      num('memorySlots', (x, y) => `${y} pamäťových slotov namiesto ${x}`);
      if (a.wifi !== b.wifi && b.wifi != null) out.push(b.wifi ? 's Wi-Fi' : 'bez Wi-Fi');
      if (a.formFactor !== b.formFactor && b.formFactor) out.push(`formát ${b.formFactor}`);
      break;
    case 'ram':
      num('ramTotalGb', (x, y) => `${gb(y)} namiesto ${gb(x)}`);
      num('ramSpeedMts', (x, y) => `${y} MT/s namiesto ${x} MT/s`);
      num('ramCl', (x, y) => `časovanie CL${y} namiesto CL${x}`);
      break;
    case 'ssd':
    case 'hdd':
      num('capacityGb', (x, y) => `${gb(y)} namiesto ${gb(x)}`);
      num('readMbs', (x, y) => (Math.abs(y - x) >= 300 ? `čítanie ${y} MB/s namiesto ${x} MB/s` : null));
      if (a.storageInterface !== b.storageInterface && b.storageInterface) out.push(b.storageInterface);
      break;
    case 'psu':
      num('psuW', (x, y) => `${y} W namiesto ${x} W`);
      if (effRank(a.psuEfficiency) !== effRank(b.psuEfficiency) && b.psuEfficiency) out.push(b.psuEfficiency.replace(/^80 PLUS /i, '80 PLUS '));
      if (a.psuModular !== b.psuModular && b.psuModular) out.push(`kabeláž: ${b.psuModular.toLowerCase()}`);
      num('psu16pin', (x, y) => (y > x ? 'natívny 16pin pre grafiku' : 'bez 16pin konektora'));
      break;
    case 'case':
      num('caseMaxGpuMm', (x, y) => `grafika až ${y} mm namiesto ${x} mm`);
      num('caseFansIncluded', (x, y) => `${y} ${plural(y, 'ventilátor', 'ventilátory', 'ventilátorov')} v balení namiesto ${x}`);
      if (a.caseSize !== b.caseSize && b.caseSize) out.push(b.caseSize);
      break;
    case 'cooler':
    case 'aio':
      num('coolerTdpW', (x, y) => `chladiaci výkon ${y} W namiesto ${x} W`);
      num('coolerHeightMm', (x, y) => `výška ${y} mm namiesto ${x} mm`);
      num('radiatorMm', (x, y) => `radiátor ${y} mm namiesto ${x} mm`);
      break;
    default:
      break;
  }
  return out.slice(0, 4);
}

const WORKSTATION_GPU = /\b(pro|quadro|ada|a\d{3,4})\b/i;
const nvme = (c: Cand) => /NVMe/i.test(c.sp.storageInterface ?? '');

/** The alternative must be the same kind of part (no NVMe → SATA, no gaming card → workstation card, same RAM module count). */
export function sameKind(a: Cand, b: Cand): boolean {
  if (a.cat !== b.cat) return false;
  if (a.cat === 'ram') return a.sp.ramModules === b.sp.ramModules;
  if (a.cat === 'ssd') return nvme(a) === nvme(b) && /^M\.2/.test(a.sp.storageFormat ?? '') === /^M\.2/.test(b.sp.storageFormat ?? '');
  if (a.cat === 'gpu') return WORKSTATION_GPU.test(a.sp.gpuChip ?? '') === WORKSTATION_GPU.test(b.sp.gpuChip ?? '');
  if (a.cat === 'hdd') return (a.sp.storageFormat ?? '') === (b.sp.storageFormat ?? '');
  return true;
}

const ge = (x: number | undefined, y: number | undefined) => x == null || (y != null && y >= x);
/** A "better" alternative must not be worse in the parameters that define the category. */
export function notWorse(a: Cand, b: Cand): boolean {
  const x = a.sp;
  const y = b.sp;
  switch (a.cat) {
    case 'cpu':
      return ge(x.cores, y.cores) && ge(x.threads, y.threads);
    case 'gpu':
      return ge(x.vramGb, y.vramGb);
    case 'motherboard':
      return ge(x.m2Slots, y.m2Slots) && ge(x.memorySlots, y.memorySlots) && (!x.wifi || y.wifi === true);
    case 'ram':
      return ge(x.ramTotalGb, y.ramTotalGb) && ge(x.ramSpeedMts, y.ramSpeedMts);
    case 'ssd':
    case 'hdd':
      return ge(x.capacityGb, y.capacityGb) && ge(x.readMbs, y.readMbs);
    case 'psu':
      return ge(x.psuW, y.psuW) && effRank(y.psuEfficiency) >= effRank(x.psuEfficiency) && modRank(y.psuModular) >= modRank(x.psuModular);
    case 'case':
      return ge(x.caseMaxGpuMm, y.caseMaxGpuMm) && ge(x.caseFansIncluded, y.caseFansIncluded);
    case 'cooler':
    case 'aio':
      return ge(x.coolerTdpW, y.coolerTdpW);
    default:
      return true;
  }
}

/**
 * Nearest cheaper and nearest pricier compatible alternative for the part in `slot`.
 * "Compatible" = passes every check against the rest of the build without warnings or unknown values.
 */
export function alternativesFor(build: Build, slot: SlotKey, current: Cand, pool: Cand[], maxStepUp = 0.6): { cheaper: Alt | null; better: Alt | null } {
  const rest: Build = { ...build, [slot]: [] };
  const cats = SLOT[slot].cats;
  const curKey = modelKey(current);
  const perModel = new Map<string, Cand>();
  for (const c of pool) {
    if (!cats.includes(c.cat) || c.p <= 0) continue;
    const k = modelKey(c);
    if (k === curKey) continue;
    const ex = perModel.get(k);
    if (!ex || c.p < ex.p) perModel.set(k, c);
  }
  const ok = [...perModel.values()].filter((c) => {
    const r = candidateStatus(rest, slot, toPart(c));
    return r.status === 'COMPATIBLE' && r.checked > 0;
  });
  const minGap = Math.max(400, current.p * 0.03); // at least 4 € or 3 %
  const cheaper = ok
    .filter((c) => c.p <= current.p - minGap && sameKind(current, c))
    .sort((a, b) => b.p - a.p)
    .find((c) => specDiff(current.cat, current.sp, c.sp).length > 0);
  const better = ok
    .filter((c) => c.p >= current.p + minGap && c.p <= current.p * (1 + maxStepUp) && sameKind(current, c) && notWorse(current, c))
    .sort((a, b) => a.p - b.p)
    .find((c) => specDiff(current.cat, current.sp, c.sp).length > 0);
  const alt = (c: Cand | undefined): Alt | null => (c ? { cand: c, delta: c.p - current.p, diffs: specDiff(CAT[c.cat].key, current.sp, c.sp) } : null);
  return { cheaper: alt(cheaper), better: alt(better) };
}
