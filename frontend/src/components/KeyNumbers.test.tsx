import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KeyNumbers } from './KeyNumbers';
import { DIFF_RUN, realRun } from '../test/runs';

describe('KeyNumbers', () => {
  it('shows before → after, the change, and the change in words', () => {
    render(<KeyNumbers run={realRun(DIFF_RUN)} />);
    const tiles = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(tiles).toHaveLength(3);
    expect(tiles[0]).toHaveTextContent(
      'False positives per PR1.17 →to 0.33−0.83 · fewer false alarms',
    );
    expect(tiles[1]).toHaveTextContent('0.33 →to 0.62+0.29 · more of what was flagged was real');
    expect(tiles[2]).toHaveTextContent('0.93 →to 0.87−0.07 · missed more vulnerable samples');
  });

  it('keeps n next to the numbers', () => {
    render(<KeyNumbers run={realRun(DIFF_RUN)} />);
    expect(screen.getByText('n = 24 samples')).toBeInTheDocument();
  });
});
