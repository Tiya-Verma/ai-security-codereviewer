import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricsTable } from './MetricsTable';
import { DIFF_RUN, realRun } from '../test/runs';

describe('MetricsTable', () => {
  it('shows the four counts with before, after and change', () => {
    render(<MetricsTable run={realRun(DIFF_RUN)} />);
    const row = (label: string) =>
      screen.getByText(label, { selector: 'nve-grid-cell' }).closest('nve-grid-row');
    expect(row('False positives')).toHaveTextContent('False positives288−20');
    expect(row('True negatives')).toHaveTextContent('36+3');
    expect(screen.queryByText('Precision')).not.toBeInTheDocument();
  });

  it('keeps the plain meanings in the info popover, not the rows', () => {
    render(<MetricsTable run={realRun(DIFF_RUN)} />);
    expect(document.getElementById('counts-info')).toHaveTextContent(
      'False negatives: vulnerable samples missed',
    );
  });
});
