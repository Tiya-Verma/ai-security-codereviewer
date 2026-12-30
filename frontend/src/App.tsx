import '@nvidia-elements/core/alert/define.js';
import { useEffect, useState } from 'react';
import { Caveats } from './components/Caveats';
import { KeyNumbers } from './components/KeyNumbers';
import { MetricsTable } from './components/MetricsTable';
import { Pipeline } from './components/Pipeline';
import { RateBars } from './components/RateBars';
import { RunContext } from './components/RunContext';
import { RunPicker } from './components/RunPicker';
import { loadIndex, loadRun } from './data/load';
import type { Run, RunIndex } from './data/schema';

type RunState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; file: string; run: Run; warnings: string[] };

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function App({ fetchImpl = fetch }: { fetchImpl?: typeof fetch }) {
  const [index, setIndex] = useState<RunIndex | null>(null);
  const [file, setFile] = useState<string | null>(null);
  const [state, setState] = useState<RunState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    loadIndex(fetchImpl)
      .then(({ data }) => {
        const first = data.latest ?? data.runs[0]?.file;
        if (!first) throw new Error('No benchmark runs found in index.json.');
        if (!cancelled) {
          setIndex(data);
          setFile(first);
        }
      })
      .catch((e: unknown) => !cancelled && setState({ status: 'error', message: message(e) }));
    return () => {
      cancelled = true;
    };
  }, [fetchImpl]);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    loadRun(file, fetchImpl)
      .then(({ data, warnings }) => !cancelled && setState({ status: 'ready', file, run: data, warnings }))
      .catch((e: unknown) => !cancelled && setState({ status: 'error', message: message(e) }));
    return () => {
      cancelled = true;
    };
  }, [file, fetchImpl]);

  return (
    <main nve-layout="column gap:xl" className="page">
      <header className="page-header">
        <div nve-layout="column gap:sm">
          <h1 nve-text="heading xl semibold">secreview benchmark</h1>
          <p nve-text="body muted">
            Generator only vs generator + verifier, scored against a labeled corpus.
          </p>
        </div>
        {index && file && <RunPicker index={index} value={file} onChange={setFile} />}
      </header>
      {state.status === 'loading' && (
        <p role="status" nve-text="body muted">
          Loading benchmark runs…
        </p>
      )}
      {state.status === 'error' && (
        <div role="alert">
          <nve-alert-group status="danger">
            <nve-alert>
              Could not load benchmark data.
              <pre slot="content" className="error-detail">
                {state.message}
              </pre>
            </nve-alert>
          </nve-alert-group>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          {state.warnings.length > 0 && (
            <p role="note" nve-text="label sm muted">
              This run has fields the dashboard does not display yet: {state.warnings.join(', ')}
            </p>
          )}
          <Caveats run={state.run} />
          <Pipeline run={state.run} />
          <KeyNumbers run={state.run} />
          <div className="split">
            <RateBars run={state.run} />
            <MetricsTable run={state.run} />
          </div>
          <RunContext run={state.run} file={state.file} />
        </>
      )}
    </main>
  );
}
