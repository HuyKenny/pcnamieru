// Electricity cost: watts × hours × price. The visitor enters their own tariff — we do not assume one.
import { useState } from 'preact/hooks';

const parse = (v: string) => {
  const n = Number(v.replace(',', '.').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
const kc = (n: number) => `${n.toLocaleString('sk-SK', { maximumFractionDigits: n < 100 ? 1 : 0 })} €`;

export default function EnergyCalculator() {
  const [w, setW] = useState('300');
  const [h, setH] = useState('4');
  const [idleW, setIdleW] = useState('');
  const [idleH, setIdleH] = useState('');
  const [price, setPrice] = useState('0,25');
  const kwhDay = (parse(w) * parse(h) + parse(idleW) * parse(idleH)) / 1000;
  const p = parse(price);
  return (
    <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
      <form class="card grid gap-3 p-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <label class="grid gap-1 text-[14px]">
          Príkon pri záťaži (W)
          <input class="field" inputMode="decimal" value={w} onInput={(e) => setW((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px]">
          Hodín záťaže denne
          <input class="field" inputMode="decimal" value={h} onInput={(e) => setH((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px]">
          Príkon v pokoji (W, nepovinné)
          <input class="field" inputMode="decimal" value={idleW} onInput={(e) => setIdleW((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px]">
          Hodín v pokoji denne
          <input class="field" inputMode="decimal" value={idleH} onInput={(e) => setIdleH((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px] sm:col-span-2">
          Cena elektriny vrátane distribúcie (€ za kWh)
          <input class="field" inputMode="decimal" placeholder="Nájdeš ju vo vyúčtovaní od dodávateľa (orientačne okolo 0,25 €)" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} />
        </label>
      </form>
      <div class="card p-4" aria-live="polite">
        <p class="eyebrow">Spotreba</p>
        <p class="num mt-1 text-[22px] font-semibold">{kwhDay.toLocaleString('sk-SK', { maximumFractionDigits: 2 })} kWh/den</p>
        <p class="num text-[14px] text-muted">{(kwhDay * 365).toLocaleString('sk-SK', { maximumFractionDigits: 0 })} kWh/rok</p>
        <p class="eyebrow mt-4">Náklady</p>
        {p > 0 ? (
          <dl class="mt-1 grid grid-cols-[1fr_auto] gap-1 text-[14px]">
            <dt class="text-muted">Mesačne</dt>
            <dd class="num text-right font-semibold">{kc((kwhDay * 365 * p) / 12)}</dd>
            <dt class="text-muted">Ročne</dt>
            <dd class="num text-right font-semibold">{kc(kwhDay * 365 * p)}</dd>
          </dl>
        ) : (
          <p class="mt-1 text-[13px] text-muted">Zadaj cenu elektriny zo svojho vyúčtovania.</p>
        )}
      </div>
    </div>
  );
}
