import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricsTable } from './MetricsTable';
import { DIFF_RUN, realRun } from '../test/runs';

describe('MetricsTable', () => {
  it('shows before, after and change read from the run metrics', () => {
    render(<MetricsTable run={realRun(DIFF_RUN)} />);
    const row = screen.getByText('Precision').closest('nve-grid-row');
    expect(row).toHaveTextContent('Precision0.330.62+0.29');
    expect(screen.getByText('False positives').closest('nve-grid-row')).toHaveTextContent('288−20');
  });
});
