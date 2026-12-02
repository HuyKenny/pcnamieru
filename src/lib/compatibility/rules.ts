// Deterministic compatibility rules. No AI, no guessing: every rule compares concrete spec values and
// returns UNKNOWN when a value it needs is missing. Each rule has unit tests in tests/unit/compatibility.test.ts.
import type { Build, CheckResult, Part, Status } from './types';
import { gpu16pinNeeded, gpu8pinNeeded } from '@/lib/catalog/params';

export interface RuleCtx {
  build: Build;
  one: (slot: keyof Build) => Part | undefined;
  all: (slot: keyof Build) => Part[];
}

export interface Rule {
  id: string;
  title: string;
  run: (ctx: RuleCtx) => CheckResult[];
}

const src = (...ps: Array<Part | undefined>) => [...new Set(ps.flatMap((p) => (p?.src ? [p.src] : [])))];
const r = (rule: Rule, status: Status, message: string, parts: Array<Part | undefined>, advice?: string): CheckResult => ({
  rule: rule.id,
  status,
  title: rule.title,
  message,
  ...(advice ? { advice } : {}),
  parts: parts.flatMap((p) => (p ? [p.id] : [])),
  sources: src(...parts),
});
const unknown = (rule: Rule, what: string, parts: Array<Part | undefined>) =>
  r(rule, 'UNKNOWN', `Chýba údaj: ${what}. Kompatibilitu preto nie je možné overiť.`, parts, 'Over údaj v špecifikácii výrobcu pred nákupom.');

const FF_SIZE: Record<string, number> = { ITX: 1, DTX: 2, mATX: 3, ATX: 4, 'E-ATX': 5, CEB: 5, EEB: 6, 'XL-ATX': 6 };
const FF_LABEL: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX', DTX: 'Mini-DTX', CEB: 'SSI-CEB', EEB: 'SSI-EEB', 'XL-ATX': 'XL-ATX' };
export const ffLabel = (f: string) => FF_LABEL[f] ?? f;

/** "AMD Ryzen 9000" -> "ryzen 9000"; "Intel 14. generace" -> "intel 14"; "Ryzen - řada 7000" -> "ryzen 7000"; "Intel Series 2" -> "intel series 2". */
export function genKey(v: string): string | undefined {
  const s = v.toLowerCase();
  let m = s.match(/ryzen[^\d]*(\d{4})/);
  if (m) return `ryzen ${m[1]}`;
  m = s.match(/(\d{1,2})\.\s*gener[aá]c/);
  if (m) return `intel ${m[1]}`;
  m = s.match(/series\s*(\d)/);
  if (m) return `intel series ${m[1]}`;
  return undefined;
}

export const RULES: Rule[] = [];
const rule = (id: string, title: string, run: (ctx: RuleCtx, self: Rule) => CheckResult[]) => {
  const self: Rule = { id, title, run: (ctx) => run(ctx, self) };
  RULES.push(self);
};

// ---------------------------------------------------------------- CPU × motherboard
rule('cpu-socket', 'Pätica procesora a základnej dosky', ({ one }, self) => {
  const cpu = one('cpu');
  const mb = one('motherboard');
  if (!cpu || !mb) return [];
  const a = cpu.specs.socket;
  const b = mb.specs.socket;
  if (!a || !b) return [unknown(self, !a ? 'patice procesoru' : 'patice základní desky', [cpu, mb])];
  if (a === b) return [r(self, 'COMPATIBLE', `Procesor aj doska majú päticu ${a}.`, [cpu, mb])];
  return [r(self, 'INCOMPATIBLE', `Procesor má päticu ${a}, doska ${b}. Procesor do dosky fyzicky nepasuje.`, [cpu, mb], `Vyber dosku s päticou ${a}, alebo procesor pre ${b}.`)];
});

rule('cpu-generation', 'Podpora generácie procesora doskou', ({ one }, self) => {
  const cpu = one('cpu');
  const mb = one('motherboard');
  if (!cpu || !mb || !cpu.specs.socket || cpu.specs.socket !== mb.specs.socket) return [];
  const gen = cpu.specs.cpuGeneration ? genKey(cpu.specs.cpuGeneration) : undefined;
  const list = (mb.specs.cpuGenerations ?? []).map(genKey).filter(Boolean);
  if (!gen || !list.length) return [unknown(self, !gen ? 'generácia procesora' : 'zoznam podporovaných generácií dosky', [cpu, mb])];
  if (list.includes(gen)) return [r(self, 'COMPATIBLE', `Doska uvádza podporu generácie ${cpu.specs.cpuGeneration}.`, [cpu, mb])];
  return [
    r(
      self,
      'WARNING',
      `Obchod pri doske uvádza podporu generácií: ${(mb.specs.cpuGenerations ?? []).join(', ')}. Generácia ${cpu.specs.cpuGeneration} v zozname nie je.`,
      [cpu, mb],
      'Novšie procesory na rovnakej pätici často vyžadujú aktualizáciu BIOSu. Over zoznam podporovaných procesorov (CPU support list) na webe výrobcu dosky.',
    ),
  ];
});

// ---------------------------------------------------------------- Memory
rule('ram-type-board', 'Typ pamäte a základná doska', ({ one, all }, self) => {
  const mb = one('motherboard');
  const rams = all('ram');
  if (!mb || !rams.length) return [];
  return rams.map((ram) => {
    const a = ram.specs.memoryType;
    const b = mb.specs.memoryType;
    if (!a || !b) return unknown(self, !a ? 'typ pamäte (DDR4/DDR5)' : 'typ pamäte podporovaný doskou', [ram, mb]);
    if (a === b) return r(self, 'COMPATIBLE', `Doska aj pamäť sú ${a}.`, [ram, mb]);
    return r(self, 'INCOMPATIBLE', `Doska podporuje ${b}, pamäť je ${a}. Moduly DDR4 a DDR5 majú iný kľúč a do slota nepasujú.`, [ram, mb], `Vyber pamäť ${b}.`);
  });
});

rule('ram-type-cpu', 'Typ pamäte a procesor', ({ one, all }, self) => {
  const cpu = one('cpu');
  const rams = all('ram');
  if (!cpu || !rams.length) return [];
  return rams.map((ram) => {
    const a = ram.specs.memoryType;
    const list = cpu.specs.memoryTypes;
    if (!a || !list?.length) return unknown(self, !a ? 'typ pamäte' : 'typy pamätí podporované procesorom', [ram, cpu]);
    if (list.includes(a)) return r(self, 'COMPATIBLE', `Procesor podporuje ${list.join(' aj ')}.`, [ram, cpu]);
    return r(self, 'INCOMPATIBLE', `Procesor podporuje len ${list.join(', ')}, pamäť je ${a}.`, [ram, cpu], `Vyber pamäť ${list.join(' alebo ')}.`);
  });
});

rule('ram-slots', 'Počet pamäťových modulov', ({ one, all }, self) => {
  const mb = one('motherboard');
  const rams = all('ram');
  if (!mb || !rams.length) return [];
  const mods = rams.map((x) => (x.specs.ramModules ? x.specs.ramModules * x.qty : undefined));
  if (mods.some((m) => m === undefined)) return [unknown(self, 'počet modulov v balení pamäte', [...rams, mb])];
  const n = mods.reduce<number>((a, b) => a + (b ?? 0), 0);
  const slots = mb.specs.memorySlots;
  if (!slots) return [unknown(self, 'počet pamäťových slotov dosky', [...rams, mb])];
  const out: CheckResult[] = [];
  if (n > slots) out.push(r(self, 'INCOMPATIBLE', `Vybrané pamäte majú ${n} modulov, doska má ${slots} slotov.`, [...rams, mb], `Zníž počet modulov na ${slots} alebo zvoľ kit s väčšími modulmi.`));
  else out.push(r(self, 'COMPATIBLE', `${n} ${n === 1 ? 'modul' : n < 5 ? 'moduly' : 'modulov'} v ${slots} slotoch.`, [...rams, mb]));
  const ddr5 = rams.every((x) => x.specs.memoryType === 'DDR5');
  if (ddr5 && n >= 4)
    out.push(
      r(self, 'WARNING', 'So štyrmi modulmi DDR5 výrobcovia dosiek zvyčajne uvádzajú nižšiu dosiahnuteľnú frekvenciu než s dvoma.', [...rams, mb], 'Pre maximálnu rýchlosť zvoľ kit 2 × väčšie moduly. Podporované zostavy uvádza zoznam QVL výrobcu dosky.'),
    );
  if (rams.length > 1) out.push(r(self, 'WARNING', 'Kombinuješ rôzne pamäťové sady. Zmiešané moduly nemusia bežať na deklarovanej rýchlosti.', rams, 'Pre spoľahlivý chod kúp jednu sadu s potrebnou kapacitou.'));
  return out;
});

rule('ram-capacity', 'Maximálna kapacita pamäte', ({ one, all }, self) => {
  const mb = one('motherboard');
  const rams = all('ram');
  if (!mb || !rams.length) return [];
  const caps = rams.map((x) => (x.specs.ramTotalGb ? x.specs.ramTotalGb * x.qty : undefined));
  if (caps.some((c) => c === undefined) || !mb.specs.maxMemoryGb) return [unknown(self, !mb.specs.maxMemoryGb ? 'maximálna kapacita RAM dosky' : 'kapacita pamäte', [...rams, mb])];
  const total = caps.reduce<number>((a, b) => a + (b ?? 0), 0);
  if (total > mb.specs.maxMemoryGb) return [r(self, 'INCOMPATIBLE', `Spolu ${total} GB, doska podporuje najviac ${mb.specs.maxMemoryGb} GB.`, [...rams, mb], 'Zníž kapacitu pamäte.')];
  return [r(self, 'COMPATIBLE', `Spolu ${total} GB z maximálnych ${mb.specs.maxMemoryGb} GB.`, [...rams, mb])];
});

// ---------------------------------------------------------------- Case
rule('board-case', 'Formát základnej dosky a skriňa', ({ one }, self) => {
  const mb = one('motherboard');
  const pc = one('case');
  if (!mb || !pc) return [];
  const f = mb.specs.formFactor;
  const list = pc.specs.caseFormFactors;
  if (!f || !list?.length) return [unknown(self, !f ? 'formát dosky' : 'podporované formáty dosiek skrine', [mb, pc])];
  if (list.includes(f)) return [r(self, 'COMPATIBLE', `Skriňa podporuje formát ${ffLabel(f)}.`, [mb, pc])];
  const size = FF_SIZE[f] ?? 99;
  const bigger = list.some((x) => (FF_SIZE[x] ?? 0) > size && size <= FF_SIZE.ATX!);
  if (bigger)
    return [
      r(
        self,
        'WARNING',
        `Skriňa výslovne uvádza formáty ${list.map(ffLabel).join(', ')}. ${ffLabel(f)} v zozname nie je, hoci menšie dosky sa do väčších skríň zvyčajne zmestia.`,
        [mb, pc],
        'Over u výrobcu skrine, či má otvory pre dištančné stĺpiky menšieho formátu.',
      ),
    ];
  return [r(self, 'INCOMPATIBLE', `Doska ${ffLabel(f)} je väčšia, než skriňa podporuje (${list.map(ffLabel).join(', ')}).`, [mb, pc], 'Vyber väčšiu skriňu alebo menšiu dosku.')];
});

rule('gpu-length', 'Dĺžka grafickej karty v skrini', ({ one }, self) => {
  const gpu = one('gpu');
  const pc = one('case');
  if (!gpu || !pc) return [];
  const a = gpu.specs.gpuLengthMm;
  const b = pc.specs.caseMaxGpuMm;
  if (!a || !b) return [unknown(self, !a ? 'dĺžka grafickej karty' : 'maximálna dĺžka grafiky v skrini', [gpu, pc])];
  if (a > b) return [r(self, 'INCOMPATIBLE', `Karta je dlhá ${a} mm, skriňa pojme najviac ${b} mm.`, [gpu, pc], 'Zvoľ kratšiu kartu alebo väčšiu skriňu.')];
  if (b - a < 10)
    return [r(self, 'WARNING', `Karta ${a} mm sa do skrine (max. ${b} mm) zmestí s rezervou len ${Math.round((b - a) * 10) / 10} mm.`, [gpu, pc], 'Predné ventilátory alebo radiátor môžu voľnú dĺžku skrátiť — skontroluj manuál skrine.')];
  return [r(self, 'COMPATIBLE', `Karta ${a} mm, skriňa max. ${b} mm.`, [gpu, pc])];
});

rule('cooler-height', 'Výška chladiča v skrini', ({ one }, self) => {
  const c = one('cooler');
  const pc = one('case');
  if (!c || !pc || c.specs.coolerType !== 'air') return [];
  const a = c.specs.coolerHeightMm;
  const b = pc.specs.caseMaxCoolerMm;
  if (!a || !b) return [unknown(self, !a ? 'výška chladiča' : 'maximálna výška chladiča v skrini', [c, pc])];
  if (a > b) return [r(self, 'INCOMPATIBLE', `Chladič je vysoký ${a} mm, skriňa pojme ${b} mm.`, [c, pc], 'Zvoľ nižší chladič, vodné chladenie alebo širšiu skriňu.')];
  if (b - a < 5) return [r(self, 'WARNING', `Chladič ${a} mm v skrini s limitom ${b} mm — rezerva pod 5 mm.`, [c, pc], 'Bočnica s ventilátormi alebo káble môžu priestor zmenšiť.')];
  return [r(self, 'COMPATIBLE', `Chladič ${a} mm, skriňa max. ${b} mm.`, [c, pc])];
});

rule('aio-radiator', 'Radiátor vodného chladenia v skrini', ({ one }, self) => {
  const c = one('cooler');
  const pc = one('case');
  if (!c || !pc || c.specs.coolerType !== 'aio') return [];
  const a = c.specs.radiatorMm;
  const list = pc.specs.caseRadiatorsMm;
  if (!a || !list?.length) return [unknown(self, !a ? 'veľkosť radiátora' : 'podporované radiátory skrine', [c, pc])];
  if (list.includes(a)) return [r(self, 'COMPATIBLE', `Skriňa podporuje radiátor ${a} mm.`, [c, pc])];
  return [r(self, 'INCOMPATIBLE', `Radiátor ${a} mm, skriňa uvádza podporu ${list.join(', ')} mm.`, [c, pc], 'Vyber vodné chladenie s podporovaným radiátorom.')];
});

// ---------------------------------------------------------------- Cooling
rule('cooler-socket', 'Pätica procesora a chladič', ({ one }, self) => {
  const cpu = one('cpu');
  const c = one('cooler');
  if (!cpu || !c) return [];
  const a = cpu.specs.socket;
  const list = c.specs.coolerSockets;
  if (!a || !list?.length) return [unknown(self, !a ? 'pätica procesora' : 'podporované pätice chladiča', [cpu, c])];
  if (list.includes(a)) return [r(self, 'COMPATIBLE', `Chladič podporuje päticu ${a}.`, [cpu, c])];
  return [r(self, 'INCOMPATIBLE', `Chladič uvádza pätice ${list.join(', ')}, procesor má ${a}.`, [cpu, c], `Vyber chladič s podporou ${a}, prípadne over u výrobcu montážnu sadu.`)];
});

rule('cooler-tdp', 'Chladiaci výkon', ({ one }, self) => {
  const cpu = one('cpu');
  const c = one('cooler');
  if (!cpu || !c) return [];
  const a = cpu.specs.tdpW;
  const b = c.specs.coolerTdpW;
  if (!a || !b) return [];
  if (b < a) return [r(self, 'WARNING', `Výrobca chladiča uvádza ${b} W, TDP procesora je ${a} W.`, [cpu, c], 'Procesor môže pri záťaži znižovať takty. Zváž výkonnejší chladič.')];
  return [r(self, 'COMPATIBLE', `Chladič ${b} W pre procesor s TDP ${a} W.`, [cpu, c])];
});

rule('cpu-cooler-missing', 'Chladenie procesora', ({ one }, self) => {
  const cpu = one('cpu');
  if (!cpu || one('cooler')) return [];
  const inc = cpu.specs.coolerIncluded;
  if (inc === true) return [r(self, 'COMPATIBLE', 'Procesor sa dodáva s chladičom v balení.', [cpu])];
  if (inc === false) return [r(self, 'WARNING', 'Procesor sa predáva bez chladiča a v zostave žiadny chladič nie je.', [cpu], 'Pridaj chladič procesora alebo vodné chladenie.')];
  return [unknown(self, 'či je v balení procesora chladič', [cpu])];
});

// ---------------------------------------------------------------- Graphics output
rule('display-output', 'Grafický výstup', ({ one }, self) => {
  const cpu = one('cpu');
  if (!cpu || one('gpu')) return [];
  const ig = cpu.specs.igpu;
  if (ig === true) return [r(self, 'COMPATIBLE', `Bez grafickej karty použiješ integrovanú grafiku procesora${cpu.specs.igpuName ? ` (${cpu.specs.igpuName})` : ''}.`, [cpu])];
  if (ig === false) return [r(self, 'INCOMPATIBLE', 'Procesor nemá integrovanú grafiku a v zostave chýba grafická karta — počítač nebude mať obraz.', [cpu], 'Pridaj grafickú kartu alebo zvoľ procesor s integrovanou grafikou.')];
  return [unknown(self, 'či má procesor integrovanú grafiku', [cpu])];
});

// ---------------------------------------------------------------- Power
rule('psu-gpu-recommended', 'Odporúčaný zdroj pre grafickú kartu', ({ one }, self) => {
  const gpu = one('gpu');
  const psu = one('psu');
  if (!gpu || !psu) return [];
  const need = gpu.specs.gpuRecommendedPsuW;
  const have = psu.specs.psuW;
  if (!need || !have) return [unknown(self, !have ? 'výkon zdroja' : 'odporúčaný zdroj grafickej karty', [gpu, psu])];
  if (have >= need) return [r(self, 'COMPATIBLE', `Zdroj ${have} W, výrobca karty odporúča ${need} W.`, [gpu, psu])];
  return [r(self, 'WARNING', `Zdroj ${have} W je slabší než odporúčanie výrobcu karty (${need} W).`, [gpu, psu], `Zvoľ zdroj aspoň ${need} W.`)];
});

rule('psu-connectors', 'Napájacie konektory grafickej karty', ({ one }, self) => {
  const gpu = one('gpu');
  const psu = one('psu');
  if (!gpu || !psu) return [];
  const power = gpu.specs.gpuPower;
  if (!power) return [unknown(self, 'napájacie konektory grafickej karty', [gpu, psu])];
  if (power === 'none') return [r(self, 'COMPATIBLE', 'Karta nevyžaduje prídavné napájanie.', [gpu, psu])];
  const n16 = gpu16pinNeeded(power) ?? 0;
  const n8 = gpu8pinNeeded(power) ?? 0;
  const p16 = psu.specs.psu16pin;
  const p8 = psu.specs.psu8pin;
  if (n16 > 0) {
    if (p16 === undefined && p8 === undefined) return [unknown(self, 'konektory zdroje', [gpu, psu])];
    if ((p16 ?? 0) >= n16) return [r(self, 'COMPATIBLE', `Karta potrebuje ${n16}× 16pin (12V-2x6/12VHPWR), zdroj ho má.`, [gpu, psu])];
    const viaAdapter = power.match(/\((\d)x8pin\)/i);
    const need8 = viaAdapter?.[1] ? Number(viaAdapter[1]) * n16 : undefined;
    if (need8 && (p8 ?? 0) >= need8)
      return [r(self, 'WARNING', `Zdroj nemá konektor 16pin. Kartu je možné pripojiť redukciou z ${need8}× 8pin (zdroj ich má ${p8}).`, [gpu, psu], 'Redukcia býva v balení karty; over to. Spoľahlivejší je zdroj s natívnym 12V-2x6.')];
    return [r(self, 'INCOMPATIBLE', `Karta potrebuje 16pin konektor, zdroj nemá 16pin ani dosť 8pin konektorov (${p8 ?? 0}).`, [gpu, psu], 'Zvoľ zdroj ATX 3.x s konektorom 12V-2x6.')];
  }
  if (n8 > 0) {
    if (p8 === undefined) return [unknown(self, 'počet PCIe 6+2pin konektorov zdroja', [gpu, psu])];
    if (p8 >= n8) return [r(self, 'COMPATIBLE', `Karta potrebuje ${n8}× PCIe 8pin, zdroj má ${p8}.`, [gpu, psu])];
    return [r(self, 'INCOMPATIBLE', `Karta potrebuje ${n8}× PCIe 8pin, zdroj má len ${p8}.`, [gpu, psu], 'Zvoľ zdroj s dostatkom PCIe konektorov.')];
  }
  return [unknown(self, 'počet napájacích konektorov karty', [gpu, psu])];
});

rule('psu-length', 'Dĺžka zdroja v skrini', ({ one }, self) => {
  const psu = one('psu');
  const pc = one('case');
  if (!psu || !pc) return [];
  const a = psu.specs.psuLengthMm;
  const b = pc.specs.caseMaxPsuMm;
  if (!a || !b) return [];
  if (a > b) return [r(self, 'INCOMPATIBLE', `Zdroj je dlhý ${a} mm, skriňa pojme ${b} mm.`, [psu, pc], 'Zvoľ kratší zdroj alebo väčšiu skriňu.')];
  return [r(self, 'COMPATIBLE', `Zdroj ${a} mm, skriňa max. ${b} mm.`, [psu, pc])];
});

rule('psu-format', 'Formát zdroja', ({ one }, self) => {
  const psu = one('psu');
  const pc = one('case');
  if (!psu || !pc) return [];
  const f = psu.specs.psuFormat;
  if (!f) return [unknown(self, 'formát zdroja', [psu, pc])];
  if (/^SFX/.test(f) && pc.specs.caseFormFactors?.includes('ATX'))
    return [r(self, 'WARNING', 'Zdroj SFX v skrini pre ATX zdroje potrebuje prechodový rámik.', [psu, pc], 'Over, či je rámik v balení zdroja alebo skrine.')];
  return [];
});

// ---------------------------------------------------------------- Storage
const isM2 = (p: Part) => /^M\.2/i.test(p.specs.storageFormat ?? '');
const isSata = (p: Part) => /SATA/i.test(p.specs.storageInterface ?? '') && !isM2(p);

rule('storage-m2', 'Sloty M.2', ({ one, all }, self) => {
  const mb = one('motherboard');
  const drives = [...all('ssd'), ...all('hdd')];
  if (!mb || !drives.length) return [];
  if (drives.some((d) => !d.specs.storageFormat)) return [unknown(self, 'formát disku', [...drives, mb])];
  const n = drives.filter(isM2).reduce((a, d) => a + d.qty, 0);
  if (!n) return [];
  const slots = mb.specs.m2Slots;
  if (slots === undefined) return [unknown(self, 'počet slotov M.2 dosky', [...drives, mb])];
  if (n > slots) return [r(self, 'INCOMPATIBLE', `Diskov M.2: ${n}, doska má ${slots} ${slots === 1 ? 'slot' : slots < 5 ? 'sloty' : 'slotov'} M.2.`, [...drives.filter(isM2), mb], 'Odober disk M.2 alebo použi SATA disk či rozširujúcu kartu.')];
  return [r(self, 'COMPATIBLE', `Diskov M.2: ${n} z ${slots} slotov.`, [...drives.filter(isM2), mb])];
});

rule('storage-sata', 'Porty SATA', ({ one, all }, self) => {
  const mb = one('motherboard');
  const drives = [...all('ssd'), ...all('hdd')].filter(isSata);
  if (!mb || !drives.length) return [];
  const n = drives.reduce((a, d) => a + d.qty, 0);
  const ports = mb.specs.sataPorts;
  if (ports === undefined) return [unknown(self, 'počet portov SATA dosky', [...drives, mb])];
  if (n > ports) return [r(self, 'INCOMPATIBLE', `Diskov SATA: ${n}, doska má ${ports} portov SATA.`, [...drives, mb], 'Zníž počet SATA diskov alebo pridaj radič.')];
  return [r(self, 'COMPATIBLE', `Diskov SATA: ${n} z ${ports} portov.`, [...drives, mb])];
});
