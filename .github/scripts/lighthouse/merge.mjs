import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

// Each page is measured in its own job. This puts their results back in one directory,
// laid out like a single Lighthouse run: light/ and dark/, each with one manifest.json.

const partsDir = process.env.PARTS_DIR;
const resultsDir = process.env.RESULTS_DIR;

if (!partsDir || !resultsDir) {
  console.error('ERROR: PARTS_DIR and RESULTS_DIR are required');
  process.exit(1);
}

// Artifact names end with the job index, so sorting keeps the page order of the workflow
const parts = existsSync(partsDir) ? readdirSync(partsDir).sort() : [];

for (const theme of ['light', 'dark']) {
  const dirs = parts.map((part) => join(partsDir, part, theme)).filter((dir) => existsSync(join(dir, 'manifest.json')));
  if (dirs.length === 0) continue;

  const outDir = join(resultsDir, theme);
  mkdirSync(outDir, { recursive: true });
  const manifest = dirs.flatMap((dir) => {
    cpSync(dir, outDir, { recursive: true });
    return JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
  });
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`${theme}: ${dirs.length} page(s)`);
}
