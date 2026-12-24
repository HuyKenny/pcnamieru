---
title: "Použitá grafická karta z bazáru: ako sa nenechať oklamať"
description: "Ako kúpiť použitú grafickú kartu z bazáru: kontrola pred kúpou, overenie v GPU-Z, test po kúpe, záruka u predajcu a súkromnej osoby."
published: "2026-11-30"
updated: "2026-12-02"
image:
  src: /images/poradna/pouzita-graficka-karta-z-bazaru-1200.webp
  alt: "Detail grafickej karty s kovovým chladičom a ventilátormi"
  author: "Sergei Starostin"
  authorUrl: https://www.pexels.com/@sejio402
  source: Pexels
  pageUrl: https://www.pexels.com/photo/close-up-of-a-graphics-card-6704937/
sources:
  - title: "TechPowerUp – GPU-Z (overenie modelu, čipu a pamäte)"
    url: https://www.techpowerup.com/gpuz/
  - title: "Zákon č. 40/1964 Zb., Občiansky zákonník (záruka pri použitej veci)"
    url: https://www.slov-lex.sk/pravne-predpisy/SK/ZZ/1964/40/
  - title: "Wikipedia – Graphics processing unit"
    url: https://en.wikipedia.org/wiki/Graphics_processing_unit
  - title: "Zákon č. 102/2014 Z. z. o ochrane spotrebiteľa pri predaji tovaru na diaľku (odstúpenie od zmluvy do 14 dní)"
    url: https://www.slov-lex.sk/pravne-predpisy/SK/ZZ/2014/102/
  - title: "Slovenská obchodná inšpekcia (SOI) – ochrana spotrebiteľa"
    url: https://www.soi.sk/
related: [ako-vybrat-graficku-kartu, ako-otestovat-novy-pocitac, ako-vymenit-graficku-kartu]
---

Použitá grafická karta dokáže ušetriť, ale je to nákup, pri ktorom sa chyby platia. Karta môže mať chybu, ktorú na prvý pohľad neuvidíš, alebo nemusí byť tým modelom, za ktorý sa vydáva. Tento postup ti pomôže rozhodnúť, či ponuka stojí za to, a nenaleteť.

## Najprv rozhodni, či bazár dáva zmysel

Spýtaj sa, koľko skutočne ušetríš. Porovnaj cenu použitej karty s cenou **novej karty rovnakej alebo podobnej triedy**. Pri nových kartách navyše dostaneš záruku od obchodu. Aktuálne ponuky nájdeš v [porovnaní grafických kariet](/komponenty/graficke-karty/) a podľa výkonu v hrách ich radí [rebríček grafík podľa ceny za FPS](/najlepsie-graficke-karty/). Ak je rozdiel malý, nová karta je istejšia voľba.

## Záruka: predajca, alebo súkromná osoba

Právna situácia sa líši:

- **Predajca (podnikateľ) a spotrebiteľ:** záruka v dĺžke dvoch rokov je základ. Pri použitej veci sa ale podľa Občianskeho zákonníka môže doba **skrátiť najmenej na jeden rok**. Skrátenie sa musí dohodnúť, preto sa pred kúpou opýtaj, akú záruku dostaneš, a nechaj si ju potvrdiť písomne.
- **Súkromná osoba:** záruku ako obchodník neposkytuje. Čo sľúbi, platí len vtedy, ak je to **napísané** (v inzeráte, správe, v zmluve). Verď tomu, čo vieš doložiť, nie ústnemu sľubu.

Ak záruku ponúka len obchod, ktorý kartu predáva, vyžaduj doklad o kúpe a nechaj si napísať, koľko záruky ostáva.

## Kontrola pred kúpou

Opýtaj sa predajcu a over si:

1. **Presný model a výrobca.** Požiadaj o fotografie karty zo všetkých strán a štítka so sériovým číslom. Označenie čipu (povedzme „RTX 4060“) je len časť údajov, dôležitá je aj veľkosť pamäte a výrobca karty.
2. **Na čo karta slúžila.** Karta z domáceho počítača je zvyčajne v lepšom stave než karta, ktorá dlho bežala pod trvalou záťažou, napríklad pri ťažbe kryptomien. Opýtaj sa priamo. Predajca ale nemusí povedať pravdu, preto sa spoliehaj aj na kontrolu.
3. **Fotky a stav:** vzhľad chladiča, zdeformované rebrovanie, stopy po oprave alebo po vlhkosti, poškodené konektory PCIe, chýbajúce skrutky. Prach je v poriadku, zvyšky korózie nie.
4. **Doklad o kúpe a balenie,** ak existujú. Pomáhajú ti pri reklamácii a potvrdzujú pôvod karty.
5. **Osobné odovzdanie.** Kartu si pred zaplatením nechaj vyskúšať na mieste. Pri zásielke požaduj možnosť vrátenia.

## Overenie v počítači (GPU-Z)

Najdôležitejší krok. Karta sa musí správať ako ten model, ktorý kupuješ. Nainštaluj zadarmo dostupný program **GPU-Z** a porovnaj:

- **Názov čipu (GPU)** a **veľkosť pamäte** s inzerátom,
- **typ a veľkosť pamäte**,
- **zbernicu** (PCIe) a prípadné obmedzenie rýchlosti,
- **hodiny** a verziu **BIOSu** karty.

Vyskytujú sa prípady, keď je karta vydávaná za výkonnejší model, než je. Ak sa údaje v GPU-Z líšia od inzerátu, kartu nekupuj. Ako vyzerajú údaje na tvojom vlastnom počítači, ukazuje aj článok [Ako zistiť, aké komponenty mám v PC](/poradna/ako-zistit-komponenty-v-pc/).

## Test po kúpe

Hneď po zapojení kartu **otestuj**, ešte v čase, keď ju môžeš vrátiť:

1. **Ovládače a rozpoznanie:** nainštaluj čerstvé ovládače výrobcu ([NVIDIA](https://www.nvidia.com/en-us/drivers/) alebo [AMD](https://www.amd.com/en/support/download/drivers.html)) a skontroluj, že Windows kartu vidia bez chyby.
2. **Záťažový test:** spusti náročnú hru alebo záťažový program asi na štvrť hodiny. Sleduj teploty, hluk ventilátorov a či sa obraz nerozpadáva (farebné body, pruhy, výpadky).
3. **Správanie ventilátorov:** pri záťaži sa musia točiť všetky a nesmú drnčať.
4. **Teploty:** príliš vysoké teploty pri bežnej záťaži môžu znamenať vyschnutú teplovodivú pastu alebo zaprášený chladič. Pastu možno vymeniť, ale má vplyv na rozhodnutie o cene.

Všeobecný postup testovania celého počítača je v článku [Ako otestovať nový počítač](/poradna/ako-otestovat-novy-pocitac/).

## Varovné signály

- Cena **výrazne nižšia** než pri rovnakých inzerátoch.
- Predajca **odmieta fotky** sériového čísla, osobné odovzdanie alebo test.
- Tlak na rýchlu platbu vopred a odmietnutie bezpečnej platby.
- Fotky pochádzajú z internetu (rovnaký obrázok je inde).
- Údaje v inzeráte sa líšia od štítka alebo od výstupu GPU-Z.
- Predaj karty „bez krabice a bez dokladu“ spolu s príbehom, ktorý nedáva zmysel.

## Skôr než kartu zapojíš

Karta musí do skrine a zdroj ju musí utiahnuť. Postup montáže popisuje článok [Ako vymeniť grafickú kartu](/poradna/ako-vymenit-graficku-kartu/), dimenzovanie zdroja [Ako vybrať zdroj](/poradna/ako-vybrat-zdroj/). Staršie karty majú často iné konektory napájania, než majú novšie zdroje. Kontrola kompatibility celej zostavy je v [konfigurátore](/konfigurator/).

## Zhrnutie

1. Porovnaj cenu s novou kartou.
2. Zisti záruku a nechaj si ju potvrdiť písomne.
3. Over model a pamäť v GPU-Z ešte pred zaplatením.
4. Po kúpe kartu hneď záťažovo otestuj.
5. Pri pochybnostiach kúpu nechaj tak.

## Práva spotrebiteľa pri bazáre

Spotrebiteľské práva (14 dní na odstúpenie pri nákupe na diaľku a záruka) sa vzťahujú na nákup od predajcu, ktorý je podnikateľ. Pri kúpe od súkromnej osoby ich nemáš, preto spoliehaj na písomnú dohodu a dôkladnú kontrolu pred kúpou. Pri podnikateľovi a spore sa môžeš obrátiť na SOI.

Rovnaké pravidlá platia aj pri inej elektronike z druhej ruky. Pri telefónoch je bezpečnejšou strednou cestou zánovný kus od obchodu, ktorý dá záruku a uvedie stav batérie. Ak ti nevadí nákup v českom obchode, ponuky iPhonov porovnáva prehľad [zánovné iPhony s cenami a zárukou](https://repasovanyiphone.cz/zanovni-iphone/) na Repasovanyiphone.cz.
