---
title: "Ryzen 7 9800X3D: pre koho je, chladenie a doska"
description: "Ryzen 7 9800X3D na hranie: parametre od AMD, čo je 3D V-Cache, aká doska, pamäte a chladič k nemu patria a kedy stačí lacnejší procesor."
published: "2026-12-02"
updated: "2026-12-02"
image:
  src: /images/poradna/ako-vybrat-procesor-1200.webp
  alt: "Procesor so zlatými pinmi zblízka"
  author: "Jimmy Chan"
  authorUrl: https://www.pexels.com/@jimbear
  source: Pexels
  pageUrl: https://www.pexels.com/photo/chipset-computer-cyber-hardware-2105927/
sources:
  - title: "AMD – procesory Ryzen pre stolné počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "AMD – technológia 3D V-Cache"
    url: https://www.amd.com/en/products/processors/technologies/3d-v-cache.html
  - title: "ComputerBase – Gaming-Grafikkarten 2026 im Test (testovací procesor Ryzen 7 9800X3D)"
    url: https://www.computerbase.de/artikel/grafikkarten/nvidia-geforce-amd-radeon-benchmark-test-2026.97097/
related: [ako-vybrat-procesor, amd-alebo-intel, ddr4-vs-ddr5, teplovodiva-pasta-a-chladenie, ako-vybrat-zakladnu-dosku]
---

**Ryzen 7 9800X3D je herný procesor AMD s 8 jadrami a vrstvenou pamäťou cache 3D V-Cache pre pätici AM5.** Je to procesor na hranie, nie na všetko. Nižšie je, čo má na papieri, čo k nemu musíš dokúpiť a kedy ho nepotrebuješ.

## Parametre

Údaje sú z katalógu a zo stránky výrobcu AMD:

| | Ryzen 7 9800X3D |
|---|---|
| Pätica | AM5 |
| Jadrá a vlákna | 8 jadier, 16 vlákien |
| Základný a maximálny takt | 4,7 GHz a 5,2 GHz |
| Pamäť cache L3 | 96 MB (3D V-Cache) |
| TDP | 120 W |
| Pamäte | DDR5 |
| Integrovaná grafika | základná (AMD Radeon Graphics) |
| Chladič v balení | nie |

## Čo je 3D V-Cache a prečo je dôležitá pri hrách

Hry často čakajú na dáta z pamäte, a nie na čistý výpočtový výkon. Procesory AMD s označením **X3D** majú navyše vrstvenú pamäť cache priamo pri jadrách, ktorá tie čakania skracuje. Preto sa pri hrách o X3D procesoroch hovorí osobitne. Presné navýšenie FPS ti tu nepíšeme: závisí od hry, rozlíšenia a grafiky a my pre procesory vlastné merania nemáme. Pozri nezávislé testy hier, ktoré hráš.

Jeden údaj z našich dát: pri meraní grafických kariet v [rebríčku grafík](/najlepsie-graficke-karty/) test ComputerBase používa práve Ryzen 7 9800X3D, aby procesor kartu nebrzdil. To ale neznamená, že ho do svojej zostavy potrebuješ: na testovanie sa berie najrýchlejší procesor práve preto, aby bol rozdiel medzi grafikami čistý.

## Čo k nemu potrebuješ

- **Základná doska s päticou AM5.** Platforma AM5 používa len pamäte DDR5. V [katalógu základných dosiek](/komponenty/zakladne-dosky/socket-am5/) nájdeš dosky s čipsetmi B650, B850 aj X870. Pre 9800X3D väčšinou stačí doska strednej triedy, drahší čipset je extra výbava (viac portov, rýchlejšie sloty M.2). Pri starších doskách skontroluj verziu BIOSu, ako to funguje, popisuje [slovník: BIOS](/slovnik/bios/).
- **Pamäte DDR5.** Dnes sú pamäte DDR5 drahé. V našom katalógu 32 GB (2 × 16 GB) DDR5 začína približne na 545 € (stav 2. 12. 2026), takže ich započítaj do rozpočtu hneď. Viac o type pamätí: [DDR4 vs. DDR5](/poradna/ddr4-vs-ddr5/).
- **Chladič.** Procesor sa predáva bez chladiča a má TDP 120 W. Dokúp kvalitný vežový chladič, alebo vodné chladenie. Ako vybrať, vysvetľuje [Vzduchový chladič, alebo AIO](/poradna/vzduchovy-chladic-alebo-aio/) a o pastu sa postaráš podľa článku [Teplovodivá pasta a chladenie](/poradna/teplovodiva-pasta-a-chladenie/).
- **Dostatočne silný zdroj** k celej zostave, hlavne pri výkonnej grafike. Orientačne ho spočíta [kalkulačka zdroja](/nastroje/kalkulacka-zdroja/).

## Cena

V katalógu je dnes Ryzen 7 9800X3D približne od 430 € (stav 2. 12. 2026, ceny sa menia každý deň). Pre porovnanie: Ryzen 7 7800X3D je zhruba od 350 €, Ryzen 5 9600X približne od 180 € a Ryzen 5 7600 približne od 190 €. Aktuálne ceny a ponuky obchodov nájdeš na stránke [Ryzen 7 9800X3D](/komponenty/procesory/amd-ryzen-7-9800x3d/).

## Kedy ho nepotrebuješ

Procesor sa v hrách prejaví len tam, kde hru brzdí on, a nie grafika. Ak máš grafiku strednej triedy alebo hráš vo vyššom rozlíšení, často vyjde lepšie ušetriť na procesore a peniaze dať do grafickej karty. Ako to zistiť pri svojej zostave, ukazuje článok [Bottleneck: čo to je a ako ho poznať](/poradna/bottleneck-co-to-je-a-ako-ho-poznat/). Pri nižšom rozpočte zváž lacnejší procesor, napríklad podľa článku [Je Ryzen 5 5600 stále dobrá voľba?](/poradna/je-ryzen-5-5600-stale-dobra-volba/).

## Ako ho dať do zostavy

Vo [voľnom konfigurátore](/konfigurator/volny/) si vyber 9800X3D a skontrolujeme päticu, typ pamätí, výšku chladiča voči skrini aj zdroj. Hotové herné zostavy podľa rozpočtu nájdeš v sekcii [Herné PC](/herne-pc/). Všeobecný návod na výber procesora je v článku [Ako vybrať procesor](/poradna/ako-vybrat-procesor/), rozdiely platforiem v článku [AMD, alebo Intel](/poradna/amd-alebo-intel/).

## Časté otázky

### Má Ryzen 7 9800X3D chladič v balení?

Nie. Chladič si musíš dokúpiť.

### Do akej dosky pasuje Ryzen 7 9800X3D?

Do dosky s päticou AM5 a s pamäťami DDR5. Do dosiek AM4 alebo Intel LGA1700 a LGA1851 sa nezasunie.

### Potrebujem k nemu samostatnú grafickú kartu?

Má základnú integrovanú grafiku, ktorá stačí na obraz a prácu, ale na hranie náročných hier potrebuješ grafickú kartu. Pozri [rebríček grafík podľa ceny za FPS](/najlepsie-graficke-karty/).
