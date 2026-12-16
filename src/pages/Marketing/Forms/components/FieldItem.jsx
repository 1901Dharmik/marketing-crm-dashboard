import { motion, Reorder } from "framer-motion";
import { GripHorizontal, Pencil, Plus, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fieldVariants } from "../variants";
import { createField } from "../variants/form";

const COL_SPAN = {
  1: "col-span-12",
  2: "col-span-6",
  3: "col-span-4",
};

export function FieldItem({
  index,
  subIndex,
  field,
  formFields,
  setFormFields,
  openEditDialog,
}) {
  const row = formFields[index];
  const isRowArray = Array.isArray(row);
  const columnCount = isRowArray ? row.length : 1;
  const showColumnButton =
    (!isRowArray || subIndex === row.length - 1) && columnCount < 3;

  const addNewColumn = (variantName) => {
    const newField = createField(variantName);
    setFormFields((prev) => {
      const next = [...prev];
      if (Array.isArray(next[index])) {
        next[index] = [...next[index], newField];
      } else if (next[index]) {
        next[index] = [next[index], newField];
      } else {
        next[index] = newField;
      }
      return next;
    });
  };

  const removeColumn = () => {
    setFormFields((prev) => {
      const next = [...prev];
      if (Array.isArray(next[index])) {
        const updatedRow = next[index].filter((_, i) => i !== subIndex);
        if (updatedRow.length > 1) {
          next[index] = updatedRow;
        } else if (updatedRow.length === 1) {
          next[index] = updatedRow[0];
        } else {
          next.splice(index, 1);
        }
      } else {
        next.splice(index, 1);
      }
      return next;
    });
  };

  return (
    <Reorder.Item
      value={field}
      id={field.name}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.15 } }}
      exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
      className={cn("w-full list-none", COL_SPAN[columnCount] ?? "col-span-12")}
    >
      <motion.div layout="position" className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 border rounded-xl px-3 py-1.5 w-full bg-card">
          {isRowArray && (
            <GripHorizontal
              className="cursor-grab active:cursor-grabbing size-4 text-muted-foreground shrink-0"
              aria-label="Drag to reorder column"
            />
          )}
          <div className="flex items-center w-full min-w-0">
            <div className="w-full text-sm truncate">{field.variant}</div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => openEditDialog(field)}
              className="size-8 shrink-0"
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={removeColumn}
              className="size-8 shrink-0"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>

        {showColumnButton && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="min-w-9 w-9 h-9 rounded-full shrink-0"
              >
                <Plus className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-h-72 overflow-y-auto">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Select Component</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              {fieldVariants.map((variant) => (
                <DropdownMenuItem
                  key={variant.name}
                  onClick={() => addNewColumn(variant.name)}
                >
                  {variant.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </motion.div>
    </Reorder.Item>
  );
}
