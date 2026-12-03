import { describe, expect, it } from 'vitest';
import { pickImage } from '@/lib/affiliate/ehub/feed';

describe('pickImage', () => {
  it('prefers the shop image host, also from later alternatives', () => {
    expect(pickImage('https://image.dotidot.io/a.png', ' https://doc.smarty.sk/pic/x-600-600.jpg  https://doc.smarty.sk/pic/y.jpg', 'doc.smarty.sk')).toBe('https://doc.smarty.sk/pic/x-600-600.jpg');
  });
  it('falls back to the feed generator host, never to an unknown host', () => {
    expect(pickImage('https://image.dotidot.io/a.png', '', 'doc.smarty.sk')).toBe('https://image.dotidot.io/a.png');
    expect(pickImage('https://evil.example/a.png', '', 'doc.smarty.sk')).toBeNull();
  });
});
