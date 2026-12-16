import { getFieldVariant } from "../variants";
import { formDefaultValuesSource, formSchemaSource } from "../variants/form";

const submitToast = `toast(
      <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
        <code className="text-white">{JSON.stringify(values, null, 2)}</code>
      </pre>
    )`;

const reactHookForm = {
  imports: [
    'import { Controller, useForm } from "react-hook-form"',
    'import { zodResolver } from "@hookform/resolvers/zod"',
  ],
  setup: (defaultValues) => `const form = useForm({
  resolver: zodResolver(formSchema),
  defaultValues: ${defaultValues},
})

function onSubmit(values) {
  try {
    ${submitToast}
  } catch (error) {
    console.error("Form submission error", error)
    toast.error("Failed to submit the form. Please try again.")
  }
}`,
  form: (fields) => `<form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto max-w-3xl py-10">
  <FieldGroup>
${fields}
    <Button type="submit">Submit</Button>
  </FieldGroup>
</form>`,
  field: (name, shell) => `<Controller
  name=${JSON.stringify(name)}
  control={form.control}
  render={({ field, fieldState }) => (
${shell({
  id: "field.name",
  name: "field.name",
  value: "field.value",
  onChange: (value) => `field.onChange(${value})`,
  onBlur: "field.onBlur",
  invalid: "fieldState.invalid",
  error: "<FieldError errors={[fieldState.error]} />",
})}
  )}
/>`,
};

const indent = (source, spaces) =>
  source
    .split("\n")
    .map((line) => (line ? " ".repeat(spaces) + line : line))
    .join("\n");

function escapeText(text) {
  return /[{}<>]/.test(text) ? `{${JSON.stringify(text)}}` : text;
}

function fieldShellSource(field, s, control) {
  const layout = getFieldVariant(field.variant).layout ?? "stacked";
  const label = `<FieldLabel htmlFor={${s.id}}>${escapeText(field.label)}</FieldLabel>`;
  const description = field.description
    ? `<FieldDescription>${escapeText(field.description)}</FieldDescription>`
    : "";
  const message = `{${s.invalid} && ${s.error}}`;

  if (layout === "stacked") {
    return [
      `<Field data-invalid={${s.invalid}}>`,
      indent(
        [label, control, description, message].filter(Boolean).join("\n"),
        2
      ),
      "</Field>",
    ].join("\n");
  }

  const content = [
    "<FieldContent>",
    indent([label, description, message].filter(Boolean).join("\n"), 2),
    "</FieldContent>",
  ].join("\n");
  const parts =
    layout === "control-first" ? [control, content] : [content, control];
  const className =
    layout === "control-last" ? ' className="rounded-lg border p-4"' : "";

  return [
    `<Field orientation="horizontal" data-invalid={${s.invalid}}${className}>`,
    indent(parts.join("\n"), 2),
    "</Field>",
  ].join("\n");
}

const FIELD_PARTS = [
  "Field",
  "FieldContent",
  "FieldDescription",
  "FieldError",
  "FieldGroup",
  "FieldLabel",
];
const COL_SPAN = { 2: "col-span-6", 3: "col-span-4" };

export function generateFormCode(fields) {
  const renderField = (field) => {
    const variant = getFieldVariant(field.variant);
    return reactHookForm.field(field.name, (binding) =>
      indent(
        fieldShellSource(field, binding, variant.control(field, binding)),
        4
      )
    );
  };

  const body = fields
    .map((entry) =>
      Array.isArray(entry)
        ? `<div className="grid grid-cols-12 gap-4">\n${entry
            .map(
              (field) =>
                `  <div className="${COL_SPAN[entry.length] ?? "col-span-12"}">\n${indent(renderField(field), 4)}\n  </div>`
            )
            .join("\n")}\n</div>`
        : renderField(entry)
    )
    .map((source) => indent(source, 4))
    .join("\n");

  const markup = reactHookForm.form(body);
  const usedFieldParts = FIELD_PARTS.filter((part) =>
    new RegExp(`<${part}[\\s>]`).test(markup)
  );

  const flat = fields.flat();
  const imports = [
    '"use client"',
    "",
    ...reactHookForm.imports,
    'import { toast } from "sonner"',
    'import { z } from "zod"',
    ...new Set(
      flat.flatMap((field) => getFieldVariant(field.variant).imports(field))
    ),
    'import { Button } from "@/components/ui/button"',
    `import { ${usedFieldParts.join(", ")} } from "@/components/ui/field"`,
  ];
  const declarations = [
    ...new Set(
      flat.flatMap((field) => getFieldVariant(field.variant).declarations ?? [])
    ),
  ];

  return [
    imports.join("\n"),
    ...declarations,
    formSchemaSource(fields),
    `export default function MyForm() {
${indent(reactHookForm.setup(formDefaultValuesSource(fields)), 2)}

  return (
${indent(markup, 4)}
  )
}`,
  ].join("\n\n");
}
