import { describe, it, expect } from 'vitest';
import { lastTenorFil } from '../src/tenor/loader.js';
import { lagEnkelEierScenario } from '../src/scenarios/enkel-eier.js';
import { lagEktefelleOverforingScenario } from '../src/scenarios/ektefelle-overforing.js';
import { lagFamilieselskapScenario } from '../src/scenarios/familieselskap.js';

const TESTFIL = 'tests/fixtures/person_08888797336_soekdata.json';

describe('tenor/loader', () => {
  it('laster hovedperson, relaterte og selskaper fra eksport', async () => {
    const data = await lastTenorFil(TESTFIL);

    expect(data.hovedperson.foedselsnummer).toBe('08888797336');
    expect(data.hovedperson.navn).toBe('FYLDIG ETAT');
    expect(data.hovedperson.ektefelleFnr).toBe('15888997684');
    expect(data.relaterte.length).toBeGreaterThan(0);
    expect(data.selskaper.length).toBeGreaterThan(0);
    expect(data.selskaper[0]?.organisasjonsform).toBe('AS');
  });
});

describe('lagEnkelEierScenario', () => {
  it('genererer scenario med 100% eierskap', async () => {
    const data = await lastTenorFil(TESTFIL);
    const scenario = lagEnkelEierScenario(data);

    expect(scenario).not.toBeNull();
    expect(scenario?.scenarioType).toBe('enkel-eier');
    expect(scenario?.eierskap[0]?.aksjonaerer).toHaveLength(1);
    expect(scenario?.eierskap[0]?.aksjonaerer[0]?.eierandelProsent).toBe(100);
  });
});

describe('lagEktefelleOverforingScenario', () => {
  it('fordeler aksjer 50/50 mellom ektefeller', async () => {
    const data = await lastTenorFil(TESTFIL);
    const scenario = lagEktefelleOverforingScenario(data);

    expect(scenario).not.toBeNull();
    expect(scenario?.eierskap[0]?.aksjonaerer).toHaveLength(2);
    const totalProsent = scenario?.eierskap[0]?.aksjonaerer.reduce(
      (sum, a) => sum + a.eierandelProsent,
      0,
    );
    expect(totalProsent).toBeCloseTo(100, 1);
  });

  it('inkluderer skattemessige risikoomraader i metadata', async () => {
    const data = await lastTenorFil(TESTFIL);
    const scenario = lagEktefelleOverforingScenario(data);

    expect(scenario?.metadata.risikoOmraader).toContain('ektefelle-overforing');
  });
});

describe('lagFamilieselskapScenario', () => {
  it('inkluderer hovedperson, ektefelle og myndige slektninger', async () => {
    const data = await lastTenorFil(TESTFIL);
    const scenario = lagFamilieselskapScenario(data);

    expect(scenario).not.toBeNull();
    expect(scenario?.personer.length).toBeGreaterThanOrEqual(2);
    const totalProsent = scenario?.eierskap[0]?.aksjonaerer.reduce(
      (sum, a) => sum + a.eierandelProsent,
      0,
    );
    expect(totalProsent).toBeCloseTo(100, 1);
  });
});
