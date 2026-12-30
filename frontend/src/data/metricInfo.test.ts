import { describe, expect, it } from 'vitest';
import { directionWords, scaleMax } from './metricInfo';
import type { Metrics } from './schema';

const m = (o: Partial<Metrics>): Metrics => ({
  f1: 0,
  precision: 0,
  recall: 0,
  false_positives_per_pr: 0,
  tp: 0,
  fp: 0,
  fn: 0,
  tn: 0,
  samples: 24,
  ...o,
});

describe('directionWords', () => {
  it('uses words that match whether up is good', () => {
    expect(
      directionWords(
        'false_positives_per_pr',
        m({ false_positives_per_pr: 1.17 }),
        m({ false_positives_per_pr: 0.33 }),
      ),
    ).toBe('fewer false alarms');
    expect(directionWords('recall', m({ recall: 0.93 }), m({ recall: 0.87 }))).toBe(
      'missed more vulnerable samples',
    );
  });

  it('says no change when equal at the shown precision', () => {
    expect(directionWords('f1', m({ f1: 0.501 }), m({ f1: 0.499 }))).toBe('no change');
  });
});

describe('scaleMax', () => {
  it('is 1 for rates and rounds up for false positives per PR', () => {
    expect(scaleMax('precision', m({}), m({}))).toBe(1);
    expect(
      scaleMax(
        'false_positives_per_pr',
        m({ false_positives_per_pr: 1.17 }),
        m({ false_positives_per_pr: 0.33 }),
      ),
    ).toBe(2);
    expect(scaleMax('false_positives_per_pr', m({ false_positives_per_pr: 0.2 }), m({}))).toBe(1);
  });
});
