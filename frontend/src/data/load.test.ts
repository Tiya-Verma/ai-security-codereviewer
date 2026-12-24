import { describe, expect, it } from 'vitest';
import { DataError, loadRun, parse } from './load';
import { Run } from './schema';
import { fakeFetch, readRealRun, realRunFiles } from '../test/realRuns';

describe('Run schema against the real results files', () => {
  it.each(realRunFiles())('%s parses with no unknown-field warnings', (file) => {
    const { data, warnings } = parse(Run, readRealRun(file), file);
    expect(warnings).toEqual([]);
    expect(data.corpus.samples).toBeGreaterThan(0);
  });

  it('keeps per-sample data when present and leaves it undefined for the oldest run', () => {
    expect(parse(Run, readRealRun('latest.json'), 'latest').data.samples).toHaveLength(24);
    const old = parse(Run, readRealRun('results-v0.1.0-2026-11-16.json'), 'old').data;
    expect(old.samples).toBeUndefined();
    expect(old.context).toBeUndefined();
  });
});

describe('parse failure and tolerance (TEST FIXTURES, not real data)', () => {
  it('throws a DataError naming the bad path on an unknown shape', () => {
    const broken = { ...(readRealRun('latest.json') as object), corpus: { samples: 'many' } };
    expect(() => parse(Run, broken, 'fixture.json')).toThrow(DataError);
    expect(() => parse(Run, broken, 'fixture.json')).toThrow(/corpus\.samples/);
  });

  it('rejects an unknown severity instead of rendering it', () => {
    const run = structuredClone(readRealRun('latest.json')) as { samples: { generator_only: { severity: string }[] }[] };
    const finding = run.samples.flatMap((s) => s.generator_only)[0];
    if (!finding) throw new Error('fixture needs at least one finding');
    finding.severity = 'catastrophic';
    expect(() => parse(Run, run, 'fixture.json')).toThrow(/severity/);
  });

  it('reports extra fields as warnings, not errors', () => {
    const run = { ...(readRealRun('latest.json') as object), new_field: 1 };
    expect(parse(Run, run, 'fixture.json').warnings).toEqual(['new_field']);
  });
});

describe('loadRun', () => {
  it('reports a missing file clearly', async () => {
    await expect(loadRun('nope.json', fakeFetch({}))).rejects.toThrow(/nope\.json \(HTTP 404\)/);
  });
});
