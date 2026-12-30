import '@nvidia-elements/core/card/define.js';
import { fmtDelta, fmtRate } from '../data/format';
import { RATE_INFO, directionWords, type RateKey } from '../data/metricInfo';
import type { Run } from '../data/schema';

const KEYS: RateKey[] = ['false_positives_per_pr', 'precision', 'recall'];

/** The three numbers a reader needs first, each as before → after with the change in words. */
export function KeyNumbers({ run }: { run: Run }) {
  const before = run.modes.generator_only.metrics;
  const after = run.modes.generator_plus_verifier.metrics;
  return (
    <section aria-labelledby="key-numbers-title" nve-layout="column gap:sm">
      <div className="section-head">
        <h2 id="key-numbers-title" nve-text="heading sm semibold">
          Generator only vs generator + verifier
        </h2>
        <p nve-text="label sm muted">n = {after.samples} samples</p>
      </div>
      <ul className="tiles key-tiles">
        {KEYS.map((key) => (
          <li key={key}>
            <nve-card>
              <nve-card-content>
                <div nve-layout="column gap:sm" className="tile">
                  <p nve-text="label sm muted">{RATE_INFO[key].label}</p>
                  <p nve-text="heading lg semibold" className="key-value">
                    {fmtRate(before[key])} <span aria-hidden="true">→</span>
                    <span className="visually-hidden">to</span> {fmtRate(after[key])}
                  </p>
                  <p nve-text="body sm">
                    <span className="num">{fmtDelta(before[key], after[key], 'rate')}</span> ·{' '}
                    {directionWords(key, before, after)}
                  </p>
                </div>
              </nve-card-content>
            </nve-card>
          </li>
        ))}
      </ul>
    </section>
  );
}
