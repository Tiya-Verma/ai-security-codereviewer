import type { Sample } from './schema';

/**
 * Per-stage finding counts for one run, read from its per-sample records.
 * `hit` is the benchmark's own per-finding verdict (benchmark/metrics.py
 * `is_hit`), so nothing here re-implements scoring.
 */
export interface StageCounts {
  samples: number;
  contextProvided: number;
  /** `generator_only` findings: recorded after the severity threshold and suppression. */
  generated: { findings: number; hits: number };
  /** Verifier verdicts: the verifier sees raw generator output, before the threshold. */
  verified: { total: number; upheld: number; upheldHits: number; rejected: number; rejectedHits: number };
}

const count = <T>(xs: T[], pred: (x: T) => boolean) => xs.filter(pred).length;

export function stageCounts(samples: Sample[]): StageCounts {
  const gen = samples.flatMap((s) => s.generator_only);
  const upheld = samples.flatMap((s) => s.upheld);
  const rejected = samples.flatMap((s) => s.rejected);
  return {
    samples: samples.length,
    contextProvided: count(samples, (s) => s.context_provided),
    generated: { findings: gen.length, hits: count(gen, (f) => f.hit) },
    verified: {
      total: upheld.length + rejected.length,
      upheld: upheld.length,
      upheldHits: count(upheld, (f) => f.hit),
      rejected: rejected.length,
      rejectedHits: count(rejected, (f) => f.hit),
    },
  };
}
