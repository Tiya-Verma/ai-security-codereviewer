import '@testing-library/jest-dom/vitest';

// TEST-ONLY SHIM. jsdom (29.x) does not implement `adoptedStyleSheets` on
// Document or ShadowRoot; every browser Elements supports does. Elements
// dropped its polyfill on purpose (NVIDIA/elements#526), and nve-grid-column
// reads the property when it connects and disconnects. Without this, unmounting
// a grid throws inside jsdom. See ISSUES.md "nve-grid-column throws under jsdom".
for (const proto of [Document.prototype, ShadowRoot.prototype]) {
  if (!('adoptedStyleSheets' in proto)) {
    const sheets = new WeakMap<object, CSSStyleSheet[]>();
    Object.defineProperty(proto, 'adoptedStyleSheets', {
      configurable: true,
      get(this: object) {
        return sheets.get(this) ?? [];
      },
      set(this: object, value: CSSStyleSheet[]) {
        sheets.set(this, value);
      },
    });
  }
}

// TEST-ONLY SHIM. jsdom (29.x) has ElementInternals but not `states`
// (CustomStateSet). Elements' grid row/cell controllers call states.add/delete
// on every update. A plain Set per instance matches the API they use.
// See ISSUES.md "Elements grid needs ElementInternals.states".
if (typeof ElementInternals !== 'undefined' && !('states' in ElementInternals.prototype)) {
  const states = new WeakMap<object, Set<string>>();
  Object.defineProperty(ElementInternals.prototype, 'states', {
    configurable: true,
    get(this: object) {
      let set = states.get(this);
      if (!set) states.set(this, (set = new Set<string>()));
      return set;
    },
  });
}

// TEST-ONLY SHIM. jsdom has no ResizeObserver (a long-standing, well-known gap).
// nve-grid-header and nve-select's form-control layout observe size. No layout
// happens in jsdom, so a no-op observer is accurate.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// TEST-ONLY SHIM. jsdom has no Popover API. nve-select opens its option list
// with the native showPopover() and wraps it per instance, so it must be writable
// (as in browsers). No top layer exists in jsdom, so no-ops suffice.
for (const name of ['showPopover', 'hidePopover', 'togglePopover'] as const) {
  if (!(name in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, name, { configurable: true, writable: true, value: () => undefined });
  }
}
