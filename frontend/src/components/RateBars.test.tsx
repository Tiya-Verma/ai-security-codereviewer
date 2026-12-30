import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RateBars } from './RateBars';
import { DIFF_RUN, realRun } from '../test/runs';

describe('RateBars', () => {
  it('draws two labeled bars per rate from the run metrics', () => {
    const { container } = render(<RateBars run={realRun(DIFF_RUN)} />);
    const precision = screen.getByRole('group', { name: 'Precision' });
    expect(precision).toHaveTextContent('Of what was flagged, how much was real.');
    expect(precision).toHaveTextContent('Generator only0.33Generator + verifier0.62');
    const meters = container.querySelectorAll('nve-meter');
    expect(meters).toHaveLength(8);
    expect(meters[0]?.getAttribute('aria-valuetext')).toBe('0.33');
  });

  it('widens the scale for false positives per PR and says so next to the label', () => {
    const { container } = render(<RateBars run={realRun(DIFF_RUN)} />);
    const fp = screen.getByRole('group', { name: /^False positives per PR/ });
    expect(fp).toHaveTextContent('(scale 0–2)');
    const meter = container.querySelector(
      'nve-meter[aria-labelledby^="rate-false_positives_per_pr"]',
    );
    expect((meter as HTMLElement & { max: number }).max).toBe(2);
  });

  it('has a legend so color is never the only cue', () => {
    render(<RateBars run={realRun(DIFF_RUN)} />);
    expect(screen.getByRole('list', { name: 'Legend' })).toHaveTextContent(
      'Generator onlyGenerator + verifier',
    );
  });
});
