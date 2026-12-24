import { z } from 'zod';

/** Paths of keys present in `value` that `schema` does not declare. */
export function unknownKeys(schema: z.ZodType, value: unknown, path = ''): string[] {
  if (schema instanceof z.ZodOptional || schema instanceof z.ZodNullable) {
    return value == null ? [] : unknownKeys(schema.unwrap() as z.ZodType, value, path);
  }
  if (schema instanceof z.ZodArray && Array.isArray(value)) {
    // Report each unknown path once, not once per element.
    const seen = new Set<string>();
    value.forEach((item) =>
      unknownKeys(schema.element as z.ZodType, item, `${path}[]`).forEach((p) => seen.add(p)),
    );
    return [...seen];
  }
  if (schema instanceof z.ZodObject && value !== null && typeof value === 'object') {
    const shape = schema.shape as Record<string, z.ZodType>;
    const out: string[] = [];
    for (const [key, child] of Object.entries(value)) {
      const childPath = path ? `${path}.${key}` : key;
      const childSchema = shape[key];
      if (childSchema === undefined) out.push(childPath);
      else out.push(...unknownKeys(childSchema, child, childPath));
    }
    return out;
  }
  return [];
}
