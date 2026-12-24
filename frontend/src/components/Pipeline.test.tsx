import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Pipeline } from './Pipeline';
import { DIFF_RUN, OLD_RUN, realRun } from '../test/runs';

describe('Pipeline', () => {
  it('lists the stages in order with real counts', () => {
    render(<Pipeline run={realRun(DIFF_RUN)} />);
    const steps = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(steps).toHaveLength(5);
    expect(steps[1]).toHaveTextContent('42 findings');
    expect(steps[2]).toHaveTextContent('43 verdicts');
    expect(steps[2]).toHaveTextContent('Rejected 22 (1 match the labeled CWE)');
    expect(steps[3]).toHaveTextContent('Not recorded');
    expect(steps[4]).toHaveTextContent('TP 13 · FP 8 · FN 2 · TN 6');
  });
  it('says what is missing for a summary-only run instead of guessing', () => {
    render(<Pipeline run={realRun(OLD_RUN)} />);
    expect(screen.getAllByText('Per-sample records were not saved in this run.')).toHaveLength(2);
  });
});
