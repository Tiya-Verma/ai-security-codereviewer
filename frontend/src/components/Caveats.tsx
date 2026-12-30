import '@nvidia-elements/core/accordion/define.js';
import type { Run } from '../data/schema';

/**
 * Honest-reporting note shown with every metric view. Collapsed to one line by
 * default; n stays visible in that line, the detail expands on request.
 */
export function Caveats({ run }: { run: Run }) {
  return (
    <aside aria-label="How to read these numbers">
      <nve-accordion behavior-expand>
        <nve-accordion-header>
          <p nve-text="body sm">
            <strong>n = {run.corpus.samples} samples</strong>
            <span nve-text="muted"> · early signals, not conclusions. How to read these numbers</span>
          </p>
        </nve-accordion-header>
        <nve-accordion-content>
          <div nve-layout="column gap:xs">
            <p nve-text="body sm">
              The corpus is small and still growing (target 100 to 300), so treat differences as
              early signals, not conclusions.
            </p>
            <p nve-text="body sm">
              <strong>Hit definition (class-level):</strong> a finding is a true positive if it flags
              the sample’s labeled CWE anywhere in the diff.
            </p>
          </div>
        </nve-accordion-content>
      </nve-accordion>
    </aside>
  );
}
