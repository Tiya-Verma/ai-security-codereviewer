// JSX types for Elements Web Components (React 19 path), per
// https://nvidia.github.io/elements/docs/integrations/react/
import type { CustomElements } from '@nvidia-elements/core/custom-elements-jsx';

declare module 'react/jsx-runtime' {
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IntrinsicElements extends CustomElements {}
  }
}
