import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { getFieldVariant } from "../variants";

export function FieldShell({ field, id, invalid, error, children }) {
  const layout = getFieldVariant(field.variant).layout ?? "stacked";
  const label = (
    <FieldLabel htmlFor={id}>
      {field.label}
      {field.required && (
        <span aria-hidden="true" className="text-destructive">
          {" "}
          *
        </span>
      )}
    </FieldLabel>
  );
  const description = field.description ? (
    <FieldDescription>{field.description}</FieldDescription>
  ) : null;
  const message = invalid ? <FieldError errors={[error]} /> : null;

  if (layout === "stacked") {
    return (
      <Field data-invalid={invalid} className={field.className}>
        {label}
        {children}
        {description}
        {message}
      </Field>
    );
  }

  const content = (
    <FieldContent>
      {label}
      {description}
      {message}
    </FieldContent>
  );

  return (
    <Field
      orientation="horizontal"
      data-invalid={invalid}
      className={
        layout === "control-last"
          ? `rounded-lg border p-4 ${field.className || ""}`.trim()
          : field.className
      }
    >
      {layout === "control-first" ? children : content}
      {layout === "control-first" ? content : children}
    </Field>
  );
}
