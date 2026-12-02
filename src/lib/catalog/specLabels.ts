// Human-readable spec rows per category (detail page, comparison, picker summaries). Missing values render as
// "Údaj nie je k dispozícii" — never a guess.
import type { CategoryKey } from './categories';
import type { Specs } from '@/types/catalog';

export const NA = 'Údaj nie je k dispozícii';
const FF: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX', DTX: 'Mini-DTX', CEB: 'SSI-CEB', EEB: 'SSI-EEB', 'XL-ATX': 'XL-ATX' };
const ff = (v: string) => FF[v] ?? v;
const gb = (n: number) => (n >= 1000 && n % 1000 === 0 ? `${n / 1000} TB` : `${n} GB`);
const yesNo = (b: boolean) => (b ? 'áno' : 'nie');

type Row = [label: string, key: keyof Specs, fmt?: (v: never) => string];
const mm = (v: number) => `${v} mm`;
const w = (v: number) => `${v} W`;

export const SPEC_ROWS: Record<CategoryKey, Row[]> = {
  cpu: [
    ['Pätica', 'socket'],
    ['Počet jadier', 'cores', (v: number) => `${v} ${v === 1 ? 'jadro' : v <= 4 ? 'jadrá' : 'jadier'}`],
    ['Počet vlákien', 'threads', (v: number) => `${v} ${v === 1 ? 'vlákno' : v <= 4 ? 'vlákna' : 'vlákien'}`],
    ['TDP', 'tdpW', w],
    ['Integrovaná grafika', 'igpuName'],
    ['Podporované pamäte', 'memoryTypes', (v: string[]) => v.join(', ')],
    ['Chladič v balení', 'coolerIncluded', yesNo],
    ['Generácia', 'cpuGeneration'],
  ],
  cooler: [
    ['Typ', 'coolerType', (v: string) => (v === 'aio' ? 'vodné (AIO)' : 'vzduchový')],
    ['Výška', 'coolerHeightMm', mm],
    ['Chladiaci výkon (TDP)', 'coolerTdpW', w],
    ['Podporované pätice', 'coolerSockets', (v: string[]) => v.join(', ')],
  ],
  aio: [
    ['Radiátor', 'radiatorMm', mm],
    ['Chladiaci výkon (TDP)', 'coolerTdpW', w],
    ['Podporované pätice', 'coolerSockets', (v: string[]) => v.join(', ')],
  ],
  motherboard: [
    ['Pätica', 'socket'],
    ['Čipset', 'chipset'],
    ['Formát', 'formFactor', ff],
    ['Typ pamäte', 'memoryType'],
    ['Pamäťové sloty', 'memorySlots'],
    ['Max. kapacita RAM', 'maxMemoryGb', (v: number) => gb(v)],
    ['Sloty M.2', 'm2Slots'],
    ['Porty SATA', 'sataPorts'],
    ['Wi-Fi', 'wifi', yesNo],
    ['Podporované generácie CPU', 'cpuGenerations', (v: string[]) => v.join(', ')],
  ],
  ram: [
    ['Typ', 'memoryType'],
    ['Kapacita spolu', 'ramTotalGb', (v: number) => gb(v)],
    ['Moduly', 'ramModules', (v: number) => `${v} ×`],
    ['Kapacita modulu', 'ramModuleGb', (v: number) => gb(v)],
    ['Rýchlosť', 'ramSpeedMts', (v: number) => `${v} MT/s`],
    ['Časovanie', 'ramCl', (v: number) => `CL${v}`],
    ['Profily', 'ramProfiles', (v: string[]) => v.join(', ')],
  ],
  gpu: [
    ['Grafický čip', 'gpuChip'],
    ['Pamäť', 'vramGb', (v: number) => `${v} GB`],
    ['Dĺžka karty', 'gpuLengthMm', mm],
    ['Šírka (sloty)', 'gpuSlots', (v: number) => `${String(v).replace('.', ',')} ${Number.isInteger(v) ? (v === 1 ? 'slot' : v <= 4 ? 'sloty' : 'slotov') : 'slotu'}`],
    ['Napájací konektor', 'gpuPower', (v: string) => (v === 'none' ? 'nevyžaduje' : v)],
    ['Odporúčaný zdroj', 'gpuRecommendedPsuW', w],
    ['Príkon čipu (výrobca)', 'boardPowerW', w],
    ['Rozhranie', 'gpuPcie'],
  ],
  ssd: [
    ['Kapacita', 'capacityGb', (v: number) => gb(v)],
    ['Rozhranie', 'storageInterface'],
    ['Formát', 'storageFormat'],
    ['Čítanie', 'readMbs', (v: number) => `${v} MB/s`],
  ],
  hdd: [
    ['Kapacita', 'capacityGb', (v: number) => gb(v)],
    ['Rozhranie', 'storageInterface'],
    ['Formát', 'storageFormat'],
    ['Čítanie', 'readMbs', (v: number) => `${v} MB/s`],
  ],
  psu: [
    ['Výkon', 'psuW', w],
    ['Formát', 'psuFormat'],
    ['Účinnosť', 'psuEfficiency'],
    ['Modularita', 'psuModular'],
    ['Konektory 16pin (12V-2x6)', 'psu16pin'],
    ['Konektory PCIe 6+2pin', 'psu8pin'],
    ['Dĺžka', 'psuLengthMm', mm],
  ],
  case: [
    ['Formáty dosiek', 'caseFormFactors', (v: string[]) => v.map(ff).join(', ')],
    ['Max. dĺžka grafiky', 'caseMaxGpuMm', mm],
    ['Max. výška chladiča', 'caseMaxCoolerMm', mm],
    ['Max. dĺžka zdroja', 'caseMaxPsuMm', mm],
    ['Radiátory', 'caseRadiatorsMm', (v: number[]) => v.map((x) => `${x} mm`).join(', ')],
    ['Veľkosť', 'caseSize'],
    ['Ventilátory v balení', 'caseFansIncluded'],
  ],
  fan: [
    ['Veľkosť', 'fanMm', mm],
    ['Kusov v balení', 'fanCount'],
  ],
  os: [],
  monitor: [
    ['Uhlopriečka', 'screenInch', (v: number) => `${String(v).replace('.', ',')}"`],
    ['Rozlíšenie', 'resolution'],
    ['Obnovovacia frekvencia', 'refreshHz', (v: number) => `${v} Hz`],
    ['Panel', 'panel'],
  ],
  keyboard: [['Bezdrôtová', 'wireless', yesNo]],
  mouse: [['Bezdrôtová', 'wireless', yesNo]],
  headset: [['Bezdrôtový', 'wireless', yesNo]],
};

export function specRows(cat: CategoryKey, s: Specs): Array<[string, string]> {
  return SPEC_ROWS[cat].map(([label, key, fmt]) => {
    const v = s[key];
    if (v === undefined || v === null || (Array.isArray(v) && !v.length)) return [label, NA];
    return [label, fmt ? (fmt as (x: unknown) => string)(v) : String(v)];
  });
}

/** One-line summary for lists (first 3–4 known values). */
export function specSummary(cat: CategoryKey, s: Specs, max = 4): string {
  return specRows(cat, s)
    .filter(([, v]) => v !== NA)
    .slice(0, max)
    .map(([l, v]) => (/^(Pätica|Typ|Formát|Grafický čip|Rozhranie|Panel)$/.test(l) || /\d/.test(v) ? v : `${l.toLowerCase()} ${v}`))
    .join(' · ');
}
