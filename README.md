# Flertallskalkulator

Nettbasert flertallskalkulator for å analysere politiske konstellasjoner i norske folkevalgte organer.

## Oversikt

Flertallskalkulator lar brukere velge politiske partier og se om deres samlede representasjon overskrider flertallskravet i ulike norske folkevalgte organer: Stortinget, Oslo bystyre og 15 bydelsutvalg i Oslo.

## Funksjoner

### Flertallskalkulator

- Velg partier ved å klikke på partikort
- Se sanntidsberegning av seter for/mot og flertallskrav
- Visuell fremdriftslinje som viser andel seter
- Konfettifeiring når flertall oppnås
- «Velg alle» / «Fjern alle» for rask manipulering

### Konstellasjonsverktøy

- Generer alle mulige koalisjoner av valgte partier
- Viser kun kombinasjoner som gir flertall
- Sortert etter antall seter (synkende)
- Tilgjengelig for alle råd via URL-parameter `?council={id}`

### Navigasjon

- Kategoribasert meny: Storting og bystyre, Bydelsutvalg, Verktøy
- Responsivt: hamburgermeny på mobil, dropdown på desktop
- Alle rådslenker bruker URL-parametere

## Teknisk arkitektur

### Stack

- **Vite** — Byggeverktøy med HMR (Hot Module Replacement)
- **TypeScript** — Typesikkerhet og ES-moduler
- **HTML5 / CSS3** — Semantisk markup og responsive design tokens
- **canvas-confetti** — Festlig konfettianimasjon

### Prosjektstruktur

```text
├── index.html                    # Landingsside med meny
├── council.html                  # Flertallskalkulator (parameterisert via ?council=)
├── party-constellations.html     # Konstellasjonsverktøy
├── src/
│   ├── types.ts                  # Delte TypeScript-typer
│   ├── config/
│   │   ├── parties.ts            # Partimetadata (navn, forkortelser, farger, logoer)
│   │   ├── councils.ts           # Rådskonfigurasjon (17 råd)
│   │   └── navigation.ts         # Navigasjonsstruktur
│   ├── utils/
│   │   ├── csvParser.ts          # CSV-parsing og -henting
│   │   ├── councilData.ts        # Datahenting og -prosessering
│   │   └── combinations.ts       # Kombinatorisk algoritme
│   ├── components/
│   │   ├── partyCard.ts          # Partikort, -chips og -tags
│   │   ├── actionButtons.ts      # Velg alle / Fjern alle-knapper
│   │   ├── navigation.ts         # Menyrendering og -interaktivitet
│   │   └── confetti.ts           # Konfettifeiring
│   ├── pages/
│   │   ├── index.ts              # Landingsside
│   │   ├── council.ts            # Flertallskalkulator-logikk
│   │   └── constellations.ts     # Konstellasjonsverktøy-logikk
│   └── styles/
│       ├── tokens.css            # Design tokens (farger, spacing)
│       ├── base.css              # Globale stiler og partikort
│       ├── navigation.css        # Navigasjonsstiler
│       ├── council.css           # Kalkulatorsidestiler
│       ├── constellations.css    # Konstellasjonsstiler
│       └── home.css              # Landingssidestiler
├── public/
│   ├── data/*.csv                # Rådsdata (parti, seter)
│   └── images/parties/*.png      # Partilogoer
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Utvikling

### Kom i gang

```bash
npm install        # Installer avhengigheter
npm run dev        # Start utviklingsserver med HMR
npm run build      # Bygg for produksjon
npm run preview    # Forhåndsvis produksjonsbygg
npm run typecheck  # Kjør TypeScript-typekontroll
```

### Legge til et nytt råd

1. Legg til rådskonfigurasjon i `src/config/councils.ts`
2. Opprett CSV-fil i `public/data/` med kolonner `party,seats`
3. Legg til navigasjonslenke i `src/config/navigation.ts`

### Dataformat

CSV-filer bruker to mulige kolonneformat:

- **Stortinget og bydelsutvalg**: `party,seats`
- **Oslo bystyre**: `party,members`

Parseren håndterer begge format automatisk.

## Deployment

Prosjektet deployes automatisk til GitHub Pages via GitHub Actions ved push til `main`-grenen. Se `.github/workflows/deploy.yml`.

## Grafisk profil

Nettstedet følger SVs grafiske profil med en 6-fargepalett:

- Mørk rød `#440C1A`, Rød `#EB4040` (rødt univers)
- Mørk grønn `#253325`, Grønn `#539760` (grønt univers)
- Krem `#F2EBDD`, Lys grå `#EFEFEF` (bakgrunner)

## Lisens

Basert på en fork av [Thomaxelsen's Flertallskalkulator](https://github.com/Thomaxelsen/Flertallskalkulator).
