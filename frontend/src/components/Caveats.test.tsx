import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Caveats } from './Caveats';
import { DIFF_RUN, realRun } from '../test/runs';

describe('Caveats', () => {
  it('shows n and the hit definition', () => {
    render(<Caveats run={realRun(DIFF_RUN)} />);
    const note = screen.getByRole('complementary', { name: 'How to read these numbers' });
    expect(note).toHaveTextContent('n = 24 samples');
    expect(note).toHaveTextContent(/labeled CWE anywhere in the diff/);
  });
});
