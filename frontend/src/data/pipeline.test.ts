import { describe, expect, it } from 'vitest';
import { stageCounts } from './pipeline';
import { DIFF_RUN, FILE_RUN, realRun } from '../test/runs';

// Expected values were counted independently from the real JSON with a Python one-off.
describe('stageCounts on real runs', () => {
  it('diff run', () => {
    const c = stageCounts(realRun(DIFF_RUN).samples ?? []);
    expect(c.samples).toBe(24);
    expect(c.generated).toEqual({ findings: 42, hits: 14 });
    expect(c.verified).toEqual({ total: 43, upheld: 21, upheldHits: 13, rejected: 22, rejectedHits: 1 });
  });
  it('file run', () => {
    const c = stageCounts(realRun(FILE_RUN).samples ?? []);
    expect(c.generated).toEqual({ findings: 41, hits: 16 });
    expect(c.verified).toEqual({ total: 42, upheld: 26, upheldHits: 16, rejected: 16, rejectedHits: 0 });
  });
  it('upheld hits match the benchmark-computed TP count', () => {
    // TP is per sample, upheld hits per finding; equal here because no sample has two upheld hits.
    const run = realRun(DIFF_RUN);
    const perSampleTp = (run.samples ?? []).filter((s) => s.upheld.some((f) => f.hit)).length;
    expect(perSampleTp).toBe(run.modes.generator_plus_verifier.metrics.tp);
  });
});
