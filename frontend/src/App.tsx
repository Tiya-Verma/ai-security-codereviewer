import { useEffect, useState } from 'react';
import { Caveats } from './components/Caveats';
import { MetricsTable } from './components/MetricsTable';
import { Pipeline } from './components/Pipeline';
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
    <main nve-layout="column gap:lg pad:lg" className="page">
      <h1 nve-text="heading lg">secreview benchmark</h1>
      {index && file && <RunPicker index={index} value={file} onChange={setFile} />}
      {state.status === 'loading' && <p role="status">Loading benchmark runs…</p>}
      {state.status === 'error' && (
        <div role="alert">
          <p nve-text="body medium">Could not load benchmark data.</p>
          <pre>{state.message}</pre>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          {state.warnings.length > 0 && (
            <p role="note" nve-text="body sm muted">
              This run has fields the dashboard does not display yet: {state.warnings.join(', ')}
            </p>
          )}
          <Caveats run={state.run} />
          <Pipeline run={state.run} />
          <MetricsTable run={state.run} />
          <RunContext run={state.run} file={state.file} />
        </>
      )}
    </main>
  );
}
