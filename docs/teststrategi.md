# Teststrategi

Dette dokumentet beskriver teststrategien for aksjonær-testdata-generatoren,
og argumenterer for hvilken rolle verktøyet spiller i en større test-pyramide
for et aksjonærbeskatnings-system.

## 1. Kontekst og motivasjon

Et aksjonærbeskatnings-system må håndtere et stort spenn av eierstrukturer:
fra enkle personlig eide aksjeselskaper til komplekse holdingstrukturer
på tvers av ektefeller, myndige barn og utenlandske aksjonærer.
Kvaliteten på testdataene har direkte påvirkning på hvor godt testene
fanger opp regelbrudd og avvik i skatteberegning.

To utfordringer gjør testdata-arbeidet spesielt vanskelig:

1. **GDPR og personvern** gjør at testing ikke kan baseres på produksjonsdata.
   All test må kjøres på syntetiske eller anonymiserte data.
2. **Relasjonell kompleksitet** gjør at det ikke holder å generere
   isolerte personer eller selskaper. En realistisk test krever
   konsistente relasjoner mellom flere personer og virksomheter samtidig.

Dette verktøyet adresserer punkt 2 ved å bygge ovenpå Skatteetatens
egen Tenor-løsning, som adresserer punkt 1.

## 2. Hvor passer verktøyet i test-pyramiden?

```
            ┌─────────────┐
            │   E2E /     │   ← Verktøyet brukes her
            │ Integrasjon │
            ├─────────────┤
            │ Komponent-  │
            │  test       │
            ├─────────────┤
            │ Enhetstest  │   ← Bruk stubber / Faker, ikke dette verktøyet
            └─────────────┘
```

Verktøyet er **eksplisitt designet for integrasjons- og E2E-nivå**.
På enhetstest-nivå anbefales det fortsatt å stubbe og mocke,
i tråd med Tenors egne retningslinjer. Å bruke ekte Tenor-data på
enhetstester gir treg, skjør og dårlig isolert test.

## 3. Risikobasert tilnærming

Verktøyet genererer scenarier prioritert etter skattemessig risiko.
Risikovurderingene er gjort med tanke på hvilke områder som
historisk har gitt flest avvik i skatteoppgjør og hvor regelverket
har flest unntak.

| Scenario | Risiko | Begrunnelse |
|---|---|---|
| Enkel eier (100%) | Lav | Grunnleggende flyt, fungerer som baseline |
| Familieselskap | Middels | Interessefellesskap, gaver mellom nærstående |
| Ektefelle-overføring | Høy | Særskilte regler i sktl. § 9-2, verdsettelse ved overføring |
| Holdingstruktur (planlagt) | Høy | Fritaksmetoden, gjennomskjæring |
| Utenlandsk aksjonær (planlagt) | Høy | Kildeskatt, skatteavtaler |

Scenarier merket "planlagt" er ikke implementert i denne første versjonen,
men strukturen er forberedt for utvidelse.

## 4. Testdata-livssyklus

Tenor-data er "levende" — de oppdateres jevnlig av Skatteetaten,
og en spesifikk testperson eller -virksomhet kan endre tilstand mellom
testkjøringer (f.eks. dersom rollen som daglig leder endres).
Det betyr at testene må enten:

- **Tåle variasjon** i den underliggende dataen (foretrukket for E2E)
- **Snapshotte** Tenor-data på et gitt tidspunkt og bruke det konsistent
  (foretrukket for regresjon)

Verktøyet er kompatibelt med begge tilnærminger: man kan kjøre det
mot ferske Tenor-eksporter før hver testkjøring, eller mot en arkivert
mappe med snapshots.

## 5. Bruk i CI/CD

Tenkt flyt for en E2E-test-pipeline:

```
1. Manuell oppdatering av Tenor-eksporter (ukentlig eller månedlig)
   └─ Legges i tenor-eksporter/ i versjonskontroll eller artifact storage
2. CI henter eksportene og kjører verktøyet
   └─ npm run generer-eksempler
3. Generert scenario-JSON brukes som input til E2E-suiten
4. Testresultater rapporteres med referanse til scenario-type
```

Når Maskinporten-tilgang er på plass, kan steg 1 automatiseres.

## 6. Begrensninger og åpne spørsmål

Verktøyet er bevisst holdt enkelt i denne første versjonen, og har
flere begrensninger som bør adresseres i en produksjonsversjon:

- **Ingen API-integrasjon mot Tenor.** Eksporter må hentes manuelt
  via web-grensesnittet. Dette er ikke en arkitekturbegrensning —
  se [tenor-integrasjon.md](./tenor-integrasjon.md) for hvordan
  API-integrasjon kan kobles på.
- **Antall aksjer i Tenor er ofte 1.** Mange testvirksomheter har
  én "samleaksje" registrert, som ikke kan fordeles realistisk mellom
  flere aksjonærer. Verktøyet faller tilbake til en konstruert
  fordeling i disse tilfellene.
- **Ingen valideringer mot forretningsregler.** Verktøyet sjekker ikke
  om generert eierstruktur er gyldig etter aksjeloven (f.eks. at
  total eierandel summerer til 100%, eller at aksjekapitalen er over
  minimumskravet). Validering bør implementeres som et neste steg.
- **Statisk antagelse om utbytte og transaksjoner.** Generatoren
  produserer kun snapshots av eierstruktur, ikke transaksjonshistorikk.
  Dette er en bevisst forenkling for første versjon.

## 7. Hvordan verktøyet videreutvikles

Naturlige neste steg:

1. Legg til holdingstruktur-scenario (en person eier holding-AS
   som igjen eier drifts-AS)
2. Legg til utenlandsk aksjonær (krever Tenor-data med utenlandsk adresse)
3. Implementer Cucumber-binding så scenarier kan refereres direkte
   fra feature-filer
4. Maskinporten-integrasjon mot Tenors søke-API
5. Validering av eierstruktur mot aksjelovens minimumskrav
