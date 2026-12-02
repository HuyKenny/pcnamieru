---
title: "Koľko VRAM potrebuješ: 8, 12, alebo 16 GB pri grafike"
description: "Koľko grafickej pamäte (VRAM) potrebuje grafická karta na hry v 1080p, 1440p a 4K. Čo sme zistili z nameraných FPS a prečo 8 GB môže byť pri nových hrách málo."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/kolko-vram-potrebujes-1200.webp
  alt: "Pamäťové čipy DRAM na zelenej doske s plošnými spojmi"
  author: "Adriano Ponte Abreu"
  authorUrl: https://www.pexels.com/@adriano-ponte-abreu-2162631677
  source: Pexels
  pageUrl: https://www.pexels.com/photo/close-up-of-sk-hynix-dram-chips-on-circuit-board-38361204/
sources:
  - title: "Wikipedia – Video random-access memory"
    url: https://en.wikipedia.org/wiki/Video_random-access_memory
  - title: "ComputerBase – test grafík 2026 (RTX 5070, RTX 4070, RX 9070 GRE)"
    url: https://www.computerbase.de/artikel/grafikkarten/nvidia-geforce-amd-radeon-benchmark-test-2026.97097/
  - title: "ComputerBase – grafiky do 300 eur (RTX 5060, RTX 4060, RX 9060 XT 8 GB)"
    url: https://www.computerbase.de/artikel/grafikkarten/rtx-5060-rtx-4060-rtx-3060-rx-7600-b580-rx-9060-xt-test.97078/
related: [ako-vybrat-graficku-kartu, dlss-fsr-a-generovanie-snimok, ako-vybrat-herny-pocitac, integrovana-vs-dedikovana-grafika]
---

Grafická pamäť (VRAM) je rýchle úložisko priamo na grafickej karte. Drží v sebe textúry, modely a ďalšie dáta, ktoré sa práve vykresľujú. Keď pamäte nestačí, hra musí dáta dotiahnuť z bežnej pamäte RAM alebo disku a snímky sa začnú sekať, alebo hra spadne.

Často sa hľadá „koľko VRAM stačí“. Jednoduchú odpoveď ale žiadny výrobca ani test nesľubuje, pretože záleží na hre, nastavení textúr a rozlíšení. Tu je, čo z toho vieme iste a čo sme videli v testoch, z ktorých čerpáme.

## Čo spotrebu pamäte zvyšuje

- **Kvalita textúr.** Nastavenie Ultra nahráva do pamäte najpodrobnejšie textúry.
- **Rozlíšenie.** Vyššie rozlíšenie potrebuje viac pamäte na snímkové buffery. Rozdiel medzi 1080p a 4K je citeľný.
- **Ray tracing.** Počítanie odrazov a svetla si žiada ďalšie dátové štruktúry.
- **Upscaling.** Hra sa vykresľuje v nižšom rozlíšení, čo záťaž znižuje. Viac o funkciách v článku [DLSS, FSR a generovanie snímok](/poradna/dlss-fsr-a-generovanie-snimok/).

Čo pamäť zvyšuje málo: samotná šírka zbernice alebo rýchlosť chodu karty. Viac pamäte tiež **nezrýchli** kartu, ktorá má dostatok VRAM. Prínos nastane len tam, kde by inak došlo miesto.

## Čo sme videli v testoch

V dátach, ktoré používame pre naše FPS tabuľky, sa najviac ukázala pamäť v jednej hre: Indiana Jones and the Great Circle (beh s ray tracingom).

- **8 GB karty** (GeForce RTX 4060, RTX 5060, RTX 5050, Radeon RX 9060 XT 8 GB) hrali túto hru v teste ComputerBase na 1080p s **textúrami Medium**, pretože s vyššími by im pamäť nestačila. Pri RTX 5060 Ti s 8 GB sme výsledok z rovnakého dôvodu do tabuliek nezaradili, test ju spúšťal so zníženými textúrami.
- **12 GB karty** (GeForce RTX 5070, RTX 4070, Radeon RX 9070 GRE) v tej istej hre vo 4K namerali len **1 FPS** a RTX 4070 spadla aj s nízkymi textúrami. Vo vyššom rozlíšení teda 12 GB v tejto hre nestačilo.

To neznamená, že 8 GB je „málo na všetko“ ani že 12 GB je málo všeobecne. Znamená to, že **v najnáročnejších hrách s ray tracingom a vysokými textúrami** už pamäť rozhoduje. V ostatných hrách z nášho testu 8GB karty bežali bez poznámky.

## Orientačné pravidlo na výber

Bez sľubovania čísel, ktoré nikto nemeral: ide o rovnováhu medzi rozlíšením a náročnosťou hier, ktoré hráš.

1. **1080p a ľahšie hry (e-šport, staršie tituly):** 8 GB zvláda väčšinu hier, ale pri nových hrách rátaj s tým, že textúry budeš musieť znížiť.
2. **1440p a nové hry:** oplatí sa model s väčšou pamäťou alebo varianta rovnakej karty s viac VRAM. Pre tento prípad stojí za pozornosť, že niektoré čipy existujú v dvoch prevedeniach (8 GB a 16 GB).
3. **4K alebo ray tracing na vysoké detaily:** pamäť by nemala byť to, na čom šetríš.

Daj si pozor na to, že **rovnaký názov karty môže mať dve verzie s rôznou pamäťou**. U nás sa karta spáruje s nameranými FPS len vtedy, keď sedí čip aj veľkosť VRAM, a v zoznamoch to uvádzame osobitne (napríklad „RTX 5060 Ti 8 GB“ a „16 GB“).

## Ako zistiť, koľko pamäte hra berie

Vo Windows otvor **Správcu úloh** (Ctrl + Shift + Esc), záložka Výkon, GPU. Nájdeš tam **vyhradenú pamäť GPU**. Ak je pri hre stále plná a snímky skáču, pamäť je úzke miesto. Aktuálne čísla ale vždy vzťahuj ku konkrétnej hre a nastaveniu, nie k všeobecnému tvrdeniu.

## Čo s tým pri kúpe

- Porovnaj v [rebríčku grafík](/najlepsie-graficke-karty/) kartu s rovnakým čipom a rôznou pamäťou a pozri si poznámky pri hrách.
- Skontroluj, že karta sa zmestí do skrine a zdroj na ňu stačí. [Konfigurátor](/konfigurator/) to stráži.
- Ak máš starší monitor 1080p a hráš nenáročné hry, nehoň sa za najviac VRAM. Peniaze ti pomôžu viac pri procesore, SSD alebo RAM.

Základy výberu karty nájdeš v článku [Ako vybrať grafickú kartu](/poradna/ako-vybrat-graficku-kartu/), ponuky v [katalógu grafických kariet](/komponenty/graficke-karty/).
