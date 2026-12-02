// Maps a shop's category (Smarty.sk gives only the leaf name; other feeds "A | B | C" or "A > B > C") + params + title to our
// category. Conservative: anything not clearly a desktop PC part or peripheral returns null and is skipped.
// The feed mixes Slovak and Czech values ("Vodný"/"Vodní", "Externý"/"Externí"), so every match works on folded stems.
import type { CategoryKey } from './categories';
import type { Params } from './params';

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Path segments, lower-case, without diacritics. */
export const pathParts = (path: string) => fold(path).split(/\s*[|>]\s*/).filter(Boolean);

const NOT_DESKTOP = /notebook|laptop|so-?dimm|server|nas\b|synology|qnap|raspberry|konzol/;
const pv = (p: Params, ...keys: string[]) => {
  for (const k of keys) {
    const v = p[k.toLowerCase()];
    if (v != null && v.trim() !== '') return fold(v);
  }
  return '';
};

export function classify(path: string, title: string, p: Params): CategoryKey | null {
  const parts = pathParts(path);
  const leaf = parts[parts.length - 1] ?? '';
  const t = fold(title);
  if (/komponenty k notebook|servery a prislusenstvi|komponenty server/.test(parts.join(' / '))) return null;

  switch (leaf) {
    case 'procesory':
    case 'cpu':
      return /notebook|laptop|server/.test(t) ? null : 'cpu';
    case 'zakladne dosky':
    case 'zakladni desky':
      return NOT_DESKTOP.test(t) ? null : 'motherboard';
    case 'operacne pamate':
    case 'pameti':
    case 'pamet ram': {
      if (/so-?dimm/.test(pv(p, 'Vykonanie pamäte RAM', 'Provedení paměti RAM')) || NOT_DESKTOP.test(t)) return null;
      // Shops file accessories under memory too: a memory module has a DDR type.
      if (!pv(p, 'Typ operačnej pamäte', 'Typ operační paměti') && !/\bddr[345]\b/.test(t)) return null;
      return 'ram';
    }
    case 'graficke karty':
      return 'gpu';
    case 'zdroje':
    case 'napajeci zdroje':
      return /redundant|hot-?swap|server|\bups\b/.test(t) ? null : 'psu';
    case 'pocitacove skrine':
    case 'pc skrine':
      return 'case';
    case 'ventilatory pre pc':
    case 'ventilatory':
    case 'ventilatory do pc':
      return /filtr|filter|prachov|mrizk|brakiet|drziak|drzak|kontroler|controller|rozdvojka|adapter/.test(t) ? null : 'fan';
    case 'chladice': {
      const type = pv(p, 'Typ chladiča procesora', 'Typ chladiče procesoru');
      const forWhat = pv(p, 'Určené pre', 'Určeno pro');
      if (forWhat && !/^procesor/.test(forWhat)) return null;
      if (/^vodn/.test(type)) return 'aio';
      if (/^vzduch/.test(type)) return 'cooler';
      // Smarty lists case fans under "Chladiče" without a CPU cooler type.
      if (/ventilator|\bfan\b|\bp1[24]0\b|\bf1[24]0\b/.test(t) && !/chladic procesora|chladic procesoru|cpu cooler/.test(t)) return 'fan';
      return null;
    }
    case 'pevne disky':
    case 'pevne disky interni': {
      if (/extern/.test(pv(p, 'Vykonanie disku', 'Provedení disku')) || /extern|prenosn|portable|usb|my passport|my book|nas\b/.test(t)) return null;
      const kind = pv(p, 'Typ úložiska', 'Typ uložiště');
      if (kind === 'hdd') return /sas\b|server/.test(t) ? null : 'hdd';
      return null;
    }
    case 'ssd':
    case 'ssd disky': {
      if (/extern/.test(pv(p, 'Vykonanie disku', 'Provedení disku'))) return null;
      if (/usb|thunderbolt/.test(pv(p, 'Rozhranie disku', 'Rozhraní disku'))) return null;
      return /extern|prenosn|portable|usb/.test(t) ? null : 'ssd';
    }
    case 'monitory':
      // Shops occasionally file coolers or headphones under monitors.
      return /chladic|cooler|sluchadl|sluchatk|headset|drziak|drzak|rameno|stojan/.test(t) ? null : 'monitor';
    case 'klavesnice':
      return 'keyboard';
    case 'mysi':
      return 'mouse';
    case 'software elektronickych licencii':
    case 'software elektronickych licenci':
      return /windows|linux/.test(t) && /\bwindows\b|\blinux\b/.test(t) && !/office|antivir|server|cal\b/.test(t) ? 'os' : null;
    case 'sluchadla':
    case 'sluchatka': {
      // Headsets = headphones with a microphone for a computer. Phone earbuds are excluded.
      const mic = pv(p, 'Mikrofón');
      const kind = `${pv(p, 'Typ slúchadiel', 'Typ sluchátek')} ${pv(p, 'Konštrukcia slúchadiel', 'Konstrukce sluchátek')}`;
      if (/spuntov|kostkov|do usi|true wireless|tws|airpods/.test(kind) || /\btws\b|buds|airpods|true wireless/.test(t)) return null;
      if (/headset|herne|herni|gaming/.test(t) || (/^ano|^áno/.test(mic) && /nahlavn|okolo usi|okolousn/.test(kind))) return 'headset';
      return null;
    }
    default:
      return null;
  }
}
