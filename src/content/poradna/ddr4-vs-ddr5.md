---
title: "DDR4 vs. DDR5: rozdiely a kompatibilita"
description: "DDR4 vs. DDR5: prečo sa DDR5 nezasunie do dosky pre DDR4, ktoré platformy podporujú ktorý typ a čo znamenajú profily XMP a EXPO."
published: "2026-11-28"
updated: "2026-12-02"
image:
  src: /images/poradna/ddr4-vs-ddr5-1200.webp
  alt: "Dva moduly pamäte DDR5 na žltom pozadí"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/t-force-delta-rgb-ddr5-ram-on-yellow-background-31993524/
sources:
  - title: "JEDEC – štandardy pamätí DDR4 (JESD79-4) a DDR5 (JESD79-5)"
    url: https://www.jedec.org/
  - title: "AMD – procesory Ryzen pre stolné počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "Intel – databáza špecifikácií procesorov (ARK)"
    url: https://www.intel.com/content/www/us/en/ark.html
  - title: "PCnamieru – metodika cien a aktualizácie"
    url: https://pcnamieru.sk/metodika-cien/
related: [kolko-ram-potrebujem, ako-zostavit-pocitac]
---

DDR4 a DDR5 sú dve generácie operačných pamätí definované štandardmi organizácie JEDEC. Pri skladaní počítača je najdôležitejšia jedna vec: **nie sú navzájom zameniteľné**.

## Fyzicky nepasujú

Moduly DDR4 aj DDR5 pre stolné počítače majú 288 kontaktov, ale zárez v lište je na inom mieste. Pamäť DDR5 preto do slotu pre DDR4 nezasunieš a naopak. Typ pamätí určuje základná doska — v parametroch dosky hľadaj „Typ pamäte“.

## Ktoré platformy podporujú ktorý typ

| Platforma | Pätica | Pamäte |
| --- | --- | --- |
| AMD Ryzen 7000, 8000, 9000 | AM5 | len DDR5 |
| AMD Ryzen 3000, 5000 | AM4 | len DDR4 |
| Intel Core 12.–14. generácia | LGA1700 | DDR4 aj DDR5 — podľa dosky |
| Intel Core Ultra 200S | LGA1851 | len DDR5 |

Pri platforme LGA1700 rozhoduje konkrétna doska: existujú dosky pre DDR4 aj pre DDR5, nikdy však pre oba typy súčasne.

## Čím sa DDR5 líši

- **Vyššie prenosové rýchlosti.** Bežné moduly DDR4 pracujú do 3 200 – 3 600 MT/s, DDR5 bežne od 4 800 do 6 000 MT/s a vyššie.
- **Napájanie na module.** DDR5 má vlastný obvod na reguláciu napätia (PMIC) priamo na module.
- **Dva subkanály na modul.** Každý modul DDR5 sa delí na dva nezávislé 32-bitové subkanály.
- **On-die ECC.** Čipy DDR5 opravujú chyby vnútri čipu. Nezamieňať s plnohodnotnou ECC pamäťou pre servery, ktorú musí podporovať procesor aj doska.

## XMP a EXPO

Pamäte sa po inštalácii spúšťajú na základnej rýchlosti podľa JEDEC. Vyššiu deklarovanú rýchlosť zapneš v BIOSe profilom: **XMP** (Intel) alebo **EXPO** (AMD). Mnohé moduly nesú oba profily. Pri doskách AMD býva podporované aj načítanie profilu XMP, závisí to však od výrobcu dosky.

## Koľko modulov

Dva moduly využijú dvojkanálový režim. Pri DDR5 výrobcovia dosiek pre osadenie štyroch modulov zvyčajne uvádzajú nižšiu dosiahnuteľnú frekvenciu než pre dva — preto náš konfigurátor pri štyroch moduloch DDR5 zobrazí upozornenie. Koľko kapacity potrebuješ, rieši článok [Koľko RAM potrebujem](/poradna/kolko-ram-potrebujem/).

## Ceny a výber

Orientačne podľa nášho katalógu (stav 2. 12. 2026, ceny sa menia a pamäte sú teraz mimoriadne drahé): sada 2 × 8 GB DDR4 začína približne na 160 €, sada 2 × 8 GB DDR5 približne na 375 €, 2 × 16 GB DDR4 približne na 295 € a 2 × 16 GB DDR5 približne na 545 €. Rozdiel v cene sa preto pri skladaní oplatí započítať pri výbere platformy. Ponuky nájdeš v kategóriách [DDR4](/komponenty/operacne-pamate/ddr4/), [DDR5](/komponenty/operacne-pamate/ddr5/) a [DDR5 32 GB](/komponenty/operacne-pamate/ddr5-32-gb/). Pojmy vysvetľuje [slovník: RAM](/slovnik/ram/) a [slovník: XMP a EXPO](/slovnik/xmp-expo/). Typ pamätí viaže doska, preto začni článkom [Ako vybrať základnú dosku](/poradna/ako-vybrat-zakladnu-dosku/).
