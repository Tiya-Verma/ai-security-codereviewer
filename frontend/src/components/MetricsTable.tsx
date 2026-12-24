import '@nvidia-elements/core/grid/define.js';
import { fmtDelta, fmtRate } from '../data/format';
import type { Metrics, Run } from '../data/schema';

const ROWS: { key: keyof Metrics; label: string; kind: 'rate' | 'count' }[] = [
  { key: 'precision', label: 'Precision', kind: 'rate' },
  { key: 'recall', label: 'Recall', kind: 'rate' },
  { key: 'f1', label: 'F1', kind: 'rate' },
  { key: 'false_positives_per_pr', label: 'False positives per PR', kind: 'rate' },
  { key: 'tp', label: 'True positives', kind: 'count' },
  { key: 'fp', label: 'False positives', kind: 'count' },
  { key: 'fn', label: 'False negatives', kind: 'count' },
  { key: 'tn', label: 'True negatives', kind: 'count' },
];

export function MetricsTable({ run }: { run: Run }) {
  const before = run.modes.generator_only.metrics;
  const after = run.modes.generator_plus_verifier.metrics;
  const show = (m: Metrics, key: keyof Metrics, kind: 'rate' | 'count') =>
    kind === 'rate' ? fmtRate(m[key]) : String(m[key]);

  return (
    <section aria-labelledby="metrics-title" nve-layout="column gap:md">
      <h2 id="metrics-title" nve-text="heading sm medium">
        Generator only vs generator + verifier
      </h2>
      <nve-grid aria-labelledby="metrics-title">
        <nve-grid-header>
          <nve-grid-column>Metric</nve-grid-column>
          <nve-grid-column column-align="end">Generator only</nve-grid-column>
          <nve-grid-column column-align="end">Generator + verifier</nve-grid-column>
          <nve-grid-column column-align="end">Change</nve-grid-column>
        </nve-grid-header>
        {ROWS.map(({ key, label, kind }) => (
          <nve-grid-row key={key}>
            <nve-grid-cell>{label}</nve-grid-cell>
            <nve-grid-cell>{show(before, key, kind)}</nve-grid-cell>
            <nve-grid-cell>{show(after, key, kind)}</nve-grid-cell>
            <nve-grid-cell>{fmtDelta(before[key], after[key], kind)}</nve-grid-cell>
          </nve-grid-row>
        ))}
      </nve-grid>
      <p nve-text="body sm muted">
        Both modes score the same generator output on the same {after.samples} samples. Change is
        verifier minus generator only.
      </p>
    </section>
  );
}
