// Is this product really a part of its category? Shops file accessories next to the real parts (29. 11. 2026: a USB front-panel
// "záslepka" among PC cases, a GPU holder among graphics cards, UPS units among power supplies, fan filters among fans).
// A product stays only when it has the category's defining parameter and its name is not an accessory. Returns the reason
// for dropping it, or null when it is plausible.
import type { CategoryKey } from './categories';
import type { Specs } from '@/types/catalog';

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

type Rule = { need: (s: Specs, name: string) => boolean; deny?: RegExp; what: string };
const RULES: Partial<Record<CategoryKey, Rule>> = {
  case: { need: (s) => !!s.caseFormFactors?.length || !!s.caseMaxGpuMm, deny: /zaslepk|rotating platform|klavesnic|keyboard|drzak|drziak|holder|filtr|filter|stojan/, what: 'formát dosky alebo dĺžka grafiky' },
  gpu: { need: (s, n) => !!s.gpuChip || /\b(rtx|gtx|gt \d|radeon|arc|quadro)\b/.test(n), deny: /drzak|drziak|holder|bracket|kabel|cable|podpera|support|\bsync\b/, what: 'grafický čip' },
  psu: { need: (s) => !!s.psuW, deny: /\bups\b|\bpoe\b|tp-?link|kabel|cable|injector|injektor|adapter|predlz|prodluz|redukc/, what: 'výkon zdroja' },
  fan: { need: (s, n) => !!s.fanMm || /\b(80|92|120|140|200) ?mm\b/.test(n), deny: /filtr|filter|uchyt|drziak|braket|bracket|odhlucn|antivibr|mrizk|grill/, what: 'veľkosť ventilátora' },
  motherboard: { need: (s) => !!s.socket, deny: /\btpm\b|modul tpm/, what: 'päticu' },
  ram: { need: (s) => !!s.memoryType, what: 'typ pamäte' },
  cpu: { need: (s) => !!s.socket || !!s.cores, what: 'päticu alebo počet jadier' },
  // enterprise / datacentre drives are not parts of a desktop build (a 480 GB "DC2000B Enterprise" at 549 € would be picked as the "cheapest 500 GB" disk)
  ssd: { need: (s) => !!s.capacityGb, deny: /enterprise|datacent|\bdc\d{3,4}|\bserver|\bsas\b|\bu\.[23]\b|\be1\.[sl]\b/, what: 'kapacitu' },
  hdd: { need: (s) => !!s.capacityGb, deny: /enterprise|datacent|\bserver|\bsas\b/, what: 'kapacitu' },
  cooler: { need: (s) => !!s.coolerSockets?.length || !!s.coolerTdpW || !!s.coolerHeightMm, deny: /\bpasta\b|paste|drzak|drziak|bracket/, what: 'päticu alebo chladiaci výkon' },
  aio: { need: (s) => !!s.radiatorMm || !!s.coolerSockets?.length || !!s.coolerTdpW, what: 'radiátor alebo päticu' },
  monitor: { need: (s) => !!s.screenInch || !!s.resolution, deny: /chladic|cooler|sluchadl|sluchatk|headset|raspberry|prenosn|portable|prenosny/, what: 'uhlopriečku alebo rozlíšenie' },
};

export function implausible(cat: CategoryKey, specs: Specs, name: string): string | null {
  const r = RULES[cat];
  if (!r) return null;
  const n = fold(name);
  if (r.deny?.test(n)) return 'príslušenstvo podľa názvu';
  if (!r.need(specs, n)) return `chýba ${r.what}`;
  return null;
}
