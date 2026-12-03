import { describe, expect, it } from 'vitest';
import { filterParts, type ListFilter } from '@/islands/PartList';
import type { CatalogRow } from '@/types/catalog';

const row = (id: string, n: string, p: number | null, b = 'AMD'): CatalogRow => ({ id, slug: id, n, b, img: null, p, s: 1, d: null, sp: {}, o: [] });
const items = [
  { row: row('a', 'Ryzen 5 7600', 450000), cat: 'cpu' as const, status: 'COMPATIBLE' as const },
  { row: row('b', 'Ryzen 7 7800X3D', 990000), cat: 'cpu' as const, status: 'INCOMPATIBLE' as const },
  { row: row('c', 'Core i5-14400', 380000, 'Intel'), cat: 'cpu' as const, status: 'WARNING' as const },
  { row: row('d', 'Bez ceny', null), cat: 'cpu' as const, status: 'COMPATIBLE' as const },
];
const f = (p: Partial<ListFilter> = {}): ListFilter => ({ q: '', brand: '', cat: '', sort: 'price', showBad: false, max: '', ...p });

describe('PartList filter', () => {
  it('hides incompatible and unpriced parts, compatible before warnings, then cheapest', () => expect(filterParts(items, f()).map((x) => x.row.id)).toEqual(['a', 'c']));
  it('shows incompatible on request', () => expect(filterParts(items, f({ showBad: true })).map((x) => x.row.id)).toEqual(['a', 'c', 'b']));
  it('unverified parts come last and can be hidden', () => {
    const withUnknown = [...items, { row: row('e', 'Ryzen 3 3100', 100000), cat: 'cpu' as const, status: 'UNKNOWN' as const }];
    expect(filterParts(withUnknown, f()).map((x) => x.row.id)).toEqual(['a', 'c', 'e']);
    expect(filterParts(withUnknown, f({ onlyVerified: true })).map((x) => x.row.id)).toEqual(['a', 'c']);
  });
  it('search ignores diacritics and case; brand and max price', () => {
    expect(filterParts(items, f({ q: 'ryzen 5' })).map((x) => x.row.id)).toEqual(['a']);
    expect(filterParts(items, f({ brand: 'Intel' })).map((x) => x.row.id)).toEqual(['c']);
    expect(filterParts(items, f({ max: '4000' })).map((x) => x.row.id)).toEqual(['c']);
  });
});
