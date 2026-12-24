import { z } from 'zod';

// Shapes verified against ../benchmark/results/*.json (tool_version 0.1.0).
// Objects strip unknown keys; `unknownKeys` reports them as warnings instead.

export const Severity = z.enum(['critical', 'high', 'medium', 'low', 'info']);
export const Confidence = z.enum(['high', 'medium', 'low']);
export const CONFIDENCE_TIERS = Confidence.options;

export const Metrics = z.object({
  samples: z.number().int(),
  tp: z.number().int(),
  fp: z.number().int(),
  fn: z.number().int(),
  tn: z.number().int(),
  precision: z.number(),
  recall: z.number(),
  f1: z.number(),
  false_positives_per_pr: z.number(),
});

const Bucket = z.object({
  findings: z.number().int(),
  correct: z.number().int(),
  precision: z.number(),
});
export const Calibration = z.object({ high: Bucket, medium: Bucket, low: Bucket });

const Mode = z.object({ metrics: Metrics, calibration: Calibration });

export const Verdict = z.object({
  upheld: z.boolean(),
  confidence: Confidence,
  rationale: z.string(),
  context_that_would_change_this: z.string(),
});

export const Finding = z.object({
  title: z.string(),
  description: z.string(),
  cwe: z.string().nullable(),
  file: z.string(),
  line: z.number().int().nullable(),
  severity: Severity,
  confidence: Confidence,
  hit: z.boolean(),
  remediation: z.string(),
});

const VerifiedFinding = Finding.extend({ verdict: Verdict });

export const Sample = z.object({
  id: z.string(),
  cwe: z.string().nullable(),
  is_vulnerable: z.boolean(),
  context_provided: z.boolean(),
  generator_only: z.array(Finding),
  upheld: z.array(VerifiedFinding),
  rejected: z.array(VerifiedFinding),
});

export const Run = z.object({
  tool_version: z.string(),
  backend: z.string(),
  // Missing in the oldest run (results-v0.1.0-2026-11-16.json).
  context: z.enum(['diff', 'file']).optional(),
  generated_at: z.string(),
  models: z.object({ generator: z.string(), verifier: z.string() }),
  corpus: z.object({ samples: z.number().int(), sha256: z.string() }),
  modes: z.object({ generator_only: Mode, generator_plus_verifier: Mode }),
  // Missing in the oldest run: per-sample views are disabled for it.
  samples: z.array(Sample).optional(),
});

export const RunIndex = z.object({
  latest: z.string().nullable(),
  runs: z.array(
    z.object({
      file: z.string(),
      context: z.enum(['diff', 'file']).nullable(),
      generated_at: z.string(),
      tool_version: z.string(),
      has_samples: z.boolean(),
    }),
  ),
});

export type Run = z.infer<typeof Run>;
export type RunIndex = z.infer<typeof RunIndex>;
export type Metrics = z.infer<typeof Metrics>;
export type Calibration = z.infer<typeof Calibration>;
export type Sample = z.infer<typeof Sample>;
export type Finding = z.infer<typeof Finding>;
export type VerifiedFinding = z.infer<typeof VerifiedFinding>;
export type ModeKey = keyof Run['modes'];
