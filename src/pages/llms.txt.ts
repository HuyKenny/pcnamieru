// llms.txt: short machine-readable description of the site for AI assistants (llmstxt.org format). Generated from SITE and real routes.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { CATEGORIES } from '@/lib/catalog/categories';
import { SITE } from '@/lib/site';

export const GET: APIRoute = async () => {
  const u = (p: string) => `${SITE.url}${p}`;
  const guides = (await getCollection('poradna')).sort((a, b) => b.data.updated.localeCompare(a.data.updated)).slice(0, 12);
  const body = `# ${SITE.name} (${SITE.domain})

> ${SITE.description} Slovenský konfigurátor PC (PC na mieru) a porovnávač cien počítačových komponentov. Ceny a parametre pochádzajú z feedov obchodov, kompatibilitu kontrolujú pevné pravidlá, nie odhad. Web je nezávislý, zarába z partnerských odkazov (provízia neovplyvňuje poradie ponúk). Česká verzia: https://slozpc.cz

## Hlavné sekcie

- [Konfigurátor PC](${u('/konfigurator/')}): sprievodca podľa účelu a rozpočtu, voľný a expertný konfigurátor s kontrolou kompatibility
- [Hotové zostavy](${u('/zostavy/')}): PC zostavy podľa rozpočtu a účelu s nameranými FPS
- [PC komponenty](${u('/komponenty/')}): porovnanie cien v slovenských obchodoch
- [Grafické karty: rebríček](${u('/najlepsie-graficke-karty/')}): cena za FPS
- [História cien](${u('/historia-cien/')}): skutočne zaznamenaný vývoj cien
- [Poradňa](${u('/poradna/')}) a [Slovník pojmov](${u('/slovnik/')})
- [Nástroje](${u('/nastroje/')}): kalkulačka zdroja a spotreby

## Kategórie komponentov

${CATEGORIES.map((c) => `- [${c.name}](${u(`/komponenty/${c.slug}/`)})`).join('\n')}

## Metodika a zdroje

- [Kontrola kompatibility](${u('/metodika-kompatibility/')}): pravidlá a stavy výsledku
- [Ako porovnávame ceny](${u('/metodika-cien/')})
- [Metodika FPS](${u('/metodika-fps/')})
- [Zdroje dát](${u('/zdroje-dat/')}) a [aktuálnosť cien](${u('/aktualnost-cien/')})
- [Affiliate spolupráca](${u('/affiliate/')})

## Najnovšie články

${guides.map((g) => `- [${g.data.title}](${u(`/poradna/${g.id}/`)})`).join('\n')}

## Kontakt

- ${SITE.email}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
