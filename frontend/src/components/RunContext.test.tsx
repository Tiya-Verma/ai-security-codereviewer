import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RunContext } from './RunContext';
import { parse } from '../data/load';
import { Run } from '../data/schema';
import { readRealRun } from '../test/realRuns';

const real = (file: string) => parse(Run, readRealRun(file), file).data;

describe('RunContext', () => {
  it('shows n, models, context and corpus hash from the real latest run', () => {
    const run = real('latest.json');
    render(<RunContext run={run} file="latest.json" />);
    expect(screen.getByRole('heading', { name: 'Run context' })).toBeInTheDocument();
    expect(screen.getByText('Samples (n)').nextElementSibling).toHaveTextContent('24');
    expect(screen.getByText(run.models.verifier)).toBeInTheDocument();
    expect(screen.getByText('diff')).toBeInTheDocument();
    expect(screen.getByText(run.corpus.sha256)).toBeInTheDocument();
  });

  it('says when a run did not record its context mode', () => {
    render(<RunContext run={real('results-v0.1.0-2026-11-16.json')} file="old.json" />);
    expect(screen.getByText('not recorded in this run')).toBeInTheDocument();
  });
});
