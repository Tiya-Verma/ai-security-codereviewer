import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { fakeFetch } from './test/realRuns';
import { DIFF_RUN, OLD_RUN } from './test/runs';

const index = {
  latest: DIFF_RUN,
  runs: [
    { file: DIFF_RUN, context: 'diff', generated_at: '2026-11-17T12:17:06+00:00', tool_version: '0.1.0', has_samples: true },
    { file: OLD_RUN, context: null, generated_at: '2026-11-16T05:21:09+00:00', tool_version: '0.1.0', has_samples: false },
  ],
};

describe('App', () => {
  it('opens on the latest run and shows pipeline and metrics', async () => {
    render(<App fetchImpl={fakeFetch(index)} />);
    expect(await screen.findByText(DIFF_RUN)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pipeline' })).toBeInTheDocument();
    expect(screen.getByText('43 verdicts')).toBeInTheDocument();
  });

  it('switches runs from the keyboard-accessible picker', async () => {
    render(<App fetchImpl={fakeFetch(index)} />);
    await screen.findByText(DIFF_RUN);
    await userEvent.selectOptions(screen.getByLabelText('Benchmark run'), OLD_RUN);
    expect(await screen.findByText(OLD_RUN)).toBeInTheDocument();
    expect(screen.getAllByText('Per-sample records were not saved in this run.')).toHaveLength(2);
  });

  it('shows an error alert when the index is malformed (TEST FIXTURE)', async () => {
    render(<App fetchImpl={fakeFetch({ runs: 'oops' })} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/index\.json does not match/);
  });
});
