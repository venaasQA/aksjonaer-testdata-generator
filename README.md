# Aksjonærtestdata generator

> Lager aksjonærscenarier fra syntetiske data i
> [Tenor testdatasøk](https://www.skatteetaten.no/skjema/testdata/), til bruk
> når du tester hele aksjonærbeskatningsløpet.

[![CI](https://github.com/venaasQA/aksjonaer-testdata-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/venaasQA/aksjonaer-testdata-generator/actions/workflows/ci.yml)

## Hvorfor

Aksjonærbeskatning trenger testdata med tråder på tvers: eierskap i AS,
ektefeller, holdings over flere ledd, utbytte. Å bygge det for hånd tar
lang tid og blir fort feil.

Tenor fra Skatteetaten gir mange syntetiske personer og virksomheter, men
det er råmateriale. Du må fortsatt sette sammen eierstrukturer som faktisk
ligner det du vil teste. Her plukker verktøyet ut det som trengs og bygger
ferdige scenarier du kan lagre som JSON.

## Hva det gjør

Leser én eller flere Tenor eksporter, henter ut hovedperson, familie og
virksomheter, bygger eierstrukturer etter valgt scenario og skriver JSON du
kan mate rett inn i testene dine.

## Eksempel

Med to Tenor eksporter som input:

```bash
$ npm run generer-eksempler

Leser Tenor-eksporter fra tests/fixtures...
Fant 2 Tenor-eksport(er).
✓ Skrev examples/output-eksempler/enkel-eier-08888797336.json
✓ Skrev examples/output-eksempler/ektefelle-overforing-08888797336.json
✓ Skrev examples/output-eksempler/familieselskap-08888797336.json
✓ Skrev examples/output-eksempler/enkel-eier-25927898821.json
✓ Skrev examples/output-eksempler/ektefelle-overforing-25927898821.json
✓ Skrev examples/output-eksempler/familieselskap-25927898821.json

Ferdig. Skrev 6 scenario-fil(er).
```

Se [examples/output-eksempler/](./examples/output-eksempler/) for hele filene.

## Kom i gang

### Forutsetninger

* Node.js 20 eller nyere
* Tenor eksporter som JSON (fra [Tenor testdatasøk](https://www.skatteetaten.no/skjema/testdata/),
  knappen «Last ned søkedata» på personkortet)

### Installasjon

```bash
git clone https://github.com/venaasQA/aksjonaer-testdata-generator.git
cd aksjonaer-testdata-generator
npm install
```

### Bruk

Ett scenario:

```bash
npm run dev -- --input tenor-eksporter --output ut --type ektefelle-overforing
```

Alle scenarier for alle eksporter:

```bash
npm run dev -- --input tenor-eksporter --output ut --all
```

## Scenarier

| Type | Beskrivelse | Risiko |
|---|---|---|
| `enkel-eier` | Én person eier 100% av ett AS | Lav |
| `ektefelle-overforing` | 50/50 mellom ektefeller | Høy |
| `familieselskap` | AS eid av flere i samme familie | Middels |

Mer detaljer og planlagte utvidelser i [docs/scenarier.md](./docs/scenarier.md).

## Dokumentasjon

* [Teststrategi](./docs/teststrategi.md): hvor dette hører hjemme i
  testpyramiden og risikobasert testing
* [Tenor integrasjon](./docs/tenor-integrasjon.md): hvordan Tenor brukes i
  koden og hva som skal til for API via Maskinporten
* [Scenarier](./docs/scenarier.md): gjennomgang av hvert scenario

## Utvikling

```bash
npm test           # kjør testene én gang
npm run test:watch # watch
npm run typecheck  # TypeScript uten bygg
npm run lint       # eslint
npm run build      # bygg til dist/
```

## Begrensninger

v0.1 med bevisste forenklinger. Se
[Begrensninger og åpne spørsmål](./docs/teststrategi.md#6-begrensninger-og-åpne-spørsmål)
i teststrategien.

## Lisens

MIT
