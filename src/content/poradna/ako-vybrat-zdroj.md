---
title: "Ako vybrať počítačový zdroj: výkon, konektory, účinnosť"
description: "Koľko wattov zdroj potrebuje, prečo sledovať konektor 12V-2x6 pre grafiku a čo hovorí certifikácia 80 PLUS."
published: "2026-11-28"
updated: "2026-11-28"
image:
  src: /images/poradna/ako-vybrat-zdroj-1200.webp
  alt: "Počítačový zdroj s ventilátorom na žltom pozadí"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/black-power-supply-unit-on-yellow-background-32710071/
sources:
  - title: "CLEAResult – program certifikácie 80 PLUS"
    url: https://www.clearesult.com/80plus/
  - title: "NVIDIA – GeForce RTX 5070, špecifikácie vrátane odporúčaného zdroja"
    url: https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/
  - title: "AMD – Radeon RX 9070 XT, špecifikácie vrátane odporúčaného zdroja"
    url: https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9070xt.html
related: [ako-zostavit-pocitac]
---

Zdroj napája všetky diely počítača. Slabý alebo nevhodne vybavený zdroj sa prejaví nestabilitou pri záťaži, a keď chýba konektor pre grafickú kartu, počítač ani nezložíš.

## Výkon

Výrobcovia grafických čipov uvádzajú **odporúčaný výkon zdroja** pre celý počítač — napríklad 650 W pre GeForce RTX 5070 a 750 W pre Radeon RX 9070 XT. Toto číslo počíta s typickým procesorom a rezervou.

Naša [kalkulačka zdroja](/nastroje/kalkulacka-zdroja/) sčíta TDP procesora, príkon grafického čipu podľa výrobcu a paušál za ostatné diely a pridá 35 % rezervu. Výsledok porovná s odporúčaním výrobcu karty a použije vyššiu hodnotu. Je to orientačný odhad, nie meranie.

## Konektory pre grafickú kartu

- **PCIe 8-pin (6+2)** — staršie a menšie karty potrebujú jeden až tri.
- **16-pinový 12V-2x6** (predtým 12VHPWR) — používajú ho výkonnejšie karty generácie RTX 40 a 50 aj niektoré karty AMD. Zdroje podľa špecifikácie ATX 3.x ho zvyčajne majú natívne — over to v parametroch zdroja.

Kartu s 16-pinovým konektorom ide často pripojiť aj redukciou z viacerých 8-pinových konektorov, ak je redukcia v balení karty. Konfigurátor v takom prípade zobrazí upozornenie a uvedie, koľko 8-pinových konektorov je potrebných.

## Formát a rozmery

Väčšina skríň je pre zdroje **ATX**. Kompaktné skrine môžu vyžadovať **SFX**. Skrine uvádzajú maximálnu dĺžku zdroja — pri dlhých zdrojoch s modulárnou kabelážou ju skontroluj.

## Účinnosť 80 PLUS

Certifikácia 80 PLUS (Bronze, Silver, Gold, Platinum, Titanium) vyjadruje **účinnosť** premeny energie, nie kvalitu zdroja ako celku. Vyššia účinnosť znamená menej tepla a nižšiu spotrebu zo zásuvky pri rovnakej záťaži.

## Modularita

Pri plne modulárnom zdroji pripájaš len káble, ktoré potrebuješ. Uľahčí to stavbu, na funkciu počítača to vplyv nemá.
