/**
 * Skriver genererte aksjonær-scenarier til JSON-filer.
 */

import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { AksjonaerScenario } from '../types/scenario.js';

export async function skrivScenario(
  scenario: AksjonaerScenario,
  utMappe: string,
  navnSuffiks?: string,
): Promise<string> {
  await mkdir(utMappe, { recursive: true });

  const filnavn = navnSuffiks
    ? `${scenario.scenarioType}-${navnSuffiks}.json`
    : `${scenario.scenarioType}.json`;
  const filsti = join(utMappe, filnavn);

  await writeFile(filsti, JSON.stringify(scenario, null, 2), 'utf-8');

  return filsti;
}
