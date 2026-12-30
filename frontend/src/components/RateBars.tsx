import '@nvidia-elements/core/icon-button/define.js';
import '@nvidia-elements/core/meter/define.js';
import '@nvidia-elements/core/toggletip/define.js';
import { fmtRate } from '../data/format';
import { RATE_INFO, RATE_KEYS, scaleMax } from '../data/metricInfo';
import type { Run } from '../data/schema';

/*
 * Two series, colored with Elements palette variants. orange-pumpkin and
 * blue-cobalt (both step 1100) pass the dataviz palette validator in light and
 * dark: chroma, CVD separation (ΔE 27.8) and 3:1 contrast. Identity never rests
 * on color alone: every bar has its mode written beside it.
 */
const SERIES = [
  { mode: 'generator_only', label: 'Generator only', color: 'orange-pumpkin' },
  { mode: 'generator_plus_verifier', label: 'Generator + verifier', color: 'blue-cobalt' },
] as const;

export function RateBars({ run }: { run: Run }) {
  const before = run.modes.generator_only.metrics;
  const after = run.modes.generator_plus_verifier.metrics;
  return (
    <section aria-labelledby="rates-title" nve-layout="column gap:sm">
      <div className="section-head">
        <h2 id="rates-title" nve-text="heading sm semibold">
          Rates
        </h2>
        <ul className="legend" aria-label="Legend">
          {SERIES.map((s) => (
            <li key={s.mode} nve-text="label sm muted">
              <span className={`swatch swatch-${s.color}`} aria-hidden="true" />
              {s.label}
            </li>
          ))}
        </ul>
      </div>
      <nve-card>
        <nve-card-content>
          <div className="rates">
            {RATE_KEYS.map((key) => {
              const max = scaleMax(key, before, after);
              const info = RATE_INFO[key];
              return (
                <div key={key} className="rate" role="group" aria-labelledby={`rate-${key}`}>
                  <div className="rate-head">
                    <p id={`rate-${key}`} nve-text="body semibold">
                      {info.label}
                      {max !== 1 && <span nve-text="muted regular"> (scale 0–{max})</span>}
                    </p>
                    <nve-icon-button
                      icon-name="information-circle"
                      container="flat"
                      size="sm"
                      aria-label={`About ${info.label}`}
                      popovertarget={`rate-info-${key}`}
                    />
                    <nve-toggletip id={`rate-info-${key}`}>
                      <p nve-text="body sm" className="stage-notes">
                        {info.meaning}
                      </p>
                    </nve-toggletip>
                  </div>
                  <div className="bars">
                    {SERIES.map((s) => {
                      const value = run.modes[s.mode].metrics[key];
                      const id = `bar-${key}-${s.mode}`;
                      return (
                        <div key={s.mode} className="bar-row">
                          <span id={id} nve-text="label sm muted">
                            {s.label}
                          </span>
                          <nve-meter
                            value={value}
                            max={max}
                            color={s.color}
                            aria-labelledby={`rate-${key} ${id}`}
                            aria-valuetext={fmtRate(value)}
                          />
                          <span nve-text="body sm semibold" className="num bar-value">
                            {fmtRate(value)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </nve-card-content>
      </nve-card>
    </section>
  );
}
