import { describe, expect, it } from 'vitest';
import { extractSpecs, gpu16pinNeeded, gpu8pinNeeded, normFormFactor, normSocket } from '@/lib/catalog/params';
import { classify } from '@/lib/catalog/classify';

describe('normalisation', () => {
  it.each([
    ['AMD AM5', 'AM5'],
    ['Intel LGA 1851', 'LGA1851'],
    ['Intel 1700', 'LGA1700'],
    ['AMD AM4', 'AM4'],
  ])('socket %s → %s', (a, b) => expect(normSocket(a)).toBe(b));
  it.each([
    ['Micro ATX', 'mATX'],
    ['Mini ITX', 'ITX'],
    ['Extended ATX', 'E-ATX'],
    ['ATX', 'ATX'],
  ])('form factor %s → %s', (a, b) => expect(normFormFactor(a)).toBe(b));
  it('GPU connectors', () => {
    expect(gpu16pinNeeded('1x 16pin (3x8pin)')).toBe(1);
    expect(gpu8pinNeeded('2x 8pin')).toBe(2);
    expect(gpu8pinNeeded('none')).toBe(0);
  });
});

describe('extractSpecs never guesses', () => {
  it('reads motherboard params', () => {
    const s = extractSpecs('motherboard', { 'socket pre procesory': 'AMD AM5', 'formát dosky': 'Micro ATX', 'typ pamäte': 'DDR5', 'počet slotov pre operačné pamäte': '4' }, 'x');
    expect(s).toMatchObject({ socket: 'AM5', formFactor: 'mATX', memoryType: 'DDR5', memorySlots: 4 });
  });
  it('missing values stay undefined', () => {
    const s = extractSpecs('gpu', {}, 'GeForce RTX 5070');
    expect(s.gpuLengthMm).toBeUndefined();
    expect(s.gpuChip).toBeUndefined();
  });
  it('case radiators and limits', () => {
    const s = extractSpecs('case', { 'max. dĺžka grafickej karty': '410 mm', 'podporované veľkosti vodného chladenia': '120mm radiátor, 240mm radiátor, 360mm radiátor', 'podporované formáty základných dosiek': 'ATX, Micro ATX, Mini ITX' }, 'x');
    expect(s).toMatchObject({ caseMaxGpuMm: 410, caseRadiatorsMm: [120, 240, 360], caseFormFactors: ['ATX', 'mATX', 'ITX'] });
  });
});

describe('classify', () => {
  it('SO-DIMM and notebook parts are excluded', () => {
    expect(classify('Operačné pamäte', 'Kingston 16GB SO-DIMM', { 'vykonanie pamäte ram': 'SO-DIMM', 'typ operačnej pamäte': 'DDR5' })).toBeNull();
  });
  it('accessories filed under memory are not RAM', () => {
    expect(classify('Operačné pamäte', 'HP Quick Release 2', {})).toBeNull();
    expect(classify('Operačné pamäte', 'Kingston FURY 32GB DDR5', { 'typ operačnej pamäte': 'DDR5', 'vykonanie pamäte ram': 'DIMM' })).toBe('ram');
  });
  it('leaf category names of the Smarty.sk feed', () => {
    expect(classify('Procesory', 'AMD Ryzen 5 9600X', {})).toBe('cpu');
    expect(classify('Základné dosky', 'ASUS PRIME B650-PLUS', {})).toBe('motherboard');
    expect(classify('Zdroje', 'Redundant server PSU 750W', {})).toBeNull();
    expect(classify('Grafické karty', 'MSI RTX 5070', {})).toBe('gpu');
  });
  it('liquid vs air coolers, Slovak and Czech spellings', () => {
    expect(classify('Chladiče', 'Arctic Liquid Freezer III 360', { 'typ chladiča procesora': 'Vodný', 'určené pre': 'Procesory' })).toBe('aio');
    expect(classify('Chladiče', 'Arctic Liquid Freezer III 240', { 'typ chladiča procesora': 'Vodní' })).toBe('aio');
    expect(classify('Chladiče', 'Noctua NH-D15', { 'typ chladiča procesora': 'Vzduchový', 'určené pre': 'Procesory' })).toBe('cooler');
    expect(classify('Chladiče', 'Pasívny chladič SSD', { 'určené pre': 'SSD disky' })).toBeNull();
  });
  it('external drives and USB SSDs are not components', () => {
    expect(classify('Pevné disky', 'WD My Passport 2TB', { 'typ úložiska': 'HDD', 'vykonanie disku': 'Externý' })).toBeNull();
    expect(classify('Pevné disky', 'Seagate BarraCuda 2TB', { 'typ úložiska': 'HDD', 'vykonanie disku': 'Interné' })).toBe('hdd');
    expect(classify('SSD', 'Samsung T7 1TB', { 'rozhranie disku': 'USB 3.2 Gen 2 (Type-C)', 'vykonanie disku': 'Externý' })).toBeNull();
    expect(classify('SSD', 'Kingston NV3 1TB', { 'rozhranie disku': 'M.2 (PCIe 4.0 4x NVMe)', 'vykonanie disku': 'Interné' })).toBe('ssd');
  });
  it('headsets: gaming headphones yes, earbuds no', () => {
    expect(classify('Slúchadlá', 'HyperX Cloud II', { mikrofón: 'Áno', 'typ slúchadiel': 'Náhlavný' })).toBe('headset');
    expect(classify('Slúchadlá', 'Samsung Galaxy Buds', { mikrofón: 'Áno', 'typ slúchadiel': 'Špuntová' })).toBeNull();
  });
});
