/**
 * Familieselskap-scenario:
 * Et selskap eid av en person sammen med ektefelle og myndige barn.
 * Tar utgangspunkt i de relaterte personene fra Tenor-eksporten.
 *
 * Skattemessig risiko: MIDDELS
 * Familieselskaper er vanlige og innebærer flere skattemessige
 * vurderinger: interessefellesskap, gaver mellom nærstående,
 * og fordeling av utbytte.
 */

import type { AksjonaerScenario, Eierandel } from '../types/scenario.js';
import type { LastetTenorData } from '../tenor/loader.js';

const MYNDIG_ALDER = 18;

function alderIAar(foedselsdato: string): number {
  const foedt = new Date(foedselsdato);
  const naa = new Date();
  let alder = naa.getFullYear() - foedt.getFullYear();
  const m = naa.getMonth() - foedt.getMonth();
  if (m < 0 || (m === 0 && naa.getDate() < foedt.getDate())) {
    alder--;
  }
  return alder;
}

export function lagFamilieselskapScenario(
  data: LastetTenorData,
): AksjonaerScenario | null {
  const selskap = data.selskaper[0];
  if (!selskap) {
    return null;
  }

  const aksjonaerer = [data.hovedperson];

  if (data.hovedperson.ektefelleFnr) {
    const ektefelle = data.relaterte.find(
      (p) => p.foedselsnummer === data.hovedperson.ektefelleFnr,
    );
    if (ektefelle) {
      aksjonaerer.push(ektefelle);
    }
  }

  const myndigeBarn = data.relaterte.filter(
    (p) =>
      alderIAar(p.foedselsdato) >= MYNDIG_ALDER &&
      p.foedselsnummer !== data.hovedperson.ektefelleFnr,
  );
  aksjonaerer.push(...myndigeBarn.slice(0, 2));

  // Tenor-data har ofte antallAksjer=1 (én "samleaksje"), som ikke kan
  // fordeles mellom flere. Vi splitter da i et meningsfullt antall.
  const totaltAntall =
    selskap.antallAksjer && selskap.antallAksjer >= aksjonaerer.length
      ? selskap.antallAksjer
      : aksjonaerer.length * 100;
  const aksjerPerAksjonaer = Math.floor(totaltAntall / aksjonaerer.length);
  const rest = totaltAntall - aksjerPerAksjonaer * aksjonaerer.length;

  const eierandeler: Eierandel[] = aksjonaerer.map((p, i) => {
    const antall = i === 0 ? aksjerPerAksjonaer + rest : aksjerPerAksjonaer;
    return {
      aksjonaerFnr: p.foedselsnummer,
      antallAksjer: antall,
      eierandelProsent: (antall / totaltAntall) * 100,
    };
  });

  return {
    scenarioType: 'familieselskap',
    beskrivelse: `${selskap.navn} eid av ${aksjonaerer.length} familiemedlemmer`,
    generertTidspunkt: new Date().toISOString(),
    personer: aksjonaerer,
    selskaper: [selskap],
    eierskap: [
      {
        selskapOrgnr: selskap.organisasjonsnummer,
        aksjonaerer: eierandeler,
      },
    ],
    metadata: {
      kildeFraTenor: true,
      tenorEksportFiler: data.kildefiler,
      risikoOmraader: [
        'interessefellesskap',
        'gaver-mellom-naerstaaende',
        'utbyttefordeling',
      ],
    },
  };
}
