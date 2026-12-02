---
term: "NVMe"
title: "Čo je NVMe: rýchle SSD disky cez PCIe"
description: "Čo je NVMe: protokol pre rýchle SSD disky cez zbernicu PCI Express, rozdiel oproti SATA a AHCI, súvislosť s formátom M.2 a generáciami PCIe 3.0, 4.0 a 5.0."
updated: "2026-11-30"
category: /komponenty/ssd-disky/
guide: /poradna/ssd-nvme-alebo-sata/
sources:
  - title: "Wikipedia – NVM Express"
    url: https://en.wikipedia.org/wiki/NVM_Express
  - title: "NVM Express – oficiálne stránky štandardu"
    url: https://nvmexpress.org/
---

**NVMe (NVM Express) je rozhranie a komunikačný protokol pre SSD disky, ktoré sa pripájajú cez zbernicu PCI Express.** Navrhli ho špeciálne pre flash pamäte, aby využil ich schopnosť vybavovať veľa príkazov naraz.

## Rozdiel oproti SATA

Starší protokol AHCI vznikol pre pomalé pevné disky, a SSD preto brzdí. NVMe má viac a dlhšie fronty príkazov a nižšie oneskorenie, takže je pre SSD vhodnejšie. Disky NVMe bežne nájdeš vo formáte **M.2**, ale existujú aj ako karty do slotu PCIe alebo vo formáte U.2.

## NVMe a M.2 nie je to isté

M.2 je tvar konektora, NVMe je protokol. M.2 disk môže byť SATA, alebo NVMe, preto sa pri kúpe pozeraj na oboje. Viac v hesle [M.2](/slovnik/m2/).

## Generácie PCIe

Rýchlosť NVMe disku obmedzuje generácia zbernice PCIe (3.0, 4.0, 5.0). Každá približne zdvojnásobuje rýchlosť jednej linky a generácie sú spätne kompatibilné. Porovnanie je v článku [SSD disk: NVMe, alebo SATA?](/poradna/ssd-nvme-alebo-sata/). Ponuka: [NVMe SSD disky](/komponenty/ssd-disky/nvme/).
