/**
 * Ektefelle-overføring-scenario:
 * Aksjer overført fra en person til ektefelle.
 * Modellerer at 50% av aksjene har blitt overført til ektefelle.
 *
 * Skattemessig risiko: HØY
 * Overføringer mellom ektefeller har særskilte regler i sktl. § 9-2,
 * og verdsettelse ved overføring er et område som ofte gir avvik
 * i skatteoppgjør. Dette er et viktig kant-scenario.
 */

import type { AksjonaerScenario } from '../types/scenario.js';
import type { LastetTenorData } from '../tenor/loader.js';

export function lagEktefelleOverforingScenario(
  data: LastetTenorData,
): AksjonaerScenario | null {
  const selskap = data.selskaper[0];
  if (!selskap || !data.hovedperson.ektefelleFnr) {
    return null;
  }

  const ektefelle = data.relaterte.find(
    (p) => p.foedselsnummer === data.hovedperson.ektefelleFnr,
  );
  if (!ektefelle) {
    return null;
  }

  const totaltAntall =
    selskap.antallAksjer && selskap.antallAksjer >= 2
      ? selskap.antallAksjer
      : 100;
  const halvparten = Math.floor(totaltAntall / 2);
  const resten = totaltAntall - halvparten;

  return {
    scenarioType: 'ektefelle-overforing',
    beskrivelse: `${data.hovedperson.navn} har overført 50% av aksjene i ${selskap.navn} til ektefelle ${ektefelle.navn}`,
    generertTidspunkt: new Date().toISOString(),
    personer: [data.hovedperson, ektefelle],
    selskaper: [selskap],
    eierskap: [
      {
        selskapOrgnr: selskap.organisasjonsnummer,
        aksjonaerer: [
          {
            aksjonaerFnr: data.hovedperson.foedselsnummer,
            antallAksjer: resten,
            eierandelProsent: (resten / totaltAntall) * 100,
          },
          {
            aksjonaerFnr: ektefelle.foedselsnummer,
            antallAksjer: halvparten,
            eierandelProsent: (halvparten / totaltAntall) * 100,
          },
        ],
      },
    ],
    metadata: {
      kildeFraTenor: true,
      tenorEksportFiler: data.kildefiler,
      risikoOmraader: [
        'ektefelle-overforing',
        'verdsettelse',
        'kontinuitetsprinsippet',
      ],
    },
  };
}
