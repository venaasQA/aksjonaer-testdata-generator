# Tenor-integrasjon

## Hva er Tenor?

[Tenor testdatasøk](https://www.skatteetaten.no/skjema/testdata/) er
Skatteetatens søkeløsning for syntetiske testdata. Løsningen forvaltes
av Skatteetaten og inneholder testpersoner og testvirksomheter fra
flere offentlige etater (Folkeregisteret, Enhetsregisteret,
Foretaksregisteret, m.fl.).

Tenor har to grensesnitt:

1. **Web-grensesnitt** — åpent via ID-porten for alle som har behov
   for testdata. Lar deg søke, inspisere og eksportere data manuelt.
2. **Søke-API** — krever Maskinporten-integrasjon og at virksomheten
   sender e-post til Tenor@skatteetaten.no for å få tildelt scope.

## Hvordan dette prosjektet bruker Tenor

I denne første versjonen brukes **web-grensesnittet** som datakilde:

1. Logg inn på Tenor med BankID
2. Søk etter personer/virksomheter med ønskede egenskaper
3. Trykk "Last ned søkedata" på den enkelte person
4. Lagre JSON-filen i `tests/fixtures/` eller en annen mappe

Verktøyet leser disse JSON-filene direkte og bygger scenarier
fra innholdet. Strukturen i `src/tenor/loader.ts` er bevisst
isolert slik at den enkelt kan byttes ut med en API-klient
når Maskinporten-tilgang er tilgjengelig.

## Plan for API-integrasjon

Når virksomheten har fått tilgang til Tenor sitt søke-API,
kan integrasjonen utvides slik:

```typescript
// Fremtidig: src/tenor/api-klient.ts
export class TenorApiKlient {
  constructor(private maskinportenToken: string) {}

  async soek(kql: string): Promise<TenorEksport[]> {
    // KQL-basert søk mot api-test.sits.no
  }
}
```

Resten av koden i `src/scenarios/` og `src/output/` trenger
ingen endringer — den jobber kun mot vårt egendefinerte
domeneformat (`Person`, `Selskap`, `AksjonaerScenario`).

## Hva dette signaliserer

At verktøyet er bygget mot et reelt offentlig API-økosystem
viser at man har satt seg inn i:

- Tilgangsmodellen i offentlig sektor (Maskinporten, ID-porten)
- Forskjellen mellom syntetiske og anonymiserte testdata
- Hvordan testdata-livssyklus håndteres i et integrasjonstest-perspektiv
- At "Tenor er levende" og data kan endre seg mellom kjøringer
