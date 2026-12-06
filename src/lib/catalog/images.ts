// Product photos come from the shops' own CDNs (images from the product feeds). Smarty serves fixed size variants.
// Alza's image CDN resizes on request (159 kB original -> 13 kB at 200 px)
const ALZA = /^https:\/\/image\.alza\.cz\/products\/[^?#]+\.(?:jpg|jpeg|png|webp)$/i;
const SMARTY = /^(https:\/\/doc\.smarty\.(?:sk|cz)\/pic\/[^?#]+)-600-600\.(jpg|jpeg|png|webp)$/i;
/** Category illustration used when no partner feed has a photo of the product. */
export const isPlaceholderImg = (u: string | null | undefined) => !!u && u.startsWith('/images/categories/');
export type ImgSize = 100 | 200 | 300 | 600;

export function imgAt(url: string | null | undefined, size: ImgSize): string | null {
  if (!url) return null;
  const m = url.match(SMARTY);
  if (m) return `${m[1]}-${size}-${size}.${m[2]}`;
  if (ALZA.test(url)) return `${url}?width=${size}&height=${size}`;
  return url;
}
