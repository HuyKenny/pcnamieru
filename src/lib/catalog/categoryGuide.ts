// Buying guides + SEO wording of the category pages (SEO 2. 12. 2026, head terms from Ahrefs SK: monitor 4 800, ssd disk 1 600,
// procesor 600, pevný disk 300, grafické karty 200 ...). General, verifiable advice only: no prices and no performance numbers
// (those come from the live catalog or from cited sources elsewhere). Links go to our own guides; /komponenty/ links are
// dropped by the page when the facet page does not exist in the build.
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
/** Page-level SEO wording: title without the brand suffix, H1, meta description template ({n} products, {low} "od X €"), FAQ. */
export interface CategorySeo {
  title: string;
  h1: string;
  desc: string;
  faq: [string, string][];
}

export const CATEGORY_GUIDE: Partial<Record<CategoryKey, CategoryGuide>> = {
  cpu: {
    title: 'Ako vybrať procesor',
    blocks: [
      { h: 'Pätica rozhoduje o doske', p: 'Procesor pasuje len do základnej dosky s rovnakou päticou. Dnes narazíš na AM5 (AMD Ryzen 7000 a novšie), AM4 (Ryzen 5000 a staršie), LGA1700 a LGA1851 (Intel). Pätica určuje aj pamäte: AM5 a LGA1851 používajú len DDR5, AM4 len DDR4, pri LGA1700 záleží na konkrétnej doske. Procesor preto nevyberaj osamote; v konfigurátore ti ponúkneme len dosky, ktoré k nemu pasujú.' },
      { h: 'Jadrá, vlákna a vyrovnávacia pamäť', p: 'Viac jadier a vlákien pomáha pri strihu videa, renderovaní, kompilácii aj streamovaní popri hre. V samotných hrách rozhoduje viac výkon na jadro a veľkosť cache; preto majú procesory AMD s označením X3D navyše vrstvenú pamäť 3D V-Cache. Šesťjadrový procesor, napríklad Ryzen 5 7600, je dnes bežný základ hernej zostavy. Osem jadier a viac sa oplatí, ak popri hrách aj tvoríš.' },
      { h: 'Čo znamenajú písmená F, K, X a G', p: 'Pri Inteli znamená F (napr. Core i5-14400F) procesor bez integrovanej grafiky a K odomknutý násobič na pretaktovanie. Pri AMD znamená X vyššie taktovanie a G procesor s výkonnejšou integrovanou grafikou. Procesor bez integrovanej grafiky potrebuje grafickú kartu, inak počítač nepodá obraz.' },
      { h: 'TDP a chladič', p: 'Hodnota TDP je orientačný údaj na dimenzovanie chladenia, nie presná spotreba. Niektoré procesory majú chladič v balení, výkonnejšie modely väčšinou nie, takže v hernej zostave rátaj s chladičom na procesor navyše.' },
    ],
    links: [
      { href: '/poradna/ako-vybrat-procesor/', label: 'Ako vybrať procesor' },
      { href: '/poradna/amd-alebo-intel/', label: 'AMD, alebo Intel?' },
      { href: '/poradna/je-ryzen-5-5600-stale-dobra-volba/', label: 'Ryzen 5 5600: AM4, alebo AM5?' },
      { href: '/komponenty/procesory/amd-ryzen-5-7600/', label: 'Ryzen 5 7600' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, alebo DDR5?' },
    ],
  },
  gpu: {
    title: 'Ako vybrať grafickú kartu',
    blocks: [
      { h: 'Výkon určuje čip', p: 'Karty rôznych výrobcov s rovnakým čipom (napr. GeForce RTX 4060 alebo RTX 5070) majú podobný výkon; líšia sa chladičom, hlučnosťou, dĺžkou a cenou. Preto má každý čip u nás vlastnú stránku so všetkými kartami a s nameranými FPS tam, kde ich máme. Pri výbere teda najprv zvoľ čip podľa rozpočtu a rozlíšenia monitora, až potom konkrétny model.' },
      { h: 'Grafická pamäť (VRAM)', p: 'Na Full HD stačia karty s 8 GB, pre vyššie rozlíšenie a nové hry s vysokými detailmi je bezpečnejších 12 až 16 GB. Ten istý čip môže mať varianty s rôznou pamäťou, napríklad RTX 5060 Ti s 8 GB aj 16 GB; väčší variant býva drahší.' },
      { h: 'Rozmery a napájanie', p: 'Porovnaj dĺžku karty s maximálnou dĺžkou grafiky, ktorú uvádza výrobca skrine. Výkonné karty potrebujú prídavné napájanie (8pin alebo 16pin 12V-2x6) a zdroj s výkonom, ktorý odporúča výrobca čipu.' },
      { h: 'Značky a technológie', p: 'Grafické karty vyrábajú NVIDIA (GeForce), AMD (Radeon) a Intel (Arc). Technológia DLSS patrí kartám GeForce RTX, FSR pochádza od AMD. Obe zvyšujú FPS zmenšením vykresľovaného obrazu, preto pri porovnaní kariet sleduj aj to, či hra danú technológiu podporuje.' },
    ],
    links: [
      { href: '/najlepsie-graficke-karty/', label: 'Rebríček: cena za FPS' },
      { href: '/poradna/ako-vybrat-graficku-kartu/', label: 'Ako vybrať grafickú kartu' },
      { href: '/komponenty/graficke-karty/geforce-rtx-4060/', label: 'GeForce RTX 4060' },
      { href: '/poradna/rtx-4060-oplati-sa-dnes/', label: 'RTX 4060: oplatí sa dnes?' },
      { href: '/poradna/kolko-vram-potrebujes/', label: 'Koľko VRAM potrebuješ' },
      { href: '/poradna/dlss-fsr-a-generovanie-snimok/', label: 'DLSS, FSR a generovanie snímok' },
      { href: '/metodika-fps/', label: 'Nameraný počet FPS v hrách' },
      { href: '/nastroje/kalkulacka-zdroja/', label: 'Kalkulačka zdroja' },
    ],
  },
  motherboard: {
    title: 'Ako vybrať základnú dosku',
    blocks: [
      { h: 'Pätica a čipset', p: 'Základná doska musí mať rovnakú päticu ako procesor. Čipset určuje výbavu: počet liniek PCIe, portov USB a slotov M.2. Pri Intele ide procesor pretaktovať len na doskách s čipsetom radu Z. Lacnejšie čipsety (napr. A620 pri AMD) majú menej možností, na bežné hranie však stačia.' },
      { h: 'Formát a skriňa', p: 'ATX je bežná veľkosť, Micro-ATX (mATX) je menšia a lacnejšia, Mini-ITX sa zmestí do malých skríň, ale má len dva sloty na pamäte. Skriňa musí daný formát podporovať: do skrine pre ATX sa zmestia aj menšie formáty, opačne to neplatí.' },
      { h: 'Pamäte a disky', p: 'Doska podporuje buď DDR4, alebo DDR5, nie oboje. Sleduj počet slotov M.2 pre NVMe disky, porty SATA pre ďalšie disky a počet slotov na pamäte, ak plánuješ neskôr pridať ďalšie moduly.' },
      { h: 'Pripojenie a BIOS', p: 'Pozri sa na Wi-Fi, ethernet a zadné konektory (USB-C). Pre najnovšie procesory môže byť nutná aktualizácia BIOSu; zoznam podporovaných procesorov zverejňuje výrobca dosky, preto ho pred nákupom skontroluj.' },
    ],
    links: [
      { href: '/poradna/ako-vybrat-zakladnu-dosku/', label: 'Ako vybrať základnú dosku' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, alebo DDR5?' },
      { href: '/slovnik/chipset/', label: 'Čo je čipset' },
    ],
  },
  ram: {
    title: 'Ako vybrať operačnú pamäť (RAM)',
    blocks: [
      { h: 'DDR4, alebo DDR5', p: 'Typ pamäte musí zodpovedať základnej doske: moduly DDR4 a DDR5 majú iný zárez a nie sú zameniteľné. Nové platformy AM5 a LGA1851 podporujú len DDR5, staršia AM4 len DDR4. Pri výbere RAM pamäte preto najprv zisti, aká doska to bude.' },
      { h: 'Kapacita a počet modulov', p: 'Pre hranie je dnes bežný základ 16 GB, 32 GB dáva rezervu pre náročné hry aj prácu popri hre. Dva moduly (kit 2 × 8 GB, 2 × 16 GB) bežia v dvojkanálovom režime, ktorý je rýchlejší ako jeden modul rovnakej kapacity, a pri neskoršom dokupovaní je lepšie kúpiť rovnaký kit.' },
      { h: 'Rýchlosť a časovanie', p: 'Rýchlosť sa uvádza v MT/s, časovanie ako CL. Deklarovanú rýchlosť pamäť dosiahne až po zapnutí profilu XMP (Intel) alebo EXPO (AMD) v BIOSe; bez neho beží na základnej rýchlosti. Over, akú rýchlosť podporuje doska aj procesor.' },
      { h: 'Výška modulov a formát', p: 'Do stolného PC patria moduly DIMM, kratšie SO-DIMM sú do notebookov. Vysoké moduly s veľkým chladičom sa môžu dotýkať vežového chladiča procesora, takže porovnaj výšky v parametroch.' },
    ],
    links: [
      { href: '/poradna/kolko-ram-potrebujem/', label: 'Koľko RAM potrebujem' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, alebo DDR5?' },
      { href: '/komponenty/operacne-pamate/ddr5/', label: 'Pamäte DDR5' },
      { href: '/komponenty/operacne-pamate/ddr4/', label: 'Pamäte DDR4' },
      { href: '/slovnik/xmp-expo/', label: 'Čo je XMP a EXPO' },
    ],
  },
  ssd: {
    title: 'Ako vybrať SSD disk',
    blocks: [
      { h: 'NVMe, alebo SATA', p: 'Disky M.2 NVMe sa zasúvajú priamo do dosky a sú výrazne rýchlejšie ako SATA disky vo formáte 2,5", ktoré sa pripájajú káblom. SATA SSD sa hodí ako lacné rozšírenie starších počítačov. Pozor na M.2: slot môže byť aj SATA, preto over, čo doska podporuje.' },
      { h: 'Generácia PCIe', p: 'PCIe 4.0 je dnes bežný štandard, PCIe 5.0 je rýchlejšie, ale drahšie a viac hreje. Disk vyššej generácie funguje aj v staršom slote, len pomalšie. V hrách je rozdiel medzi generáciami oveľa menší ako medzi SSD a pevným diskom.' },
      { h: 'Kapacita a slot', p: 'Pre systém a pár hier je rozumný základ 1 TB, na väčšiu hernú knižnicu 2 TB. Over, že doska má voľný slot M.2 a podporuje dĺžku disku (najčastejšie 2280). Rýchle disky sa zahrievajú, preto majú dosky často vlastný chladič M.2.' },
      { h: 'Životnosť a TBW', p: 'Výrobca uvádza odolnosť disku ako TBW, teda koľko terabajtov dát sa naň dá zapísať. Pre bežné hranie a prácu je to rezerva na roky; dôležitejšie je kupovať disky renomovaných značiek so zárukou.' },
    ],
    links: [
      { href: '/poradna/ssd-nvme-alebo-sata/', label: 'SSD: NVMe, alebo SATA?' },
      { href: '/poradna/m2-ssd-formaty-sloty-a-pcie/', label: 'M.2 SSD: formáty a sloty' },
      { href: '/poradna/ssd-vs-hdd/', label: 'SSD, alebo HDD?' },
      { href: '/komponenty/ssd-disky/nvme/', label: 'NVMe SSD' },
      { href: '/komponenty/ssd-disky/m-2/', label: 'M.2 SSD' },
      { href: '/komponenty/ssd-disky/sata/', label: 'SATA SSD' },
    ],
  },
  hdd: {
    title: 'Ako vybrať pevný disk (HDD)',
    blocks: [
      { h: 'Na čo je pevný disk dnes dobrý', p: 'Pevný disk je lacné miesto na veľa dát: zálohy, fotky, filmy, archív hier. Operačný systém a rozohrané hry patria na SSD, kde sa načítajú výrazne rýchlejšie. Vo väčšine nových počítačov je preto HDD doplnok k SSD, nie jediný disk.' },
      { h: 'Formát 3,5" a 2,5"', p: 'Desktopové disky majú formát 3,5" a potrebujú zásuvku v skrini aj napájací kábel SATA. Disky 2,5" sú menšie, pôvodne do notebookov, a bývajú pomalšie. Skontroluj, koľko zásuviek na 3,5" disky má tvoja skriňa; moderné skrine ich majú len pár.' },
      { h: 'Kapacita, otáčky a cache', p: 'Najčastejšie sú disky s 5 400 alebo 7 200 otáčkami za minútu; viac otáčok znamená rýchlejší prístup, ale aj väčší hluk. Pozri aj veľkosť vyrovnávacej pamäte (MB) a technológiu zápisu: disky SMR zapisujú pri dlhých zápisoch pomalšie ako CMR, preto výrobcovia uvádzajú, ktorú používajú.' },
      { h: 'Pripojenie a určenie', p: 'Interné disky sa pripájajú cez SATA III, takže ich zapojíš do každej bežnej dosky. Existujú aj verzie určené na nepretržitú prevádzku v NAS či serveroch (napr. Seagate IronWolf, Exos). Na zálohy a archív sa hodia, na bežný herný počítač stačí klasická rada.' },
    ],
    links: [
      { href: '/poradna/ssd-vs-hdd/', label: 'SSD, alebo HDD?' },
      { href: '/komponenty/ssd-disky/', label: 'SSD disky' },
      { href: '/poradna/ako-upgradovat-pc/', label: 'Ako upgradovať PC' },
    ],
  },
  psu: {
    title: 'Ako vybrať zdroj do PC',
    blocks: [
      { h: 'Výkon s rezervou', p: 'Výkon zdroja odvoď od príkonu procesora a grafiky a nechaj si rezervu. Výrobcovia grafických čipov uvádzajú odporúčaný zdroj pre celú zostavu; náš konfigurátor spotrebu spočíta a kalkulačka zdroja ti pomôže aj pri vlastnej zostave. Zdroj s rezervou beží tichšie a menej sa zaťažuje.' },
      { h: 'Konektory pre grafiku', p: 'Nové karty používajú 16pin konektor 12V-2x6 (predtým 12VHPWR), staršie a slabšie 8pin PCIe. Zdroj s natívnym 16pin káblom sa zaobíde bez redukcie, preto pri novej výkonnej grafike skontroluj konektory.' },
      { h: 'Účinnosť a certifikácia', p: 'Certifikácia 80 PLUS (Bronze, Gold, Platinum) udáva účinnosť premeny energie. Vyššia trieda znamená menej odpadového tepla a často aj kvalitnejšie súčiastky, ale aj vyššiu cenu. Na zdroji sa neoplatí šetriť, lebo od neho závisia všetky ostatné diely.' },
      { h: 'Modularita a formát', p: 'Modulárna kabeláž uľahčí stavbu a lepšie sa v skrini upratuje. Väčšina skríň berie zdroj ATX, malé skrine zdroj SFX, preto formát zdroja skontroluj pri výbere skrine.' },
    ],
    links: [
      { href: '/poradna/ako-vybrat-zdroj/', label: 'Ako vybrať zdroj' },
      { href: '/nastroje/kalkulacka-zdroja/', label: 'Kalkulačka zdroja' },
      { href: '/slovnik/zdroj/', label: 'Čo je zdroj' },
      { href: '/komponenty/pocitacove-zdroje/750-w/', label: 'Zdroje 750 W' },
    ],
  },
  case: {
    title: 'Ako vybrať PC skriňu',
    blocks: [
      { h: 'Formát dosky', p: 'Skriňa musí podporovať formát základnej dosky: do skrine pre ATX sa zmestí aj Micro-ATX a Mini-ITX, opačne to neplatí. Veľkosti skríň sa líšia aj názvami (Mini Tower, Midi Tower, Big Tower), no rozhodujú podporované formáty dosiek uvedené v parametroch.' },
      { h: 'Dĺžka grafiky a výška chladiča', p: 'Výrobca skrine uvádza maximálnu dĺžku grafickej karty a výšku chladiča procesora. Výkonné grafiky často merajú cez 300 mm a veľké vežové chladiče cez 155 mm. Obe hodnoty porovnaj s dielmi, ktoré chceš použiť, aby sa zostava dala zložiť.' },
      { h: 'Prúdenie vzduchu', p: 'Sieťkový predný panel (mesh) a viac ventilátorov zlepšujú chladenie, zatiaľ čo skrine so sklom vyzerajú dobre, ale vzduch pustia horšie. Sleduj počet ventilátorov v balení, miesto pre radiátory vodného chladenia a prachové filtre.' },
      { h: 'Výbava a rozšírenie', p: 'Pozri konektory na prednom paneli (USB-C), počet zásuviek na disky a či sa zdroj dá zakryť. Malá skriňa vyzerá dobre, no ťažšie sa do nej skladá; ak staviaš prvýkrát, ocení sa väčší priestor.' },
    ],
    links: [
      { href: '/poradna/ako-vybrat-pc-skrinu/', label: 'Ako vybrať PC skriňu' },
      { href: '/navod/ako-poskladat-pc/', label: 'Ako poskladať PC' },
    ],
  },
  cooler: {
    title: 'Ako vybrať chladič na procesor',
    blocks: [
      { h: 'Pätica a montáž', p: 'Chladič na procesor musí podporovať päticu procesora (montážne sady bývajú v balení). Na AM5 pasuje väčšina chladičov pre AM4, pretože rozstup úchytov zostal rovnaký. Pri LGA1700 a LGA1851 si over, že sada pre danú päticu je v balení.' },
      { h: 'Chladiaci výkon', p: 'Uvádzaný chladiaci výkon (TDP) by mal zodpovedať procesoru s rezervou. Väčší chladič s rovnakým výkonom môže bežať tichšie, pretože ventilátory nemusia točiť naplno. Na výkonné procesory s vysokým príkonom sa hodí vežový chladič, prípadne vodné chladenie.' },
      { h: 'Výška a skriňa', p: 'Veľké vežové chladiče bývajú okolo 150 až 170 mm; porovnaj výšku s maximom, ktoré uvádza výrobca skrine, a stráž aj vysoké moduly operačnej pamäte. Nízkoprofilové chladiče sú určené do malých skríň.' },
      { h: 'Ventilátory a teplovodivá pasta', p: 'Väčší ventilátor (120 alebo 140 mm) chladí pri nižších otáčkach tichšie. Teplovodivú pastu majú výrobcovia zvyčajne v balení, no pri opakovanej montáži sa oplatí dokúpiť čerstvú.' },
    ],
    links: [
      { href: '/poradna/vzduchovy-chladic-alebo-aio/', label: 'Vzduch, alebo AIO?' },
      { href: '/poradna/teplovodiva-pasta-a-chladenie/', label: 'Teplovodivá pasta a chladenie' },
      { href: '/komponenty/vodne-chladenie/', label: 'Vodné chladenie' },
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
      { h: 'Uhlopriečka a rozlíšenie', p: 'Na stôl sa najčastejšie hodí 24 až 27 palcov. Full HD (1920 × 1080) zvládne aj lacnejšia grafika, QHD (2560 × 1440) a 4K potrebujú výkonnejšiu kartu. Pri rovnakom rozlíšení je obraz na väčšej uhlopriečke menej ostrý, preto sa 27" monitory často kupujú v QHD. Namerané FPS pri grafikách ukazujú, čo karta v danom rozlíšení zvládne.' },
      { h: 'Obnovovacia frekvencia', p: 'Kancelárske monitory majú 60 až 75 Hz. Herný monitor má 144 Hz a viac a pohyb je plynulejší, no využiješ ho len vtedy, ak grafika vyprodukuje aspoň toľko snímok za sekundu. Technológie FreeSync a G-Sync prispôsobujú frekvenciu monitora aktuálnemu FPS a obmedzujú trhanie obrazu.' },
      { h: 'Typ panela', p: 'Panel IPS má verné farby a široké pozorovacie uhly, VA vyšší kontrast, OLED najrýchlejšiu odozvu a dokonalú čiernu. Pri hraní sleduj odozvu, no číslo v milisekundách nebýva medzi výrobcami porovnateľné, preto sa spoľahni aj na typ panela.' },
      { h: 'Pripojenie a stojan', p: 'Vysoké rozlíšenie s vysokou frekvenciou potrebuje DisplayPort alebo HDMI 2.1; skontroluj, že ho má aj grafická karta. Ak chceš monitor na rameno, hľadaj úchyt VESA, a ak veľa pracuješ, výškovo nastaviteľný stojan.' },
    ],
    links: [
      { href: '/komponenty/monitory/herne-144-hz/', label: 'Herné monitory 144 Hz+' },
      { href: '/komponenty/monitory/oled/', label: 'OLED monitory' },
      { href: '/komponenty/monitory/qhd-1440p/', label: 'QHD monitory' },
      { href: '/komponenty/monitory/4k/', label: '4K monitory' },
      { href: '/najlepsie-graficke-karty/', label: 'Grafika k monitoru: cena za FPS' },
      { href: '/herne-pc/', label: 'Herné PC podľa rozpočtu' },
    ],
  },
  keyboard: {
    title: 'Ako vybrať hernú klávesnicu',
    blocks: [
      { h: 'Mechanická, membránová, magnetická', p: 'Mechanické spínače majú jasný bod spínania a vydržia roky, membránové sú tichšie a lacnejšie. Magnetické (Hall effect) spínače vedia nastaviť, ako hlboko klávesa spína, čo ocenia hráči rýchlych hier. Pri mechanických si všimni typ spínača: lineárne sú plynulé, taktilné majú citeľný zlom, klikacie aj zvuk.' },
      { h: 'Veľkosť', p: 'Plná klávesnica (100 %) má numerickú časť. TKL (80 %) ju nemá a myš má viac miesta; 75 %, 65 % a 60 % uberajú ďalšie klávesy a hodia sa na malý stôl. Pri hrách ti pravdepodobne numerická časť nechýba, pri práci s číslami áno.' },
      { h: 'Pripojenie a rozloženie', p: 'Bezdrôtové klávesnice používajú prijímač 2,4 GHz alebo Bluetooth, na hranie je rýchlejší prijímač. Drôtová klávesnica nepotrebuje nabíjať. Skontroluj aj rozloženie klávesov (SK, US) a tvar klávesu Enter; slovenské rozloženie majú len niektoré modely.' },
      { h: 'Výbava', p: 'Hodia sa odnímateľný kábel, opierka zápästia, podsvietenie a softvér na makrá. Nič z toho nie je nutné; podstatnejšie je, aby ti klávesnica sedela na dotyk.' },
    ],
    links: [
      { href: '/komponenty/klavesnice/herne/', label: 'Herné klávesnice' },
      { href: '/komponenty/klavesnice/mechanicke/', label: 'Mechanické klávesnice' },
      { href: '/komponenty/klavesnice/bezdrotove/', label: 'Bezdrôtové klávesnice' },
      { href: '/komponenty/klavesnice/tkl/', label: 'TKL klávesnice' },
    ],
  },
  mouse: {
    title: 'Ako vybrať hernú myš',
    blocks: [
      { h: 'Drôtová, alebo bezdrôtová', p: 'Bezdrôtové myši s prijímačom 2,4 GHz majú odozvu porovnateľnú s káblom; Bluetooth šetrí batériu, ale na hranie je pomalší. Drôtová myš nikdy nepotrebuje nabíjať a býva lacnejšia.' },
      { h: 'Hmotnosť a tvar', p: 'Ľahké myši (pod 70 g) sa hodia na rýchle strieľačky. Tvar a úchop (dlaň, prsty, pazúr) sú otázka ruky, preto obchody uvádzajú rozmery a hmotnosť. Myš pre pravákov a symetrická myš sú dve rôzne veci, pre ľaváka hľadaj symetrický tvar.' },
      { h: 'Senzor a DPI', p: 'Citlivosť sa udáva v DPI. Vyššie číslo neznamená lepšiu myš: väčšina hráčov hrá na 400 až 1 600 DPI a vyššie hodnoty sú skôr marketing. Dôležitejšia je kvalita senzora, ktorý nemá sekať ani zrýchľovať sám od seba.' },
      { h: 'Tlačidlá a spínače', p: 'Počet bočných tlačidiel oceníš v hrách ako MOBA alebo MMO, v strieľačkách väčšinou stačí päť tlačidiel. Optické spínače pod hlavnými tlačidlami sú odolnejšie voči dvojitému kliku.' },
    ],
    links: [
      { href: '/komponenty/mysi/herne/', label: 'Herné myši' },
      { href: '/komponenty/mysi/bezdrotove/', label: 'Bezdrôtové myši' },
      { href: '/herne-pc/', label: 'Herné PC podľa rozpočtu' },
    ],
  },
  headset: {
    title: 'Ako vybrať herné slúchadlá',
    blocks: [
      { h: 'Pripojenie', p: 'Bezdrôtové headsety s prijímačom 2,4 GHz majú nízke oneskorenie na hranie, Bluetooth sa hodí k telefónu. Kábel 3,5 mm funguje s PC aj konzolou bez ovládačov a USB headset má vlastnú zvukovú kartu, takže zvuk nezávisí od základnej dosky.' },
      { h: 'Mikrofón', p: 'Pri hrách v tíme záleží na mikrofóne. Odnímateľný mikrofón s ramienkom býva lepší ako vstavaný, a ak chceš streamovať, zváž samostatný mikrofón.' },
      { h: 'Pohodlie a typ', p: 'Pri dlhom hraní rozhoduje pohodlie: hmotnosť, mäkké náušníky a tlak na hlavu. Uzavreté slúchadlá izolujú okolie, otvorené majú vzdušnejší zvuk, ale pustia hluk dnu aj von.' },
      { h: 'Priestorový zvuk a konzoly', p: 'Virtuálny priestorový zvuk 7.1 je softvérový efekt a pre orientáciu v hre pomôže viac než pre hudbu. Nie každý bezdrôtový headset funguje s PlayStationom alebo Xboxom; obchod pri každom uvádza, pre ktoré platformy je.' },
    ],
    links: [
      { href: '/komponenty/sluchadla/herne/', label: 'Herné slúchadlá' },
      { href: '/komponenty/sluchadla/bezdrotove/', label: 'Bezdrôtové slúchadlá' },
      { href: '/komponenty/sluchadla/pre-playstation/', label: 'Headsety pre PlayStation' },
    ],
  },
};

/** Per-category SEO wording. Categories without an entry fall back to "<name>: porovnanie cien" in the page. */
export const CATEGORY_SEO: Partial<Record<CategoryKey, CategorySeo>> = {
  cpu: {
    title: 'Procesory: porovnanie cien AMD Ryzen a Intel Core',
    h1: 'Procesory AMD Ryzen a Intel Core: porovnanie cien',
    desc: 'Procesor do PC: {n} procesorov AMD Ryzen a Intel Core {low} zo slovenských obchodov. Pätica, jadrá, TDP a kontrola kompatibility s doskou.',
    faq: [
      ['Aký procesor vybrať na hranie?', 'Na hranie rozhoduje výkon na jadro a vyrovnávacia pamäť, nie len počet jadier. Procesor vyberaj spolu s grafickou kartou tak, aby ju nebrzdil; vysvetľuje to článok o bottlenecku v poradni. Rozpočet na hernú zostavu rozdeľ tak, aby najviac peňazí išlo do grafiky.'],
      ['Potrebujem k procesoru chladič?', 'Niektoré procesory majú chladič v balení, často tie lacnejšie, výkonnejšie modely (X, K) ho väčšinou nemajú. Údaj nájdeš v parametroch produktu; ak chladič nie je v balení, kúp ho spolu s procesorom.'],
      ['Aký je rozdiel medzi procesorom s F a bez F?', 'Písmeno F pri procesoroch Intel znamená, že nemajú integrovanú grafiku. Sú o niečo lacnejšie, ale počítač s nimi nepodá obraz bez grafickej karty.'],
    ],
  },
  cooler: {
    title: 'Chladič na procesor: porovnanie cien a parametrov',
    h1: 'Chladiče na procesor: vzduchové chladiče a ceny',
    desc: 'Chladič na procesor: {n} vzduchových chladičov {low} zo slovenských obchodov. Podporované pätice, výška, ventilátor a kontrola kompatibility so skriňou.',
    faq: [
      ['Aký chladič na procesor vybrať?', 'Rozhoduje podpora pätice tvojho procesora, chladiaci výkon zodpovedajúci jeho TDP a výška chladiča voči skrini. Pri výkonných procesoroch siahni po väčšom vežovom chladiči alebo vodnom chladení.'],
      ['Pasuje chladič z AM4 na AM5?', 'Väčšina chladičov pre AM4 pasuje aj na AM5, pretože rozstup úchytov zostal rovnaký. Skontroluj však zoznam podporovaných pätíc v parametroch konkrétneho modelu.'],
      ['Kedy radšej vodné chladenie?', 'Pri výkonných procesoroch, kde vzduchový chladič nestačí, alebo keď ti vadí veľký chladič nad doskou. Vodné chladenie potrebuje v skrini miesto pre radiátor.'],
    ],
  },
  motherboard: {
    title: 'Základné dosky: porovnanie cien podľa pätice',
    h1: 'Základné dosky: porovnanie cien podľa pätice a čipsetu',
    desc: 'Základné dosky pre AMD a Intel: {n} dosiek {low} zo slovenských obchodov. Filtre podľa pätice, čipsetu, formátu a typu pamätí DDR4 a DDR5.',
    faq: [
      ['Ako zistím, či základná doska pasuje k procesoru?', 'Musia mať rovnakú päticu. Pri novších procesoroch môže byť nutná aktualizácia BIOSu, zoznam podporovaných procesorov uvádza výrobca dosky. Konfigurátor to strážiť za teba.'],
      ['Aký formát základnej dosky zvoliť?', 'ATX je bežná veľkosť s najviac slotmi, Micro-ATX je menšia a lacnejšia, Mini-ITX do malých skríň. Vždy skontroluj, či formát podporuje skriňa.'],
      ['Podporuje doska DDR4, alebo DDR5?', 'Každá doska podporuje len jeden typ pamäte; moduly sa líšia zárezom a nie sú zameniteľné. Údaj nájdeš v parametroch dosky.'],
    ],
  },
  ram: {
    title: 'Operačná pamäť: porovnanie cien RAM DDR4 a DDR5',
    h1: 'Operačná pamäť (RAM): porovnanie cien DDR4 a DDR5',
    desc: 'Operačná pamäť do PC: {n} RAM pamätí DDR4 a DDR5 {low} zo slovenských obchodov. Filtre podľa kapacity, počtu modulov a rýchlosti.',
    faq: [
      ['Koľko operačnej pamäte potrebujem?', 'Na bežnú prácu a hranie je dnes základ 16 GB, 32 GB je rezerva pre náročné hry a prácu popri hre. Podrobnosti nájdeš v poradni v článku Koľko RAM potrebujem.'],
      ['Môžem kombinovať moduly DDR4 a DDR5?', 'Nie. Pamäte sa líšia zárezom a základná doska podporuje len jeden z typov, takže ich do jednej dosky nedáš.'],
      ['Prečo pamäť beží pomalšie, než je napísané?', 'Deklarovanú rýchlosť pamäť dosiahne až po zapnutí profilu XMP alebo EXPO v BIOSe základnej dosky. Bez neho beží na základnej rýchlosti.'],
    ],
  },
  gpu: {
    title: 'Grafické karty: porovnanie cien a FPS v hrách',
    h1: 'Grafické karty NVIDIA, AMD a Intel: porovnanie cien',
    desc: 'Grafické karty NVIDIA GeForce, AMD Radeon a Intel Arc: {n} kariet {low} zo slovenských obchodov. Čip, pamäť, dĺžka karty a namerané FPS v hrách.',
    faq: [
      ['Koľko pamäte má mať grafická karta?', 'Na Full HD stačí 8 GB, pre QHD, 4K a nové hry s vysokými detailmi je bezpečnejších 12 až 16 GB. Ten istý čip môže mať varianty s rôznou pamäťou.'],
      ['Ako poznám, či sa karta zmestí do skrine?', 'Porovnaj dĺžku karty s maximálnou dĺžkou grafiky, ktorú uvádza výrobca skrine. Skontroluj aj prídavné napájanie, ktoré karta potrebuje, a odporúčaný výkon zdroja.'],
      ['Líši sa výkon kariet s rovnakým čipom?', 'Len málo. Modely rôznych výrobcov s rovnakým čipom majú podobný výkon, líšia sa chladením, hlučnosťou, dĺžkou a cenou.'],
    ],
  },
  ssd: {
    title: 'SSD disk: porovnanie cien M.2 NVMe a SATA',
    h1: 'SSD disky M.2 NVMe aj SATA: porovnanie cien',
    desc: 'SSD disk do PC: {n} diskov M.2 NVMe aj SATA {low} zo slovenských obchodov. Filtre podľa kapacity, rozhrania a generácie PCIe, kontrola slotu.',
    faq: [
      ['Aký SSD disk kúpiť do PC?', 'Na systém a hry je dnes rozumný M.2 NVMe disk s kapacitou 1 TB alebo 2 TB. Skontroluj, že základná doska má voľný slot M.2 a podporuje danú dĺžku disku.'],
      ['Aký je rozdiel medzi NVMe a SATA SSD?', 'NVMe disky sa zasúvajú do slotu M.2 a sú výrazne rýchlejšie. SATA SSD sa pripájajú káblom vo formáte 2,5" a hodia sa ako lacné rozšírenie.'],
      ['Funguje disk PCIe 5.0 v slote PCIe 4.0?', 'Áno, bude však bežať rýchlosťou staršej generácie. V hrách je rozdiel medzi generáciami menší než medzi SSD a pevným diskom.'],
    ],
  },
  hdd: {
    title: 'Pevný disk: porovnanie cien interných HDD diskov',
    h1: 'Pevné disky (HDD): porovnanie cien interných diskov',
    desc: 'Pevný disk do PC: {n} interných HDD diskov 3,5" a 2,5" {low} zo slovenských obchodov. Kapacita, otáčky, cache a technológia zápisu.',
    faq: [
      ['Oplatí sa dnes ešte pevný disk?', 'Ako lacné miesto na zálohy, fotky a filmy áno. Systém a hry patria na SSD, ktorý je výrazne rýchlejší.'],
      ['Aký je rozdiel medzi diskom 3,5" a 2,5"?', 'Disky 3,5" sú desktopové, väčšie a potrebujú zásuvku v skrini. Disky 2,5" sú menšie, pôvodne do notebookov, a bývajú pomalšie.'],
      ['Čo je SMR a CMR?', 'Ide o technológiu zápisu dát na platne. Disky SMR zapisujú pri dlhých zápisoch pomalšie, preto sa na pravidelné zálohy väčšieho objemu hodia viac disky CMR.'],
    ],
  },
  psu: {
    title: 'Zdroj do PC: porovnanie cien počítačových zdrojov',
    h1: 'Zdroje do PC: porovnanie cien zdrojov ATX a SFX',
    desc: 'Zdroj do PC: {n} počítačových zdrojov ATX a SFX {low} zo slovenských obchodov. Výkon, certifikácia 80 PLUS, modularita a konektory pre grafiku.',
    faq: [
      ['Aký výkon zdroja do PC potrebujem?', 'Výkon odvoď od príkonu procesora a grafickej karty a nechaj si rezervu; výrobca grafiky uvádza odporúčaný zdroj. Spotrebu spočíta aj naša kalkulačka zdroja.'],
      ['Čo znamená 80 PLUS?', 'Certifikácia účinnosti zdroja v stupňoch od Bronze po Platinum. Vyšší stupeň znamená menej odpadového tepla, ale zvyčajne aj vyššiu cenu.'],
      ['Potrebujem zdroj s konektorom 12V-2x6?', 'Len ak má grafická karta 16pin napájanie. Staršie a slabšie karty používajú 8pin PCIe, ktorý majú takmer všetky zdroje.'],
    ],
  },
  case: {
    title: 'PC skriňa: porovnanie cien a rozmerov skríň',
    h1: 'PC skrine: porovnanie cien a podporovaných formátov',
    desc: 'PC skriňa: {n} počítačových skríň {low} zo slovenských obchodov. Podporované formáty dosiek, maximálna dĺžka grafiky, výška chladiča a ventilátory.',
    faq: [
      ['Akú PC skriňu vybrať?', 'Skriňa musí podporovať formát základnej dosky a zmestiť grafickú kartu aj chladič procesora. Potom už rozhoduje prúdenie vzduchu, výbava a vzhľad.'],
      ['Zmestí sa Micro-ATX doska do skrine pre ATX?', 'Áno, menšie formáty sa do väčších skríň zmestia. Opačne to neplatí.'],
      ['Aká je lepšia skriňa: so sklom, alebo so sieťkou?', 'Sieťkový predný panel (mesh) pustí viac vzduchu a diely sa chladia lepšie. Skrine so sklom vyzerajú dobre, ale chladenie býva horšie.'],
    ],
  },
  monitor: {
    title: 'Monitor: porovnanie cien herných aj kancelárskych',
    h1: 'Monitory a herné monitory: porovnanie cien',
    desc: 'Monitor k PC: {n} monitorov {low} zo slovenských obchodov. Herný monitor 144 Hz a viac, QHD a 4K, OLED, IPS a VA. Filtre podľa parametrov.',
    faq: [
      ['Aký monitor vybrať na hranie?', 'Na hranie je dobrý herný monitor s frekvenciou 144 Hz a viac a rozlíšením, ktoré zvládne grafická karta. Pre Full HD stačí lacnejšia grafika, QHD a 4K potrebujú výkonnejšiu.'],
      ['Aký je rozdiel medzi IPS, VA a OLED?', 'IPS má verné farby a široké pozorovacie uhly, VA vyšší kontrast, OLED najrýchlejšiu odozvu a dokonalú čiernu.'],
      ['Potrebujem FreeSync alebo G-Sync?', 'Nie je to nutné, ale obe technológie prispôsobujú frekvenciu monitora aktuálnemu FPS a obmedzujú trhanie obrazu. Fungujú, ak ich podporuje aj grafická karta.'],
    ],
  },
  keyboard: {
    title: 'Herná klávesnica: porovnanie cien klávesníc k PC',
    h1: 'Klávesnice a herné klávesnice: porovnanie cien',
    desc: 'Herná klávesnica k PC: {n} klávesníc {low} zo slovenských obchodov. Mechanické, bezdrôtové, TKL aj magnetické klávesnice s filtrami podľa parametrov.',
    faq: [
      ['Akú hernú klávesnicu vybrať?', 'Mechanická s dobrým spínačom a veľkosťou, ktorá ti sedí. Na malý stôl hľadaj TKL alebo menšie formáty, na prácu s číslami plnú veľkosť.'],
      ['Aký je rozdiel medzi mechanickou a membránovou klávesnicou?', 'Mechanické majú jasný bod spínania a vydržia dlhšie, membránové sú tichšie a lacnejšie.'],
      ['Je bezdrôtová klávesnica vhodná na hranie?', 'Áno, ak používa prijímač 2,4 GHz; ten má nižšie oneskorenie ako Bluetooth.'],
    ],
  },
  mouse: {
    title: 'Herná myš: porovnanie cien drôtových aj bezdrôtových',
    h1: 'Myši a herné myši: porovnanie cien',
    desc: 'Herná myš k PC: {n} myší {low} zo slovenských obchodov. Drôtové aj bezdrôtové, ľahké myši do strieľačiek, kancelárske modely a filtre podľa parametrov.',
    faq: [
      ['Aká je dobrá herná myš?', 'Taká, ktorá ti sadne do ruky: rozhoduje tvar, hmotnosť a kvalita senzora. Na strieľačky sa hodia ľahké modely pod 70 g.'],
      ['Koľko DPI má mať herná myš?', 'Väčšina hráčov hrá na 400 až 1 600 DPI. Vyššie čísla sú skôr marketing, dôležitejší je kvalitný senzor.'],
      ['Drôtová, alebo bezdrôtová myš?', 'Bezdrôtová s prijímačom 2,4 GHz má odozvu porovnateľnú s káblom. Drôtová je lacnejšia a nikdy ju nemusíš nabíjať.'],
    ],
  },
  headset: {
    title: 'Herné slúchadlá: porovnanie cien headsetov k PC',
    h1: 'Herné slúchadlá a headsety: porovnanie cien',
    desc: 'Herné slúchadlá k PC: {n} headsetov {low} zo slovenských obchodov. Drôtové aj bezdrôtové, USB aj 3,5 mm, s mikrofónom, aj pre PlayStation.',
    faq: [
      ['Aké herné slúchadlá vybrať?', 'Rozhoduje pohodlie, kvalita mikrofónu a pripojenie. Na PC sú praktické USB aj 3,5 mm, bezdrôtové s prijímačom 2,4 GHz majú nízke oneskorenie.'],
      ['Funguje PC headset na PlayStation alebo Xbox?', 'Nie každý. Bezdrôtové modely bývajú viazané na platformu, obchod pri každom uvádza, pre ktoré je určený.'],
      ['Oplatí sa priestorový zvuk 7.1?', 'Ide o softvérový efekt. V hrách pomôže s orientáciou, pre hudbu býva lepší klasický stereo zvuk.'],
    ],
  },
};
