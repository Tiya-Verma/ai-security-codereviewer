import { z } from 'zod';
import { describe, expect, it } from 'vitest';
import { unknownKeys } from './unknownKeys';

// TEST FIXTURES: toy schemas, not benchmark data.
const S = z.object({ a: z.number(), list: z.array(z.object({ b: z.string() })), opt: z.object({ c: z.number() }).optional() });

describe('unknownKeys', () => {
  it('finds nothing when the value matches the schema', () => {
    expect(unknownKeys(S, { a: 1, list: [{ b: 'x' }] })).toEqual([]);
  });
  it('reports nested and array paths once each', () => {
    expect(
      unknownKeys(S, { a: 1, extra: 1, list: [{ b: 'x', z: 1 }, { b: 'y', z: 2 }], opt: { c: 1, d: 1 } }),
    ).toEqual(['extra', 'list[].z', 'opt.d']);
  });
});
