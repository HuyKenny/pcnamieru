---
title: "Bottleneck v PC: čo to je a ako ho spoznať v praxi"
description: "Čo je bottleneck (úzke hrdlo) v počítači, ako zistiť, či hru brzdí procesor, alebo grafika, a prečo neveriť kalkulačkám s percentami. Postup merania krok za krokom."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/bottleneck-co-to-je-a-ako-ho-poznat-1200.webp
  alt: "Detail počítača s grafickou kartou a vodným chladením"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-computer-with-a-fan-and-water-cooling-system-27350790/
sources:
  - title: "Wikipedia – Bottleneck (engineering)"
    url: https://en.wikipedia.org/wiki/Bottleneck_(engineering)
  - title: "Wikipedia – Task Manager (Windows)"
    url: https://en.wikipedia.org/wiki/Task_Manager_(Windows)
  - title: "NVIDIA – technológia DLSS (upscaling presúva záťaž z grafiky)"
    url: https://www.nvidia.com/en-us/geforce/technologies/dlss/
related: [ako-vybrat-procesor, ako-vybrat-graficku-kartu, dlss-fsr-a-generovanie-snimok, ako-vymenit-graficku-kartu]
---

**Bottleneck** (po slovensky úzke hrdlo) je časť počítača, ktorá pri danej činnosti brzdí ostatné. Rýchle diely potom čakajú na pomalší a celok podá nižší výkon, než by dokázal. Slovo sa používa hlavne pri hrách: „procesor mi brzdí grafiku“ alebo naopak.

Dôležité je, že bottleneck **nie je vlastnosť zostavy, ale kombinácia zostavy, hry a nastavení**. Ten istý počítač môže byť v jednej hre brzdený procesorom a v inej grafikou. Úzke hrdlo sa celkom odstrániť nedá, vždy bude niečo najpomalšie.

## Prečo neveriť kalkulačkám s percentami

Na webe nájdeš „bottleneck kalkulačky“, ktoré povedia napríklad „procesor brzdí grafiku z 18 %“. Takéto číslo nemáš z čoho overiť. Výsledok závisí od hry, rozlíšenia, nastavení a ovládačov, kalkulačka však vychádza zo všeobecného odhadu. Preto na PCnamieru **žiadne percento úzkeho hrdla neuvádzame**, lebo by to bolo vymyslené číslo. Dá sa zmerať u teba doma, a to je presnejšie.

## Ako ho spoznať: vyťaženie pri hraní

Princíp: pri hre sleduješ, ako sú vyťažené grafika a procesor.

1. Otvor **Správcu úloh** (Ctrl + Shift + Esc) a kartu **Výkon**. Nájdeš tu vyťaženie procesora aj GPU (pri viacerých grafikách vyber hlavnú). Na podrobnejšie meranie sa hodia nástroje ako MSI Afterburner alebo prehľad v ovládačoch výrobcu grafiky.
2. Spusti hru v **nastavení, v ktorom normálne hráš**, a hraj aspoň pár minút v náročnej scéne.
3. Pozri sa na čísla.

**Čo z čísel vyplýva:**
- **GPU je trvalo blízko 100 %**, procesor má rezervu: hru brzdí grafika. To je typicky v poriadku, kartu využívaš naplno.
- **GPU je zjavne pod plným vyťažením** (napríklad okolo polovice) a FPS pritom nie sú také vysoké, ako očakávaš: grafika čaká na niečo iné, najčastejšie na procesor.
- Pozor, celkové vyťaženie procesora môže ukazovať napríklad 30 % a napriek tomu brzdiť. Hra totiž často výrazne zaťažuje **jedno vlákno**. Na karte Výkon si zobraz **jednotlivé jadrá** a hľadaj to, ktoré je na hranici.

Dôležité: pri zisťovaní nepoužívaj FPS limit ani V-Sync, inak grafika zámerne nepracuje naplno a výsledok skreslí.

## Čo si z toho odniesť

| Situácia | Čo sa deje | Čo skúsiť |
|---|---|---|
| GPU ~100 %, FPS ti nestačia | brzdí grafika | znížiť detaily alebo rozlíšenie, zapnúť upscaling, neskôr silnejšia karta |
| GPU výrazne pod 100 %, jedno jadro CPU na limite | brzdí procesor | znížiť nastavenia, ktoré zaťažujú CPU (počet postáv, dohľadnosť), neskôr nový procesor |
| Oboje má rezervu a FPS sú nízke | obmedzenie inde (limit FPS, pomalá pamäť, disk) | skontrolovať FPS limit, V-Sync, voľné miesto na SSD a RAM |

Upscaling (DLSS, FSR) úzke hrdlo presúva: grafika vykresľuje menší obraz, takže menej pracuje a hra sa viac opiera o procesor. Viac v článku [DLSS, FSR a generovanie snímok](/poradna/dlss-fsr-a-generovanie-snimok/).

## Pri kúpe: vyvážená zostava namiesto honu za číslami

Nejde o to, aby procesor a grafika mali „rovnaký výkon“. Ide o to, aby žiadny z dielov nebol výrazne slabší, než potrebuješ pre svoje hry a monitor. Niekoľko pravidiel:

- Pri hraní vo **vyššom rozlíšení** (1440p, 4K) rozhoduje viac grafika, procesor zvládne aj stredná trieda.
- V **1080p a pri vysokých FPS** (e-šport) sa viac prejaví procesor.
- Nekupuj najsilnejšiu grafiku k najlacnejšiemu procesoru ani opačne. Ako procesor vybrať, popisuje článok [Ako vybrať procesor](/poradna/ako-vybrat-procesor/), pri grafike [Ako vybrať grafickú kartu](/poradna/ako-vybrat-graficku-kartu/).
- V [konfigurátore](/konfigurator/) sa rozpočet delí medzi procesor a grafiku podľa účelu a kompatibilitu stráži. Čo z toho vyjde, je návrh, nie záruka FPS: výkon hier ukazujeme len tam, kde ho máme nameraný v [rebríčku grafík](/najlepsie-graficke-karty/).

## Zhrnutie

1. Bottleneck je vždy vzťahovaný ku hre a nastaveniam.
2. Percentá z kalkulačiek nie sú meranie.
3. Zmeraj vyťaženie GPU a jadier procesora pri hre a podľa toho sa rozhodni, čo upgradovať.
