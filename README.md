# Flertallskalkulator

[![Deploy](https://img.shields.io/github/actions/workflow/status/frederni/Flertallskalkulator/deploy.yml?label=deploy)](https://github.com/frederni/Flertallskalkulator/actions)
[![GitHub Pages](https://img.shields.io/badge/Live_Demo-GitHub_Pages-green)](https://frederni.github.io/Flertallskalkulator/)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

> -- Nettbasert flertallskalkulator for å analysere politiske konstellasjoner i norske folkevalgte organer.

Flertallskalkulator lar brukere velge politiske partier og se om deres samlede representasjon overskrider flertallskravet i ulike norske folkevalgte organer: Stortinget, Oslo bystyre og 15 bydelsutvalg i Oslo.

## Funksjoner

### Interaktiv flertallskalkulator

- Velg partier ved å klikke på *cards* for hvert parti
- Løpende oversikt over antall for/mot og antall mandater som kreves for flertall
- Konfettifeiring når flertall oppnås
- "Velg alle" / "Fjern alle"-funksjoner

### Konstellasjonsverktøy

- Generer alle mulige koalisjoner av valgte partier
- Viser kun kombinasjoner som gir flertall
- Sortert etter antall seter (synkende)
- Tilgjengelig for alle organer via URL-parameter `?council={id}`

### Navigasjon

- Kategoribasert meny: Storting og bystyre, Bydelsutvalg, Verktøy
- Responsivt: hamburgermeny på mobil, dropdown på desktop
- Alle rådslenker bruker URL-parametere

## Teknisk arkitektur

### Stack

- **Vite**: build tool med HMR (Hot Module Replacement)
- **TypeScript**: Typesikkerhet og ES-moduler
- **HTML5 / CSS3**: Semantisk markup og responsive design tokens
- **canvas-confetti**: Det viktigste 🎊

### Prosjektstruktur

```text
├── index.html                    # Landingsside
├── council.html                  # Flertallskalkulator (parameterisert via ?council=)
├── party-constellations.html     # Konstellasjonsverktøy
├── src/
│   ├── types.ts                  # Delte TypeScript-typer
│   ├── config/
│   │   ├── parties.ts            # Parti-metadata (navn, forkortelser, farger, logoer)
│   │   ├── councils.ts           # Rådskonfigurasjon (Storting, bystyre, BU)
│   │   ├── navigation.ts         # Navigasjonsstruktur
│   │   └── urlParams.ts          # Delte query-parameternavn
│   ├── utils/
│   │   ├── csvParser.ts          # CSV-parsing og -henting
│   │   ├── councilData.ts        # Datahenting og -prosessering
│   │   ├── urlState.ts           # Delt URL/query state-håndtering
│   │   ├── councilSelect.ts      # Delt rendering av råd-select med grupper
│   │   ├── dom.ts                # Delt typed DOM-oppslag (required/optional)
│   │   ├── partyState.ts         # Delt partiseleksjon/indexering (velg/fjern/summering)
│   │   └── combinations.ts       # Beregninger
│   ├── components/
│   │   ├── partyCard.ts          # Parti-cards
│   │   ├── actionButtons.ts      # Velg alle / Fjern alle-knapper
│   │   ├── navigation.ts         # Menyrendering og -interaktivitet
│   │   └── confetti.ts           # 🎉
│   ├── pages/
│   │   ├── index.ts              # Landingsside
│   │   ├── council.ts            # Flertallskalkulator
│   │   └── constellations.ts     # Konstellasjonsverktøy
│   └── styles/
│       ├── tokens.css            # Design tokens (farger, spacing)
│       ├── base.css              # Globale stiler og partikort
│       ├── navigation.css        # Navigasjonsstiler
│       ├── council.css           # Kalkulatorsidestiler
│       ├── constellations.css    # Konstellasjonsstiler
│       └── home.css              # Landingssidestiler
├── public/
│   ├── data/*.csv                # Antall mandater per parti og organ
│   └── images/parties/*.png      # Partilogoer
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Utvikling

### Kom i gang

```bash
# Install dependencies
npm install

# Start the development server with HMR
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview

# Run TypeScript type checking
npm run typecheck
```

### Legge til et nytt råd

1. Legg til rådskonfigurasjon i `src/config/councils.ts`
2. Opprett CSV-fil i `public/data/` med kolonner `party,seats`

Navigasjon, rådvelger i konstellasjonssiden og bydelslenker på forsiden genereres automatisk fra `councils.ts`.

### Dataformat

Alle CSV-filer bruker samme format: `party,seats` (partinavn og antall mandater).

CSV valideres ved innlasting:

- `party` må være utfylt
- `seats` må være et ikke-negativt heltall
- partinavn må være unike innen én fil

Ugyldige CSV-filer feiler med tydelig feilmelding i konsollen i stedet for stille fallback.

### URL state

Delingstilstand (`parties`, `minimal`, `size`, `districtModal`, `district`) håndteres via felles util i `src/utils/urlState.ts`.

### Styling og DRY

- Komponenter bruker i hovedsak CSS-klasser + CSS-variabler (i stedet for mange inline style-mutasjoner i TypeScript).
- Felles styling for parti-elementer ligger i `src/styles/base.css` (`party-chip`, `party-tag`, `party-initials-small`, etc.).
- Ukjente token-referanser er ryddet slik at forsiden bruker eksisterende design tokens (`--color-bg-main`).
- Felles sidekrom (header, hamburger-ikon, mobilmeny og overlay) rendres sentralt i `src/components/navigation.ts`.
- Felles head-metadata (CSP + Font Awesome) injiseres sentralt i `vite.config.ts` via HTML-transform, i stedet for duplisering i hver HTML-visning.
- Side-spesifikke `<title>`-verdier settes også sentralt i `vite.config.ts` (`PAGE_TITLES`), slik at tittelendringer gjøres ett sted.

**Merk:** Antall mandater per parti er manuelt hentet fra valgresultatene i hhv. 2023 for lokalvalget og 2025 for Stortingsvalget. Er noen tall feil? ***Ta gjerne kontakt, eller opprett et issue / en PR.***

## Deployment

Prosjektet deployes automatisk til GitHub Pages via GitHub Actions ved push til `main`-branch. Se `.github/workflows/deploy.yml`.

## Lisens

Basert på en fork av [Thomaxelsen's Flertallskalkulator](https://github.com/Thomaxelsen/Flertallskalkulator).
