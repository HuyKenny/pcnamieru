// Product description written from the product's own parameters (Kenny 29. 11. 2026: "products always miss a description").
// Shop descriptions are not republished (copyright, duplicate content). Every sentence states only values present in the specs;
// a missing value drops the sentence, nothing is estimated. Counts of matching parts come from the live catalog.
import type { Product, Specs } from '@/types/catalog';

const n = (x: number) => x.toLocaleString('sk-SK');
/** Slovak plural: 1 jadro, 2–4 jadrá, 5+ jadier. */
export const pl = (x: number, one: string, few: string, many: string) => `${n(x)} ${x === 1 ? one : x >= 2 && x <= 4 ? few : many}`;
const list = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} a ${xs[xs.length - 1]}`);
const inch = (x: string) => x.replace(/(\d)\.(\d)/g, '$1,$2');
const cap = (gb: number) => (gb >= 1000 ? `${n(Math.round((gb / 1000) * 10) / 10)} TB` : `${n(gb)} GB`);
const sentence = (...parts: (string | false | null | undefined | 0)[]) => {
  const t = parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  return t ? (/[.!?]$/.test(t) ? t : `${t}.`) : '';
};

export interface DescribeCtx {
  /** all products of the catalog (for "fits N cases" style counts); omit to skip the counts */
  all?: Product[];
}

const count = (all: Product[] | undefined, f: (p: Product) => boolean) => (all ? all.filter((p) => p.offers.length && f(p)).length : 0);

function cpu(p: Product, s: Specs, c: DescribeCtx): string[] {
  const out = [
    sentence(
      `${p.name} je procesor`,
      s.socket && `pre päticu ${s.socket}`,
      s.cores && s.threads && `s ${pl(s.cores, 'jadrom', 'jadrami', 'jadrami')} a ${pl(s.threads, 'vláknom', 'vláknami', 'vláknami')}`,
      s.tdpW && `a TDP ${n(s.tdpW)} W`,
    ),
    s.igpu === true ? sentence(`Má integrovanú grafiku${s.igpuName ? ` (${s.igpuName})` : ''}, takže počítač zobrazí obraz aj bez samostatnej grafickej karty`) : '',
    s.igpu === false ? sentence('Integrovanú grafiku nemá: zostava s ním potrebuje samostatnú grafickú kartu') : '',
    s.memoryTypes?.length ? sentence(`Podporuje operačné pamäte ${list(s.memoryTypes)}`) : '',
    s.coolerIncluded === true ? sentence('Chladič je súčasťou balenia') : s.coolerIncluded === false ? sentence('Chladič nie je v balení, treba ho dokúpiť') : '',
  ];
  const mb = count(c.all, (x) => x.cat === 'motherboard' && !!s.socket && x.specs.socket === s.socket);
  if (mb) out.push(sentence(`Pasuje do základných dosiek s päticou ${s.socket}: porovnávame ceny ${pl(mb, 'takejto dosky', 'takýchto dosiek', 'takýchto dosiek')}`));
  return out;
}

function gpu(p: Product, s: Specs, c: DescribeCtx): string[] {
  const out = [
    sentence(`${p.name} je grafická karta`, s.gpuChip && `s čipom ${s.gpuChip}`, s.vramGb && `a ${n(s.vramGb)} GB grafickej pamäte`),
    s.gpuPcie ? sentence(`Do základnej dosky sa pripája cez ${s.gpuPcie}`) : '',
    s.gpuPower ? sentence(s.gpuPower === 'none' ? 'Nepotrebuje prídavné napájanie zo zdroja' : `Prídavné napájanie: ${s.gpuPower}`) : '',
    s.boardPowerW ? sentence(`Oficiálny príkon karty s týmto čipom je podľa výrobcu čipu ${n(s.boardPowerW)} W`) : '',
    s.gpuRecommendedPsuW ? sentence(`Odporúčaný zdroj má mať aspoň ${n(s.gpuRecommendedPsuW)} W`) : '',
  ];
  if (s.gpuLengthMm) {
    const fit = count(c.all, (x) => x.cat === 'case' && !!x.specs.caseMaxGpuMm && x.specs.caseMaxGpuMm >= s.gpuLengthMm!);
    out.push(
      sentence(
        `Karta je dlhá ${n(s.gpuLengthMm)} mm${s.gpuSlots ? ` a zaberá ${pl(s.gpuSlots, 'slot', 'sloty', 'slotov')}` : ''}${fit ? ':' : ''}`,
        fit ? `vojde sa do ${pl(fit, 'skrine', 'skríň', 'skríň')} z nášho porovnania, pri ktorých výrobca uvádza maximálnu dĺžku grafiky` : '',
      ),
    );
  }
  return out;
}

function motherboard(p: Product, s: Specs): string[] {
  return [
    sentence(`${p.name} je základná doska`, s.formFactor && `formátu ${s.formFactor}`, s.socket && `pre procesory s päticou ${s.socket}`, s.chipset && `s čipsetom ${s.chipset}`),
    s.memorySlots && s.memoryType ? sentence(`Má ${pl(s.memorySlots, 'slot', 'sloty', 'slotov')} pre pamäte ${s.memoryType}${s.maxMemoryGb ? ` s kapacitou až ${n(s.maxMemoryGb)} GB` : ''}`) : '',
    s.m2Slots != null || s.sataPorts != null
      ? sentence('Disky pripojíš do', list([s.m2Slots != null ? pl(s.m2Slots, 'slotu M.2', 'slotov M.2', 'slotov M.2') : '', s.sataPorts != null ? pl(s.sataPorts, 'portu SATA', 'portov SATA', 'portov SATA') : ''].filter(Boolean)))
      : '',
    s.wifi === true ? sentence('Wi-Fi je priamo na doske') : s.wifi === false ? sentence('Wi-Fi na doske nie je: pripojenie káblom, alebo cez prídavnú kartu') : '',
    s.cpuGenerations?.length ? sentence(`Podporované generácie procesorov: ${list(s.cpuGenerations.slice(0, 6).map((g) => g.replace(/\s*-\s*/, ' ')))}`) : '',
  ];
}

function ram(p: Product, s: Specs): string[] {
  return [
    sentence(
      `${p.name} je operačná pamäť`,
      s.memoryType,
      s.ramModules && s.ramModuleGb ? `v sade ${s.ramModules} × ${n(s.ramModuleGb)} GB` : '',
      s.ramTotalGb && `(spolu ${n(s.ramTotalGb)} GB)`,
      s.ramSpeedMts && `s rýchlosťou ${n(s.ramSpeedMts)} MT/s`,
      s.ramCl && `a časovaním CL${s.ramCl}`,
    ),
    s.ramProfiles?.length ? sentence(`Podporuje profily ${list(s.ramProfiles)}: uvedenú rýchlosť zapneš jedným prepínačom v BIOSe`) : '',
    s.ramFormat === 'SO-DIMM' ? sentence('Moduly SO-DIMM sú pre notebooky a mini PC, do bežnej základnej dosky stolného počítača nepasujú') : '',
    s.memoryType ? sentence(`Hodí sa do základných dosiek s pamäťou ${s.memoryType}, pamäte DDR4 a DDR5 nie sú vzájomne zameniteľné`) : '',
  ];
}

function storage(p: Product, s: Specs): string[] {
  const nvme = /nvme/i.test(s.storageInterface ?? '');
  return [
    sentence(`${p.name} je ${s.storageType === 'HDD' ? 'pevný disk' : 'SSD disk'}`, s.capacityGb && `s kapacitou ${cap(s.capacityGb)}`, s.storageFormat && `vo formáte ${inch(s.storageFormat)}`),
    s.storageInterface ? sentence(`Rozhranie: ${s.storageInterface}`) : '',
    s.readMbs ? sentence(`Uvádzaná rýchlosť sekvenčného čítania je až ${n(s.readMbs)} MB/s`) : '',
    nvme ? sentence('Potrebuje voľný slot M.2 s podporou NVMe na základnej doske') : /sata/i.test(s.storageInterface ?? '') && !/m\.2/i.test(s.storageFormat ?? '') ? sentence('Pripája sa káblom SATA a napájaním zo zdroja') : '',
  ];
}

function psu(p: Product, s: Specs): string[] {
  return [
    sentence(`${p.name} je počítačový zdroj`, s.psuW && `s výkonom ${n(s.psuW)} W`, s.psuFormat && `vo formáte ${s.psuFormat}`),
    s.psuEfficiency ? sentence(`Certifikácia účinnosti: ${s.psuEfficiency}`) : '',
    s.psuModular ? sentence(/^(ne|nie)$/i.test(s.psuModular) ? 'Káble sú pevne pripojené (nemodulárny zdroj)' : /čiastočne|částečně|semi/i.test(s.psuModular) ? 'Kabeláž je čiastočne modulárna' : /plne|plně|full/i.test(s.psuModular) ? 'Kabeláž je plne modulárna: pripojíš len káble, ktoré potrebuješ' : `Kabeláž: ${s.psuModular}`) : '',
    s.psu16pin ? sentence(`Má ${pl(s.psu16pin, 'konektor', 'konektory', 'konektorov')} 12V-2x6 / 12VHPWR (16 pin) pre nové grafické karty`) : '',
    s.psu8pin ? sentence(`Pre grafiku ponúka ${pl(s.psu8pin, 'konektor', 'konektory', 'konektorov')} PCIe 8 pin`) : '',
    s.psuLengthMm ? sentence(`Dĺžka zdroja je ${n(s.psuLengthMm)} mm`) : '',
  ];
}

function pcCase(p: Product, s: Specs): string[] {
  return [
    sentence(`${p.name} je PC skriňa`, s.caseSize && `(${s.caseSize})`, s.caseFormFactors?.length && `pre základné dosky ${list(s.caseFormFactors)}`),
    s.caseMaxGpuMm || s.caseMaxCoolerMm
      ? sentence('Pojme', list([s.caseMaxGpuMm ? `grafickú kartu dlhú až ${n(s.caseMaxGpuMm)} mm` : '', s.caseMaxCoolerMm ? `chladič procesora vysoký až ${n(s.caseMaxCoolerMm)} mm` : ''].filter(Boolean)))
      : '',
    s.caseRadiatorsMm?.length ? sentence(`Vodné chladenie: radiátory ${list(s.caseRadiatorsMm.map((x) => `${x} mm`))}`) : '',
    s.caseFansIncluded ? sentence(`V balení ${s.caseFansIncluded === 1 ? 'je' : 'sú'} ${pl(s.caseFansIncluded, 'ventilátor', 'ventilátory', 'ventilátorov')}`) : '',
  ];
}

function cooler(p: Product, s: Specs): string[] {
  const aio = s.coolerType === 'aio' || p.cat === 'aio';
  return [
    sentence(`${p.name} je ${aio ? 'vodné chladenie procesora (AIO)' : 'vzduchový chladič procesora'}`, aio && s.radiatorMm && `s radiátorem ${n(s.radiatorMm)} mm`, !aio && s.coolerHeightMm && `vysoký ${n(s.coolerHeightMm)} mm`),
    s.coolerTdpW ? sentence(`Uvádzaný chladiaci výkon je až ${n(s.coolerTdpW)} W TDP`) : '',
    s.coolerSockets?.length ? sentence(`Podporované pätice: ${list(s.coolerSockets.slice(0, 10))}`) : '',
    !aio && s.coolerHeightMm ? sentence('Pred nákupom over, že skriňa pojme chladič tejto výšky (konfigurátor to skontroluje)') : '',
  ];
}

const simple: Partial<Record<Product['cat'], (p: Product, s: Specs) => string[]>> = {
  fan: (p, s) => [sentence(`${p.name} je ${s.fanCount && s.fanCount > 1 ? `sada ${pl(s.fanCount, 'ventilátora', 'ventilátorov', 'ventilátorov')}` : 'ventilátor do skrine'}`, s.fanMm && `s veľkosťou ${n(s.fanMm)} mm`)],
  monitor: (p, s) => [
    sentence(`${p.name} je monitor`, s.screenInch && `s uhlopriečkou ${String(s.screenInch).replace('.', ',')}"`, s.resolution && `a rozlíšením ${s.resolution}`),
    s.refreshHz || s.panel ? sentence(list([s.refreshHz ? `Obnovovacia frekvencia ${n(s.refreshHz)} Hz` : '', s.panel ? `panel ${s.panel}` : ''].filter(Boolean))) : '',
  ],
  keyboard: (p, s) => [sentence(`${p.name} je ${s.wireless === true ? 'bezdrôtová' : s.wireless === false ? 'drôtová' : ''} klávesnica k počítaču`)],
  mouse: (p, s) => [sentence(`${p.name} je ${s.wireless === true ? 'bezdrôtová' : s.wireless === false ? 'drôtová' : ''} počítačová myš`)],
  headset: (p, s) => [sentence(`${p.name} je ${s.wireless === true ? 'bezdrôtový' : s.wireless === false ? 'drôtový' : ''} headset (slúchadlá s mikrofónom)`)],
};

const SKIP_PARAM = /^(základná farba|farba kláves|vhodné pre|určené pre|určeno pro|ean|kód|záruka|hmotnosť balenia|distribuce|stav tovaru|trieda zariadenia)/i;
/** "Podľa údajov obchodu: …" from the shop's raw parameters (deduplicated, at most 6). */
function fromParams(p: Product): string {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const [k, v] of p.params) {
    const key = k.replace(/\s*\((?!max|min)[^)]{1,8}\)\s*|\.$/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    const dupe = `${key.split(' ')[0]}=${v.toLowerCase()}`;
    if (!v || SKIP_PARAM.test(key) || seen.has(key) || seen.has(dupe) || v.length > 60 || /^(ne|nie)$/i.test(v)) continue;
    seen.add(key).add(dupe);
    const val = /^(ano|áno)$/i.test(v) ? 'áno' : /^\p{Lu}\p{Ll}/u.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v;
    parts.push(`${key} ${val}`);
    if (parts.length >= 6) break;
  }
  return parts.length >= 2 ? sentence(`Podľa údajov obchodu: ${parts.join(', ')}`) : '';
}

/** Paragraph(s) describing the product from its specs. Empty array when there is nothing factual to say. */
export function describe(p: Product, c: DescribeCtx = {}): string[] {
  const s = p.specs;
  const lines =
    p.cat === 'cpu' ? cpu(p, s, c)
    : p.cat === 'gpu' ? gpu(p, s, c)
    : p.cat === 'motherboard' ? motherboard(p, s)
    : p.cat === 'ram' ? ram(p, s)
    : p.cat === 'ssd' || p.cat === 'hdd' ? storage(p, s)
    : p.cat === 'psu' ? psu(p, s)
    : p.cat === 'case' ? pcCase(p, s)
    : p.cat === 'cooler' || p.cat === 'aio' ? cooler(p, s)
    : (simple[p.cat]?.(p, s) ?? []);
  let text = lines.filter((x) => x && x.length > 3);
  // only the name and the category ("X je SSD disk.") is no description: add the shop's parameters, or give up
  const thin = text.length <= 1;
  if (thin) {
    const extra = fromParams(p);
    if (extra) text = [...text, extra];
    else if (!text.length || !/\d/.test(text[0]!.replace(p.name, ''))) return [];
  }
  // two paragraphs: what it is, then compatibility / details
  return text.length > 2 ? [text.slice(0, 2).join(' '), text.slice(2).join(' ')] : text.length ? [text.join(' ')] : [];
}
