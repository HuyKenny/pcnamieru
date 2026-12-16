---
title: "Ako vymeniť grafickú kartu: postup krok za krokom"
description: "Ako vymeniť grafickú kartu v PC: kontrola zdroja a miesta v skrini, ovládače, montáž novej karty a prvé spustenie. Bez zbytočných chýb."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/ako-vymenit-graficku-kartu-1200.webp
  alt: "Grafická karta s podsvietením v pozadí"
  author: "KyoRa Kee"
  authorUrl: https://www.pexels.com/@kyora-kee-1424366
  source: Pexels
  pageUrl: https://www.pexels.com/photo/high-performance-graphics-card-with-led-lights-36644343/
sources:
  - title: "NVIDIA – ovládače GeForce"
    url: https://www.nvidia.com/en-us/drivers/
  - title: "AMD – ovládače Radeon"
    url: https://www.amd.com/en/support/download/drivers.html
  - title: "TechPowerUp – GPU-Z"
    url: https://www.techpowerup.com/gpuz/
related: [ako-vybrat-graficku-kartu, ako-zistit-komponenty-v-pc, ako-vybrat-zdroj]
---

Výmena grafiky je najčastejší upgrade a zvládneš ju za pol hodiny. Väčšina problémov ale vzniká ešte pred skrutkovačom: karta sa nezmestí, alebo ju zdroj neutiahne.

## Pred nákupom

1. **Zdroj:** výkon a konektory. Výrobca čipu uvádza odporúčaný zdroj; nové karty často chcú 16pin 12V-2x6 alebo viac 8pin konektorov. Viac v článku [Ako vybrať zdroj](/poradna/ako-vybrat-zdroj/).
2. **Miesto v skrini:** zmeraj voľné miesto od zadného plechu po predné ventilátory a porovnaj s dĺžkou karty. Sleduj aj šírku (počet slotov).
3. **Doska:** slot PCIe x16; novšie karty fungujú aj v staršej generácii PCIe, len s menšou priepustnosťou. Notebook ani mini PC slot nemajú, tam zostáva [externá grafická karta (eGPU)](/poradna/externa-graficka-karta-egpu/).

Čo máš v počítači teraz, zistíš podľa článku [Ako zistiť komponenty v PC](/poradna/ako-zistit-komponenty-v-pc/).

## Výmena krok za krokom

1. **Ovládače:** pri prechode medzi NVIDIA a AMD starý ovládač odinštaluj.
2. **Vypni a odpoj** počítač zo zásuvky, chvíľu podrž tlačidlo napájania, nech sa vybijú kondenzátory. Dotkni sa kovovej časti skrine.
3. **Odpoj napájanie** starej karty a vyskrutkuj skrutky na zadnom plechu.
4. **Uvoľni západku** slotu PCIe (býva na konci slotu) a kartu vytiahni rovno nahor.
5. **Novú kartu** zasuň do slotu, kým nezacvakne západka, priskrutkuj ju a zapoj napájanie. Ťažké karty podopri podperou, ak je v balení.
6. **Monitor** zapoj do výstupu na karte, nie na doske.

## Po spustení

Nainštaluj aktuálny ovládač z webu výrobcu ([NVIDIA](https://www.nvidia.com/en-us/drivers/), [AMD](https://www.amd.com/en/support/download/drivers.html)). V GPU-Z skontroluj, že karta beží na správnom PCIe. Potom spusti náročnú hru alebo záťažový test, pozri [Ako otestovať nový počítač](/poradna/ako-otestovat-novy-pocitac/).

Koľko FPS nová karta dá, nájdeš v [rebríčku grafík](/najlepsie-graficke-karty/).

Kartu z bazáru skontroluj podľa [sprievodcu použitou grafikou](/poradna/pouzita-graficka-karta-z-bazaru/).
