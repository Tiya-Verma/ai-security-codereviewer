import { describe, expect, it } from 'vitest';
import { fmtDelta, fmtRate } from './format';

describe('format', () => {
  it('rates to 2 decimals', () => expect(fmtRate(0.619)).toBe('0.62'));
  it('signed deltas', () => {
    expect(fmtDelta(0.3333, 0.619, 'rate')).toBe('+0.29');
    expect(fmtDelta(0.9333, 0.8667, 'rate')).toBe('−0.07');
    expect(fmtDelta(28, 8, 'count')).toBe('−20');
    expect(fmtDelta(3, 3, 'count')).toBe('0');
    expect(fmtDelta(0.5, 0.501, 'rate')).toBe('0.00');
  });
});
