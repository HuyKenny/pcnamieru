---
term: "PCIe"
title: "Čo je PCIe (PCI Express): sloty, verzie a rýchlosť"
description: "Čo je PCIe, ako sa líšia sloty x1, x4 a x16, čo znamenajú verzie PCIe 3.0, 4.0 a 5.0 a kam sa zapája grafická karta a SSD disk."
updated: "2026-11-30"
category: /komponenty/zakladne-dosky/
guide: /poradna/m2-ssd-formaty-sloty-a-pcie/
sources:
  - title: "Wikipedia – PCI Express"
    url: https://en.wikipedia.org/wiki/PCI_Express
---

**PCIe (PCI Express) je zbernica, ktorou základná doska prepája procesor s grafickou kartou, rýchlymi SSD diskami a ďalšími rozširujúcimi kartami.** Zapája sa do slotov na doske, alebo priamo do slotu M.2 pri NVMe SSD.

## Sloty a linky

Rýchlosť závisí od počtu **liniek** (x1, x4, x8, x16). Grafická karta sa zvyčajne zapája do slotu x16, NVMe SSD beží spravidla na štyroch linkách (x4). Slot môže byť fyzicky dlhší, než je počet liniek, ktorý doske skutočne zapája, to uvádza výrobca v manuáli.

## Verzie

Každá nová verzia (3.0, 4.0, 5.0) zhruba **zdvojnásobí** prenosovú rýchlosť na jednu linku. Zariadenie aj doska sa vždy dohodnú na spoločnej verzii, nová karta v staršej doske pobeží, len pomalšie. Pri SSD to znamená, že rýchly disk PCIe 4.0 v doske s PCIe 3.0 nevyužije plný výkon.

Viac v článku [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/). Dosky nájdeš v [katalógu](/komponenty/zakladne-dosky/).
