// Test helpers that read the REAL benchmark results from the repo, so tests
// exercise the same files the dashboard ships.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const RESULTS_DIR = join(__dirname, '..', '..', '..', 'benchmark', 'results');

export const realRunFiles = () => readdirSync(RESULTS_DIR).filter((f) => f.endsWith('.json'));

export const readRealRun = (file: string): unknown =>
  JSON.parse(readFileSync(join(RESULTS_DIR, file), 'utf8'));

/** A fetch stand-in that serves real run files plus a given index. */
export function fakeFetch(index: unknown): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const name = decodeURIComponent(String(input).split('/').pop() ?? '');
    const body = name === 'index.json' ? index : realRunFiles().includes(name) ? readRealRun(name) : null;
    return body === null
      ? new Response('not found', { status: 404 })
      : new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
}
