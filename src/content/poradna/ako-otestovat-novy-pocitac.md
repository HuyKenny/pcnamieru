---
title: "Ako otestovať nový počítač: RAM, procesor, grafika, disk"
description: "Ako po poskladaní otestovať nový počítač: test RAM v MemTest86, záťažový test procesora a grafiky, kontrola SSD a teplôt. Postup krok za krokom a čo robiť pri chybe."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/ako-otestovat-novy-pocitac-1200.webp
  alt: "Dva monitory s grafmi a nástrojmi na pracovnom stole"
  author: "Jakub Zerdzicki"
  authorUrl: https://www.pexels.com/@jakubzerdzicki
  source: Pexels
  pageUrl: https://www.pexels.com/photo/professional-video-editing-studio-setup-39694504/
sources:
  - title: "MemTest86 – test operačnej pamäte"
    url: https://www.memtest86.com/
  - title: "OCCT – záťažové testy"
    url: https://www.ocbase.com/
  - title: "CrystalDiskInfo – stav disku"
    url: https://crystalmark.info/en/software/crystaldiskinfo/
  - title: "UL 3DMark – grafické testy"
    url: https://benchmarks.ul.com/3dmark
related: [ako-zostavit-pocitac, ako-zistit-komponenty-v-pc]
---

Poskladal si počítač a naštartovali Windows. Super, ale kým začneš hrať, daj mu hodinu-dve záťažových testov. Chybný modul RAM alebo prehrievanie sa tak ukáže hneď, nie uprostred hry alebo po skončení lehoty na vrátenie tovaru.

## 1. Skontroluj, že BIOS vidí všetko

V BIOSe over procesor, celkovú kapacitu RAM a disky. Zapni profil **XMP/EXPO**, inak pamäte pobežia na základnej rýchlosti. Vo Windows potom skontroluj v Správcovi úloh (Výkon), že RAM beží na deklarovanej rýchlosti.

## 2. Test pamäte RAM

Najspoľahlivejší je **MemTest86**: nahráš ho na USB, spustíš z neho počítač a necháš prebehnúť aspoň jeden celý prechod. Akákoľvek chyba znamená problém: skús moduly po jednom, prípadne bez XMP/EXPO.

## 3. Záťaž procesora

Programom typu **OCCT** pusti záťažový test procesora na 20 – 30 minút a sleduj teploty. Ak procesor dosiahne svoju maximálnu teplotu a výrazne podtaktuje, skontroluj chladič (fólia, pasta, utiahnutie).

## 4. Záťaž grafiky

Grafický test (napr. **3DMark** alebo test grafiky v OCCT) alebo náročná hra na 20 – 30 minút. Sleduj teploty, pády a artefakty v obraze. Pády bez chyby v ovládači často znamenajú slabý alebo zle zapojený zdroj.

## 5. Disk

**CrystalDiskInfo** ukáže stav SSD (S.M.A.R.T.) a či beží v rýchlom režime. Pri novom disku by mal byť stav „Dobrý“.

## Čo robiť, keď niečo zlyhá

1. Skontroluj zapojenie: napájanie procesora (4+4 pin), grafiky, pamäte v odporúčaných slotoch podľa manuálu dosky.
2. Aktualizuj BIOS a ovládače grafiky z webu výrobcu.
3. Vráť nastavenie XMP/EXPO na predvolené a test zopakuj.
4. Ak chyba zostane pri jednom diele, reklamuj ho v obchode, kde si ho kúpil.

Postup poskladania nájdeš v [návode na poskladanie PC](/navod/ako-poskladat-pc/).
