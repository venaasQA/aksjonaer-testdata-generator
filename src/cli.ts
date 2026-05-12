#!/usr/bin/env node
/**
 * Kommandolinje-grensesnitt for aksjonær-testdata-generator.
 *
 * Eksempel:
 *   tsx src/cli.ts --input tests/fixtures --output ut --type enkel-eier
 *   tsx src/cli.ts --input tests/fixtures --output ut --all
 */

import { Command } from 'commander';
import { lastAlleFilerIMappe } from './tenor/loader.js';
import { lagEnkelEierScenario } from './scenarios/enkel-eier.js';
import { lagEktefelleOverforingScenario } from './scenarios/ektefelle-overforing.js';
import { lagFamilieselskapScenario } from './scenarios/familieselskap.js';
import { skrivScenario } from './output/json-writer.js';
import type { ScenarioType } from './types/scenario.js';

const program = new Command();

program
  .name('aksjonaer-gen')
  .description(
    'Genererer aksjonær-scenarier basert på syntetiske testdata fra Tenor',
  )
  .requiredOption(
    '-i, --input <mappe>',
    'Mappe med Tenor-eksporter (JSON-filer)',
  )
  .requiredOption('-o, --output <mappe>', 'Mappe scenariene skrives til')
  .option(
    '-t, --type <type>',
    'Hvilket scenario som skal genereres (enkel-eier, ektefelle-overforing, familieselskap)',
  )
  .option('--all', 'Generer alle scenario-typer for hver Tenor-eksport')
  .parse();

const opts = program.opts<{
  input: string;
  output: string;
  type?: ScenarioType;
  all?: boolean;
}>();

async function main(): Promise<void> {
  console.log(`Leser Tenor-eksporter fra ${opts.input}...`);
  const alleData = await lastAlleFilerIMappe(opts.input);
  console.log(`Fant ${alleData.length} Tenor-eksport(er).`);

  const generatorer = {
    'enkel-eier': lagEnkelEierScenario,
    'ektefelle-overforing': lagEktefelleOverforingScenario,
    familieselskap: lagFamilieselskapScenario,
  } as const;

  const typer = opts.all
    ? (Object.keys(generatorer) as Array<keyof typeof generatorer>)
    : opts.type
      ? [opts.type as keyof typeof generatorer]
      : [];

  if (typer.length === 0) {
    console.error('Bruk --type <type> eller --all');
    process.exit(1);
  }

  let skrevet = 0;
  for (const data of alleData) {
    const id = data.hovedperson.foedselsnummer;
    for (const type of typer) {
      const gen = generatorer[type];
      const scenario = gen(data);
      if (scenario) {
        const sti = await skrivScenario(scenario, opts.output, id);
        console.log(`✓ Skrev ${sti}`);
        skrevet++;
      } else {
        console.log(`⊘ Hoppet over ${type} for ${id} (manglende data)`);
      }
    }
  }
  console.log(`\nFerdig. Skrev ${skrevet} scenario-fil(er).`);
}

main().catch((err) => {
  console.error('Feil:', err);
  process.exit(1);
});
