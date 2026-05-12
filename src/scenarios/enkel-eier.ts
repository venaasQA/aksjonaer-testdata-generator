/**
 * Enkel-eier-scenario:
 * Én person eier 100% av ett aksjeselskap.
 *
 * Skattemessig risiko: LAV
 * Brukes som baseline-test for grunnleggende aksjonær-flyt.
 */

import type { AksjonaerScenario } from '../types/scenario.js';
import type { LastetTenorData } from '../tenor/loader.js';

export function lagEnkelEierScenario(
  data: LastetTenorData,
): AksjonaerScenario | null {
  const selskap = data.selskaper[0];
  if (!selskap) {
    return null;
  }

  const antallAksjer = selskap.antallAksjer ?? 100;

  return {
    scenarioType: 'enkel-eier',
    beskrivelse: `${data.hovedperson.navn} eier 100% av ${selskap.navn}`,
    generertTidspunkt: new Date().toISOString(),
    personer: [data.hovedperson],
    selskaper: [selskap],
    eierskap: [
      {
        selskapOrgnr: selskap.organisasjonsnummer,
        aksjonaerer: [
          {
            aksjonaerFnr: data.hovedperson.foedselsnummer,
            antallAksjer,
            eierandelProsent: 100,
          },
        ],
      },
    ],
    metadata: {
      kildeFraTenor: true,
      tenorEksportFiler: data.kildefiler,
      risikoOmraader: ['grunnleggende-eierskap'],
    },
  };
}
