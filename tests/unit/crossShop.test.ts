import { describe, expect, it } from 'vitest';
import { matchRows, sameProduct, type MergeRow } from '@/lib/matching/crossShop';

const r = (title: string, price: number, over: Partial<MergeRow> = {}): MergeRow => ({ title, brand: title.replace(/^\d+"\s*/, '').split(' ')[0]!, cat: 'monitor', price, specs: {}, ...over });

describe('cross-shop merge (no EAN)', () => {
  it('same model with different wording merges', () => {
    expect(sameProduct(r('HP 727pq monitor 27"', 41890), r('27" HP 727pq', 41890))).toBe(true);
    expect(sameProduct(r('Thermaltake LA360 ARGB čierna', 7399, { cat: 'aio' }), r('THERMALTAKE LA360 ARGB Black', 7390, { cat: 'aio' }))).toBe(true);
  });
  it('colour, edition, size and price differences do not merge', () => {
    expect(sameProduct(r('DeepCool LT520', 8199, { cat: 'aio' }), r('DeepCool LT520 White', 9990, { cat: 'aio' }))).toBe(false);
    expect(sameProduct(r('Noctua NF-F12 industrialPPC-2000 IP67', 4599, { cat: 'fan' }), r('NOCTUA NF-F12 industrialPPC-2000 IP67 PWM', 2959, { cat: 'fan' }))).toBe(false);
    expect(sameProduct(r('GIGABYTE Z890 AORUS PRE ICE', 32290, { cat: 'motherboard' }), r('GIGABYTE Z890 AORUS ELITE X ICE', 29290, { cat: 'motherboard' }))).toBe(false);
    expect(sameProduct(r('ASUS XG27WCMS monitor 27"', 49890), r('27" ASUS XG27WCMS', 37900))).toBe(false);
  });
  it('X-suffixed CPU models and capacity wording merge', () => {
    expect(sameProduct(r('AMD Ryzen 7 5800X', 20490, { cat: 'cpu' }), r('AMD Ryzen 7 5800X', 19590, { cat: 'cpu' }))).toBe(true);
    expect(sameProduct(r('Verbatim Vi550 S3 2,5" SATA 128GB', 3299, { cat: 'ssd' }), r('Verbatim VI550 S3 2,5" SSD 128 GB', 3290, { cat: 'ssd' }))).toBe(true);
  });
  it('an ambiguous or doubly claimed base row is never merged', () => {
    const base = [r('HP 727pq monitor 27"', 41890)];
    expect(matchRows(base, [r('27" HP 727pq', 41890), r('27" HP 727pq', 41900)])).toEqual([null, null]);
    expect(matchRows(base, [r('27" HP 727pq', 41890)])).toEqual([0]);
  });
});
