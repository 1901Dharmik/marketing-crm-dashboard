import { useState } from "react";
import { FilePlus2, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EditFieldDialog } from "./components/EditFieldDialog";
import { DRAG_VARIANT_MIME, FieldSelector } from "./components/FieldSelector";
import { FormFieldList } from "./components/FormFieldList";
import { FormPreview } from "./components/FormPreview";
import { createField } from "./variants/form";

export default function FormBuilder() {
  const [formFields, setFormFields] = useState([]);
  const [selectedField, setSelectedField] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEmptyDropActive, setIsEmptyDropActive] = useState(false);

  const addFormField = (variant, insertIndex) => {
    const newField = createField(variant);
    setFormFields((prev) => {
      if (typeof insertIndex === "number") {
        const next = [...prev];
        next.splice(insertIndex, 0, newField);
        return next;
      }
      return [...prev, newField];
    });
  };

  const findFieldPath = (fields, name) => {
    for (let i = 0; i < fields.length; i++) {
      const entry = fields[i];
      if (Array.isArray(entry)) {
        for (let j = 0; j < entry.length; j++) {
          if (entry[j].name === name) return [i, j];
        }
      } else if (entry.name === name) {
        return [i];
      }
    }
    return null;
  };

  const updateFormField = (path, updates) => {
    setFormFields((prev) => {
      const next = structuredClone(prev);
      if (path.length === 2) {
        next[path[0]][path[1]] = { ...next[path[0]][path[1]], ...updates };
      } else {
        next[path[0]] = { ...next[path[0]], ...updates };
      }
      return next;
    });
  };

  const openEditDialog = (field) => {
    setSelectedField(field);
    setIsDialogOpen(true);
  };

  const handleSaveField = (updatedField) => {
    if (selectedField) {
      const path = findFieldPath(formFields, selectedField.name);
      if (path) {
        updateFormField(path, updatedField);
      }
    }
    setIsDialogOpen(false);
  };

  const handleEmptyDragOver = (e) => {
    if (!Array.from(e.dataTransfer?.types ?? []).includes(DRAG_VARIANT_MIME)) {
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setIsEmptyDropActive(true);
  };

  const handleEmptyDrop = (e) => {
    const variant = e.dataTransfer.getData(DRAG_VARIANT_MIME);
    setIsEmptyDropActive(false);
    if (!variant) return;
    e.preventDefault();
    addFormField(variant);
  };

  return (
    <section className="p-4 md:p-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 max-w-5xl">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Form Builder</h1>
          <p className="text-sm text-muted-foreground">
            Click or drag components from the selector to build your React Hook
            Form with live Zod validation preview, JSON, and copyable JSX code.
          </p>
        </div>
        {formFields.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setFormFields([]);
              setSelectedField(null);
            }}
            className="w-fit shrink-0"
          >
            <RotateCcw className="mr-1.5 size-3.5" />
            Reset Form
          </Button>
        )}
      </div>

      {formFields.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-8">
          <div className="w-full h-full col-span-1 md:space-x-3 md:max-h-[75vh] flex flex-col md:flex-row">
            <div className="flex flex-col md:flex-row gap-3">
              <FieldSelector addFormField={addFormField} />
              <Separator orientation="vertical" className="hidden md:block" />
              <Separator orientation="horizontal" className="md:hidden" />
            </div>
            <FormFieldList
              formFields={formFields}
              setFormFields={setFormFields}
              openEditDialog={openEditDialog}
              onDropVariant={addFormField}
            />
          </div>

          <div className="col-span-1 w-full h-full">
            <FormPreview
              key={JSON.stringify(formFields)}
              formFields={formFields}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row items-stretch gap-3">
          <div className="flex flex-col md:flex-row gap-3">
            <FieldSelector addFormField={addFormField} />
            <Separator orientation="vertical" className="hidden md:block" />
            <Separator orientation="horizontal" className="md:hidden" />
          </div>
          <div
            onDragOver={handleEmptyDragOver}
            onDragLeave={() => setIsEmptyDropActive(false)}
            onDrop={handleEmptyDrop}
            className={cn(
              "flex-1 flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center min-h-[50vh] transition-colors",
              isEmptyDropActive
                ? "border-primary bg-primary/10"
                : "bg-muted/20"
            )}
          >
            <FilePlus2 className="size-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">No fields added yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Click or drag any field component from the left to get started.
            </p>
          </div>
        </div>
      )}

      <EditFieldDialog
        key={selectedField?.name ?? "empty"}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        field={selectedField}
        onSave={handleSaveField}
      />
    </section>
  );
}
