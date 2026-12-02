// Prebuilt desktop PCs from shop feeds, reduced to the few facts we compare with a custom build: processor, graphics chip,
// RAM, storage, Windows included. Only values the shop publishes; anything unclear stays null. All-in-one PCs are flagged
// (they include a display, so the price is not comparable).
import { chipName } from './gpuChip';

export interface Prebuilt {
  shop: string;
  id: string;
  name: string;
  price: number; // cents (EUR × 100)
  url: string; // affiliate link
  img: string | null;
  cpu: string | null; // "AMD Ryzen 7 9800X3D"
  gpu: string | null; // canonical chip from gpu-chips.json ("GeForce RTX 5070"); null = integrated or unknown
  gpuRaw: string | null; // as published
  ramGb: number | null;
  storageGb: number | null;
  windows: boolean | null;
  aio: boolean;
  dispatchDays: number | null;
  /** refurbished (repasovaný, used) PC: listed separately, never compared with a build of new parts */
  refurb?: boolean;
  /** the shop files it as a mini PC (its own category) */
  mini?: boolean;
}

const num = (s: string | undefined | null) => {
  const m = (s ?? '').replace(/\s/g, '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
};
const gb = (s: string | undefined | null) => {
  if (!s) return null;
  const n = num(s);
  if (n == null) return null;
  return /tb/i.test(s) ? Math.round(n * 1000) : Math.round(n);
};
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 120);

/** Heureka PARAMs (lower-cased names) of a "Stolné počítače" item (Smarty.sk; values may be Slovak or Czech). */
export function fromHeurekaParams(p: Record<string, string>, title: string): Pick<Prebuilt, 'cpu' | 'gpu' | 'gpuRaw' | 'ramGb' | 'storageGb' | 'windows' | 'aio'> {
  const cpuBase = p['procesor'];
  const model = p['označenie modelu procesora'] ?? p['modelové označení procesoru'];
  const cpu = cpuBase ? tidy(model && !cpuBase.includes(model) ? `${cpuBase} ${model}` : cpuBase) : null;
  const dedicated = /dedikovan/i.test(p['typ grafickej karty'] ?? p['typ grafické karty'] ?? '');
  const gpuRaw = p['grafická karta'] ? tidy(p['grafická karta']) : null;
  const os = p['operačný systém'] ?? p['operační systém'];
  return {
    cpu,
    gpu: dedicated ? chipName(gpuRaw) : null,
    gpuRaw,
    ramGb: gb(p['veľkosť pamäte ram'] ?? p['velikost ram']),
    storageGb: gb(p['veľkosť úložiska'] ?? p['kapacita ssd (gb)']),
    windows: os ? (/windows/i.test(os) ? true : /bez |macos|linux|free ?dos/i.test(os) ? false : null) : null,
    aio: !!p['veľkosť displeja'] || /\b(aio|all[- ]in[- ]one)\b/i.test(title),
  };
}

// ---------------------------------------------------------------- processor class (coarse, from the name only)

export interface CpuClass {
  brand: 'amd' | 'intel';
  /** 3 / 5 / 7 / 9 (Ryzen 3–9, Core i3–i9, Core Ultra 5–9, Core 3–7). */
  tier: number;
  /** Generation number from the model (Ryzen 9800X3D -> 9, i5-14400 -> 14, Ultra 7 265K -> 2 (series 2), Core 5 210H -> 1). */
  gen: number | null;
  /** Desktop "low power" T/U/H parts are slower than their tier suggests. */
  mobile: boolean;
}

/** Coarse class of a processor from its name. Not a performance score: used only to say "similar processor". */
export function cpuClass(name: string | null | undefined): CpuClass | null {
  if (!name) return null;
  const s = name.replace(/\s+/g, ' ');
  let m = s.match(/ryzen\s*(?:ai\s*)?(\d)\s*(?:pro\s*)?(\d{3,4})?([a-z0-9]*)/i);
  if (m) {
    const model = m[2] ?? '';
    return { brand: 'amd', tier: Number(m[1]), gen: model ? Number(model.length === 4 ? model[0] : model[0]) : null, mobile: /^[hu]/i.test(m[3] ?? '') };
  }
  m = s.match(/core\s*ultra\s*(\d)\s*(?:processor\s*)?(\d)?(\d{2})?([a-z]*)/i);
  if (m) return { brand: 'intel', tier: Number(m[1]), gen: m[2] ? Number(m[2]) : null, mobile: /^[hu]$/i.test(m[4] ?? '') || /^t$/i.test(m[4] ?? '') };
  m = s.match(/core\s*i(\d)[\s-]*(\d{4,5})?([a-z]*)/i);
  if (m) {
    const model = m[2] ?? '';
    return { brand: 'intel', tier: Number(m[1]), gen: model ? Number(model.length === 5 ? model.slice(0, 2) : model[0]) : null, mobile: /^[hut]/i.test(m[3] ?? '') };
  }
  m = s.match(/core\s*(\d)\s*(\d)?(\d{2})?([a-z]*)/i);
  if (m) return { brand: 'intel', tier: Number(m[1]), gen: m[2] ? Number(m[2]) : null, mobile: /^[hut]/i.test(m[4] ?? '') };
  return null;
}

/**
 * True when processor `b` is at least in a comparable class to `a`: same or higher tier, where tier 7 already counts as
 * comparable to a tier 9 (an older i9/Ryzen 9 is not a reason to drop every current i7/Ryzen 7 machine), and not a
 * low-power part when `a` is not. Coarse, by name only; the table shows both processors.
 */
export function similarCpu(a: CpuClass | null, b: CpuClass | null): boolean {
  if (!a || !b) return false;
  if (b.mobile && !a.mobile) return false;
  return b.tier >= Math.min(a.tier, 7);
}

/** Processor `b` is clearly weaker than `a` (lower tier, or a low-power part). */
export function weakerCpu(a: CpuClass | null, b: CpuClass | null): boolean {
  if (!a || !b) return false;
  return b.tier < a.tier || (b.mobile && !a.mobile);
}
