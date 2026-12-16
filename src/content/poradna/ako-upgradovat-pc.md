---
title: "Upgrade PC: čo vymeniť ako prvé a čo pasuje k doske"
description: "Upgrade PC bez zbytočných chýb: čo vymeniť ako prvé, kedy stačí SSD alebo RAM, či doska podporuje nový procesor a kedy aktualizovať BIOS."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/ako-upgradovat-pc-1200.webp
  alt: "Technik zapája káble v otvorenej skrini stolného počítača"
  author: "Anete Lusina"
  authorUrl: https://www.pexels.com/@anete-lusina
  source: Pexels
  pageUrl: https://www.pexels.com/photo/crop-faceless-man-fixing-cables-in-system-unit-4792713/
sources:
  - title: "AMD – procesory Ryzen pre stolné počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "Wikipedia – LGA 1851"
    url: https://en.wikipedia.org/wiki/LGA_1851
  - title: "Wikipedia – Socket AM5"
    url: https://en.wikipedia.org/wiki/Socket_AM5
  - title: "Wikipedia – BIOS"
    url: https://en.wikipedia.org/wiki/BIOS
related: [ako-zistit-komponenty-v-pc, ako-vymenit-graficku-kartu, amd-alebo-intel]
---

Upgrade sa oplatí, keď vymeníš to, čo počítač naozaj brzdí. Zle zvolený diel často nepomôže vôbec, alebo sa ukáže, že sa k doske vôbec nehodí. Postup je jednoduchý: zisti, čo máš, urči slabé miesto a pred kúpou over kompatibilitu.

## 1. Zisti, čo v počítači máš

Bez presného zoznamu dielov sa upgrade plánovať nedá. Potrebuješ poznať model procesora, základnej dosky, typ a kapacitu pamäte, grafickú kartu, disky a výkon zdroja. Ako ich zistiť bez skrutkovača, popisuje článok [Ako zistiť, aké komponenty mám v PC](/poradna/ako-zistit-komponenty-v-pc/). Pri zdroji sa musíš pozrieť na štítok na jeho boku, Windows ho neukáže.

## 2. Urči, čo počítač brzdí

Kde to „drhne“, spoznáš podľa toho, čo ti vadí, a podľa vyťaženia v Správcovi úloh:

- **Pomalé spustenie a vypínanie, dlhé načítavanie programov:** systém beží na klasickom pevnom disku. Pomôže SSD, pozri [SSD vs. HDD](/poradna/ssd-vs-hdd/).
- **Počítač spomalí alebo sa seká pri viacerých otvorených programoch:** na karte Výkon v Správcovi úloh je pamäť takmer plná. Viac RAM pomôže, koľko jej potrebuješ, nájdeš v článku [Koľko RAM potrebujem](/poradna/kolko-ram-potrebujem/).
- **Hra sa seká a grafika ide na plný výkon, procesor nie:** brzdí grafická karta. Postup výmeny je v článku [Ako vymeniť grafickú kartu](/poradna/ako-vymenit-graficku-kartu/), pri notebooku prichádza do úvahy len [eGPU cez Thunderbolt alebo OCuLink](/poradna/externa-graficka-karta-egpu/).
- **Procesor je pri hraní alebo práci stále na hranici vyťaženia, grafika nie:** brzdí procesor. Toto je najnáročnejší upgrade, pretože sa často mení aj doska a pamäte.

Pravidlo je jednoduché: kupuj to, čo je pri tvojej práci najviac vyťažené. Žiadne univerzálne poradie neexistuje.

## 3. Najlacnejšie upgrady

Dva zásahy zvládne takmer každý počítač:

1. **SSD namiesto pevného disku** (alebo k nemu). Skontroluj, či doska má slot M.2, alebo použi SATA SSD. Viac v článku [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/).
2. **Viac pamäte RAM.** Tu je podstatné, že musíš kúpiť **rovnaký typ**, ktorý doska podporuje: DDR4 a DDR5 sú nekompatibilné a nedajú sa zasunúť do rovnakého slotu (pozri [DDR4 vs. DDR5](/poradna/ddr4-vs-ddr5/)). Najlepšie sú dva rovnaké moduly v páre, najistejšie je dokúpiť celú sadu naraz.

## 4. Nový procesor: sedí do dosky?

Procesor musí pasovať do **pätice** dosky. Rozlišuj tri úrovne:

| Úroveň | Čo overiť |
|---|---|
| Pätica | AM4 a AM5 sú iné pätice, rovnako ako LGA1700 a LGA1851. Procesor z inej pätice do dosky fyzicky nezapadne. |
| Zoznam podpory | Aj pri rovnakej pätici doska nemusí každý procesor podporovať. Výrobca dosky zverejňuje zoznam procesorov pre každý model dosky. |
| Verzia BIOSu | Procesor novší než doska môže vyžadovať novší BIOS. Zoznam podpory pri každom procesore uvádza minimálnu verziu. |

Pri AMD je to praktické: pätica AM5 podporuje procesory Ryzen 7000, 8000 a 9000 a pamäte DDR5, zatiaľ čo AM4 (Ryzen 1000–5000) pracuje s DDR4. Pri prechode medzi päticami teda **vymeníš procesor, dosku aj pamäte** a už nejde o jednoduchý upgrade, ale o novú zostavu. Prehľad platforiem nájdeš v článku [AMD, alebo Intel](/poradna/amd-alebo-intel/).

## 5. Aktualizácia BIOSu

BIOS je program na doske, ktorý po zapnutí spúšťa hardvér. Aktualizácia pridáva podporu nových procesorov a opravuje chyby. Čo o ňom potrebuješ vedieť, nájdeš v hesle [BIOS / UEFI](/slovnik/bios/). Pre upgrade platí:

- Zisti **aktuálnu verziu BIOSu** (vo Windows ju ukáže Informácie o systéme, príkaz `msinfo32`).
- Na stránke výrobcu dosky nájdi zoznam podporovaných procesorov a **minimálnu verziu BIOSu** pre svoj nový procesor.
- Ak je tvoja verzia nižšia, aktualizuj **pred výmenou procesora**, kým ešte funguje ten starý. Postup (súbor, USB kľúč, nástroj v BIOSe) popisuje manuál dosky.
- Počas aktualizácie počítač nevypínaj a nereštartuj. Prerušená aktualizácia môže dosku poškodiť.
- Niektoré dosky vedia aktualizovať BIOS aj bez procesora, čo pomôže, keď nový procesor starý BIOS nespozná. Či má tvoja doska túto funkciu, zistíš v manuáli.

## 6. Zdroj, chladenie a skriňa

Nový výkonný diel zaťaží aj zvyšok zostavy:

- **[Zdroj](/slovnik/zdroj/):** skontroluj výkon a konektory, najmä pri výkonnejšej grafike. Orientáciu dá [kalkulačka zdroja](/nastroje/kalkulacka-zdroja/) a článok [Ako vybrať zdroj](/poradna/ako-vybrat-zdroj/).
- **Chladenie:** novému procesoru niekedy nevyhovie starý chladič. Pri výmene procesora nezabudni na novú pastu, pozri [Teplovodivá pasta a chladenie](/poradna/teplovodiva-pasta-a-chladenie/).
- **Skriňa:** pri dlhej grafike over dĺžku, pri veľkom chladiči jeho výšku.

## Kedy sa upgrade už neoplatí

Keď by upgrade znamenal vymeniť procesor, dosku, pamäte a ešte zdroj, blíži sa cena novej zostave. Vtedy porovnaj obe cesty. [Voľný konfigurátor](/konfigurator/volny/) ti umožní poskladať nové diely a ukáže, čo sa k sebe hodí, a konfigurátor stráži [kompatibilitu](/metodika-kompatibility/) medzi všetkými dielmi. Ak nevieš, kde začať, prejdi si sprievodcu na stránke [konfigurátora](/konfigurator/).
