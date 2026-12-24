// Copies benchmark run records from ../benchmark/results into public/data and
// writes public/data/index.json listing them. No data is created here: every
// file is copied byte-for-byte, and the index only restates fields read from
// each file.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, '..', 'benchmark', 'results');
const out = join(root, 'public', 'data');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const files = readdirSync(src).filter((f) => f.endsWith('.json'));
const latestBuf = files.includes('latest.json') ? readFileSync(join(src, 'latest.json')) : null;

const runs = [];
let latest = null;
for (const file of files) {
  if (file === 'latest.json') continue; // a copy of one run; recorded as `latest` below
  const buf = readFileSync(join(src, file));
  writeFileSync(join(out, file), buf);
  const record = JSON.parse(buf.toString('utf8'));
  runs.push({
    file,
    context: record.context ?? null,
    generated_at: record.generated_at,
    tool_version: record.tool_version,
    has_samples: Array.isArray(record.samples),
  });
  if (latestBuf && sha(buf) === sha(latestBuf)) latest = file;
}
runs.sort((a, b) => b.generated_at.localeCompare(a.generated_at));

writeFileSync(join(out, 'index.json'), JSON.stringify({ latest, runs }, null, 2) + '\n');
console.log(`sync-data: copied ${runs.length} runs to public/data (latest = ${latest ?? 'none'})`);
