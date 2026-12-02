// Short buying guide for the main category pages (SEO + help, Kenny 29. 11. 2026). General, verifiable advice only — no
// prices, no performance numbers (those come from the live catalog or cited sources elsewhere). Links go to our own guides.
import type { CategoryKey } from './categories';

export interface GuideBlock {
  h: string;
  p: string;
}
export interface CategoryGuide {
  title: string;
  blocks: GuideBlock[];
  links: { href: string; label: string }[];
}

export const CATEGORY_GUIDE: Partial<Record<CategoryKey, CategoryGuide>> = {
  cpu: {
    title: 'Ako vybrať procesor',
    blocks: [
      { h: 'Pätica rozhoduje o doske', p: 'Procesor pasuje len do základnej dosky s rovnakou päticou (AM4, AM5, LGA1700, LGA1851). Pätica určuje aj pamäte: AM5 a LGA1851 používajú len DDR5, AM4 len DDR4, pri LGA1700 záleží na konkrétnej doske.' },
      { h: 'Jadrá, vlákna a herný výkon', p: 'Viac jadier pomôže pri strihu videa, renderovaní alebo kompilácii. V hrách viac rozhoduje výkon na jadro a veľkosť vyrovnávacej pamäte; procesory AMD s označením X3D majú navyše vrstvenú pamäť cache 3D V-Cache.' },
      { h: 'Integrovaná grafika a chladič', p: 'Intel s písmenom F (napr. 14400F) a AMD Ryzen 5000 bez písmena G nemajú integrovanú grafiku, zostava potom potrebuje grafickú kartu. Chladič v balení majú len niektoré modely; TDP napovie, aké výkonné chladenie je potrebné.' },
    ],
    links: [
      { href: '/poradna/ako-vybrat-procesor/', label: 'Ako vybrať procesor' },
      { href: '/poradna/je-ryzen-5-5600-stale-dobra-volba/', label: 'Ryzen 5 5600: AM4, alebo AM5?' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, alebo DDR5?' },
    ],
  },
  gpu: {
    title: 'Ako vybrať grafickú kartu',
    blocks: [
      { h: 'Výkon určuje čip', p: 'Karty rôznych výrobcov s rovnakým čipom (napr. GeForce RTX 5070) majú podobný výkon; líšia sa chladičom, hlučnosťou, dĺžkou a cenou. Preto má každý čip u nás vlastnú stránku so všetkými kartami a nameranými FPS.' },
      { h: 'Grafická pamäť', p: 'Na Full HD stačia karty s 8 GB, pre vyššie rozlíšenie a nové hry s vysokými detailmi je bezpečnejších 12 – 16 GB. Pri rovnakom čipe býva variant s väčšou pamäťou drahší.' },
      { h: 'Rozmery a napájanie', p: 'Porovnaj dĺžku karty s maximálnou dĺžkou grafiky, ktorú uvádza výrobca skrine. Výkonné karty potrebujú prídavné napájanie (8pin alebo 16pin 12V-2x6) a zdroj s výkonom, ktorý odporúča výrobca čipu.' },
    ],
    links: [
      { href: '/najlepsie-graficke-karty/', label: 'Rebríček: cena za FPS' },
      { href: '/poradna/ako-vybrat-graficku-kartu/', label: 'Ako vybrať grafickú kartu' },
      { href: '/poradna/kolko-vram-potrebujes/', label: 'Koľko VRAM potrebuješ' },
      { href: '/poradna/dlss-fsr-a-generovanie-snimok/', label: 'DLSS, FSR a generovanie snímok' },
      { href: '/poradna/rtx-4060-oplati-sa-dnes/', label: 'RTX 4060: oplatí sa dnes?' },
      { href: '/metodika-fps/', label: 'Nameraný počet FPS v hrách' },
      { href: '/nastroje/kalkulacka-zdroja/', label: 'Kalkulačka zdroja' },
    ],
  },
  motherboard: {
    title: 'Ako vybrať základnú dosku',
    blocks: [
      { h: 'Pätica a čipset', p: 'Doska musí mať rovnakú päticu ako procesor. Čipset určuje výbavu: počet liniek PCIe, portov USB a slotov M.2. Pri Intele ide procesor pretaktovať len na doskách s čipsetom radu Z.' },
      { h: 'Formát a skriňa', p: 'ATX je bežná veľkosť, Micro-ATX (mATX) je menšia a lacnejšia, Mini-ITX sa zmestí do malých skríň, ale má len dva sloty na pamäte. Skriňa musí daný formát podporovať.' },
      { h: 'Pamäte, disky a pripojenie', p: 'Doska podporuje buď DDR4, alebo DDR5. Sleduj počet slotov M.2 pre NVMe disky, porty SATA, Wi-Fi a zadné konektory. Pre najnovšie procesory môže byť nutná aktualizácia BIOSu; zoznam podporovaných procesorov zverejňuje výrobca dosky.' },
    ],
    links: [
      { href: '/poradna/ako-vybrat-zakladnu-dosku/', label: 'Ako vybrať základnú dosku' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, alebo DDR5?' },
    ],
  },
  ram: {
    title: 'Ako vybrať operačnú pamäť',
    blocks: [
      { h: 'DDR4, alebo DDR5', p: 'Typ pamäte musí zodpovedať základnej doske, moduly DDR4 a DDR5 majú iný zárez a nie sú zameniteľné. Nové platformy AM5 a LGA1851 podporujú len DDR5.' },
      { h: 'Kapacita a počet modulov', p: 'Dva moduly (kit 2 × 8 GB, 2 × 16 GB) bežia v dvojkanálovom režime, ktorý je rýchlejší ako jeden modul rovnakej kapacity. Koľko pamäte je potrebné podľa použitia, rozoberáme v poradni.' },
      { h: 'Rýchlosť a profily', p: 'Rýchlosť (MT/s) a časovanie (CL) sa zapnú profilom XMP alebo EXPO v BIOSe; bez neho pamäť beží na základnej rýchlosti. Over, akú rýchlosť podporuje doska aj procesor.' },
    ],
    links: [
      { href: '/poradna/kolko-ram-potrebujem/', label: 'Koľko RAM potrebujem' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, alebo DDR5?' },
    ],
  },
  ssd: {
    title: 'Ako vybrať SSD disk',
    blocks: [
      { h: 'NVMe, alebo SATA', p: 'Disky M.2 NVMe sa zasúvajú priamo do dosky a sú výrazne rýchlejšie ako SATA disky vo formáte 2,5", ktoré sa pripájajú káblom. SATA SSD sa hodí ako lacné rozšírenie starších počítačov.' },
      { h: 'Generácia PCIe', p: 'PCIe 4.0 je dnes bežný štandard, PCIe 5.0 je rýchlejšie, ale drahšie a viac hreje. Disk vyššej generácie funguje aj v staršom slote, len pomalšie.' },
      { h: 'Kapacita a slot', p: 'Pre systém a pár hier je rozumný základ 1 TB, na väčšiu hernú knižnicu 2 TB. Over, že doska má voľný slot M.2 a podporuje dĺžku disku (najčastejšie 2280).' },
    ],
    links: [
      { href: '/poradna/ssd-nvme-alebo-sata/', label: 'SSD: NVMe, alebo SATA?' },
      { href: '/poradna/m2-ssd-formaty-sloty-a-pcie/', label: 'M.2 SSD: formáty a sloty' },
      { href: '/komponenty/ssd-disky/nvme/', label: 'NVMe SSD' },
      { href: '/komponenty/ssd-disky/m-2/', label: 'M.2 SSD' },
      { href: '/komponenty/ssd-disky/sata/', label: 'SATA SSD' },
    ],
  },
  psu: {
    title: 'Ako vybrať počítačový zdroj',
    blocks: [
      { h: 'Výkon s rezervou', p: 'Výkon zdroja odvoď od príkonu procesora a grafiky a nechaj si rezervu. Výrobcovia grafických čipov uvádzajú odporúčaný zdroj pre celú zostavu; náš konfigurátor spotrebu spočíta.' },
      { h: 'Konektory pre grafiku', p: 'Nové karty používajú 16pin konektor 12V-2x6 (predtým 12VHPWR), staršie a slabšie 8pin PCIe. Zdroj s natívnym 16pin káblom sa zaobíde bez redukcie.' },
      { h: 'Účinnosť, modularita, formát', p: 'Certifikácia 80 PLUS (Bronze, Gold, Platinum) udáva účinnosť. Modulárna kabeláž uľahčí stavbu. Väčšina skríň berie zdroj ATX, malé skrine SFX.' },
    ],
    links: [
      { href: '/poradna/ako-vybrat-zdroj/', label: 'Ako vybrať zdroj' },
      { href: '/nastroje/kalkulacka-zdroja/', label: 'Kalkulačka zdroja' },
    ],
  },
  case: {
    title: 'Ako vybrať PC skriňu',
    blocks: [
      { h: 'Formát dosky', p: 'Skriňa musí podporovať formát základnej dosky: do skrine pre ATX sa zmestí aj Micro-ATX a Mini-ITX, opačne to neplatí.' },
      { h: 'Dĺžka grafiky a výška chladiča', p: 'Výrobca skrine uvádza maximálnu dĺžku grafickej karty a výšku chladiča procesora. Výkonné grafiky často merajú cez 300 mm a veľké vežové chladiče cez 155 mm.' },
      { h: 'Chladenie a výbava', p: 'Sleduj počet ventilátorov v balení, miesto pre radiátory vodného chladenia, prachové filtre a konektory na prednom paneli (USB-C).' },
    ],
    links: [{ href: '/poradna/ako-vybrat-pc-skrinu/', label: 'Ako vybrať PC skriňu' }],
  },
  cooler: {
    title: 'Ako vybrať chladič procesora',
    blocks: [
      { h: 'Pätica a montáž', p: 'Chladič musí podporovať päticu procesora (montážne sady bývajú v balení). Na AM5 pasuje väčšina chladičov pre AM4, pretože rozstup úchytov zostal rovnaký.' },
      { h: 'Chladiaci výkon', p: 'Uvádzaný chladiaci výkon (TDP) by mal zodpovedať procesoru s rezervou. Väčší chladič s rovnakým výkonom môže bežať tichšie.' },
      { h: 'Výška a skriňa', p: 'Veľké vežové chladiče bývajú okolo 150 – 170 mm; porovnaj výšku s maximom, ktoré uvádza výrobca skrine, a stráž aj vysoké moduly pamätí.' },
    ],
    links: [
      { href: '/poradna/teplovodiva-pasta-a-chladenie/', label: 'Teplovodivá pasta a chladenie' },
      { href: '/poradna/vzduchovy-chladic-alebo-aio/', label: 'Vzduch, alebo AIO?' },
    ],
  },
  aio: {
    title: 'Ako vybrať vodné chladenie',
    blocks: [
      { h: 'Veľkosť radiátora', p: 'Radiátor 240 mm stačí na väčšinu procesorov, 360 mm má rezervu pre najvýkonnejšie modely. Skriňa musí mať pre radiátor miesto; výrobca skrine ho uvádza.' },
      { h: 'Pätica a výbava', p: 'Over podporu pätice procesora a dĺžku hadíc. Uzavreté AIO chladenie sa neplní ani neudržiava.' },
    ],
    links: [
      { href: '/poradna/teplovodiva-pasta-a-chladenie/', label: 'Teplovodivá pasta a chladenie' },
      { href: '/poradna/vzduchovy-chladic-alebo-aio/', label: 'Vzduch, alebo AIO?' },
    ],
  },
  monitor: {
    title: 'Ako vybrať monitor',
    blocks: [
      { h: 'Rozlíšenie a grafika', p: 'Full HD (1920 × 1080) zvládne aj lacnejšia grafika, QHD (2560 × 1440) a 4K potrebujú výkonnejšiu kartu. Namerané FPS pri grafikách ukazujú, čo karta v danom rozlíšení zvládne.' },
      { h: 'Obnovovacia frekvencia a panel', p: 'Na hranie sa hodí 144 Hz a viac. Panel IPS má verné farby, VA vyšší kontrast, OLED najrýchlejšiu odozvu a dokonalú čiernu.' },
    ],
    links: [
      { href: '/komponenty/monitory/herne-144-hz/', label: 'Herné monitory 144 Hz+' },
      { href: '/komponenty/monitory/oled/', label: 'OLED monitory' },
      { href: '/komponenty/monitory/qhd-1440p/', label: 'QHD monitory' },
      { href: '/komponenty/monitory/4k/', label: '4K monitory' },
      { href: '/najlepsie-graficke-karty/', label: 'Grafika k monitoru: cena za FPS' },
    ],
  },
  keyboard: {
    title: 'Ako vybrať klávesnicu',
    blocks: [
      { h: 'Mechanická, membránová, magnetická', p: 'Mechanické spínače majú jasný bod spínania a vydržia roky, membránové sú tichšie a lacnejšie. Magnetické (Hall effect) spínače vedia nastaviť, ako hlboko klávesa spína, čo ocenia hráči rýchlych hier.' },
      { h: 'Veľkosť', p: 'Plná klávesnica (100 %) má numerickú časť. TKL (80 %) ju nemá a myš má viac miesta; 75 %, 65 % a 60 % uberajú ďalšie klávesy a hodia sa na malý stôl.' },
      { h: 'Pripojenie a rozloženie', p: 'Bezdrôtové klávesnice používajú prijímač 2,4 GHz alebo Bluetooth, na hranie je rýchlejší prijímač. Skontroluj aj rozloženie klávesov (SK, US) a tvar klávesu Enter.' },
    ],
    links: [
      { href: '/komponenty/klavesnice/herne/', label: 'Herné klávesnice' },
      { href: '/komponenty/klavesnice/mechanicke/', label: 'Mechanické klávesnice' },
      { href: '/komponenty/klavesnice/bezdrotove/', label: 'Bezdrôtové klávesnice' },
      { href: '/komponenty/klavesnice/tkl/', label: 'TKL klávesnice' },
    ],
  },
  mouse: {
    title: 'Ako vybrať myš',
    blocks: [
      { h: 'Drôtová, alebo bezdrôtová', p: 'Bezdrôtové myši s prijímačom 2,4 GHz majú odozvu porovnateľnú s káblom; Bluetooth šetrí batériu, ale na hranie je pomalší. Drôtová myš nikdy nepotrebuje nabíjať.' },
      { h: 'Hmotnosť a tvar', p: 'Ľahké myši (pod 70 g) sa hodia na rýchle strieľačky. Tvar a úchop (dlaň, prsty, pazúr) sú otázka ruky, preto obchody uvádzajú rozmery a hmotnosť.' },
    ],
    links: [
      { href: '/komponenty/mysi/herne/', label: 'Herné myši' },
      { href: '/komponenty/mysi/bezdrotove/', label: 'Bezdrôtové myši' },
    ],
  },
  headset: {
    title: 'Ako vybrať slúchadlá k PC',
    blocks: [
      { h: 'Pripojenie', p: 'Bezdrôtové headsety s prijímačom 2,4 GHz majú nízke oneskorenie na hranie, Bluetooth sa hodí k telefónu. Kábel 3,5 mm funguje s PC aj konzolou bez ovládačov.' },
      { h: 'Konzoly', p: 'Nie každý bezdrôtový headset funguje s PlayStationom alebo Xboxom; obchod pri každom uvádza, pre ktoré platformy je.' },
    ],
    links: [
      { href: '/komponenty/sluchadla/herne/', label: 'Herné slúchadlá' },
      { href: '/komponenty/sluchadla/bezdrotove/', label: 'Bezdrôtové slúchadlá' },
      { href: '/komponenty/sluchadla/pre-playstation/', label: 'Headsety pre PlayStation' },
    ],
  },
};
