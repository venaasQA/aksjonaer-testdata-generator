/**
 * Domene-typer for aksjonær-scenarier.
 *
 * Dette er output-formatet fra verktøyet - klare,
 * test-vennlige strukturer som kan brukes direkte i E2E-tester.
 */

export interface Person {
  foedselsnummer: string;
  navn: string;
  foedselsdato: string;
  kjoenn: 'mann' | 'kvinne';
  bostedsland: string;
  ektefelleFnr?: string;
}

export interface Selskap {
  organisasjonsnummer: string;
  navn: string;
  organisasjonsform: string;
  stiftelsesdato?: string;
  aksjekapital?: number;
  antallAksjer?: number;
}

export interface Eierandel {
  aksjonaerFnr?: string;
  aksjonaerOrgnr?: string;
  antallAksjer: number;
  eierandelProsent: number;
}

export interface AksjonaerScenario {
  scenarioType: ScenarioType;
  beskrivelse: string;
  generertTidspunkt: string;
  personer: Person[];
  selskaper: Selskap[];
  eierskap: Array<{
    selskapOrgnr: string;
    aksjonaerer: Eierandel[];
  }>;
  metadata: {
    kildeFraTenor: boolean;
    tenorEksportFiler: string[];
    risikoOmraader: string[];
  };
}

export type ScenarioType =
  | 'enkel-eier'
  | 'ektefelle-overforing'
  | 'flere-eiere'
  | 'holdingstruktur'
  | 'familieselskap';
