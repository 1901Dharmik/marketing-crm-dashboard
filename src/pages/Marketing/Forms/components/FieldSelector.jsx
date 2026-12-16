import { GripVertical, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fieldVariants } from "../variants";

export const DRAG_VARIANT_MIME = "application/x-form-field-variant";

export function FieldSelector({ addFormField }) {
  const handleDragStart = (e, variantName) => {
    e.dataTransfer.setData(DRAG_VARIANT_MIME, variantName);
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <div className="flex md:flex-col items-start flex-wrap md:flex-nowrap gap-3 md:max-h-[70vh] overflow-y-auto pr-1">
      {fieldVariants.map((variant) => (
        <div className="flex items-center gap-1" key={variant.name}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            draggable
            onDragStart={(e) => handleDragStart(e, variant.name)}
            onClick={() => addFormField(variant.name)}
            className="rounded-full gap-1.5 cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="size-3.5 text-muted-foreground/70" />
            <span>{variant.name}</span>
            <Plus className="size-3 text-muted-foreground/70" />
            {variant.isNew && (
              <Badge
                variant="secondary"
                className="md:hidden ml-1 px-1.5 py-0 text-[10px]"
              >
                New
              </Badge>
            )}
          </Button>
          {variant.isNew && (
            <Badge
              variant="secondary"
              className="hidden md:inline-flex ml-1 px-1.5 py-0 text-[10px]"
            >
              New
            </Badge>
          )}
        </div>
      ))}
    </div>
  );
}
