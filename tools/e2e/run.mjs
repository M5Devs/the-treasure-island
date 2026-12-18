import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const suites = ['m3.mjs', 'm4.mjs', 'm5.mjs', 'smoke.mjs'];

let failed = 0;
for (const suite of suites) {
  process.stdout.write(`\n=== ${suite} ===\n`);
  const result = spawnSync(process.execPath, [join(here, suite)], { stdio: 'inherit', cwd: process.cwd() });
  if (result.status !== 0) failed += 1;
}

process.stdout.write(`\n${suites.length - failed}/${suites.length} suites passed\n`);
process.exit(failed ? 1 : 0);
