// PC configurator. Runs entirely in the browser over static JSON: no account, no server, nothing stored outside localStorage.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { CAT, SLOTS, SLOT, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import { checkBuild, candidateStatus, type Build, type CheckResult, type Status } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import { buildPrice, formatCzk, optimize, type Line } from '@/lib/pricing';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';
import { specSummary } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { merchantName } from '@/lib/merchants';
import type { CatalogRow } from '@/types/catalog';
import { $store, currentBuild, deleteBuild, duplicateBuild, initStore, newBuild, renameBuild, selectBuild, setItems } from './buildStore';
import { loadCategory, rowOffers, toPart } from './data';
import { I, Img, StatusChip, StatusExplain, useBump } from './ui';
import { Picker } from './Picker';

interface Resolved {
  item: ShareItem;
  row: CatalogRow | null;
  cat: CategoryKey | null;
}

const productHref = (cat: CategoryKey, slug: string) => `/komponenty/${CAT[cat].slug}/${slug}/`;
const dispatchText = (d: number | null | undefined) => (d == null ? 'dostupnosť neuvedená' : d === 0 ? 'skladom' : `do ${d} dní`);

export default function Configurator() {
  const store = useStore($store);
  const [rows, setRows] = useState<Map<string, { row: CatalogRow; cat: CategoryKey }>>(new Map());
  const [picker, setPicker] = useState<SlotKey | null>(null);
  const [notice, setNotice] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const noticeTimer = useRef<number>(0);

  // Init: localStorage + optional ?b= shared build (opened as a new build, the visitor's own builds stay untouched).
  useEffect(() => {
    initStore();
    const url = new URL(location.href);
    const shared = decodeBuild(url.searchParams.get('b'));
    if (shared.length) {
      const cur = currentBuild();
      if (encodeBuild(cur.items) !== encodeBuild(shared)) {
        if (cur.items.length) newBuild(shared, 'Zdieľaná zostava');
        else setItems(shared);
      }
      url.searchParams.delete('b');
      history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
    }
    const slot = url.searchParams.get('vybrat');
    if (slot && slot in SLOT) setPicker(slot as SlotKey);
  }, []);

  const build = store ? store.builds[store.current] : undefined;
  const items = build?.items ?? [];

  // Load the categories the build uses.
  useEffect(() => {
    if (!store) return;
    let alive = true;
    const cats = new Set<CategoryKey>(items.flatMap((x) => SLOT[x.slot].cats));
    setLoading(true);
    Promise.all([...cats].map(async (c) => [c, await loadCategory(c)] as const)).then((loaded) => {
      if (!alive) return;
      const m = new Map<string, { row: CatalogRow; cat: CategoryKey }>();
      for (const [cat, list] of loaded) for (const r of list) m.set(r.id, { row: r, cat });
      setRows(m);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [store, encodeBuild(items)]);

  const resolved: Resolved[] = items.map((item) => {
    const hit = rows.get(item.id);
    return { item, row: hit?.row ?? null, cat: hit?.cat ?? null };
  });

  const partsBuild: Build = useMemo(() => {
    const b: Build = {};
    for (const r of resolved) if (r.row && r.cat) (b[r.item.slot] ??= []).push(toPart(r.row, r.cat, r.item.qty, merchantName));
    return b;
  }, [resolved.map((r) => `${r.item.slot}.${r.item.id}.${r.item.qty}.${r.row ? 1 : 0}`).join('~')]);

  const report = useMemo(() => checkBuild(partsBuild), [partsBuild]);
  const power = useMemo(() => estimatePower(partsBuild), [partsBuild]);
  const lines: Line[] = resolved.filter((r) => r.row).map((r) => ({ id: r.item.id, name: r.row!.n, qty: r.item.qty, offers: rowOffers(r.row!) }));
  const price = buildPrice(lines);
  const totalBump = useBump<HTMLParagraphElement>(price.total);
  const plans = useMemo(() => (lines.length ? optimize(lines) : null), [lines.map((l) => `${l.id}.${l.qty}`).join()]);
  const statusOf = (id: string): Status | null => {
    const rs = report.results.filter((x) => x.parts.includes(id));
    if (!rs.length) return null;
    return rs.reduce<Status>((a, x) => (({ COMPATIBLE: 0, WARNING: 1, UNKNOWN: 2, INCOMPATIBLE: 3 })[x.status] > { COMPATIBLE: 0, WARNING: 1, UNKNOWN: 2, INCOMPATIBLE: 3 }[a] ? x.status : a), 'COMPATIBLE');
  };
  const missingRows = resolved.filter((r) => !r.row && !loading);

  const flash = (msg: string) => {
    setNotice(msg);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3500);
  };
  const shareUrl = () => `${location.origin}/konfigurator/?b=${encodeBuild(items)}`;
  const copy = async (text: string, ok: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flash(ok);
    } catch {
      flash('Kopírovanie sa nepodarilo. Označ text ručne.');
    }
  };
  const asText = () =>
    [
      `${build?.name ?? 'Sestava'} — PCnamieru`,
      ...resolved.filter((r) => r.row).map((r) => `${SLOT[r.item.slot].name}: ${r.row!.n}${r.item.qty > 1 ? ` (${r.item.qty} ks)` : ''} — ${formatCzk(r.row!.p ? r.row!.p * r.item.qty : null)}`),
      `Celkem: ${formatCzk(price.total)}`,
      shareUrl(),
    ].join('\n');
  const downloadCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const head = ['Typ', 'Komponenta', 'Kusov', 'Cena za kus (€)', 'Cena spolu (€)', 'Obchod'];
    const body = resolved
      .filter((r) => r.row)
      .map((r) => {
        const o = r.row!.o[0];
        return [SLOT[r.item.slot].name, r.row!.n, String(r.item.qty), o ? String(Math.round(o[1] / 100)) : '', o ? String(Math.round((o[1] * r.item.qty) / 100)) : '', o ? merchantName(o[0]) : ''];
      });
    const csv = '﻿' + [head, ...body].map((l) => l.map(esc).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `${(build?.name ?? 'zostava').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const choose = (slot: SlotKey, id: string) => {
    const s = SLOT[slot];
    const rest = s.multi ? items.filter((x) => !(x.slot === slot && x.id === id)) : items.filter((x) => x.slot !== slot);
    setItems([...rest, { slot, id, qty: 1 }]);
    setPicker(null);
  };
  const remove = (slot: SlotKey, id: string) => setItems(items.filter((x) => !(x.slot === slot && x.id === id)));
  const setQty = (slot: SlotKey, id: string, qty: number) => setItems(items.map((x) => (x.slot === slot && x.id === id ? { ...x, qty: Math.max(1, Math.min(SLOT[slot].maxQty, qty)) } : x)));

  if (!store || !build) return <div class="py-16 text-center text-muted">Načítavam konfigurátor…</div>;
  const nonOk = report.results.filter((x) => x.status !== 'COMPATIBLE');
  const builds = Object.values(store.builds).sort((a, b) => b.updated.localeCompare(a.updated));

  return (
    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-label="Komponenty zostavy" class="min-w-0">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <label class="sr-only" for="bname">Názov zostavy</label>
          <input id="bname" class="field max-w-[280px] font-medium" value={build.name} maxLength={60} onChange={(e) => renameBuild((e.target as HTMLInputElement).value)} />
          {builds.length > 1 && (
            <>
              <label class="sr-only" for="bsel">Uložené zostavy</label>
              <select id="bsel" class="field w-auto max-w-[220px]" value={store.current} onChange={(e) => selectBuild((e.target as HTMLSelectElement).value)}>
                {builds.map((b) => (
                  <option value={b.id}>{b.name}</option>
                ))}
              </select>
            </>
          )}
          <span class="ml-auto text-[12px] text-muted">Ukladá sa len vo tvojom prehliadači</span>
        </div>

        <div class="card overflow-hidden">
          <div class="hidden grid-cols-[140px_minmax(0,1fr)_100px_136px_auto] gap-3 border-b border-line bg-bg-2 px-4 py-2 text-[12px] text-muted md:grid">
            <span>Komponenta</span>
            <span>Výber</span>
            <span class="text-right">Cena</span>
            <span>Kompatibilita</span>
            <span class="sr-only">Akcie</span>
          </div>
          <ul>
            {SLOTS.map((s) => {
              const its = resolved.filter((r) => r.item.slot === s.key);
              return (
                <li key={s.key} class="border-b border-line last:border-b-0">
                  {its.map((r) => {
                    const st = statusOf(r.item.id);
                    const o = r.row?.o[0];
                    return (
                      <div key={r.item.id} class="slot-in grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 md:grid-cols-[140px_minmax(0,1fr)_100px_136px_auto]">
                        <span class="col-span-2 flex items-center gap-2 text-[13px] font-medium text-ink-2 md:col-span-1">
                          <I n={CAT[SLOT[s.key].cats[0]!].icon} size={16} class="text-muted" />
                          {s.name}
                          {!s.required && <span class="sr-only">(voliteľné)</span>}
                        </span>
                        {r.row && r.cat ? (
                          <div class="flex min-w-0 items-center gap-3">
                            <Img src={imgAt(r.row.img, 100)} alt="" size={44} />
                            <div class="min-w-0">
                              <a class="line-clamp-2 text-[14px] font-medium leading-snug text-ink hover:underline" href={productHref(r.cat, r.row.slug)}>
                                {r.row.n}
                              </a>
                              <p class="truncate text-[12px] text-muted">{specSummary(r.cat, r.row.sp, 3)}</p>
                              <p class="mt-0.5 text-[12px] text-muted">
                                {o ? (
                                  <>
                                    {merchantName(o[0])} · {dispatchText(o[2])}
                                    {r.row.s > 1 && ` · ${r.row.s} obchody`}
                                  </>
                                ) : (
                                  'Momentálne bez ponuky'
                                )}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p class="text-[13px] text-muted">{loading ? 'Načítavam…' : 'Produkt už nie je v katalógu.'}</p>
                        )}
                        <div class="text-right">
                          <span class="num text-[15px] font-semibold">{formatCzk(r.row?.p != null ? r.row.p * r.item.qty : null)}</span>
                          {s.maxQty > 1 && r.row && (
                            <div class="mt-1 inline-flex items-center rounded-md border border-line">
                              <button type="button" class="px-1.5 py-0.5 text-muted hover:text-ink" aria-label="Ubrať kus" onClick={() => setQty(s.key, r.item.id, r.item.qty - 1)}>
                                <I n="minus" size={14} />
                              </button>
                              <span class="num min-w-[2ch] text-center text-[12px]" aria-label="Počet kusov">{r.item.qty}</span>
                              <button type="button" class="px-1.5 py-0.5 text-muted hover:text-ink" aria-label="Pridať kus" onClick={() => setQty(s.key, r.item.id, r.item.qty + 1)}>
                                <I n="plus" size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                        <div>{st ? <StatusChip status={st} /> : <span class="text-[12px] text-muted">–</span>}</div>
                        <div class="col-span-2 flex justify-end gap-0.5 md:col-span-1">
                          {o && (
                            <a class="btn btn-sm btn-ghost !px-2" href={o[3]} rel="sponsored nofollow noopener" target="_blank" aria-label={`Prejsť do obchodu ${merchantName(o[0])}`} title="Prejsť do obchodu">
                              <I n="external-link" size={16} />
                            </a>
                          )}
                          <button type="button" class="btn btn-sm btn-ghost !px-2" onClick={() => setPicker(s.key)} title="Vymeniť" aria-label={`Vymeniť: ${s.name}`}>
                            <I n="refresh-cw" size={16} />
                          </button>
                          <button type="button" class="btn btn-sm btn-ghost !px-2" onClick={() => remove(s.key, r.item.id)} title="Odstrániť" aria-label={`Odstrániť: ${r.row?.n ?? s.name}`}>
                            <I n="trash-2" size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {(its.length === 0 || (s.multi && its.length < 6)) && (
                    <div class="flex items-center gap-3 px-4 py-2.5">
                      {its.length === 0 && (
                        <span class="flex w-[150px] shrink-0 items-center gap-2 text-[13px] font-medium text-ink-2">
                          <I n={CAT[s.cats[0]!].icon} size={16} class="text-muted" />
                          {s.name}
                        </span>
                      )}
                      <button type="button" class="btn btn-sm" onClick={() => setPicker(s.key)}>
                        <I n="plus" size={15} />
                        {its.length ? 'Pridať ďalší' : `Vybrať`}
                      </button>
                      {its.length === 0 && s.required && <span class="hidden text-[12px] text-muted sm:inline">potrebné pre funkčný počítač</span>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {missingRows.length > 0 && (
          <p class="mt-3 text-[13px] text-warn">
            {missingRows.length} {missingRows.length === 1 ? 'položka už nie je v katalógu' : 'položky už nie sú v katalógu'} (obchod ich prestal ponúkať).{' '}
            <button type="button" class="link" onClick={() => setItems(items.filter((x) => rows.has(x.id)))}>
              Odstrániť chýbajúce
            </button>
          </p>
        )}

        {nonOk.length > 0 && (
          <section class="mt-6" aria-labelledby="compat-h">
            <h2 id="compat-h" class="mb-2 text-[16px] font-semibold">
              Kontrola kompatibility
            </h2>
            <ul class="grid gap-2">
              {nonOk.map((x) => (
                <ResultItem x={x} />
              ))}
            </ul>
          </section>
        )}
        {report.counts.COMPATIBLE > 0 && (
          <details class="mt-3 text-[14px]">
            <summary class="cursor-pointer text-muted">Splnené kontroly ({report.counts.COMPATIBLE})</summary>
            <ul class="mt-2 grid gap-2">
              {report.results
                .filter((x) => x.status === 'COMPATIBLE')
                .map((x) => (
                  <ResultItem x={x} />
                ))}
            </ul>
          </details>
        )}
      </section>

      <aside class="lg:sticky lg:top-[72px] lg:self-start" aria-label="Súhrn zostavy">
        <div class="card p-4">
          <p class="eyebrow">Spolu</p>
          <p ref={totalBump} class="num mt-1 origin-left text-[30px] font-semibold leading-none">{formatCzk(price.total)}</p>
          <p class="mt-1 text-[12px] text-muted">
            {price.priced} {price.priced === 1 ? 'komponent' : price.priced >= 2 && price.priced <= 4 ? 'komponenty' : 'komponentov'} · najnižšie ceny v zapojených obchodoch, bez dopravy
          </p>
          <div class="mt-4 flex items-center gap-2">
            {items.length ? <StatusExplain status={report.status} results={report.results} missing={report.missing} more="compat-h" /> : <StatusChip status="UNKNOWN" label="Zatiaľ prázdne" />}
            {report.missing.length > 0 && items.length > 0 && <span class="text-[12px] text-muted">Chýba: {report.missing.join(', ').toLowerCase()}</span>}
          </div>
          <dl class="mt-4 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 border-t border-line pt-3 text-[13px]">
            <dt class="text-muted">Odhad spotreby</dt>
            <dd class="num text-right">{power.watts ? `~${power.watts} W` : '–'}</dd>
            <dt class="text-muted">Odporúčaný zdroj</dt>
            <dd class="num text-right">{power.recommendedPsuW ? `${power.recommendedPsuW} W` : '–'}</dd>
            {partsBuild.psu?.[0]?.specs.psuW && (
              <>
                <dt class="text-muted">Vybraný zdroj</dt>
                <dd class="num text-right">{partsBuild.psu[0].specs.psuW} W</dd>
              </>
            )}
          </dl>
          {power.missing.length > 0 && partsBuild.cpu && <p class="mt-2 text-[12px] text-muted">Spotrebu nejde odhadnúť: chýba {power.missing.join(', ')}.</p>}
          <p class="mt-2 text-[11px] text-muted">
            Orientačný odhad z TDP procesora, príkonu grafického čipu podľa výrobcu a paušálu za ostatné diely. <a class="link" href="/metodika-kompatibility/#spotreba">Ako počítame</a>
          </p>
        </div>

        {plans && lines.length > 1 && (
          <div class="card mt-4 p-4">
            <h2 class="text-[14px] font-semibold">Kde nakúpiť</h2>
            <dl class="mt-2 grid gap-2 text-[13px]">
              <Plan label="Každý komponent najlacnejšie" a={plans.cheapestParts} />
              {plans.fewestShipments && <Plan label="Najmenej zásielok" a={plans.fewestShipments} />}
              {plans.compromise && plans.compromise !== plans.fewestShipments && <Plan label="Najlepší kompromis (max. 2 obchody)" a={plans.compromise} />}
            </dl>
            <p class="mt-2 text-[11px] text-muted">
              {plans.shippingKnown ? 'Vrátane dopravy uvedenej obchodom.' : 'Obchody v dátach neuvádzajú cenu dopravy, ceny sú bez nej a sú orientačné.'} Výšku provízie do výpočtu nezapočítavame.
            </p>
          </div>
        )}

        <div class="card mt-4 grid gap-2 p-4 no-print">
          <button type="button" class="btn btn-primary w-full" disabled={!items.length} onClick={() => void copy(shareUrl(), 'Odkaz na zostavu je skopírovaný.')}>
            <I n="share-2" size={16} />
            Zdieľať odkaz na zostavu
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={() => void copy(asText(), 'Zoznam komponentov je skopírovaný.')}>
              <I n="copy" size={15} />
              Kopírovať
            </button>
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={downloadCsv}>
              <I n="download" size={15} />
              CSV
            </button>
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={() => window.print()}>
              <I n="printer" size={15} />
              Tlač
            </button>
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={() => (duplicateBuild(), flash('Vytvorená kópia zostavy.'))}>
              <I n="copy" size={15} />
              Duplikovať
            </button>
            <button type="button" class="btn btn-sm" onClick={() => (newBuild(), flash('Založená nová prázdna zostava.'))}>
              <I n="plus" size={15} />
              Nová
            </button>
            <button
              type="button"
              class="btn btn-sm"
              disabled={!items.length && builds.length < 2}
              onClick={() => {
                if (confirm(items.length ? 'Vyprázdniť túto zostavu?' : 'Zmazať túto prázdnu zostavu?')) {
                  if (items.length) setItems([]);
                  else deleteBuild(build.id);
                }
              }}
            >
              <I n="trash-2" size={15} />
              {items.length ? 'Vyprázdniť' : 'Zmazať'}
            </button>
          </div>
          <p class="text-[11px] text-muted">{`Odkaz obsahuje len kódy produktov; nič neukladáme na server.`}</p>
        </div>
        <p class="mt-3 text-[11px] text-muted">
          Ceny preberáme z obchodov raz denne. Pred nákupom over cenu a dostupnosť v obchode. Odkazy do obchodov sú partnerské. <a class="link" href="/affiliate/">Viac</a>
        </p>
      </aside>

      <div role="status" aria-live="polite" class="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
        {notice && <p class="rounded-full border-2 border-frame bg-sun px-4 py-2 text-[13.5px] font-bold text-[#14181f] shadow-[var(--sh)]">{notice}</p>}
      </div>

      {picker && (
        <Picker
          slot={picker}
          onClose={() => setPicker(null)}
          onChoose={(id) => choose(picker, id)}
          statusFor={(row, cat) => candidateStatus(partsBuild, picker, toPart(row, cat, 1, merchantName), SLOT[picker].multi)}
          selected={new Set(items.filter((x) => x.slot === picker).map((x) => x.id))}
        />
      )}
    </div>
  );
}

function ResultItem({ x }: { x: CheckResult }) {
  return (
    <li class={`rounded-md border-l-[3px] bg-bg-2 px-3 py-2 ${x.status === 'INCOMPATIBLE' ? 'border-bad' : x.status === 'WARNING' ? 'border-warn' : x.status === 'UNKNOWN' ? 'border-unk' : 'border-ok'}`}>
      <div class="flex flex-wrap items-center gap-2">
        <StatusChip status={x.status} />
        <span class="text-[14px] font-medium">{x.title}</span>
      </div>
      <p class="mt-1 text-[13px] text-ink-2">{x.message}</p>
      {x.advice && <p class="mt-0.5 text-[13px] text-muted">{x.advice}</p>}
      {x.sources.length > 0 && <p class="mt-0.5 text-[11px] text-muted">Zdroj: {x.sources.join('; ')}</p>}
    </li>
  );
}

function Plan({ label, a }: { label: string; a: { items: number; shops: string[]; total: number | null } }) {
  return (
    <div class="flex items-start justify-between gap-2">
      <dt>
        <span class="block">{label}</span>
        <span class="text-[12px] text-muted">{a.shops.map(merchantName).join(' + ')}</span>
      </dt>
      <dd class="num shrink-0 font-medium">{formatCzk(a.total ?? a.items)}</dd>
    </div>
  );
}
