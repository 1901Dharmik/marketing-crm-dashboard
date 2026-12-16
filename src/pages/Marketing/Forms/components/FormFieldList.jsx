import { useState } from "react";
import { AnimatePresence, Reorder } from "framer-motion";
import { GripVertical } from "lucide-react";

import { cn } from "@/lib/utils";
import { FieldItem } from "./FieldItem";
import { DRAG_VARIANT_MIME } from "./FieldSelector";

export function FormFieldList({
  formFields,
  setFormFields,
  openEditDialog,
  onDropVariant,
}) {
  const [dropTargetIndex, setDropTargetIndex] = useState(null);

  const handleHorizontalReorder = (rowIndex, newOrder) => {
    setFormFields((prev) => {
      const next = [...prev];
      next[rowIndex] = newOrder;
      return next;
    });
  };

  const hasVariantPayload = (e) =>
    Array.from(e.dataTransfer?.types ?? []).includes(DRAG_VARIANT_MIME);

  const handleRowDragOver = (e, index) => {
    if (!hasVariantPayload(e)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    setDropTargetIndex(index);
  };

  const handleRowDrop = (e, index) => {
    const variant = e.dataTransfer.getData(DRAG_VARIANT_MIME);
    setDropTargetIndex(null);
    if (!variant) return;
    e.preventDefault();
    e.stopPropagation();
    onDropVariant(variant, index);
  };

  const handleContainerDragOver = (e) => {
    if (!hasVariantPayload(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleContainerDrop = (e) => {
    const variant = e.dataTransfer.getData(DRAG_VARIANT_MIME);
    setDropTargetIndex(null);
    if (!variant) return;
    e.preventDefault();
    onDropVariant(variant);
  };

  return (
    <div
      className="mt-3 lg:mt-0 flex-1 overflow-y-auto"
      onDragOver={handleContainerDragOver}
      onDragLeave={() => setDropTargetIndex(null)}
      onDrop={handleContainerDrop}
    >
      <Reorder.Group
        axis="y"
        onReorder={setFormFields}
        values={formFields}
        className="flex flex-col gap-1.5"
      >
        {formFields.map((item, index) => (
          <Reorder.Item
            key={
              Array.isArray(item)
                ? item.map((f) => f.name).join("-")
                : item.name
            }
            value={item}
            onDragOver={(e) => handleRowDragOver(e, index)}
            onDrop={(e) => handleRowDrop(e, index)}
            className={cn(
              "flex items-center gap-1.5 list-none rounded-xl",
              dropTargetIndex === index && "ring-2 ring-primary/50 bg-primary/5"
            )}
          >
            <GripVertical
              className="cursor-grab active:cursor-grabbing size-4 text-muted-foreground shrink-0"
              aria-label="Drag to reorder row"
            />
            {Array.isArray(item) ? (
              <Reorder.Group
                as="ul"
                axis="x"
                onReorder={(newOrder) =>
                  handleHorizontalReorder(index, newOrder)
                }
                values={item}
                className="w-full grid grid-cols-12 gap-1.5"
              >
                <AnimatePresence initial={false}>
                  {item.map((field, fieldIndex) => (
                    <FieldItem
                      key={field.name}
                      index={index}
                      subIndex={fieldIndex}
                      field={field}
                      formFields={formFields}
                      setFormFields={setFormFields}
                      openEditDialog={openEditDialog}
                    />
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            ) : (
              <FieldItem
                field={item}
                index={index}
                formFields={formFields}
                setFormFields={setFormFields}
                openEditDialog={openEditDialog}
              />
            )}
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}
