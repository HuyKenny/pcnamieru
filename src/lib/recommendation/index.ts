// Rule-based build recommender ("Navrhni mi počítač" + the recommended builds). No AI and no performance numbers:
// we have no legally usable benchmark data, so a part's class within its budget share is chosen by a transparent price rule
// (the highest model whose cheapest offer fits the share), and every choice comes with a Czech explanation.
import type { CategoryKey, SlotKey } from '@/lib/catalog/categories';
import { SLOT } from '@/lib/catalog/categories';
import { candidateStatus, checkBuild, type Build, type Part } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import type { Specs } from '@/types/catalog';

export interface Cand {
  id: string;
  cat: CategoryKey;
  n: string;
  b: string | null;
  p: number; // lowest price, haléře
  sp: Specs;
  slug?: string;
}

export const PURPOSES = {
  office: 'Kancelária',
  study: 'Studium',
  gaming: 'Hranie',
  streaming: 'Streamovanie',
  video: 'Strih videa',
  '3d': '3D modelovanie',
  dev: 'Programovanie',
  server: 'Domáci server',
  ai: 'Lokálna AI',
} as const;
export type Purpose = keyof typeof PURPOSES;
export type Resolution = 'fhd' | 'qhd' | '4k';

/** Key of a CPU×GPU pair for Request.avoid. */
export const pairKey = (cpu: string | undefined, gpu: string | undefined) => `${cpu ?? '-'}|${gpu ?? '-'}`;

export interface Request {
  budget: number; // haléře
  purpose: Purpose;
  resolution?: Resolution;
  cpuBrand?: 'amd' | 'intel' | '';
  gpuVendor?: 'nvidia' | 'amd' | 'intel' | '';
  wifi?: boolean;
  size?: 'any' | 'compact' | 'itx';
  quiet?: boolean;
  upgrade?: boolean;
  owned?: SlotKey[];
  /** CPU×GPU pairs to skip ("cpuId|gpuId", gpu "-" when none): "Poskládat znovu" asks for a different proposal. */
  avoid?: string[];
}

export interface Pick {
  slot: SlotKey;
  cand: Cand;
  why: string;
}
export interface Result {
  ok: boolean;
  picks: Pick[];
  total: number;
  reason?: string;
  notes: string[];
  /** When nothing fits: price of the cheapest complete compatible build found (haléře). */
  cheapestTotal?: number;
}

interface Profile {
  gpu: boolean;
  share: Partial<Record<SlotKey, number>>;
  ramGb: number;
  ssdGb: number;
  minCores?: number;
  minVram?: number;
  hdd?: boolean;
  maxTdp?: number;
}

const eur = (h: number) => `${Math.round(h / 100).toLocaleString('sk-SK')} €`;
const VRAM_BY_RES: Record<Resolution, number> = { fhd: 8, qhd: 12, '4k': 16 };

export function profileFor(r: Request): Profile {
  const gaming = { cpu: 0.2, motherboard: 0.12, ram: 0.09, gpu: 0.38, ssd: 0.07, psu: 0.07, case: 0.05, cooler: 0.02 };
  switch (r.purpose) {
    case 'office':
    case 'study':
      return { gpu: false, share: { cpu: 0.3, motherboard: 0.2, ram: 0.15, ssd: 0.13, psu: 0.11, case: 0.11 }, ramGb: 16, ssdGb: 500 };
    case 'server':
      return { gpu: false, share: { cpu: 0.25, motherboard: 0.2, ram: 0.15, ssd: 0.1, psu: 0.1, case: 0.1, hdd: 0.1 }, ramGb: 16, ssdGb: 500, hdd: true, maxTdp: 65 };
    case 'dev':
      return { gpu: false, share: { cpu: 0.33, motherboard: 0.18, ram: 0.2, ssd: 0.13, psu: 0.08, case: 0.08 }, ramGb: 32, ssdGb: 1000, minCores: 8 };
    case 'video':
    case '3d':
      return { gpu: true, share: { cpu: 0.25, motherboard: 0.12, ram: 0.13, gpu: 0.27, ssd: 0.09, psu: 0.07, case: 0.05, cooler: 0.02 }, ramGb: 32, ssdGb: 2000, minCores: 8, minVram: 12 };
    case 'streaming':
      return { gpu: true, share: { ...gaming, cpu: 0.22, gpu: 0.36 }, ramGb: 32, ssdGb: 1000, minCores: 8, minVram: VRAM_BY_RES[r.resolution ?? 'fhd'] };
    case 'ai':
      return { gpu: true, share: { ...gaming, gpu: 0.45, cpu: 0.15, ram: 0.1 }, ramGb: 32, ssdGb: 1000, minVram: 16 };
    case 'gaming':
    default:
      return { gpu: true, share: gaming, ramGb: r.budget >= 5_000_000 ? 32 : 16, ssdGb: r.budget >= 5_500_000 ? 2000 : 1000, minVram: VRAM_BY_RES[r.resolution ?? 'fhd'] };
  }
}

const toPart = (c: Cand): Part => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 });
const okWith = (build: Build, slot: SlotKey, c: Cand) => {
  const s = candidateStatus(build, slot, toPart(c), SLOT[slot].multi);
  return s.status === 'COMPATIBLE' || s.status === 'WARNING' ? s : null;
};

const cheapest = <T extends Cand>(list: T[]) => [...list].sort((a, b) => a.p - b.p)[0];

const cpuModel = (c: Cand) =>
  c.n
    .toLowerCase()
    .replace(/\b(box|tray|oem|mpk|wof|bez chladiče|s chladičem|bez chladiča|s chladičom)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

interface Ctx {
  req: Request;
  prof: Profile;
  owned: Set<SlotKey>;
  by: (cat: CategoryKey) => Cand[];
  ffAllowed: string[];
}

/** Completes a build around a fixed CPU (+ GPU): cheapest parts that pass compatibility without reservations. */
function complete(ctx: Ctx, cpu: Cand | null, gpu: Cand | null): { picks: Pick[]; build: Build } | { reason: string } {
  const { req, prof, owned, by, ffAllowed } = ctx;
  const picks: Pick[] = [];
  const build: Build = {};
  const put = (slot: SlotKey, c: Cand, why: string) => {
    picks.push({ slot, cand: c, why });
    (build[slot] ??= []).push(toPart(c));
  };
  if (cpu) put('cpu', cpu, '');
  if (gpu) put('gpu', gpu, '');

  // Board and memory are chosen together: a cheap DDR5 board is no bargain when DDR5 kits cost several times more than DDR4.
  const ramFor = (b: Build) =>
    by('ram')
      .filter((c) => c.sp.ramFormat === 'DIMM' && c.sp.ramModules === 2 && (c.sp.ramTotalGb ?? 0) >= prof.ramGb)
      .filter((c) => okWith(b, 'ram', c)?.status === 'COMPATIBLE');
  const pickRam = (list: Cand[]) => {
    const minCap = Math.min(...list.map((c) => c.sp.ramTotalGb ?? Infinity));
    return cheapest(list.filter((c) => c.sp.ramTotalGb === minCap));
  };
  if (!owned.has('motherboard')) {
    const mbs = by('motherboard')
      .filter((c) => c.sp.formFactor && ffAllowed.includes(c.sp.formFactor) && (!req.wifi || c.sp.wifi === true))
      .filter((c) => !req.upgrade || (c.sp.memorySlots ?? 0) >= 4 || req.size === 'itx')
      .filter((c) => okWith(build, 'motherboard', c)?.status === 'COMPATIBLE');
    let bestPair: { mb: Cand; ram: Cand | null; cost: number } | null = null;
    for (const type of new Set(mbs.map((m) => m.sp.memoryType))) {
      const mb = cheapest(mbs.filter((m) => m.sp.memoryType === type));
      if (!mb) continue;
      const ram = owned.has('ram') ? null : (pickRam(ramFor({ ...build, motherboard: [toPart(mb)] })) ?? null);
      if (!owned.has('ram') && !ram) continue;
      const cost = mb.p + (ram?.p ?? 0);
      if (!bestPair || cost < bestPair.cost) bestPair = { mb, ram, cost };
    }
    if (!bestPair) return { reason: 'Nenašli sme základnú dosku a pamäte, pri ktorých by kontrola s procesorom prešla bez výhrad.' };
    put('motherboard', bestPair.mb, `Najlacnejšia doska, pri ktorej kontrola s procesorom prešla bez výhrad (pätica ${bestPair.mb.sp.socket}, ${bestPair.mb.sp.memoryType}); typ pamäte sme volili podľa toho, čo vyjde lacnejšie aj s pamäťou${req.wifi ? ', s Wi-Fi' : ''}${req.upgrade ? ', so 4 pamäťovými slotmi na neskoršie rozšírenie' : ''}.`);
    if (bestPair.ram) put('ram', bestPair.ram, `Najlacnejšia sada 2 × ${bestPair.ram.sp.ramModuleGb} GB ${bestPair.ram.sp.memoryType}, ktorú doska aj procesor podporujú. Dva moduly využijú dvojkanálový režim.`);
  } else if (!owned.has('ram')) {
    const ram = pickRam(ramFor(build));
    if (!ram) return { reason: `Nenašli sme kompatibilnú sadu pamätí ${prof.ramGb} GB (2 moduly).` };
    put('ram', ram, `Najlacnejšia sada 2 × ${ram.sp.ramModuleGb} GB ${ram.sp.memoryType}, ktorú doska aj procesor podporujú. Dva moduly využijú dvojkanálový režim.`);
  }
  if (!owned.has('ssd')) {
    const ssds = by('ssd').filter((c) => /^M\.2/.test(c.sp.storageFormat ?? '') && /NVMe/.test(c.sp.storageInterface ?? '') && (c.sp.capacityGb ?? 0) >= prof.ssdGb * 0.95);
    const minCap = Math.min(...ssds.map((c) => c.sp.capacityGb ?? Infinity));
    const ssd = cheapest(ssds.filter((c) => c.sp.capacityGb === minCap));
    if (!ssd) return { reason: 'Nenašli sme vhodný SSD disk M.2 NVMe.' };
    put('ssd', ssd, `Najlacnejší disk M.2 NVMe s kapacitou aspoň ${prof.ssdGb >= 1000 ? `${prof.ssdGb / 1000} TB` : `${prof.ssdGb} GB`}.`);
  }
  if (prof.hdd && !owned.has('hdd')) {
    const hdd = cheapest(by('hdd').filter((c) => /3\.5/.test(c.sp.storageFormat ?? '') && (c.sp.capacityGb ?? 0) >= 4000));
    if (hdd) put('hdd', hdd, 'Najlacnejší 3,5" disk s kapacitou aspoň 4 TB na dáta.');
  }
  const cpuPart = build.cpu?.[0];
  if (cpuPart && !owned.has('cooler') && (cpuPart.specs.coolerIncluded !== true || req.quiet)) {
    const need = (cpuPart.specs.tdpW ?? 65) * (req.quiet ? 1.5 : 1);
    const coolers = by('cooler').filter((c) => (c.sp.coolerTdpW ?? 0) >= need && okWith(build, 'cooler', c)?.status === 'COMPATIBLE' && (req.size !== 'itx' || (c.sp.coolerHeightMm ?? 999) <= 70));
    const cooler = cheapest(coolers);
    if (cooler) put('cooler', cooler, `Najlacnejší vzduchový chladič s podporou pätice ${cpuPart.specs.socket} a chladiacim výkonom aspoň ${Math.round(need)} W${req.quiet ? ' (s rezervou 50 % na tichý chod)' : ''}.`);
    else if (cpuPart.specs.coolerIncluded !== true) return { reason: 'Nenašli sme chladič, ktorý by sa k procesoru a skrini hodil.' };
  }
  if (!owned.has('case')) {
    const cases = by('case').filter((c) => okWith(build, 'case', c)?.status === 'COMPATIBLE' && (req.size === 'any' || !req.size || (c.sp.caseFormFactors ?? []).every((f) => f !== 'ATX' && f !== 'E-ATX')));
    const pc = cheapest(cases);
    if (!pc) return { reason: 'Nenašli sme skriňu, do ktorej by sa podľa parametrov zmestila doska, grafika a chladič.' };
    put('case', pc, `Najlacnejšia skriňa, do ktorej sa podľa parametrov výrobcu zmestí doska${build.gpu?.[0] ? `, grafická karta (${build.gpu[0].specs.gpuLengthMm} mm)` : ''}${build.cooler?.[0]?.specs.coolerHeightMm ? ` a chladič (${build.cooler[0].specs.coolerHeightMm} mm)` : ''}.`);
  }
  if (!owned.has('psu')) {
    const est = estimatePower(build);
    const needW = est.recommendedPsuW ?? build.gpu?.[0]?.specs.gpuRecommendedPsuW ?? 450;
    const psus = by('psu').filter((c) => (c.sp.psuW ?? 0) >= needW && okWith(build, 'psu', c)?.status === 'COMPATIBLE' && (req.size === 'itx' || !/^SFX/.test(c.sp.psuFormat ?? '')));
    const gold = psus.filter((c) => /gold|platinum|titanium/i.test(c.sp.psuEfficiency ?? ''));
    const psu = cheapest(gold.length && req.budget >= 2_500_000 ? gold : psus);
    if (!psu) return { reason: `Nenašli sme kompatibilný zdroj s výkonom aspoň ${needW} W.` };
    put('psu', psu, `Najlacnejší ${/gold|platinum|titanium/i.test(psu.sp.psuEfficiency ?? '') ? 'zdroj s certifikáciou Gold alebo lepšou' : 'zdroj'} s výkonom aspoň ${needW} W (odhad spotreby + 35 % rezerva${build.gpu?.[0]?.specs.gpuRecommendedPsuW ? `, odporúčanie výrobcu karty ${build.gpu[0].specs.gpuRecommendedPsuW} W` : ''}) a s potrebnými konektormi.`);
  }
  return { picks, build };
}

/** Cheapest product per model, most expensive models first. */
function models<T extends Cand>(list: T[], key: (c: T) => string): T[] {
  const m = new Map<string, T>();
  for (const c of list) {
    const k = key(c);
    const cur = m.get(k);
    if (!cur || c.p < cur.p) m.set(k, c);
  }
  return [...m.values()].sort((a, b) => b.p - a.p);
}

export function recommend(req: Request, pool: Cand[]): Result {
  const prof = profileFor(req);
  const owned = new Set(req.owned ?? []);
  const byCache = new Map<CategoryKey, Cand[]>();
  const by = (cat: CategoryKey) => byCache.get(cat) ?? byCache.set(cat, pool.filter((c) => c.cat === cat && c.p > 0)).get(cat)!;
  const notes: string[] = [];
  const ffAllowed = req.size === 'itx' ? ['ITX'] : req.size === 'compact' ? ['ITX', 'mATX'] : ['ITX', 'mATX', 'ATX'];
  const ctx: Ctx = { req, prof, owned, by, ffAllowed };
  if (owned.size) notes.push(`Diely, ktoré už máš (${[...owned].map((s) => SLOT[s].name.toLowerCase()).join(', ')}), do zostavy ani ceny nepočítame a ich kompatibilitu neoverujeme.`);

  // Candidate processors and graphics cards (one product per model, cheapest offer).
  let cpus: Array<Cand | null> = [null];
  if (!owned.has('cpu')) {
    let list = by('cpu').filter((c) => c.sp.socket && (!req.cpuBrand || (c.b ?? c.n).toLowerCase().includes(req.cpuBrand)));
    if (!prof.gpu) list = list.filter((c) => c.sp.igpu === true);
    if (prof.minCores) list = list.filter((c) => (c.sp.cores ?? 0) >= prof.minCores!);
    if (prof.maxTdp) list = list.filter((c) => (c.sp.tdpW ?? 999) <= prof.maxTdp!);
    const all = models(list, cpuModel).filter((c) => c.p <= req.budget * 0.5);
    cpus = [...all.slice(0, 10), ...all.slice(-4)].filter((c, i, a) => a.indexOf(c) === i);
    if (!cpus.length) return { ok: false, picks: [], total: 0, reason: 'V katalógu nie je procesor, ktorý by splnil požiadavky.', notes };
  }
  let gpus: Array<Cand | null> = [null];
  if (prof.gpu && !owned.has('gpu')) {
    let list = by('gpu').filter((c) => c.sp.gpuChip && c.sp.vramGb && !/\b(pro|quadro|ada|a\d{3,4})\b/i.test(c.sp.gpuChip ?? ''));
    if (req.gpuVendor) list = list.filter((c) => (c.sp.gpuVendor ?? '').toLowerCase().includes(req.gpuVendor!));
    if (prof.minVram) list = list.filter((c) => (c.sp.vramGb ?? 0) >= prof.minVram!);
    const all = models(list, (c) => `${c.sp.gpuChip} ${c.sp.vramGb}`).filter((c) => c.p <= req.budget * 0.65);
    gpus = [...all.slice(0, 10), ...all.slice(-3)].filter((c, i, a) => a.indexOf(c) === i);
    if (!gpus.length) return { ok: false, picks: [], total: 0, reason: `Za tento rozpočet nie je v katalógu grafická karta s aspoň ${prof.minVram ?? 8} GB pamäte.`, notes };
  }

  // Search CPU × GPU pairs; keep the valid build within budget that spends the most on the parts that matter for the purpose.
  const wGpu = prof.gpu ? 1 : 0;
  // Gaming: the graphics card matters most, the processor is a secondary criterion. Creative work: both count.
  const wCpu = prof.gpu ? (req.purpose === 'video' || req.purpose === '3d' || req.purpose === 'streaming' ? 0.9 : 0.15) : 1;
  const minCpuShare = req.purpose === 'video' || req.purpose === '3d' ? 0.45 : req.purpose === 'streaming' ? 0.4 : 0.3;
  let best: { picks: Pick[]; build: Build; total: number; score: number } | null = null;
  let cheapestTotal = Infinity;
  let lastReason = '';
  for (const cpu of cpus) {
    for (const gpu of gpus) {
      const head = (cpu?.p ?? 0) + (gpu?.p ?? 0);
      if (head >= req.budget) continue;
      if (req.avoid?.includes(pairKey(cpu?.id, gpu?.id))) continue;
      // Balance rule (price-based, no benchmarks): the processor must cost at least a set share of the graphics card,
      // so a high-end card is never paired with the cheapest processor.
      if (cpu && gpu && (cpu.p < gpu.p * minCpuShare || (req.purpose === 'gaming' && cpu.p > gpu.p))) continue;
      const r = complete(ctx, cpu, gpu);
      if ('reason' in r) {
        lastReason = r.reason;
        continue;
      }
      const total = r.picks.reduce((a, x) => a + x.cand.p, 0);
      cheapestTotal = Math.min(cheapestTotal, total);
      if (total > req.budget) continue;
      const report = checkBuild(r.build);
      if (!owned.size && (report.counts.INCOMPATIBLE || report.counts.UNKNOWN)) continue;
      // Office, study and home server: the cheapest build that meets the requirements — spending more buys nothing measurable.
      const frugal = req.purpose === 'office' || req.purpose === 'study' || req.purpose === 'server';
      const score = frugal ? -total : (gpu?.p ?? 0) * wGpu + (cpu?.p ?? 0) * wCpu;
      if (!best || score > best.score || (score === best.score && total < best.total)) best = { ...r, total, score };
    }
  }
  if (!best) {
    const reason = Number.isFinite(cheapestTotal) && cheapestTotal > req.budget ? `Najlacnejšia funkčná kombinácia stojí ${eur(cheapestTotal)}, čo je viac ako rozpočet ${eur(req.budget)}.` : lastReason || 'Zostavu sa nepodarilo poskladať.';
    return { ok: false, picks: [], total: 0, reason, notes, ...(Number.isFinite(cheapestTotal) ? { cheapestTotal } : {}) };
  }
  // Spend what is left: with the CPU and GPU fixed, raise memory and storage step by step while the build still fits the budget.
  if (!(req.purpose === 'office' || req.purpose === 'study' || req.purpose === 'server')) {
    const cpu = best.picks.find((p) => p.slot === 'cpu' && !owned.has('cpu'))?.cand ?? null;
    const gpu = best.picks.find((p) => p.slot === 'gpu' && !owned.has('gpu'))?.cand ?? null;
    const steps: Array<Partial<Profile>> = [{ ramGb: Math.max(prof.ramGb, 32) }, { ssdGb: prof.ssdGb * 2 }, { ramGb: Math.max(prof.ramGb, 32), ssdGb: prof.ssdGb * 2 }];
    let cur = prof;
    for (const st of steps) {
      const next = { ...cur, ...st };
      if (next.ramGb === cur.ramGb && next.ssdGb === cur.ssdGb) continue;
      const r = complete({ ...ctx, prof: next }, cpu, gpu);
      if ('reason' in r) continue;
      const total = r.picks.reduce((a, x) => a + x.cand.p, 0);
      if (total > req.budget || total <= best.total) continue;
      const rep = checkBuild(r.build);
      if (!owned.size && (rep.counts.INCOMPATIBLE || rep.counts.UNKNOWN)) continue;
      best = { ...r, total, score: best.score };
      cur = next;
    }
  }
  for (const p of best.picks) {
    if (p.slot === 'cpu' && (req.purpose === 'office' || req.purpose === 'study' || req.purpose === 'server'))
      p.why = `Najlacnejší procesor${!prof.gpu ? ' s integrovanou grafikou' : ''}, s ktorým celá zostava prešla kontrolou kompatibility. Na účel „${PURPOSES[req.purpose].toLowerCase()}“ vyšší výkon nepotrebuješ — ušetrené peniaze ti zostanú.`;
    else if (p.slot === 'cpu')
      p.why = `Z procesorov${prof.minCores ? ` s aspoň ${prof.minCores} jadrami` : ''}${!prof.gpu ? ' s integrovanou grafikou' : ''} sme vybrali ten, s ktorým sa celá kompatibilná zostava zmestila do rozpočtu a zostalo čo najviac na ${prof.gpu ? 'grafiku a procesor' : 'procesor'}. Výkon odhadujeme len podľa ceny modelu, nie podľa testov; procesor má stáť aspoň ${Math.round(minCpuShare * 100)} % ceny grafickej karty, aby bola zostava vyvážená.`;
    if (p.slot === 'gpu')
      p.why = `Najdrahší model čipu (${p.cand.sp.gpuChip}, ${p.cand.sp.vramGb} GB), s ktorým sa celá kompatibilná zostava zmestila do rozpočtu; z kariet s týmto čipom berieme najlacnejšiu.${prof.minVram ? ` Pre zvolené použitie chceme aspoň ${prof.minVram} GB grafickej pamäte.` : ''}`;
  }
  const report = checkBuild(best.build);
  if (report.counts.WARNING) notes.push(...report.results.filter((x) => x.status === 'WARNING').map((x) => `${x.title}: ${x.message}`));
  return { ok: true, picks: best.picks, total: best.total, notes };
}

export interface Option {
  kind: 'best' | 'cheaper' | 'higher';
  result: Result;
}

/** Best build for the budget plus a cheaper and a one-step-higher alternative (same purpose and requirements, other budget). Labels are arithmetic only. */
export function recommendOptions(req: Request, pool: Cand[]): Option[] {
  const best = recommend(req, pool);
  if (!best.ok) return [{ kind: 'best', result: best }];
  const out: Option[] = [{ kind: 'best', result: best }];
  const sig = (r: Result) => r.picks.map((p) => p.cand.id).join('|');
  const seen = new Set([sig(best)]);
  const tryBudget = (kind: Option['kind'], budgets: number[], ok: (r: Result) => boolean) => {
    for (const b of budgets) {
      const r = recommend({ ...req, budget: Math.round(b) }, pool);
      if (r.ok && ok(r) && !seen.has(sig(r))) {
        seen.add(sig(r));
        out.push({ kind, result: r });
        return;
      }
    }
  };
  tryBudget('cheaper', [0.9, 0.8, 0.7].map((f) => best.total * f), (r) => r.total <= best.total * 0.95);
  tryBudget('higher', [1.15, 1.3, 1.5].map((f) => req.budget * f), (r) => r.total >= best.total * 1.08);
  return out;
}
