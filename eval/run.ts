/**
 * Runs the report generator over eval/samples/*.txt and compares to manual scores.
 * - manual scores: eval/manual_scores.csv  (file,my_score)
 * - output:        eval/results.csv        (file,my_score,ai_score,diff)
 * Optional first line of a sample: "# Problem: Title | https://url"
 * Uses server/.env, so it is mock unless ANTHROPIC_API_KEY is set.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
process.env.DOTENV_CONFIG_PATH = path.join(here, '../server/.env');
const { reportGenerator } = await import('../server/src/services/reportGen.js');
const { mock } = await import('../server/src/config.js');

const samplesDir = path.join(here, 'samples');
const manual = new Map<string, number>();
const manualPath = path.join(here, 'manual_scores.csv');
if (fs.existsSync(manualPath)) {
  for (const line of fs.readFileSync(manualPath, 'utf8').split(/\r?\n/).slice(1)) {
    const [file, score] = line.split(',').map((s) => s.trim());
    if (file && score && !Number.isNaN(Number(score))) manual.set(file, Number(score));
  }
}

const files = fs.readdirSync(samplesDir).filter((f) => f.endsWith('.txt')).sort();
if (!files.length) {
  console.log('No samples in eval/samples/*.txt yet.');
  process.exit(0);
}
console.log(`Evaluating ${files.length} sample(s) with ${mock.llm ? 'MOCK' : 'real'} report generator...\n`);

const rows: { file: string; my: number | null; ai: number; diff: number | null }[] = [];
for (const [i, file] of files.entries()) {
  let text = fs.readFileSync(path.join(samplesDir, file), 'utf8');
  let problemTitle = 'Unknown problem', problemUrl = 'n/a';
  const header = text.match(/^#\s*Problem:\s*([^|\n]+)(?:\|\s*(\S+))?\s*\r?\n/);
  if (header) {
    problemTitle = header[1].trim();
    problemUrl = header[2] ?? problemUrl;
    text = text.slice(header[0].length);
  }
  try {
    const { report } = await reportGenerator.generate({ transcript: text.trim(), problemTitle, problemUrl }, { variant: i });
    const my = manual.get(file) ?? null;
    const diff = my === null ? null : report.overall_score - my;
    rows.push({ file, my, ai: report.overall_score, diff });
    console.log(`${file.padEnd(32)} my=${String(my ?? '-').padStart(3)} ai=${String(report.overall_score).padStart(3)} diff=${diff ?? '-'}`);
  } catch (err) {
    console.error(`${file}: FAILED - ${err instanceof Error ? err.message : err}`);
  }
}

fs.writeFileSync(
  path.join(here, 'results.csv'),
  ['file,my_score,ai_score,diff', ...rows.map((r) => `${r.file},${r.my ?? ''},${r.ai},${r.diff ?? ''}`)].join('\n') + '\n',
);

const scored = rows.filter((r) => r.diff !== null);
if (scored.length) {
  const mae = scored.reduce((a, r) => a + Math.abs(r.diff!), 0) / scored.length;
  const within = (scored.filter((r) => Math.abs(r.diff!) <= 10).length / scored.length) * 100;
  console.log(`\nAvg absolute difference: ${mae.toFixed(1)}  |  Within 10 points: ${within.toFixed(0)}%  (n=${scored.length})`);
} else {
  console.log('\nNo manual scores matched. Add rows to eval/manual_scores.csv (file,my_score).');
}
console.log('Wrote eval/results.csv');
