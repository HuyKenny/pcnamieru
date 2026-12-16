---
title: "Ako vybrať základnú dosku: pätica, čipset a formát"
description: "Ako vybrať základnú dosku k procesoru: pätica, čipová sada, formát ATX, Micro-ATX a Mini-ITX, typ pamätí, sloty M.2, Wi-Fi a aktualizácia BIOSu."
published: "2026-11-29"
updated: "2026-12-02"
image:
  src: /images/poradna/ako-vybrat-zakladnu-dosku-1200.webp
  alt: "Pätica procesora na zelenej základnej doske"
  author: "Pok Rie"
  authorUrl: https://www.pexels.com/@pok-rie-33563
  source: Pexels
  pageUrl: https://www.pexels.com/photo/closed-up-photo-of-black-dell-central-processing-unit-1432680/
sources:
  - title: "AMD – čipové sady pre päticu AM5"
    url: https://www.amd.com/en/products/processors/chipsets/am5.html
  - title: "AMD – čipové sady pre päticu AM4"
    url: https://www.amd.com/en/products/processors/chipsets/am4.html
  - title: "Wikipedia – ATX (rozmery formátov)"
    url: https://en.wikipedia.org/wiki/ATX
  - title: "Wikipedia – Mini-ITX"
    url: https://en.wikipedia.org/wiki/Mini-ITX
  - title: "PCnamieru – metodika cien a aktualizácie"
    url: https://pcnamieru.sk/metodika-cien/
related: [ako-vybrat-procesor, ddr4-vs-ddr5, ssd-nvme-alebo-sata]
---

Základná doska prepája všetky diely. Určuje, aký procesor a pamäte použiješ, koľko diskov pripojíš a do akej skrine sa počítač zmestí.

## Pätica musí sedieť s procesorom

Doska a procesor musia mať **rovnakú päticu** (AM4, AM5, LGA1700, LGA1851). Pätica rozhoduje aj o type pamätí: AM5 a LGA1851 len DDR5, AM4 len DDR4. Pri LGA1700 existujú dosky pre DDR4 aj pre DDR5, každá však podporuje len jeden typ.

## Čipová sada

Čipová sada (chipset) určuje výbavu dosky:

- **AMD AM5:** A620 (základná, bez pretaktovania procesora), B650 a B850 (stredná trieda), X670 a X870 (viac [liniek PCIe](/slovnik/pcie/) a USB).
- **Intel LGA1851:** H810, B860, Z890. Pretaktovať procesor s písmenom K ide len na čipsete rady Z.
- **Intel LGA1700:** H610, B660/B760, Z690/Z790.

Pre bežnú hernú zostavu stačí stredná trieda (B). Drahší čipset má zmysel, keď potrebuješ viac diskov M.2, rýchlejšie USB alebo pretaktovanie.

## Formát a skriňa

| Formát | Rozmery | Sloty pre RAM |
|---|---|---|
| ATX | 305 × 244 mm | zvyčajne 4 |
| Micro-ATX | 244 × 244 mm | 2–4 |
| Mini-ITX | 170 × 170 mm | 2 |

Skriňa musí formát dosky podporovať. Do skrine pre ATX sa zmestia aj menšie dosky, opačne to nejde.

## Disky a pripojenie

- **Sloty M.2** pre rýchle NVMe disky (dnes bežne 2–4). Niektoré dosky pri obsadení určitého slotu M.2 vypnú časť portov SATA; uvádza to manuál.
- **Porty SATA** pre 2,5" a 3,5" disky.
- **Wi-Fi a Bluetooth**: doska ich buď má (často označenie WIFI v názve), alebo ich doplníš kartou.
- Zadné konektory: počet USB, USB-C, výstupy pre integrovanú grafiku procesora.

## BIOS

Nové procesory môžu na staršej doske vyžadovať aktualizáciu BIOSu. Over v zozname podporovaných procesorov na webe výrobcu dosky, od ktorej verzie BIOSu je procesor podporovaný.

Kompatibilitu dosky s procesorom, pamäťami a skriňou overí [konfigurátor](/konfigurator/).

## Kde pokračovať

Dosky podľa pätice nájdeš v kategóriách [AM5](/komponenty/zakladne-dosky/socket-am5/), [AM4](/komponenty/zakladne-dosky/socket-am4/) a [LGA1700](/komponenty/zakladne-dosky/socket-lga1700/), podľa čipsetu napríklad [B650](/komponenty/zakladne-dosky/b650/), [B850](/komponenty/zakladne-dosky/b850/) alebo [B760](/komponenty/zakladne-dosky/b760/). Orientačne: v našom katalógu dosky s čipsetom B650 začínajú približne na 85 €, B850 približne na 105 € a B760 približne na 87 € (stav 2. 12. 2026, ceny sa menia). Pojmy vysvetľuje [slovník: čipová sada](/slovnik/chipset/). Doska musí sedieť aj s [procesorom](/poradna/ako-vybrat-procesor/), pamäťami ([DDR4 vs. DDR5](/poradna/ddr4-vs-ddr5/)) a [SSD diskom M.2](/poradna/m2-ssd-formaty-sloty-a-pcie/).

## Aký čipset vybrať?

Čipsety radu B (B650, B850, B760) sú stredná trieda s dostatočnou výbavou pre väčšinu hráčov. Vyššie rady (X870, Z890) pridávajú výbavu navyše, napríklad viac portov a liniek. Rozhoduj podľa parametrov konkrétnej dosky, nie podľa písmena.
