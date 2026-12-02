---
title: "DLSS, FSR a generovanie snímok: čo to je a kedy to zapnúť"
description: "Čo je DLSS a FSR, ako sa líši upscaling od generovania snímok, kedy zapnúť režim Quality a prečo nestačí porovnávať FPS s generovaním a bez neho."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/dlss-fsr-a-generovanie-snimok-1200.webp
  alt: "Herný setup s dvoma monitormi a počítačom s RGB osvetlením"
  author: "Atahan Demir"
  authorUrl: https://www.pexels.com/@atahandemir
  source: Pexels
  pageUrl: https://www.pexels.com/photo/vibrant-rgb-gaming-setup-with-dual-monitors-33050962/
sources:
  - title: "NVIDIA – technológia DLSS"
    url: https://www.nvidia.com/en-us/geforce/technologies/dlss/
  - title: "AMD – FidelityFX Super Resolution (FSR)"
    url: https://www.amd.com/en/products/graphics/technologies/fidelityfx/super-resolution.html
  - title: "Wikipedia – Deep learning super sampling"
    url: https://en.wikipedia.org/wiki/Deep_learning_super_sampling
  - title: "ComputerBase – test grafík 2026 (nastavenie merania: upscaling v režime Quality, bez generovania snímok)"
    url: https://www.computerbase.de/artikel/grafikkarten/nvidia-geforce-amd-radeon-benchmark-test-2026.97097/
related: [ako-vybrat-graficku-kartu, kolko-vram-potrebujes, bottleneck-co-to-je-a-ako-ho-poznat, ako-vybrat-herny-pocitac]
---

DLSS a FSR sú technológie, ktoré majú hrám pridať FPS bez toho, aby sa musela kúpiť výkonnejšia grafika. Pod jedným názvom sa však skrýva viac rôznych vecí. Ak ich nerozlišuješ, ľahko si zaobstaráš kartu podľa čísel, ktoré vo tvojej hre neplatia.

## Dve základné veci: upscaling a generovanie snímok

**Upscaling (Super Resolution).** Hra sa vykreslí v nižšom rozlíšení, než má tvoj monitor, a technológia obraz zväčší na cieľové rozlíšenie. Grafika má menej práce, takže dá viac snímok za sekundu. Pri DLSS obraz zväčšuje neurónová sieť, pri FSR to robí algoritmus AMD, v novších verziách aj s využitím strojového učenia.

**Generovanie snímok (Frame Generation).** Technológia vloží medzi dva skutočne vykreslené snímky ďalší, dopočítaný. Obraz je plynulejší, ale vložený snímok hra nevykreslila. NVIDIA ponúka aj Multi Frame Generation, ktorá dopočíta viac snímok medzi každé dva skutočné. AMD má vlastné FSR Frame Generation.

Dôležitý rozdiel: upscaling zvyšuje aj skutočnú rýchlosť hry, generovanie snímok hlavne plynulosť obrazu. Reakcia na ovládanie sa riadi skutočnými snímkami, nie dopočítanými.

## Ako sa volajú jednotlivé funkcie

Pri NVIDIA GeForce RTX sa pod značkou DLSS dnes skrýva niekoľko funkcií: Super Resolution (upscaling), Frame Generation a Multi Frame Generation, Ray Reconstruction (čistenie obrazu pri ray tracingu) a DLAA (vyhladzovanie hrán v natívnom rozlíšení). Novšie verzie DLSS, ktoré NVIDIA na svojej stránke uvádza, pridávajú ďalšie funkcie, dostupnosť sa však líši podľa generácie karty a konkrétnej hry. Presný prehľad nájdeš na [stránke DLSS u NVIDIA](https://www.nvidia.com/en-us/geforce/technologies/dlss/).

AMD pri FSR rozlišuje FSR Upscaling (predtým označovaný ako FSR 4), FSR Frame Generation a ďalšie funkcie rodiny FSR „Redstone“. Podľa AMD fungujú staršie varianty FSR aj na starších Radeonoch a na integrovanej grafike procesorov Ryzen, najnovšie funkcie založené na strojovom učení však cielia na novšie Radeony (rady RX 6000, 7000 a 9000 podľa tabuľky AMD). Podporu pre svoju kartu si over v [tabuľke AMD](https://www.amd.com/en/products/graphics/technologies/fidelityfx/super-resolution.html).

## Režimy kvality

Upscalery ponúkajú niekoľko režimov, zvyčajne s názvami Quality, Balanced a Performance. Čím agresívnejší režim, tým nižšie rozlíšenie sa vnútri vykresľuje a tým viac FPS, ale obraz je mäkší. Na začiatok sa hodí **Quality**: obraz je pri hraní na bežnú vzdialenosť blízky natívnemu a prínos pre FPS je poznať.

## Kedy to zapnúť

- **Hra je pod rozlíšením, ktoré chceš.** Pri monitoroch 1440p a 4K je upscaling bežný spôsob, ako udržať plynulosť.
- **Zapínaš ray tracing.** Je výpočtovo náročný a zníženie vnútorného rozlíšenia tak uľahčí grafike.
- **Karta je na hrane.** Upscaling predĺži život staršej grafike, ale nezachráni nedostatok grafickej pamäte, o tom píšeme v článku [Koľko VRAM potrebuješ](/poradna/kolko-vram-potrebujes/).

Kedy **nie**:
- Pri rýchlych online hrách, kde záleží na reakcii, je lepšie dosiahnuť vysoké FPS samotným výkonom karty.
- Generovanie snímok sa hodí, keď hra už pred jeho zapnutím beží rozumne plynulo. Pomalú hru neopraví, dopočítané snímky len zvýšia plynulosť obrazu.

## Pozor na porovnanie FPS

Číslo FPS bez poznámky o nastavení je nepoužiteľné. Karta s generovaním snímok môže ukázať dvojnásobok FPS oproti rovnakej karte bez neho, hoci výkon grafiky je rovnaký. To isté platí o upscalingu: FSR 3.1 vyzerá horšie než novšie verzie, takže výsledky sa v testoch nedajú poctivo miešať.

U nás preto uvádzame len **namerané FPS z jedného citovaného testu**. V teste ComputerBase, z ktorého čerpáme pri novších grafikách, bežalo DLSS a FSR v režime Quality a **bez generovania snímok**. Tam, kde staršia karta vedela len FSR 3.1, máme to pri hodnote poznamenané. Postup popisujeme na stránke [Metodika FPS](/metodika-fps/).

## Čo z toho vyplýva pri výbere grafiky

1. Nekupuj kartu podľa FPS s generovaním snímok, ale podľa výsledkov bez neho.
2. Ak hráš na NVIDIA, sleduj, ktoré funkcie DLSS karta podporuje. Ak na AMD, over verziu FSR pre svoju generáciu.
3. Pozri sa na [rebríček grafík podľa ceny za FPS](/najlepsie-graficke-karty/), ktorý počíta s meraním bez dopočítaných snímok.

Konkrétne karty a ich ponuky nájdeš v [katalógu grafických kariet](/komponenty/graficke-karty/). Ako vybrať kartu k procesoru a zdroju, skontroluje [konfigurátor](/konfigurator/).
