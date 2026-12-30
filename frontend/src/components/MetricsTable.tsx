import '@nvidia-elements/core/grid/define.js';
import '@nvidia-elements/core/icon-button/define.js';
import '@nvidia-elements/core/toggletip/define.js';
import { fmtDelta } from '../data/format';
import type { Metrics, Run } from '../data/schema';

const ROWS: { key: keyof Metrics; label: string; meaning: string }[] = [
  { key: 'tp', label: 'True positives', meaning: 'vulnerable samples caught' },
  { key: 'fp', label: 'False positives', meaning: 'wrong findings' },
  { key: 'fn', label: 'False negatives', meaning: 'vulnerable samples missed' },
  { key: 'tn', label: 'True negatives', meaning: 'clean samples left alone' },
];

export function MetricsTable({ run }: { run: Run }) {
  const before = run.modes.generator_only.metrics;
  const after = run.modes.generator_plus_verifier.metrics;

  return (
    <section aria-labelledby="metrics-title" nve-layout="column gap:sm">
      <div className="rate-head">
        <h2 id="metrics-title" nve-text="heading sm semibold">
          Counts
        </h2>
        <nve-icon-button
          icon-name="information-circle"
          container="flat"
          size="sm"
          aria-label="About these counts"
          popovertarget="counts-info"
        />
        <nve-toggletip id="counts-info">
          <ul nve-layout="column gap:xs" className="stage-notes plain-list">
            {ROWS.map(({ key, label, meaning }) => (
              <li key={key} nve-text="body sm">
                <strong>{label}:</strong> {meaning}
              </li>
            ))}
          </ul>
        </nve-toggletip>
      </div>
      <nve-grid aria-labelledby="metrics-title">
        <nve-grid-header>
          <nve-grid-column>Outcome</nve-grid-column>
          <nve-grid-column column-align="end">Generator only</nve-grid-column>
          <nve-grid-column column-align="end">Generator + verifier</nve-grid-column>
          <nve-grid-column column-align="end">Change</nve-grid-column>
        </nve-grid-header>
        {ROWS.map(({ key, label }) => (
          <nve-grid-row key={key}>
            <nve-grid-cell>{label}</nve-grid-cell>
            <nve-grid-cell>{before[key]}</nve-grid-cell>
            <nve-grid-cell>{after[key]}</nve-grid-cell>
            <nve-grid-cell>{fmtDelta(before[key], after[key], 'count')}</nve-grid-cell>
          </nve-grid-row>
        ))}
      </nve-grid>
    </section>
  );
}
