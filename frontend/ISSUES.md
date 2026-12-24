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
