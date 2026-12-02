---
title: "Externá grafická karta (eGPU): ako funguje a oplatí sa?"
description: "Externá grafická karta pre notebook: ako eGPU funguje cez Thunderbolt, USB4 alebo OCuLink, aké sú obmedzenia rýchlosti, čo potrebuješ a kedy je lepší stolný PC."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/externa-graficka-karta-egpu-1200.webp
  alt: "Notebook s pripojeným káblom a rozbočovačom USB-C na stole"
  author: "kaboompics"
  authorUrl: https://www.pexels.com/@karola-g
  source: Pexels
  pageUrl: https://www.pexels.com/photo/usb-hub-type-c-dock-adapter-4195406/
sources:
  - title: "Wikipedia – Graphics processing unit (External GPU)"
    url: https://en.wikipedia.org/wiki/Graphics_processing_unit
  - title: "Wikipedia – Thunderbolt"
    url: https://en.wikipedia.org/wiki/Thunderbolt_(interface)
  - title: "Wikipedia – PCI Express (OCuLink, externé PCIe)"
    url: https://en.wikipedia.org/wiki/PCI_Express
related: [integrovana-vs-dedikovana-grafika, ako-vybrat-graficku-kartu, poskladat-pc-alebo-kupit-hotove]
---

**Externá grafická karta (eGPU) je samostatná grafická karta v krabici, ktorú pripojíš k notebooku káblom.** Notebook potom počíta hry a grafiku na nej namiesto na vlastnom slabšom čipe. Znie to ako ideálne riešenie, ale má niekoľko háčikov, ktoré je dobré poznať pred kúpou.

## Čo si pod „externou grafickou kartou“ ľudia predstavujú

Pod týmto výrazom sa hľadá dvojaká vec:

1. **eGPU** – skutočná grafická karta (napríklad GeForce alebo Radeon) v puzdre, o ktorej je tento článok.
2. **Grafický adaptér na USB** – malá krabička, ktorá notebooku pridá výstup na ďalší monitor (HDMI, DisplayPort). Nezvyšuje herný výkon, len pridáva obrazové výstupy.

Ak chceš len viac monitorov, stačí adaptér alebo dokovacia stanica. Ak chceš v hrách vyšší výkon, pokračuj ďalej.

## Ako eGPU funguje

Karta v počítači komunikuje cez zbernicu **PCI Express**. Pri eGPU sa táto zbernica vedie von z notebooku káblom. Ako takýto kábel slúži:

- **Thunderbolt 3, 4 a 5 a USB4 s podporou Thunderbolt.** Thunderbolt 3 prenáša PCIe po štyroch linkách a ponúka až 40 Gbit/s (zhruba 5 GB/s). Thunderbolt 4 zaručuje pre PCIe aspoň 32 Gbit/s a Thunderbolt 5 ponúka na PCIe dvojnásobok, teda 64 Gbit/s (PCIe 4.0 ×4).
- **OCuLink.** Ide o káblové vedenie PCI Express. Prvá verzia podporuje až štyri linky PCIe 3.0 (asi 3,9 GB/s), novší OCuLink-2 potom 8 alebo 16 GB/s. Nájdeš ho len pri obmedzenom počte notebookov a mini PC.
- **Staršie ExpressCard alebo mPCIe.** Majú oveľa nižšiu priepustnosť a dnes sa na eGPU takmer nepoužívajú.

Puzdro (dok) s kartou má vlastný napájací zdroj, pretože výkonná grafika môže odoberať stovky wattov a notebook by ju neutiahol.

## Hlavné obmedzenie: priepustnosť zbernice

V stolnom počítači je grafická karta zasunutá v slote **PCIe ×16**. Napríklad PCIe 4.0 ×16 prenesie asi 31,5 GB/s v každom smere. Thunderbolt 3 poskytuje zhruba 5 GB/s, teda niekoľkonásobne menej. Dáta medzi procesorom a kartou tak idú užším „potrubím“ a karta nemôže ukázať plný výkon, ktorý by mala v stolnom počítači. Aká veľká bude strata, závisí od karty, hry a nastavení. Konkrétne čísla preto neponúkame a odporúčame hľadať nezávislé testy konkrétnej kombinácie notebooku, puzdra a karty.

Ďalšie veci, ktoré výsledok ovplyvňujú:

- **Procesor notebooku.** Aj keď je karta silná, výkon v hre obmedzí slabý procesor.
- **Obraz na displej notebooku.** Ak sa obraz vracia na displej notebooku, nesie ho rovnaká zbernica. Výstup priamo na externý monitor pripojený ku karte býva pre zbernicu šetrnejší.
- **Podpora.** Nie každý notebook má port, ktorý eGPU zvládne. Over, že port nesie označenie Thunderbolt alebo že výrobca notebooku eGPU výslovne podporuje.

## Čo potrebuješ

1. Notebook s portom Thunderbolt (alebo OCuLink) a podporou eGPU.
2. Puzdro s napájacím zdrojom a miestom pre kartu (skontroluj dĺžku a konektory karty).
3. Grafickú kartu, ktorá sa do puzdra zmestí a zodpovedá jeho zdroju. Kartu vyberieš podľa článku [Ako vybrať grafickú kartu](/poradna/ako-vybrat-graficku-kartu/).
4. Ovládače výrobcu karty a aktuálny BIOS a ovládače notebooku.

## Oplatí sa eGPU?

Je to rozumné riešenie, ak:

- **už vlastníš notebook,** ktorý chceš zachovať, a potrebuješ mu občas pridať grafický výkon doma,
- chceš nosiť notebook na cesty a doma ho pripojiť k veľkému monitoru,
- máš k dispozícii grafickú kartu, ktorú chceš znovu využiť.

Je to horší nápad, ak:

- kupuješ všetko nové. Puzdro, karta a kábel dokopy sú nákladné a výkon je kvôli zbernici nižší ako v stolnom počítači,
- stačí ti občasné hranie. Notebook s dedikovanou grafikou alebo [hotový stolný počítač](/hotove-pc/) môže vyjsť lepšie,
- potrebuješ prenosnosť bez puzdra (eGPU sa so sebou nosí zle).

Ak má počítač stáť doma na stole, je zvyčajne výhodnejšia klasická zostava. Porovnanie je v článku [Poskladať PC, alebo kúpiť hotové?](/poradna/poskladat-pc-alebo-kupit-hotove/) a návrh dielov ti zostaví [PC konfigurátor](/konfigurator/). Rozdiel medzi grafikou v procesore a samostatnou kartou vysvetľuje článok [Integrovaná, alebo dedikovaná grafika](/poradna/integrovana-vs-dedikovana-grafika/).

## Zhrnutie

- eGPU vedie zbernicu PCIe von z notebooku cez Thunderbolt, USB4 alebo OCuLink.
- Kábel je užší než slot v stolnom PC, preto karta nepodá plný výkon.
- Dáva zmysel ako doplnok k notebooku, ktorý už máš. Pri kúpe od nuly sa oplatí porovnať stolný počítač.
