# Elements issue log

Entries follow the template in `CLAUDE.md`. Library problems only; mistakes in my
own understanding of the API are noted as such.

### nve-grid-column throws under jsdom (no `adoptedStyleSheets`)
- Date: 2026-12-24
- Elements package + version: @nvidia-elements/core 2.34.0
- Browser/OS: jsdom 29.1.1 under Vitest 5.1.2, Node 22.15.0, macOS. Not a browser.
- Type: DX/tooling (possible docs gap). **Not a library bug**: every browser Elements supports has `adoptedStyleSheets`.
- What I expected: unmounting an `<nve-grid>` in a React Testing Library test to be silent.
- What happened: `TypeError: Cannot read properties of undefined (reading 'filter')` from
  `grid/column/column.js:58` (`disconnectedCallback`), once per column removed. Tests still pass, but
  Vitest reports uncaught errors (69 in this suite). Lines 104 and 125 spread the same property, so
  column width/alignment styling would also fail under jsdom.
- Minimal reproduction:
  ```ts
  // vitest, environment: jsdom
  import '@nvidia-elements/core/grid/define.js';
  const col = document.createElement('nve-grid-column');
  document.body.append(col);
  col.remove(); // throws: this.#r.adoptedStyleSheets is undefined
  ```
  Root cause: `new JSDOM().window.document.adoptedStyleSheets === undefined`.
- Workaround used: test-only getter/setter shim in `src/test/setup.ts`.
- Already reported upstream? No matching issue (searched "adoptedStyleSheets" and "jsdom", 2026-12-24).
  Related: NVIDIA/elements#526 removed the constructed-stylesheet polyfill on purpose.
- Worth an upstream contribution? Maybe. A short "testing with jsdom" note in the docs (or a guard
  in `disconnectedCallback`) would save users this confusion. Ask maintainers first, since #526 shows
  they chose not to polyfill.
- Status: logged

### Elements grid needs `ElementInternals.states`, which jsdom lacks
- Date: 2026-12-24
- Elements package + version: @nvidia-elements/core 2.34.0
- Browser/OS: jsdom 29.1.1 under Vitest 5.1.2, Node 22.15.0, macOS. Not a browser.
- Type: DX/tooling. **Not a library bug**: CustomStateSet is supported in current browsers.
- What I expected: grid rows to update quietly in tests.
- What happened: `TypeError: Cannot read properties of undefined (reading 'delete')` from
  `internal/controllers/state-selected.controller.js:15` (`hostUpdated`), on every row update.
- Minimal reproduction: in jsdom, `customElements.define('x-a', class extends HTMLElement {
  constructor() { super(); this.i = this.attachInternals(); } })`, then
  `document.createElement('x-a').i.states` is `undefined`.
- Workaround used: test-only `states` shim (a Set per instance) in `src/test/setup.ts`.
- Already reported upstream? No matching issue found (searched "jsdom", 2026-12-24).
- Worth an upstream contribution? Pairs with the entry above: **contribution candidate** as one
  docs PR, "Testing Elements in jsdom: required shims" (`adoptedStyleSheets`, `ElementInternals.states`, plus the generic `ResizeObserver` and Popover API
  (`showPopover`) stubs that `nve-grid-header` and `nve-select` also need).
  Open an issue first to ask whether maintainers want that documented.
- Status: logged

### nve-toggletip content sits above centre when it uses nve-text
- Date: 2026-12-30
- Elements package + version: @nvidia-elements/core 2.34.0, @nvidia-elements/styles 2.2.1
- Browser/OS: Chromium (Playwright headless shell 1248) and Arc, macOS. Needs a browser with
  `text-box-trim` support.
- Type: bug (visual), possibly a docs gap
- What I expected: one line of text in a toggletip to sit centred vertically, with equal space
  above the capitals and below the baseline.
- What happened: the text sits about 4px high. Measured from rendered pixels at 2x: 9px above
  the cap height, 17px below the baseline (box 35px tall). Two causes combine:
  `toggletip.css` sets `#content { margin: calc(var(--padding) * -.5) 0 }` (−8px top and bottom),
  which assumes untrimmed line-height; `nve-text` applies `text-box-trim: trim-both` with
  `text-box-edge: cap alphabetic`, so a one-line paragraph is only ~9px tall. The content's
  outer height goes negative, the host's flex cross size clamps to 0, and only the top
  negative margin takes effect.
- Minimal reproduction:
  ```html
  <nve-toggletip id="t"><p nve-text="body sm">Per-sample records were not saved in this run.</p></nve-toggletip>
  <nve-button popovertarget="t">open</nve-button>
  ```
  Open it and compare the space above the capitals with the space below the baseline. The
  same text without `nve-text` (untrimmed) is centred.
- Workaround used: `nve-toggletip > :not([slot]) { margin-block: calc(var(--nve-ref-size-400) * 0.5) }`
  in `src/app.css`, which gives back the half-padding. Centred to within 1px afterwards.
- Already reported upstream? Not searched yet. Search NVIDIA/elements issues for "toggletip"
  and "text-box-trim" before opening one.
- Worth an upstream contribution? Yes, probably the best candidate so far: a small CSS
  fix in `toggletip.css` (drop the negative margin, or skip it when content is trimmed),
  clearly reproducible, and visible in the library's own typography pairing.
  Ask maintainers which fix they prefer.
- Status: logged
