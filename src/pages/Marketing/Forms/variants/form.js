import { getFieldVariant } from "./index";
import { printValue, toSource, toZod, zx } from "./schemaExpr";

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const key = (name) => (IDENTIFIER.test(name) ? name : JSON.stringify(name));

export function createField(variant) {
  const { defaults } = getFieldVariant(variant);
  return {
    variant,
    name: `name_${Math.random().toString().slice(-10)}`,
    label: defaults.label,
    description: defaults.description,
    placeholder: defaults.placeholder ?? "",
    required: true,
    disabled: false,
    ...(defaults.type ? { type: defaults.type } : {}),
    ...(defaults.min !== undefined ? { min: defaults.min } : {}),
    ...(defaults.max !== undefined ? { max: defaults.max } : {}),
    ...(defaults.step !== undefined ? { step: defaults.step } : {}),
  };
}

export function buildFormSchema(fields) {
  return toZod(
    zx.object(
      Object.fromEntries(
        fields
          .flat()
          .map((field) => [
            field.name,
            getFieldVariant(field.variant).schema(field),
          ])
      )
    )
  );
}

export function formSchemaSource(fields) {
  const entries = fields
    .flat()
    .map(
      (field) =>
        `  ${key(field.name)}: ${toSource(getFieldVariant(field.variant).schema(field))},`
    );
  return `const formSchema = z.object({\n${entries.join("\n")}\n})`;
}

export function formDefaultValues(fields) {
  return Object.fromEntries(
    fields
      .flat()
      .map((field) => [
        field.name,
        getFieldVariant(field.variant).defaultValue(field),
      ])
  );
}

export function formDefaultValuesSource(fields) {
  const entries = fields
    .flat()
    .map(
      (field) =>
        `  ${key(field.name)}: ${printValue(getFieldVariant(field.variant).defaultValue(field))},`
    );
  return `{\n${entries.join("\n")}\n}`;
}
