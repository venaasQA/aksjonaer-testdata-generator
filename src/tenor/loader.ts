/**
 * Leser Tenor-eksporter (JSON-filer fra "Last ned søkedata")
 * og pakker ut hovedperson, relaterte personer og virksomheter.
 *
 * Tenor sin eksport har en interessant struktur: hovedpersonen
 * ligger på toppnivå, mens relaterte personer/virksomheter ligger
 * under "tenorRelasjoner". Selve detaljene om virksomheter ligger
 * stringifisert under "tenorMetadata.kildedata" - vi parser dette
 * for å få full struktur.
 */

import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Person, Selskap } from '../types/scenario.js';

interface TenorRelasjon {
  tenorRelasjonsnavn?: string;
  tenorMetadata?: {
    kildedata?: string;
  };
  id?: string;
  visningnavn?: string;
  foedselsdato?: string;
  kjoenn?: 'mann' | 'kvinne';
  foedeland?: string;
  partnerFnr?: string;
  navn?: string;
  organisasjonsnummer?: string;
  organisasjonsform?: { kode: string; beskrivelse: string };
  stiftelsesdato?: string;
  kapital?: { belop: number; antallAksjer?: number };
  dagligLeder?: string;
  styreleder?: string;
}

interface TenorEksport {
  id: string;
  visningnavn: string;
  foedselsdato: string;
  kjoenn: 'mann' | 'kvinne';
  foedeland: string;
  partnerFnr?: string;
  tenorRelasjoner?: {
    'brreg-er-fr'?: TenorRelasjon[];
    freg?: TenorRelasjon[];
  };
}

export interface LastetTenorData {
  hovedperson: Person;
  relaterte: Person[];
  selskaper: Selskap[];
  kildefiler: string[];
}

function mapTilPerson(r: {
  id?: string;
  visningnavn?: string;
  foedselsdato?: string;
  kjoenn?: 'mann' | 'kvinne';
  foedeland?: string;
  partnerFnr?: string;
}): Person | null {
  if (!r.id || !r.visningnavn || !r.foedselsdato || !r.kjoenn || !r.foedeland) {
    return null;
  }
  return {
    foedselsnummer: r.id,
    navn: r.visningnavn,
    foedselsdato: r.foedselsdato,
    kjoenn: r.kjoenn,
    bostedsland: r.foedeland,
    ...(r.partnerFnr ? { ektefelleFnr: r.partnerFnr } : {}),
  };
}

function mapTilSelskap(r: TenorRelasjon): Selskap | null {
  if (!r.organisasjonsnummer || !r.navn || !r.organisasjonsform) {
    return null;
  }
  return {
    organisasjonsnummer: r.organisasjonsnummer,
    navn: r.navn,
    organisasjonsform: r.organisasjonsform.kode,
    ...(r.stiftelsesdato ? { stiftelsesdato: r.stiftelsesdato } : {}),
    ...(r.kapital?.belop !== undefined ? { aksjekapital: r.kapital.belop } : {}),
    ...(r.kapital?.antallAksjer !== undefined
      ? { antallAksjer: r.kapital.antallAksjer }
      : {}),
  };
}

export async function lastTenorFil(filsti: string): Promise<LastetTenorData> {
  const raw = await readFile(filsti, 'utf-8');
  const data = JSON.parse(raw) as TenorEksport;

  const hovedperson = mapTilPerson(data);
  if (!hovedperson) {
    throw new Error(`Mangler påkrevde felter for hovedperson i ${filsti}`);
  }

  const relaterte: Person[] = [];
  const selskaper: Selskap[] = [];

  const fregRelasjoner = data.tenorRelasjoner?.freg ?? [];
  for (const rel of fregRelasjoner) {
    const person = mapTilPerson(rel);
    if (person) relaterte.push(person);
  }

  const brregRelasjoner = data.tenorRelasjoner?.['brreg-er-fr'] ?? [];
  for (const rel of brregRelasjoner) {
    const selskap = mapTilSelskap(rel);
    if (selskap) selskaper.push(selskap);
  }

  return {
    hovedperson,
    relaterte,
    selskaper,
    kildefiler: [filsti],
  };
}

export async function lastAlleFilerIMappe(
  mappe: string,
): Promise<LastetTenorData[]> {
  const filer = await readdir(mappe);
  const jsonFiler = filer.filter((f) => f.endsWith('.json'));

  return Promise.all(jsonFiler.map((f) => lastTenorFil(join(mappe, f))));
}
