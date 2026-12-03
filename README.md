# koers — student dashboard

Eindopdracht Interaction Design (MCT, Howest). Een dashboard voor een student met een geïndividualiseerd traject: Yasmine zit in semester 3 (2MCT-A) en herneemt Computer Networks met een eerstejaarsgroep (1MCT-C). Het dashboard beantwoordt in vijf seconden drie vragen:

1. **Waar moet ik vandaag zijn, en botst er iets?** → *Vandaag*
2. **Welke deadline komt eerst?** → *Deadlines*
3. **Lig ik op schema voor mijn studiepunten?** → *Studiepunten*

Gebouwd met React + Vite, met mock data. Design in Figma (zie het `.fig`-bestand).

## Opstarten

Vereist: Node.js 20.19 of nieuwer (voor Vite 8).

```bash
npm install        # pakketten installeren
npm run dev        # dev server op http://localhost:5173
npm run build      # productieversie in dist/
npm run tokens     # design tokens opnieuw genereren (zie "Design tokens")
```

De demo staat op een vast moment: **woensdag 2 december 2026, 13:10** (`NOW` in [src/data/mock.js](src/data/mock.js)), zodat de volgende les, de overlap en de deadlines altijd hetzelfde tonen.

## Projectstructuur

```
src/
  data/mock.js         alle mock data (vakken, rooster, taken, berichten, studiepunten)
  styles/tokens.css    design tokens als CSS variables (gegenereerd)
  styles/base.css      reset, focus, reduced motion, hulpklassen
  styles/shared.css    knoppen, badges, jaartags
  components/          één component per sectie, elk met een eigen .css
  lib/                 datums, rooster-logica, view transition helper
  i18n.jsx             Nederlandse en Engelse teksten
tools/palette.mjs      kleurenpalet (oklch) + contrastcontrole + tokens.css
```

## De 2 interacties

### 1. Een taak afvinken (Deadlines)
Bestanden: [Deadlines.jsx](src/components/Deadlines.jsx), [Deadlines.css](src/components/Deadlines.css)

1. Klik of Spatie op de checkbox: het vakje wordt inkt, het **vinkje tekent zich** (`stroke-dashoffset` van 1 naar 0) en een **lijn groeit door de titel** (een `linear-gradient` waarvan de breedte van 0% naar 100% gaat). De badge wordt "Ingediend" en de teller zakt ("4 open").
2. Na 700 ms **schuift de rij naar "Afgewerkt"** en schuiven de andere rijen omhoog, met een view transition.
3. "Afgewerkt" is een native `<details>`. Uitvinken zet de taak terug.

Schermlezers horen via een `aria-live`-regio "Labo 4 · subnetting afgewerkt".

### 2. Een vakkaart uitklappen (Mijn vakken)
Bestanden: [Courses.jsx](src/components/Courses.jsx), [Courses.css](src/components/Courses.css)

Klik (of Enter/Spatie) op een vakkaart: de kaart **klapt open over twee kolommen** en toont lesmomenten, evaluatie en de deadlines van dat vak. De andere kaarten **schuiven opzij**, en een latere kaart vult de lege plek (`grid-auto-flow: dense`). Nog eens klikken of Escape klapt de kaart dicht; de focus blijft op de kaart.

De vaknaam is een `<button>` met `aria-expanded` en `aria-controls`; een `::after` maakt de hele kaart klikbaar.

## De 2 nieuwe CSS features

### 1. Container queries
Elke kaart is een container (`container: card / inline-size` in [Card.css](src/components/Card.css)). Componenten passen zich aan **de breedte van hun eigen kaart** aan, niet aan het scherm:

- **Vandaag** ([Today.css](src/components/Today.css)): in een smalle kaart worden de afgelopen lessen samengevat in één regel ("Eerder vandaag: …").
- **Deadlines** ([Deadlines.css](src/components/Deadlines.css)): in een smalle kaart verdwijnt de badge "Te doen" (de lege checkbox zegt het al) en blijft de jaartag enkel voor jaar 1.
- **Studiepunten** ([Credits.css](src/components/Credits.css)): met genoeg ruimte staat de legende naast de ring in plaats van eronder.
- **Drukte per week** ([Workload.css](src/components/Workload.css)): in een smalle kaart toont de heatmap de laatste 8 weken in plaats van 13, zodat de labels leesbaar blijven.

### 2. `:has()`
- **Jaarfilter zonder JavaScript** ([Deadlines.css](src/components/Deadlines.css)): `.deadlines:has(#year-1:checked) .task:not([data-year='1'])` verbergt de taken van het andere jaar. Ook de lege staat ("Geen open taken voor dit jaar") werkt met `:has()`.
- **Afgevinkte rij** ([Deadlines.css](src/components/Deadlines.css)): `.task:has(.task__input:checked)` stuurt de checkbox, het vinkje en de doorhaling aan vanuit de echte checkbox.
- **Thema-schakelaar zonder JavaScript** ([Settings.css](src/components/Settings.css)): `:root:has(#theme-dark:checked) { color-scheme: dark }`. Alle tokens gebruiken `light-dark()` en volgen mee.
- **Focusring rond de hele vakkaart** ([Courses.css](src/components/Courses.css)): `.course:has(.course__toggle:focus-visible)`.

## View transition

[src/lib/viewTransition.js](src/lib/viewTransition.js) start een same-page view transition met `document.startViewTransition()`. Gebruikt op twee plaatsen:

- **Taak naar "Afgewerkt"**: elke taakrij heeft een eigen `view-transition-name`, dus de browser animeert de rij naar haar nieuwe plaats en de andere rijen schuiven mee.
- **Vakkaart open/dicht**: elke kaart heeft een eigen `view-transition-name` en een gedeelde `view-transition-class: course`. Met `::view-transition-old(.course)` / `::view-transition-new(.course)` wordt de snapshot niet uitgerekt tijdens het groeien (`object-fit: none`).

Zonder ondersteuning of met "beperk beweging" aan verandert de layout meteen, zonder animatie.

## Ook gebruikt (niet als de 2 features geteld)

- **oklch**: alle base tokens staan in oklch, perceptueel gelijkmatige stappen.
- **`light-dark()`**: elk design token kiest zijn waarde per thema.
- **Subgrid**: de vakkaarten delen de rijen van het grid, zodat docent, lesmoment en voortgang over de kaarten heen uitlijnen.
- **Cascade layers** (`@layer reset, tokens, base, layout, components, utilities`).
- **Scroll snapping**: de vakkaarten op mobiel.
- **`@starting-style`**: de ring tekent zich bij het laden; het instellingenpaneel fade in.
- **Popover** (`popover` + `popovertarget`): het instellingenpaneel, zonder JavaScript.
- **Media query ranges**: `(40rem <= width < 64rem)`.
- **`reading-flow: grid-rows`**: de focusvolgorde volgt de zichtbare volgorde van het vakkengrid (waar ondersteund).

## Design tokens (2 lagen, zoals in Figma)

[tools/palette.mjs](tools/palette.mjs) genereert het kleurenpalet in oklch, controleert 35 kleurcombinaties op WCAG AA in beide thema's en schrijft [src/styles/tokens.css](src/styles/tokens.css):

- **Base tokens** (`--base-amber-300`, `--base-grey-50`, …): de ruwe kleuren.
- **Design tokens** (`--color-bg-surface`, `--color-text-subtle`, …): verwijzen naar een base token per thema, met `light-dark()`.
- Plus spacing, radius, typografie (modular scale 1.125, in rem), motion en elevation.

De namen zijn dezelfde als de *code syntax* van de Figma-variabelen. Het thema volgt de instelling van het besturingssysteem (`color-scheme: light dark`).

## Toegankelijkheid

- Semantische HTML: `nav`, `main`, één `h1`, `h2` per kaart, lijsten als lijsten, `<time>` met `datetime`.
- Volledig bedienbaar met het toetsenbord, met een skip link en een zichtbare focusring (2 px, 2 px afstand). Als een afgevinkte taak naar "Afgewerkt" verhuist, gaat de focus naar de volgende taak, zodat je je plaats niet verliest.
- Getest met axe-core (0 fouten in licht en donker, desktop en mobiel), met enkel het toetsenbord, op 320 px breed en op 200% zoom (geen horizontaal scrollen).
- `aria-current="page"` op het actieve navigatie-item, `aria-expanded` op de vakkaarten, `aria-live` voor de teller en de meldingen.
- Grafieken hebben een tekstalternatief: de ring een `aria-label` met alle waarden, de heatmap een verborgen tabel.
- Status nooit enkel met kleur: elke badge heeft een icoon en tekst.
- Tekst en spacing in rem, zodat de lettergrootte van de gebruiker gerespecteerd wordt.
- `prefers-reduced-motion` schakelt alle animaties en view transitions uit.

## Afwijkingen van het design

- **Instellingenpaneel (nieuw)**: "Instellingen" en "Profiel" openen een popover met een themakeuze (Systeem / Licht / Donker). Dit staat niet in Figma.
- **Tweetalig**: de site is Nederlands en Engels, voor internationale studenten. Het Figma-design is enkel in het Nederlands.
- **Kaartacties**: links naar pagina's die niet bestaan ("Volledig rooster", "Alles bekijken", "Alle", "Alle vakken") zijn weggelaten. In de plaats staan de teller "5 open" (Deadlines) en "6 vakken · 36 SP" (Mijn vakken).
- **Volgorde op mobiel**: *Mijn vakken* staat onderaan in plaats van na *Studiepunten*. Zo blijft de tabvolgorde gelijk aan de zichtbare volgorde.
- **Taalkeuze op mobiel**: een icoonknop naast de zoekbalk (de Figma-mobielversie toont geen taalkeuze).
- **Vakkaart**: een chevron naast de vaknaam laat zien dat de kaart open kan; dichtklappen gaat via dezelfde knop of Escape, niet via een ✕. De deadlines in de open kaart zijn een tekstlijst; afvinken gebeurt in *Deadlines*.
- **Extra taak**: "Opdracht 3 · Azure Functions" (Cloud & AI Services) staat in de mock data.

## Credits

- Iconen: [Tabler Icons](https://tabler.io/icons) (MIT-licentie).
- Lettertype: [Onest](https://fonts.google.com/specimen/Onest) (SIL Open Font License), lokaal meegeleverd via `@fontsource-variable/onest`.
- Inspiratie: Throughline — Daily Schedule (Filllo), Student Planner & Focus App (Xmethod), Dashboard Bento (Dstudio), alle drie op Dribbble.
