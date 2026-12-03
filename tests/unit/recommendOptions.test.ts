import { describe, expect, it } from 'vitest';
import { catalogPool } from '@/lib/recommendation/fromCatalog';
import { recommendOptions } from '@/lib/recommendation';

describe('recommendOptions (real catalogue)', () => {
  it('gives a best build within budget plus cheaper and higher alternatives in price order', () => {
    const budget = 150000;
    const o = recommendOptions({ budget, purpose: 'gaming', resolution: 'fhd' }, catalogPool());
    const by = Object.fromEntries(o.map((x) => [x.kind, x.result]));
    expect(by.best!.ok).toBe(true);
    expect(by.best!.total).toBeLessThanOrEqual(budget);
    if (by.cheaper) expect(by.cheaper.total).toBeLessThan(by.best!.total);
    if (by.higher) expect(by.higher.total).toBeGreaterThan(by.best!.total);
    expect(new Set(o.map((x) => x.result.picks.map((p) => p.cand.id).join('|'))).size).toBe(o.length);
  }, 60000);
});
