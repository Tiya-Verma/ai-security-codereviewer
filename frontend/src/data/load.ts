import type { z } from 'zod';
import { Run, RunIndex } from './schema';
import { unknownKeys } from './unknownKeys';

export class DataError extends Error {
  override name = 'DataError';
}

export interface Loaded<T> {
  data: T;
  /** Fields present in the file that this dashboard does not know about. */
  warnings: string[];
}

export function parse<S extends z.ZodType>(schema: S, raw: unknown, source: string): Loaded<z.infer<S>> {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .slice(0, 5)
      .map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('\n');
    throw new DataError(`${source} does not match the expected run schema:\n${issues}`);
  }
  return { data: result.data, warnings: unknownKeys(schema, raw) };
}

const dataUrl = (file: string) => `${import.meta.env.BASE_URL}data/${encodeURIComponent(file)}`;

async function fetchJson(file: string, fetchImpl: typeof fetch): Promise<unknown> {
  const res = await fetchImpl(dataUrl(file));
  if (!res.ok) throw new DataError(`Could not load ${file} (HTTP ${res.status}). Did sync-data run?`);
  try {
    return await res.json();
  } catch {
    throw new DataError(`${file} is not valid JSON.`);
  }
}

export async function loadIndex(fetchImpl: typeof fetch = fetch) {
  return parse(RunIndex, await fetchJson('index.json', fetchImpl), 'index.json');
}

export async function loadRun(file: string, fetchImpl: typeof fetch = fetch) {
  return parse(Run, await fetchJson(file, fetchImpl), file);
}
