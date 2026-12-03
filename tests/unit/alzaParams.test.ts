import { describe, expect, it } from 'vitest';
import { alzaClass, alzaParams, labelPairs } from '@/lib/catalog/alzaParams';
import { classify } from '@/lib/catalog/classify';
import { extractSpecs } from '@/lib/catalog/params';

const P = 'Počítače a notebooky | Komponenty';

describe('alzaClass', () => {
  it('maps desktop branches and skips the rest', () => {
    expect(alzaClass(`${P} | Základné dosky | AMD | Socket AM4 | A520`)?.leaf).toBe('Základné dosky');
    expect(alzaClass(`${P} | Disky a SSD | Externé`)).toBeNull();
    expect(alzaClass(`${P} | Pamäte RAM | Pre notebook | DDR4`)).toBeNull();
    expect(alzaClass('Počítače a notebooky | Monitory | Príslušenstvo')).toBeNull();
    expect(alzaClass('Knihy a poukazy | Elektronické knihy')).toBeNull();
  });
});

describe('labelPairs', () => {
  it('reads the glued value/label block at the end of the intro', () => {
    const t = 'Konštrukcia poskytuje stabilný výkon. AMD A520ČipsetAMD AM4SocketmATX (Micro ATX) FormátDDR4Typ pamäte4×Počet slotov RAMKľúčové vlastnosti dosky';
    expect(labelPairs(t).map(([l]) => l)).toEqual(['Čipset', 'Socket', 'Formát', 'Typ pamäte', 'Počet slotov RAM']);
  });
});

describe('alzaParams → specs', () => {
  it('motherboard: socket+chipset from path, rest from block', () => {
    const text = 'Doska. AMD A520ČipsetAMD AM4SocketmATX (Micro ATX) FormátDDR4Typ pamäte4×Počet slotov RAMKľúčové';
    const p = alzaParams(`${P} | Základné dosky | AMD | Socket AM4 | A520`, 'ASUS TUF GAMING A520M-PLUS II', text);
    const s = extractSpecs('motherboard', p, 'ASUS TUF GAMING A520M-PLUS II');
    expect(s.socket).toBe('AM4');
    expect(s.chipset).toBe('A520');
    expect(s.memoryType).toBe('DDR4');
    expect(s.memorySlots).toBe(4);
  });
  it('ssd: capacity from block, drops a block that contradicts the title (series description)', () => {
    const path = `${P} | Disky a SSD`;
    const text = 'Disk. 256 GBKapacitaM.2FormátPCIe Gen3 x4 NVMeRozhranie1 600/600 MB/sRýchlosť čítania/zápisuKľúčové';
    expect(extractSpecs('ssd', alzaParams(path, 'Patriot P300 256GB', text), 'x').capacityGb).toBe(256);
    expect(extractSpecs('ssd', alzaParams(path, 'Patriot P300 128GB', text), 'x').capacityGb).toBe(128);
  });
  it('psu: block watts must agree with the name', () => {
    const text = 'Zdroj. 650 WVýkonATXFormát80 PLUS SilverCertifikáciaNieModularitaKľúčové';
    const ok = extractSpecs('psu', alzaParams(`${P} | Skrinky a zdroje | Zdroje`, 'GIGABYTE P650SS', text), 'x');
    expect(ok.psuW).toBe(650);
    expect(ok.psuFormat).toBe('ATX');
    const bad = extractSpecs('psu', alzaParams(`${P} | Skrinky a zdroje | Zdroje`, 'GIGABYTE P750GM 750W', text), 'x');
    expect(bad.psuW).toBe(750);
    expect(bad.psuEfficiency).toBeUndefined();
  });
  it('monitor: size, resolution, panel and refresh', () => {
    const text = 'Herný monitor. 27"Uhlopriečka2 560 × 1 440 (Quad HD)RozlíšenieVATyp displeja180 HzObnovovacia frekvencia1 ms (GtG)OdozvaKľúčové';
    const p = alzaParams('Počítače a notebooky | Monitory', '27" ASUS ROG Strix XG27WCS', text);
    const s = extractSpecs('monitor', p, '27" ASUS ROG Strix XG27WCS');
    expect(s.screenInch).toBe(27);
    expect(s.refreshHz).toBe(180);
    expect(s.panel).toBe('VA');
    expect(String(s.resolution)).toMatch(/^2560 x 1440/);
  });
  it('gpu: chip from path, memory and power from block', () => {
    const text = 'Karta. GDDR 6/16 GBOperačná pamäťPCIe 4.0 x 16Rozhranie zbernice2× 8-pinPrídavné napájanie750 WOdporúčaný výkon zdrojaKľúčové';
    const p = alzaParams(`${P} | Grafické karty | AMD | Radeon RX 9000 | RX 9070`, 'GIGABYTE Radeon RX 9070 GAMING OC 16G', text);
    const s = extractSpecs('gpu', p, 'x');
    expect(s.gpuChip).toBe('Radeon RX 9070');
    expect(s.vramGb).toBe(16);
    expect(s.gpuRecommendedPsuW).toBe(750);
  });
  it('ram: speed only from the title, never the block clock', () => {
    const p = alzaParams(`${P} | Pamäte RAM | DDR5`, 'Patriot Viper Venom 32 GB KIT DDR5 6400 MHz CL32', 'Pamäť. DDR5Typ pamäte2× 16 GBKapacita pamäte3 200 MHzFrekvenciaCL32LatenciaKľúčové');
    const s = extractSpecs('ram', p, 'Patriot Viper Venom 32 GB KIT DDR5 6400 MHz CL32');
    expect(s.ramSpeedMts).toBe(6400);
    expect(s.ramTotalGb).toBe(32);
  });
  it('cpu: a glued neighbour label can not inflate the TDP', () => {
    const text = 'Procesor. 12/20Počet jadier + počet vlákien5,0 GHzTaktovacia frekvenciaIntel 1700Socket 12/25 MBVeľkosť cache L2/L3148 WTepelný výkonKľúčové';
    const s = extractSpecs('cpu', alzaParams(`${P} | Procesory | Intel`, 'Intel Core i5-14400', text), 'x');
    expect(s.tdpW).toBe(148);
    expect(s.cores).toBe(12);
  });
  it('motherboard: form factor must agree with the model suffix, chipset keeps its trailing letter', () => {
    const text = 'Doska. Intel Z890ČipsetATXFormátDDR5Typ pamäte4×Počet slotov RAMKľúčové';
    const s = extractSpecs('motherboard', alzaParams(`${P} | Základné dosky | Intel | Socket LGA 1851 | Z890`, 'ASUS PRIME Z890M-PLUS WIFI', text), 'x');
    expect(s.formFactor).toBeUndefined();
    const t = extractSpecs('motherboard', alzaParams(`${P} | Základné dosky | AMD | Socket AM5 | A620`, 'ASROCK A620AM-HVS', 'Doska. AMD A620ČipsetKľúčové'), 'x');
    expect(t.chipset).toBe('A620A');
  });
  it('monitor and psu values use the Smarty wording', () => {
    const m = extractSpecs('monitor', alzaParams('Počítače a notebooky | Monitory', '27" X', '27"Uhlopriečka2 560 × 1 440 (Quad HD)RozlíšenieQD-OLEDTyp displeja'), 'x');
    expect(m.resolution).toBe('2560 x 1440 (QHD)');
    expect(m.panel).toBe('OLED');
    const p = extractSpecs('psu', alzaParams(`${P} | Skrinky a zdroje | Zdroje`, 'GIGABYTE P750GM 750W', '750 WVýkonATXFormát80 PLUS GoldCertifikáciaPlnáModularita'), 'x');
    expect(p.psuModular).toBe('Plne (Full-modular)');
  });
  it('classify accepts the mapped leaf', () => {
    const c = alzaClass(`${P} | Disky a SSD`)!;
    expect(classify(c.leaf, 'Patriot P300 256GB', c.extra)).toBe('ssd');
  });
});

import { alzaPrebuilt } from '@/lib/catalog/alzaParams';
describe('alzaPrebuilt', () => {
  it('reads the parts list of an AlzaPC', () => {
    const t = 'Počítač AlzaPC Individual – R7/RX7600:Konfigurácia zostavy:Základná doska ASUS TUF GAMING B550-PLUSProcesor AMD Ryzen 7 5800XTGrafická karta SAPPHIRE PULSE AMD Radeon RX 7600 8GOperačná pamäť Kingston FURY 2x8GB DDR4 3200MHzSSD Kingston FURY Renegade G5 1TBSSD WD Blue 500GBChladič na procesor Noctua NH-D15 G2 LBCPočítačová skriňa SilverStone FLP02 RetroZdroj Seasonic 1200W';
    expect(alzaPrebuilt(t)).toMatchObject({ cpu: 'AMD Ryzen 7 5800XT', gpuRaw: 'SAPPHIRE PULSE AMD Radeon RX 7600 8G', ramGb: 16, storageGb: 1500, aio: false });
  });
  it('returns null without a parts list', () => expect(alzaPrebuilt('Herný počítač bez zoznamu')).toBeNull());
});

import { alzaBrandPc } from '@/lib/catalog/alzaParams';
describe('alzaBrandPc', () => {
  it('accepts a HAL3000 PC whose title and description agree on single values', () => {
    const t = 'Herný PC HAL3000 Alfa Gamer Pro Ti: Procesor AMD Ryzen 7 7800X3D, grafika NVIDIA GeForce RTX 5070 Ti, 32 GB RAM a 2 TB SSD. Windows 11 Home.';
    expect(alzaBrandPc('HAL3000 Alfa Gamer Pro Ti (R7 7800X3D, RTX 5070 Ti)', t)).toMatchObject({ cpu: 'AMD Ryzen 7 7800X3D', gpuRaw: 'GeForce RTX 5070 Ti', ramGb: 32, storageGb: 2000, windows: true });
  });
  it('rejects ambiguous free text and other brands', () => {
    expect(alzaBrandPc('HAL3000 X (i5-14400F, RTX 5060)', 'Procesor Intel Core i5-14400F alebo Intel Core i7-14700F, RTX 5060, 16 GB RAM, 1 TB SSD')).toBeNull();
    expect(alzaBrandPc('Lenovo LOQ Tower', 'AMD Ryzen 7 8745HX RTX 5060 16 GB RAM 1 TB SSD')).toBeNull();
  });
});
