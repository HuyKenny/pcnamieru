// Processor detail pages as hubs (SEO round 2, 29. 11. 2026: "ryzen 7 9800x3d" 1 400+800/měs., "ryzen 5 5600" 1 200 …,
// ~25 tis. hledání na modely procesorů, KD 0–4). Everything is derived from the published parameters and today's catalog:
// what the CPU needs (socket -> boards, memory type, cooler), its nearest neighbours on the same socket, the builds that
// use it and a FAQ answered from data. No benchmark scores, no estimates.
import type { Product } from '@/types/catalog';
import { formatEur } from '@/lib/pricing';

const param = (p: Product, re: RegExp) => p.params.find(([k]) => re.test(k))?.[1];
const low = (p: Product) => p.offers[0]?.price ?? Infinity;

export interface CpuHub {
  name: string;
  short: string; // "Ryzen 7 9800X3D" — how people search it
  socket?: string;
  boards: { count: number; low: Product | null; chipsets: string[] };
  coolers: { count: number; low: Product | null; minTdp?: number } | null; // null = cooler in the box
  memory: string[];
  neighbours: Array<{ p: Product; cores?: number; threads?: number; boost?: string; l3?: string; tdp?: number }>;
  faq: [string, string][];
}

export function cpuHub(p: Product, all: Product[], builds: Array<{ name: string; slug: string; cpuId?: string }>): CpuHub {
  const s = p.specs;
  const short = p.name.replace(/^(AMD|Intel)\s+/i, '').replace(/\s*\(.*$/, '').trim();
  const boardsAll = s.socket ? all.filter((x) => x.cat === 'motherboard' && x.offers.length && x.specs.socket === s.socket).sort((a, b) => low(a) - low(b)) : [];
  const chipCount = new Map<string, number>();
  for (const b of boardsAll) if (b.specs.chipset) chipCount.set(b.specs.chipset, (chipCount.get(b.specs.chipset) ?? 0) + 1);
  const chipsets = [...chipCount.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c).slice(0, 6);
  const needCooler = s.coolerIncluded !== true;
  const coolersAll =
    needCooler && s.socket
      ? all
          .filter((x) => (x.cat === 'cooler' || x.cat === 'aio') && x.offers.length && x.specs.coolerSockets?.includes(s.socket!) && (!s.tdpW || (x.specs.coolerTdpW ?? 0) >= s.tdpW))
          .sort((a, b) => low(a) - low(b))
      : [];
  const memory = s.memoryTypes ?? [];
  const neighbours = s.socket
    ? all
        .filter((x) => x.cat === 'cpu' && x.id !== p.id && x.offers.length && x.specs.socket === s.socket)
        .sort((a, b) => Math.abs(low(a) - low(p)) - Math.abs(low(b) - low(p)))
        .slice(0, 3)
    : [];
  const row = (x: Product) => ({ p: x, cores: x.specs.cores, threads: x.specs.threads, boost: param(x, /boost frekvencia/i), l3: param(x, /^l3 cache/i), tdp: x.specs.tdpW });

  const faq: [string, string][] = [];
  if (s.socket)
    faq.push([
      `Aká základná doska k ${short}?`,
      `${short} má päticu ${s.socket}, takže potrebuješ dosku s rovnakou päticou.${boardsAll.length ? ` V ponuke obchodov je dnes ${boardsAll.length} takýchto dosiek${chipsets.length ? ` (najčastejšie s čipsetom ${chipsets.slice(0, 3).join(', ')})` : ''}, najlacnejšia za ${formatEur(boardsAll[0]!.offers[0]!.price)}.` : ''} Staršia doska môže potrebovať aktualizáciu BIOSu, over podporu procesora u výrobcu dosky.`,
    ]);
  if (memory.length) faq.push([`Aké pamäte podporuje ${short}?`, `Podľa výrobcu pamäte ${memory.join(' a ')}.${param(p, /max\. rýchlosť ddr5/i) ? ` Najvyššia oficiálne podporovaná rýchlosť DDR5 je ${param(p, /max\. rýchlosť ddr5/i)}.` : ''} Typ pamäte musí sedieť aj s doskou.`]);
  if (s.coolerIncluded != null)
    faq.push([
      `Je pri ${short} chladič v balení?`,
      s.coolerIncluded
        ? `Áno, v balení je chladič${param(p, /model boxového chladiča/i) ? ` (${param(p, /model boxového chladiča/i)})` : ''}. Na tichší chod sa oplatí kúpiť lepší.`
        : `Nie, chladič treba kúpiť osobitne.${coolersAll.length ? ` Chladičov s päticou ${s.socket}${s.tdpW ? ` a chladiacim výkonom aspoň ${s.tdpW} W` : ''} je v ponuke ${coolersAll.length}, najlacnejší za ${formatEur(coolersAll[0]!.offers[0]!.price)}.` : ''}`,
    ]);
  if (s.igpu != null) faq.push([`Má ${short} integrovanú grafiku?`, s.igpu ? `Áno${s.igpuName ? ` (${s.igpuName})` : ''}. Na kanceláriu a video stačí, na hranie potrebuješ samostatnú grafickú kartu.` : `Nie. Bez samostatnej grafickej karty počítač nezobrazí obraz.`]);
  if (s.tdpW) faq.push([`Aký zdroj potrebujem k ${short}?`, `Procesor má TDP ${s.tdpW} W. Veľkosť zdroja určuje hlavne grafická karta; celú zostavu spočíta naša kalkulačka zdroja.`]);
  if (s.cores) faq.push([`Koľko jadier má ${short}?`, `${s.cores} jadier${s.threads ? ` a ${s.threads} vlákien` : ''}${param(p, /boost frekvencia/i) ? `, maximálny boost ${param(p, /boost frekvencia/i)}` : ''}${param(p, /^l3 cache/i) ? `, L3 cache ${param(p, /^l3 cache/i)}` : ''}.`]);
  const inBuilds = builds.filter((b) => b.cpuId === p.id);
  if (inBuilds.length) faq.push([`V ktorých zostavách je ${short}?`, `Dnes ho používame v zostavách: ${inBuilds.map((b) => b.name).join(', ')}.`]);

  return {
    name: p.name,
    short,
    socket: s.socket,
    boards: { count: boardsAll.length, low: boardsAll[0] ?? null, chipsets },
    coolers: needCooler ? { count: coolersAll.length, low: coolersAll[0] ?? null, minTdp: s.tdpW } : null,
    memory,
    neighbours: [row(p), ...neighbours.map(row)],
    faq,
  };
}
