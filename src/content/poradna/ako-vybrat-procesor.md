---
title: "Ako vybrať procesor: pätica, jadrá, grafika a chladenie"
description: "Ako vybrať procesor do stolného PC: pätica a kompatibilita s doskou, koľko jadier potrebuješ, čo znamenajú písmená F, K, X3D a G a kedy dokúpiť chladič."
published: "2026-11-29"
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
  - title: "AMD – procesory Ryzen 8000 s integrovanou grafikou"
    url: https://www.amd.com/en/products/processors/desktops/ryzen/8000-series.html
  - title: "Wikipedia – LGA 1851"
    url: https://en.wikipedia.org/wiki/LGA_1851
related: [ako-vybrat-zakladnu-dosku, ddr4-vs-ddr5, teplovodiva-pasta-a-chladenie, ryzen-7-9800x3d-oplati-sa]
---

Procesor určuje, akú základnú dosku a aké pamäte môžeš použiť. Výber preto začína pri **pätici**, nie pri počte jadier.

## Pätica a platforma

| Pätica | Procesory | Pamäte |
|---|---|---|
| AM4 | AMD Ryzen 1000–5000 | DDR4 |
| AM5 | AMD Ryzen 7000, 8000 a 9000 | DDR5 |
| LGA1700 | Intel Core 12.–14. generácie | DDR4 alebo DDR5 podľa dosky |
| LGA1851 | Intel Core Ultra 200S | DDR5 |

Procesor pasuje len do dosky s rovnakou päticou. Pri starších doskách môže byť pre novšie procesory nutná aktualizácia BIOSu. Zoznam podporovaných procesorov zverejňuje výrobca dosky.

## Koľko jadier

- **6 jadier / 12 vlákien** stačí na hry a bežnú prácu.
- **8 jadier a viac** sa oplatí pre strih videa, 3D, streamovanie pri hraní alebo programovanie s kompiláciou.
- V hrách rozhoduje hlavne výkon jedného jadra a veľkosť vyrovnávacej pamäte. Procesory AMD s označením **X3D** majú navyše vrstvenú pamäť cache (3D V-Cache), ktorá v hrách pomáha.

## Čo znamenajú písmená

- **Intel F / KF**: bez integrovanej grafiky, zostava potrebuje grafickú kartu.
- **Intel K**: odomknutý násobič na pretaktovanie, potrebuje dosku s čipsetom rady Z.
- **AMD G** (napríklad Ryzen 7 8700G): výkonnejšia integrovaná grafika, počítač zvládne aj bez karty.
- **AMD Ryzen 5000** bez písmena G integrovanú grafiku nemajú. Ryzen 7000 a 9000 majú základnú grafiku (okrem modelov s F), vhodnú pre kanceláriu.

Rozdiel medzi integrovanou a samostatnou grafikou popisujeme v článku [Integrovaná, alebo dedikovaná grafika](/poradna/integrovana-vs-dedikovana-grafika/).

## Chladenie a TDP

**TDP** napovie, koľko tepla musí chladič odviesť. Niektoré procesory majú chladič v balení (označenie BOX s chladičom), iné nie. Výkonnejšie modely je vhodné chladiť väčším vežovým chladičom alebo vodou. Ako správne naniesť pastu, popisuje článok [Teplovodivá pasta a chladenie](/poradna/teplovodiva-pasta-a-chladenie/).

## Zhrnutie

1. Vyber platformu (päticu) podľa rozpočtu a pamätí.
2. Podľa použitia zvoľ počet jadier.
3. Over, či potrebuješ integrovanú grafiku a chladič v balení.

Kompatibilitu s doskou a pamäťami skontroluje [konfigurátor](/konfigurator/).

Staršiu platformu rieši článok [Je Ryzen 5 5600 stále dobrá voľba?](/poradna/je-ryzen-5-5600-stale-dobra-volba/). Či procesor nebrzdí grafiku, ukáže [postup merania bottlenecku](/poradna/bottleneck-co-to-je-a-ako-ho-poznat/).

## Aký procesor vybrať na hranie?

Na hranie je dôležitý výkon jedného jadra a veľkosť cache, preto sa pri hrách spomínajú procesory AMD s označením X3D. Konkrétny príklad je [Ryzen 7 9800X3D: pre koho je, chladenie a doska](/poradna/ryzen-7-9800x3d-oplati-sa/). Ponuky procesorov podľa pätice nájdeš v kategórii [AM5](/komponenty/procesory/socket-am5/) a [AM4](/komponenty/procesory/socket-am4/).
