import { zx } from "./schemaExpr";

export const lit = (value) => {
  const text = value ?? "";
  return /["\\{}\n]/.test(text) ? `{${JSON.stringify(text)}}` : `"${text}"`;
};

export function stringSchema(field, message = "Required") {
  let schema = zx.string();
  if (field.required) {
    schema = field.min
      ? schema.min(field.min, {
          message: `Must be at least ${field.min} characters`,
        })
      : schema.min(1, { message });
  }
  if (field.max) {
    schema = schema.max(field.max, {
      message: `Must be at most ${field.max} characters`,
    });
  }
  return schema;
}

export function optionalUnlessRequired(field, schema) {
  return field.required ? schema : schema.optional();
}
