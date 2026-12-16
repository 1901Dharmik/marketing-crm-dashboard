import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Braces, Code, Eye, Files } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateFormCode } from "../lib/formCode";
import { getFieldVariant } from "../variants";
import { buildFormSchema, formDefaultValues } from "../variants/form";
import { FieldShell } from "./FieldShell";

const COL_SPAN = { 2: "col-span-6", 3: "col-span-4" };

function FieldPreview({ field, control }) {
  const { Control: VariantControl } = getFieldVariant(field.variant);
  const id = `preview-${field.name}`;

  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: bound, fieldState }) => (
        <FieldShell
          field={field}
          id={id}
          invalid={fieldState.invalid}
          error={fieldState.error}
        >
          <VariantControl
            field={field}
            id={id}
            value={bound.value}
            onChange={bound.onChange}
            onBlur={bound.onBlur}
            invalid={fieldState.invalid}
          />
        </FieldShell>
      )}
    />
  );
}

function renderFormFields(fields, control) {
  return fields.map((entry, index) =>
    Array.isArray(entry) ? (
      <div key={index} className="grid grid-cols-12 gap-4">
        {entry.map((field) => (
          <div
            key={field.name}
            className={COL_SPAN[entry.length] ?? "col-span-12"}
          >
            <FieldPreview field={field} control={control} />
          </div>
        ))}
      </div>
    ) : (
      <FieldPreview key={entry.name} field={entry} control={control} />
    )
  );
}

export function FormPreview({ formFields }) {
  const form = useForm({
    resolver: zodResolver(buildFormSchema(formFields)),
    defaultValues: formDefaultValues(formFields),
  });

  const generatedCode = useMemo(
    () => generateFormCode(formFields),
    [formFields]
  );

  const onSubmit = (data) => {
    toast(
      <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
        <code className="text-white">{JSON.stringify(data, null, 2)}</code>
      </pre>
    );
  };

  return (
    <div className="w-full h-full col-span-1 rounded-xl flex justify-center">
      <Tabs defaultValue="preview" className="w-full">
        <TabsList>
          <TabsTrigger value="preview">
            <div className="flex items-center gap-1">
              <Eye className="size-4" />
              <span className="text-sm">Preview</span>
            </div>
          </TabsTrigger>
          <TabsTrigger value="json">
            <div className="flex items-center gap-1">
              <Braces className="size-4" />
              <span className="text-sm">JSON</span>
            </div>
          </TabsTrigger>
          <TabsTrigger value="code">
            <div className="flex items-center gap-1">
              <Code className="size-4" />
              <span className="text-sm">Code</span>
            </div>
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="preview"
          className="space-y-4 h-full md:max-h-[70vh] overflow-auto"
        >
          {formFields.length > 0 ? (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="py-5 max-w-lg"
            >
              <FieldGroup>
                {renderFormFields(formFields, form.control)}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => form.reset()}
                    className="w-fit"
                  >
                    Reset
                  </Button>
                  <Button type="submit" className="w-fit">
                    Submit
                  </Button>

                </div>
              </FieldGroup>
            </form>
          ) : (
            <div className="h-[50vh] flex justify-center items-center">
              <p>No form element selected yet.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="json">
          {formFields.length > 0 ? (
            <pre className="p-4 text-sm bg-secondary rounded-lg h-full md:max-h-[70vh] overflow-auto">
              {JSON.stringify(formFields, null, 2)}
            </pre>
          ) : (
            <div className="h-[50vh] flex justify-center items-center">
              <p>No form element selected yet.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="code">
          {formFields.length > 0 ? (
            <div className="relative">
              <Button
                type="button"
                className="absolute right-2 top-2"
                variant="secondary"
                size="icon"
                onClick={() => {
                  navigator.clipboard.writeText(generatedCode);
                  toast.success("Code copied to clipboard!");
                }}
              >
                <Files className="size-4" />
              </Button>
              <pre className="p-4 text-sm bg-slate-950 text-slate-100 rounded-lg h-full md:max-h-[70vh] overflow-auto">
                <code>{generatedCode}</code>
              </pre>
            </div>
          ) : (
            <div className="h-[50vh] flex justify-center items-center">
              <p>No form element selected yet.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
