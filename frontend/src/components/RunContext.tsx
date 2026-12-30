import '@nvidia-elements/core/card/define.js';
import type { Run } from '../data/schema';

interface Props {
  run: Run;
  file: string;
}

/** The facts that must sit next to any metric: n, date, versions, models, context, corpus hash. */
export function RunContext({ run, file }: Props) {
  const rows: [string, string][] = [
    ['File', file],
    ['Samples (n)', String(run.corpus.samples)],
    ['Run date', run.generated_at],
    ['Tool version', run.tool_version],
    ['Generator model', run.models.generator],
    ['Verifier model', run.models.verifier],
    ['Context mode', run.context ?? 'not recorded in this run'],
    ['Backend', run.backend],
    ['Corpus sha256', run.corpus.sha256],
  ];
  const mono = new Set(['File', 'Corpus sha256']);
  return (
    <section aria-labelledby="run-context-title" nve-layout="column gap:sm">
      <h2 id="run-context-title" nve-text="heading sm semibold">
        Run context
      </h2>
      <nve-card>
        <nve-card-content>
          <dl className="kv">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt nve-text="label sm muted">{k}</dt>
                <dd nve-text="body sm">{mono.has(k) ? <code>{v}</code> : v}</dd>
              </div>
            ))}
          </dl>
        </nve-card-content>
      </nve-card>
    </section>
  );
}
