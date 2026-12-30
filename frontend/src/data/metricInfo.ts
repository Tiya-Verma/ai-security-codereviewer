import type { Metrics } from './schema';

export type RateKey = 'precision' | 'recall' | 'f1' | 'false_positives_per_pr';

interface RateInfo {
  label: string;
  /** One plain-English line. Matches benchmark/metrics.py in the reviewer repo. */
  meaning: string;
  higherIsBetter: boolean;
  /** Words for the direction of change, so nobody has to know which way is good. */
  up: string;
  down: string;
}

export const RATE_INFO: Record<RateKey, RateInfo> = {
  precision: {
    label: 'Precision',
    meaning: 'Of what was flagged, how much was real.',
    higherIsBetter: true,
    up: 'more of what was flagged was real',
    down: 'less of what was flagged was real',
  },
  recall: {
    label: 'Recall',
    meaning: 'Of the vulnerable samples, how many were caught.',
    higherIsBetter: true,
    up: 'caught more vulnerable samples',
    down: 'missed more vulnerable samples',
  },
  f1: {
    label: 'F1',
    meaning: 'One score that balances precision and recall.',
    higherIsBetter: true,
    up: 'higher',
    down: 'lower',
  },
  false_positives_per_pr: {
    label: 'False positives per PR',
    meaning: 'Wrong findings per sample, on average. Each sample stands in for one PR.',
    higherIsBetter: false,
    up: 'more false alarms',
    down: 'fewer false alarms',
  },
};

export const RATE_KEYS: RateKey[] = ['precision', 'recall', 'f1', 'false_positives_per_pr'];

/** Plain words for the change from before to after; "no change" when equal at 2 decimals. */
export function directionWords(key: RateKey, before: Metrics, after: Metrics): string {
  const d = Number(after[key].toFixed(2)) - Number(before[key].toFixed(2));
  if (d === 0) return 'no change';
  return d > 0 ? RATE_INFO[key].up : RATE_INFO[key].down;
}

/** Bar scale: rates live in 0–1; false positives per PR can exceed 1, so round its max up. */
export function scaleMax(key: RateKey, before: Metrics, after: Metrics): number {
  if (key !== 'false_positives_per_pr') return 1;
  return Math.max(1, Math.ceil(Math.max(before[key], after[key])));
}
