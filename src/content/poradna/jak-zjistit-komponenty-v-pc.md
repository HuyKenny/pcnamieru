---
title: "Ako zistiť, aké komponenty mám v PC (aj grafiku)"
description: "Ako zistiť procesor, grafickú kartu, RAM, základnú dosku a disk vo svojom počítači: Správca úloh, Informácie o systéme, dxdiag a CPU-Z. Bez skrutkovača."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/jak-zjistit-komponenty-v-pc-1200.webp
  alt: "Ruky s meracím prístrojom nad základnou doskou"
  author: "Mikhail Nilov"
  authorUrl: https://www.pexels.com/@mikhail-nilov
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-person-holding-a-motherboard-9242893/
sources:
  - title: "CPUID – CPU-Z"
    url: https://www.cpuid.com/softwares/cpu-z.html
  - title: "TechPowerUp – GPU-Z"
    url: https://www.techpowerup.com/gpuz/
related: [jak-otestovat-novy-pocitac, jak-vymenit-grafickou-kartu]
---

Chceš vedieť, čo máš v počítači, než začneš upgradovať alebo predávať? Nemusíš nič rozskrutkovať. Windows to vedia ukázať sami a pár malých programov doplní detaily.

## Správca úloh: rýchly prehľad

**Ctrl + Shift + Esc**, karta **Výkon**. Uvidíš procesor (názov, počet jadier), pamäť (kapacita, rýchlosť, počet použitých slotov), disky a grafiku (názov, grafická pamäť).

## Informácie o systéme: doska a BIOS

Do vyhľadávania napíš **Informácie o systéme** (msinfo32). Nájdeš tam výrobcu a model základnej dosky, verziu BIOSu a procesor.

## dxdiag: grafika

Win + R, napíš **dxdiag**. Na karte Zobrazenie je názov grafickej karty, výrobca a veľkosť pamäte.

## CPU-Z a GPU-Z: všetky detaily

- **CPU-Z** ukáže presný model procesora, pätice, základnú dosku, čipovú sadu a pamäte po jednotlivých moduloch (výrobca, kapacita, časovanie).
- **GPU-Z** ukáže čip grafiky, verziu BIOSu karty a pripojenie PCIe.

## Čo s tým ďalej

- **Upgrade grafiky:** potrebuješ vedieť výkon zdroja (štítok na zdroji vnútri skrine) a miesto v skrini. Postup je v článku [Ako vymeniť grafickú kartu](/poradna/jak-vymenit-grafickou-kartu/).
- **Viac RAM:** z CPU-Z zistíš typ (DDR4/DDR5) a počet voľných slotov.
- **Nový procesor:** pätica dosky a zoznam podporovaných procesorov u výrobcu dosky.

Kompatibilitu nových dielov ti ohlídá [konfigurátor](/konfigurator/volny/).

Chceš diely vymeniť? Pokračuj článkom [Ako upgradovať PC](/poradna/jak-upgradovat-pc/).
