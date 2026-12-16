---
title: "Zostaviť PC: postup výberu a kontrola kompatibility"
description: "Ako zostaviť počítač: v akom poradí vyberať komponenty, na čo sa pozerať v parametroch a ktoré kombinácie do seba nezapadnú. Postup od procesora po skriňu."
published: "2026-11-28"
updated: "2026-12-02"
image:
  src: /images/poradna/ako-zostavit-pocitac-1200.webp
  alt: "Ruka vkladá procesor do pätice na základnej doske"
  author: "IT services EU"
  authorUrl: https://www.pexels.com/@it-services-eu-9278798
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-person-touching-the-laptop-hardware-7596370/
sources:
  - title: "AMD – procesory Ryzen pre stolné počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "Intel – databáza špecifikácií procesorov (ARK)"
    url: https://www.intel.com/content/www/us/en/ark.html
  - title: "NVIDIA – GeForce RTX 5070, špecifikácie vrátane odporúčaného zdroja"
    url: https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/
related: [ddr4-vs-ddr5, ako-vybrat-zdroj, kolko-ram-potrebujem]
---

Počítač sa skladá z dielov, ktoré na seba nadväzujú. Postup v nástroji krok za krokom opisuje [návod na zostavenie PC v konfigurátore](/poradna/ako-zostavit-pc-v-konfiguratori/). Najviac práce ušetríš, keď postupuješ od procesora a dosky, pretože tie určujú, aké pamäte, chladiče a skrine môžeš použiť. V [konfigurátore](/konfigurator/) môžeš začať ľubovoľným komponentom — kontrola kompatibility beží priebežne.

## 1. Procesor a pätica

Každý procesor má **päticu** (socket): AMD Ryzen 7000/8000/9000 používajú AM5, staršie Ryzen 3000/5000 AM4, Intel Core 12.–14. generácie LGA1700 a Intel Core Ultra 200S LGA1851. Procesor ide len do dosky s rovnakou päticou. Pri procesore skontroluj aj to, či má **integrovanú grafiku** (bez nej potrebuješ grafickú kartu) a či je v balení **chladič**.

## 2. Základná doska

Doska musí mať rovnakú päticu ako procesor. Čipová sada (napr. B650, B850, B760, Z890) určuje výbavu dosky. Pri novších procesoroch na staršej doske s rovnakou päticou môže byť potrebná **aktualizácia BIOSu** — výrobca dosky to uvádza v zozname podporovaných procesorov.

Formát dosky (ATX, Micro-ATX, Mini-ITX) rozhoduje o tom, do akej skrine sa zmestí.

## 3. Operačná pamäť

Doska podporuje buď DDR4, alebo DDR5 — moduly nie sú zameniteľné (podrobne v článku [DDR4 vs. DDR5](/poradna/ddr4-vs-ddr5/)). Pre stolný počítač kupuj moduly **DIMM**, nie notebookové SO-DIMM. Dva rovnaké moduly využijú dvojkanálový režim.

## 4. Grafická karta

Pri karte sleduj **dĺžku** (musí sa zmestiť do skrine), **šírku v slotoch** a **napájacie konektory** — novšie karty používajú 16-pinový konektor 12V-2x6. Výrobca čipu uvádza odporúčaný výkon zdroja, napríklad pre GeForce RTX 5070 je to 650 W.

## 5. Napájací zdroj

Zdroj musí mať dostatočný výkon s rezervou a správne konektory pre grafickú kartu. Ako na to, popisuje článok [Ako vybrať zdroj](/poradna/ako-vybrat-zdroj/).

## 6. Skriňa

V špecifikáciách skrine nájdeš podporované formáty dosiek, **maximálnu dĺžku grafickej karty**, **maximálnu výšku chladiča** procesora, maximálnu dĺžku zdroja a podporované radiátory vodného chladenia. Všetky tieto hodnoty porovnáva náš konfigurátor.

## 7. Chladenie procesora

Chladič musí podporovať päticu procesora a zmestiť sa do skrine. Výrobcovia chladičov uvádzajú chladiaci výkon (TDP), ktorý by mal byť aspoň taký ako TDP procesora.

## 8. Disky

Disky M.2 NVMe sa zasúvajú priamo do dosky — počet slotov M.2 je obmedzený. Disky 2,5" a 3,5" sa pripájajú káblom SATA.

## Čo konfigurátor kontroluje a čo nie

Kontrolujeme pevnými pravidlami hodnoty z parametrov, ktoré uvádzajú obchody (prehľad v [metodike](/metodika-kompatibility/)). Ak údaj chýba, výsledok označíme ako „Nedá sa overiť“ — nikdy ho nepovažujeme za kompatibilný. Detaily ako presné umiestnenie konektorov alebo kolízia chladiča s vysokými pamäťami sa z dát zvyčajne zistiť nedajú; over ich v manuáli výrobcu.

Keď budeš mať diely vybrané, prečítaj si [ako upgradovať PC](/poradna/ako-upgradovat-pc/) a [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/).

## Ako zostaviť počítač od nuly?

Začni účelom a rozpočtom, potom vyber procesor a k nemu základnú dosku, pamäte, grafiku (ak ju potrebuješ), disk, zdroj a skriňu. Kompatibilitu skontroluješ v [konfigurátore](/konfigurator/). Hotové nápady podľa rozpočtu nájdeš v sekcii [Zostavy](/zostavy/), diely v kategórii [Komponenty](/komponenty/). Po zložení počítač [otestuj](/poradna/ako-otestovat-novy-pocitac/) a pri práci pomôže [návod na poskladanie PC](/navod/ako-poskladat-pc/).
