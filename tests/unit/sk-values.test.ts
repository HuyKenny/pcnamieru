import { describe, expect, it } from 'vitest';
import { skValue } from '@/lib/catalog/sk-values';

describe('skValue', () => {
  it('turns Czech feed values into Slovak', () => {
    expect(skValue('Uzavřená')).toBe('Uzavretá');
    expect(skValue('Jednořádkový')).toBe('Jednoriadkový');
    expect(skValue('Kompaktní TKL (75%)')).toBe('Kompaktný TKL (75%)');
    expect(skValue('Plně (Full-modular)')).toBe('Plne (Full-modular)');
    expect(skValue('2 milionů hodin')).toBe('2 milióny hodín');
    expect(skValue('Šeříkovo modrá')).toBe('Orgovánovo modrá');
    expect(skValue('Přes uši')).toBe('Cez uši');
  });
  it('leaves Slovak values and codes alone', () => {
    for (const v of ['Uzavretá', 'AM5', 'DDR5', '80 PLUS Gold', 'Nie je', 'Bezdrôtové']) expect(skValue(v)).toBe(v);
  });
});
