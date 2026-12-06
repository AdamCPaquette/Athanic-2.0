/**
 * Checks a model's structured answer against the JSON Schema it was asked to follow. Only the
 * keywords the engine's own schemas use are understood. A schema using any other keyword is
 * refused outright, so a rule is never silently left unchecked.
 */
export type Schema = Record<string, unknown>;

const CHECKED = ["type", "enum", "required", "properties", "additionalProperties", "items"];
/** Keywords that describe a value to the model without constraining it. */
const NOTES = ["description", "title"];

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function hasType(value: unknown, type: string): boolean {
  if (type === "null") return value === null;
  if (type === "array") return Array.isArray(value);
  if (type === "object") return isObject(value);
  if (type === "integer") return Number.isInteger(value);
  if (type === "number") return typeof value === "number" && Number.isFinite(value);
  return typeof value === type;
}

/** Throws if the schema uses a keyword `schemaErrors` would not check. */
export function assertCheckable(schema: Schema, at = "schema"): void {
  for (const key of Object.keys(schema)) {
    if (!CHECKED.includes(key) && !NOTES.includes(key)) {
      throw new Error(`${at}: the schema keyword "${key}" is not supported`);
    }
  }
  if (typeof schema.additionalProperties === "object") {
    throw new Error(`${at}: additionalProperties may only be true or false`);
  }
  for (const [name, child] of Object.entries((schema.properties ?? {}) as Schema)) {
    assertCheckable(child as Schema, `${at}.${name}`);
  }
  if (schema.items) assertCheckable(schema.items as Schema, `${at}[]`);
}

/** Everything wrong with `value`, in words a model can act on. Empty when it conforms. */
export function schemaErrors(value: unknown, schema: Schema, at = "answer"): string[] {
  const types = schema.type === undefined ? [] : [schema.type].flat().map(String);
  if (types.length && !types.some((t) => hasType(value, t))) {
    return [`${at} must be ${types.join(" or ")}`];
  }
  const errors: string[] = [];
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) {
    errors.push(`${at} must be one of ${schema.enum.map((v) => JSON.stringify(v)).join(", ")}`);
  }
  if (isObject(value)) {
    const properties = (schema.properties ?? {}) as Record<string, Schema>;
    for (const name of (schema.required ?? []) as string[]) {
      if (!(name in value)) errors.push(`${at} is missing "${name}"`);
    }
    for (const [name, child] of Object.entries(value)) {
      const rule = properties[name];
      if (rule) errors.push(...schemaErrors(child, rule, `${at}.${name}`));
      else if (schema.additionalProperties === false) {
        errors.push(`${at} has a property "${name}" that is not allowed`);
      }
    }
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, i) => {
      errors.push(...schemaErrors(item, schema.items as Schema, `${at}[${i}]`));
    });
  }
  return errors;
}
