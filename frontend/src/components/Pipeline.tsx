import '@nvidia-elements/core/card/define.js';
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
    name: 'Scored against labels (generator + verifier)',
    value: `TP ${scored.tp} · FP ${scored.fp} · FN ${scored.fn} · TN ${scored.tn}`,
    details: ['Class-level hit: a finding counts if it flags the sample’s labeled CWE.'],
  };
  const notRecorded: Stage = {
    name: 'Severity threshold and suppression',
    value: 'Not recorded',
    details: ['The benchmark does not yet save findings these filters drop.'],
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
    <section aria-labelledby="pipeline-title" nve-layout="column gap:md">
      <h2 id="pipeline-title" nve-text="heading sm medium">
        Pipeline
      </h2>
      <ol className="pipeline">
        {stages(run).map((s, i) => (
          <li key={s.name}>
            <nve-card>
              <nve-card-content>
                <p nve-text="body sm muted">
                  Step {i + 1}: {s.name}
                </p>
                <p nve-text="heading sm medium">{s.value}</p>
                {s.details.map((d) => (
                  <p key={d} nve-text="body sm muted">
                    {d}
                  </p>
                ))}
              </nve-card-content>
            </nve-card>
          </li>
        ))}
      </ol>
    </section>
  );
}
