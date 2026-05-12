/**
 * TypeScript-typer for Tenor testdatasøk-respons.
 *
 * Disse typene er utledet fra faktisk eksportert kildedata fra
 * Tenor testdatasøk (https://www.skatteetaten.no/skjema/testdata/).
 *
 * Vi modellerer kun feltene vi faktisk trenger for å bygge
 * aksjonær-scenarier. Tenor returnerer betydelig flere felter,
 * men de er ikke relevante for dette prosjektet.
 */

import { z } from 'zod';

// ---------- Person fra Folkeregisteret ----------

export const TenorPersonSchema = z.object({
  id: z.string(),
  visningnavn: z.string(),
  fornavn: z.string(),
  etternavn: z.string(),
  foedselsdato: z.string(),
  kjoenn: z.enum(['mann', 'kvinne']),
  personstatus: z.string(),
  foedeland: z.string(),
  statsborgerskap: z.array(z.string()),
  sivilstand: z.string(),
  bostedsadresse: z.string().optional(),
  kommunenr: z.string().optional(),
  partnerFnr: z.string().optional(),
  morFnr: z.array(z.string()).optional(),
  farFnr: z.array(z.string()).optional(),
  barnFnr: z.array(z.string()).optional(),
  antallBarn: z.number().optional(),
});

export type TenorPerson = z.infer<typeof TenorPersonSchema>;

// ---------- Virksomhet fra Enhetsregisteret ----------

export const TenorVirksomhetSchema = z.object({
  organisasjonsnummer: z.string(),
  navn: z.string(),
  organisasjonsform: z.object({
    kode: z.string(),
    beskrivelse: z.string(),
  }),
  stiftelsesdato: z.string().optional(),
  registreringsdatoEnhetsregisteret: z.string().optional(),
  forretningsadresse: z
    .object({
      land: z.string().optional(),
      kommune: z.string().optional(),
      poststed: z.string().optional(),
    })
    .optional(),
  kapital: z
    .object({
      type: z.string(),
      belop: z.number(),
      antallAksjer: z.number().optional(),
    })
    .optional(),
  dagligLeder: z.string().optional(),
  styreleder: z.string().optional(),
  styremedlemmer: z.array(z.string()).optional(),
  antallAnsatte: z.number().optional(),
  naeringBeskrivelse: z.array(z.string()).optional(),
  harUnderenheter: z.array(z.string()).optional(),
});

export type TenorVirksomhet = z.infer<typeof TenorVirksomhetSchema>;

// ---------- Tenor-respons (toppnivå fra søkedata-eksport) ----------

/**
 * Strukturen fra Tenor sin "Last ned søkedata" på en person.
 * Inneholder hovedpersonen pluss relaterte personer og virksomheter
 * under tenorRelasjoner.
 */
export const TenorSoekeresultatSchema = TenorPersonSchema.extend({
  tenorRelasjoner: z
    .object({
      'brreg-er-fr': z.array(z.unknown()).optional(),
      freg: z.array(z.unknown()).optional(),
    })
    .optional(),
});

export type TenorSoekeresultat = z.infer<typeof TenorSoekeresultatSchema>;
