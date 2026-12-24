import type { Run } from '../data/schema';

/** Honest-reporting note shown with every metric view. */
export function Caveats({ run }: { run: Run }) {
  return (
    <aside aria-label="How to read these numbers" className="caveats" nve-layout="column gap:xs">
      <p nve-text="body sm">
        <strong>n = {run.corpus.samples} samples.</strong> The corpus is small and still growing
        (target 100 to 300), so treat differences as early signals, not conclusions.
      </p>
      <p nve-text="body sm">
        <strong>Hit definition (class-level):</strong> a finding is a true positive if it flags the
        sample’s labeled CWE anywhere in the diff.
      </p>
    </aside>
  );
}
