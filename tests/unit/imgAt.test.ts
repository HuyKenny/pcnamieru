import { describe, expect, it } from 'vitest';
import { imgAt } from '@/lib/catalog/images';

describe('imgAt', () => {
  it('asks the Alza CDN for the size needed and leaves other hosts alone', () => {
    expect(imgAt('https://image.alza.cz/products/EGr35w6/EGr35w6.jpg', 200)).toBe('https://image.alza.cz/products/EGr35w6/EGr35w6.jpg?width=200&height=200');
    expect(imgAt('https://doc.smarty.sk/pic/X-600-600.jpg', 100)).toBe('https://doc.smarty.sk/pic/X-100-100.jpg');
    expect(imgAt('https://image.dotidot.io/a.png', 300)).toBe('https://image.dotidot.io/a.png');
  });
});
