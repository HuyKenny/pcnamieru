---
title: "M.2 SSD: formáty 2230, 2242, 2280, sloty a PCIe"
description: "Čo znamená M.2 pri SSD: rozmery 2230, 2242 a 2280, rozdiel medzi SATA a NVMe, kľúče B a M, generácie PCIe a ako poznať, aký disk do tvojej dosky zapadne."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/m2-ssd-formaty-sloty-a-pcie-1200.webp
  alt: "Disk SSD NVMe vo formáte M.2 zasadený do dosky s plošnými spojmi"
  author: "Przemek Leśniewski"
  authorUrl: https://www.pexels.com/@lesior
  source: Pexels
  pageUrl: https://www.pexels.com/photo/close-up-of-lexar-nvme-ssd-on-circuit-board-35984425/
sources:
  - title: "Wikipedia – M.2 (formáty, kľúče, rozhrania)"
    url: https://en.wikipedia.org/wiki/M.2
  - title: "Wikipedia – NVM Express"
    url: https://en.wikipedia.org/wiki/NVM_Express
  - title: "Wikipedia – PCI Express (rýchlosti jednotlivých generácií)"
    url: https://en.wikipedia.org/wiki/PCI_Express
  - title: "NVM Express – oficiálne stránky štandardu"
    url: https://nvmexpress.org/
related: [ssd-nvme-alebo-sata, ako-vybrat-zakladnu-dosku, ssd-vs-hdd]
---

**M.2 nie je rýchlosť, ale tvar a konektor.** Hovorí len, aký je disk veľký a ako sa zasúva do dosky. Či je vnútri pomalšie SATA, alebo rýchle NVMe, sa pozná podľa iného údaju. Práve tu ľudia najčastejšie kupujú zle, preto si to rozoberieme.

## Čo znamenajú čísla 2230, 2242 a 2280

Štvorčíslie je kód rozmeru: prvé dve číslice sú **šírka v milimetroch**, zvyšné dve **dĺžka**. Disk **2280** je teda 22 mm široký a 80 mm dlhý, disk **2242** má 42 mm na dĺžku. Štandard M.2 počíta s niekoľkými dĺžkami (30, 42, 60, 80 a 110 mm), v počítačoch sa ale najčastejšie stretneš s týmito:

| Kód | Rozmer | Kde sa používa |
|---|---|---|
| 2230 | 22 × 30 mm | kompaktné zariadenia a malé notebooky |
| 2242 | 22 × 42 mm | kompaktné notebooky a mini PC |
| 2280 | 22 × 80 mm | stolné dosky, najbežnejšia voľba |
| 22110 | 22 × 110 mm | dlhšie disky, hlavne pre servery a pracovné stanice |

Do stolného PC sa najčastejšie kupuje **2280**. Základná doska má pri slote otvory pre zaisťovaciu skrutku na niekoľkých vzdialenostiach, takže si pred nákupom over v manuáli, aké dĺžky disku tvoj slot prijme. Kratšie disky (2230, 2242) sa kupujú hlavne do kompaktných zariadení.

## SATA, alebo NVMe: rozhoduje kľúč a rozhranie

Konektor M.2 vie prenášať až **štyri linky PCI Express** a tiež jeden port SATA 3.0 (6 Gbit/s). Aké rozhranie disk skutočne používa, ukazuje výrez v konektore, takzvaný **kľúč**:

- **M.2 SATA** má obvykle kľúč **B**. Beží cez ten istý protokol ako 2,5" SATA disky, takže rýchlosť nejde nad hranicu SATA.
- **M.2 NVMe** má obvykle kľúč **M** a komunikuje cez PCIe a [protokol NVMe](/slovnik/nvme/), ktorý je navrhnutý priamo pre SSD a zvláda veľa príkazov naraz.
- Niektoré disky majú kľúč **B+M** a zasunú sa do oboch typov slotov.

Pozor: SATA disk a NVMe disk vyzerajú skoro rovnako a oba majú označenie M.2. Slot v doske ale nemusí vedieť oba typy. Údaj „podporuje NVMe“ alebo „podporuje SATA“ nájdeš pri slote v manuáli základnej dosky. Viac o rozdiele v rýchlosti a o tom, koľko terabajtov potrebuješ, nájdeš v článku [SSD disk: NVMe, alebo SATA?](/poradna/ssd-nvme-alebo-sata/).

## PCIe 3.0, 4.0 a 5.0

NVMe disk beží na zbernici [PCI Express](/slovnik/pcie/) a jej **generácia** určuje strop rýchlosti. Každá generácia približne zdvojnásobuje rýchlosť jednej linky: PCIe 3.0 dáva asi 985 MB/s na linku, PCIe 4.0 zhruba dvojnásobok a PCIe 5.0 opäť dvojnásobok (32 GT/s). Disk používa obvykle štyri linky.

Čo z toho plynie pre nákup:

- Generácie sú navzájom **spätne kompatibilné**. Disk PCIe 4.0 funguje aj v slote PCIe 3.0, len pobeží pomalšie.
- Disk PCIe 5.0 má zmysel len v slote, ktorý PCIe 5.0 naozaj vie. Do dosky s PCIe 4.0 ho zasunúť pôjde, ale rýchlosť bude obmedzená doskou.
- Maximálna rýchlosť z krabice je číslo z ideálnych podmienok. Ako sa konkrétny disk správa pri dlhom kopírovaní alebo v teple, ukážu len nezávislé testy daného modelu.

Prehľadne v zbierke: [SSD disky PCIe 4.0](/komponenty/ssd-disky/pcie-4-0/), [SSD disky PCIe 5.0](/komponenty/ssd-disky/pcie-5-0/) a [všetky NVMe disky](/komponenty/ssd-disky/nvme/).

## Koľko slotov M.2 má tvoja doska

Počet slotov M.2 sa líši od dosky k doske: lacnejšie dosky majú zvyčajne jeden alebo dva, drahšie tri aj viac. Navyše **nemusia byť všetky rovnako rýchle**. Jeden slot býva napojený priamo na procesor, ďalšie cez čipovú sadu dosky a môžu mať nižšiu generáciu PCIe. Niektoré dosky tiež zdieľajú linky medzi slotom M.2 a portmi SATA, takže zapojenie jedného disku môže vypnúť iný port. Presné zapojenie vždy zistíš v manuáli svojej dosky.

Konfigurátor to za teba stráži: ak vyberieš viac diskov M.2, než má doska slotov, označí zostavu ako nekompatibilnú a navrhne riešenie. Keď doske chýba údaj o počte slotov, napíše „Nedá sa overiť“, nie že je všetko v poriadku. Ako kontrola funguje, vysvetľuje [metodika kompatibility](/metodika-kompatibility/).

## Chladenie disku

NVMe disky sa pri dlhej záťaži zahrievajú. Mnoho dosiek preto nesie pod slotom M.2 hliníkový chladič a niektoré disky majú chladič vlastný. Ak kupuješ disk s vlastným chladičom, sleduj, či sa zmestí pod kryt slotu a pod grafickú kartu. Ak ho kupuješ bez chladiča, oplatí sa použiť ten od dosky.

## Rýchly postup výberu

1. Pozri sa do manuálu dosky: koľko má slotov M.2, aký typ (NVMe, SATA) a akú generáciu PCIe.
2. Na hlavný disk vyber **M.2 2280 NVMe** zodpovedajúcej generácie dosky.
3. Ak je rozpočet obmedzený, stačí PCIe 3.0 alebo 4.0, pretože rozdiel sa prejaví hlavne pri kopírovaní veľkých súborov.
4. Skontroluj, či disk nepotrebuje chladič, ktorý sa do skrine nezmestí.
5. Zostavu skontroluj v [konfigurátore](/konfigurator/), ktorý ohlídá počet slotov.

Ak vyberáš celú zostavu, začni v [konfigurátore](/konfigurator/) alebo si vo [voľnom režime](/konfigurator/volny/) poskladaj diely sám. Na orientáciu v rýchlostiach všeobecne si prečítaj aj článok [SSD vs. HDD](/poradna/ssd-vs-hdd/).
