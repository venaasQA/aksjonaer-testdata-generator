# Scenario-oversikt

Verktøyet kan generere flere typer aksjonær-scenarier basert på samme
Tenor-eksport. Hvert scenario har en klar bruksområde og treffer
ulike kant-tilfeller i skatteberegning.

## Implementert i v0.1

### `enkel-eier`

Én person eier 100% av ett aksjeselskap.

**Bruksområde:** Baseline-test for grunnleggende aksjonær-flyt.
Verifiserer at "happy path" fungerer før mer komplekse scenarier testes.

**Risikoomraader:** grunnleggende-eierskap

### `ektefelle-overforing`

Aksjer fordelt 50/50 mellom ektefeller. Modellerer en situasjon
der halvparten av eierskapet er overført til ektefelle.

**Bruksområde:** Tester regler om overføring mellom nærstående
(sktl. § 9-2) og kontinuitetsprinsippet.

**Risikoomraader:** ektefelle-overforing, verdsettelse, kontinuitetsprinsippet

### `familieselskap`

Et selskap eid av hovedperson sammen med ektefelle og opp til to
myndige slektninger fra Tenor-eksporten.

**Bruksområde:** Tester håndtering av interessefellesskap og
fordeling av utbytte mellom nærstående aksjonærer.

**Risikoomraader:** interessefellesskap, gaver-mellom-naerstaaende, utbyttefordeling

## Planlagt for senere versjoner

### `holdingstruktur`

Person eier et holding-AS som igjen eier ett eller flere drifts-AS.
Tester fritaksmetoden og gjennomskjæringsregler.

### `utenlandsk-aksjonaer`

Person bosatt i utlandet eier andel i norsk AS.
Tester kildeskatt på utbytte og skatteavtaler.

### `aksjeklasser`

Selskap med både A- og B-aksjer som har ulike stemme- og utbytterett.
Tester håndtering av differensierte rettigheter.

## Hvordan legge til nytt scenario

1. Lag ny fil under `src/scenarios/`, f.eks. `holdingstruktur.ts`
2. Eksporter en funksjon `lagHoldingstrukturScenario(data: LastetTenorData)`
   som returnerer `AksjonaerScenario | null`
3. Registrer scenariet i `src/cli.ts` i `generatorer`-objektet
4. Legg til scenario-type i `ScenarioType`-union i `src/types/scenario.ts`
5. Skriv unit-test i `tests/scenarios.test.ts`
