import '@nvidia-elements/core/badge/define.js';
import '@nvidia-elements/core/card/define.js';
import '@nvidia-elements/core/icon-button/define.js';
import '@nvidia-elements/core/toggletip/define.js';
import { stageCounts } from '../data/pipeline';
import type { Run } from '../data/schema';

interface Stage {
  name: string;
  value: string;
  details: string[];
}

function stages(run: Run): Stage[] {
  const scored = run.modes.generator_plus_verifier.metrics;
  const scoredStage: Stage = {
    name: 'Scored',
    // Non-breaking spaces keep each pair together and the "·" on the line before a wrap.
    value: `TP\u00a0${scored.tp}\u00a0· FP\u00a0${scored.fp}\u00a0· FN\u00a0${scored.fn}\u00a0· TN\u00a0${scored.tn}`,
    details: [
      'Generator + verifier findings against the labels.',
      'Class-level hit: a finding counts if it flags the sample’s labeled CWE.',
    ],
  };
  const notRecorded: Stage = {
    name: 'Filters',
    value: 'Not recorded',
    details: [
      'Severity threshold and suppression.',
      'The benchmark does not yet save findings these filters drop.',
    ],
  };

  if (!run.samples) {
    const missing = 'Per-sample records were not saved in this run.';
    return [
      { name: 'Input', value: `${run.corpus.samples} labeled samples`, details: ['Context mode not recorded.'] },
      { name: 'Generator', value: 'Not recorded', details: [missing] },
      { name: 'Verifier', value: 'Not recorded', details: [missing] },
      notRecorded,
      scoredStage,
    ];
  }

  const c = stageCounts(run.samples);
  return [
    {
      name: 'Input',
      value: `${c.samples} labeled samples`,
      details: [
        `Context mode: ${run.context ?? 'not recorded'}`,
        `Extra context file supplied for ${c.contextProvided} of ${c.samples} samples`,
      ],
    },
    {
      name: 'Generator',
      value: `${c.generated.findings} findings`,
      details: [
        `${c.generated.hits} match the labeled CWE`,
        'Counted after the severity threshold and suppression.',
      ],
    },
    {
      name: 'Verifier',
      value: `${c.verified.total} verdicts`,
      details: [
        `Upheld ${c.verified.upheld} (${c.verified.upheldHits} match the labeled CWE)`,
        `Rejected ${c.verified.rejected} (${c.verified.rejectedHits} match the labeled CWE)`,
        'The verifier sees raw generator output, so this can exceed the generator count.',
      ],
    },
    notRecorded,
    scoredStage,
  ];
}

export function Pipeline({ run }: { run: Run }) {
  return (
    <section aria-labelledby="pipeline-title" nve-layout="column gap:sm">
      <h2 id="pipeline-title" nve-text="heading sm semibold">
        Pipeline
      </h2>
      <ol className="tiles">
        {stages(run).map((s, i) => (
          <li key={s.name}>
            <nve-card>
              <nve-card-content>
                <div nve-layout="column gap:sm" className="tile">
                  <div className="tile-head">
                    <p nve-text="label sm muted">
                      <span className="num">{i + 1}</span> · {s.name}
                    </p>
                    <nve-icon-button
                      icon-name="information-circle"
                      container="flat"
                      size="sm"
                      aria-label={`About ${s.name}`}
                      popovertarget={`stage-notes-${i}`}
                    />
                  </div>
                  {s.value === 'Not recorded' ? (
                    <nve-badge status="ignored">Not recorded</nve-badge>
                  ) : (
                    <p nve-text="body lg semibold" className="num">
                      {s.value}
                    </p>
                  )}
                  <nve-toggletip id={`stage-notes-${i}`}>
                    <div nve-layout="column gap:xs" className="stage-notes">
                      {s.details.map((d) => (
                        <p key={d} nve-text="body sm">
                          {d}
                        </p>
                      ))}
                    </div>
                  </nve-toggletip>
                </div>
              </nve-card-content>
            </nve-card>
          </li>
        ))}
      </ol>
    </section>
  );
}
