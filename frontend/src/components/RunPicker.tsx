import '@nvidia-elements/core/select/define.js';
import type { RunIndex } from '../data/schema';

interface Props {
  index: RunIndex;
  value: string;
  onChange: (file: string) => void;
}

export function RunPicker({ index, value, onChange }: Props) {
  return (
    <nve-select className="run-picker">
      <label htmlFor="run-picker">Benchmark run</label>
      <select id="run-picker" value={value} onChange={(e) => onChange(e.target.value)}>
        {index.runs.map((r) => (
          <option key={r.file} value={r.file}>
            {r.generated_at.slice(0, 16).replace('T', ' ')} UTC ·{' '}
            {r.context ? `${r.context} context` : 'context not recorded'}
            {r.file === index.latest ? ' · latest' : ''}
            {r.has_samples ? '' : ' · summary only'}
          </option>
        ))}
      </select>
    </nve-select>
  );
}
