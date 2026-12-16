import { useState } from "react";
import * as Locales from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getFieldVariant } from "../variants";

export function EditFieldDialog({ isOpen, onClose, field, onSave }) {
  const [editedField, setEditedField] = useState(() =>
    field ? { ...field } : null
  );

  if (!editedField) return null;

  const settings = getFieldVariant(editedField.variant).settings ?? [];

  const handleSave = () => {
    onSave(editedField);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {editedField.variant} Field</DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div className="space-y-1">
            <Label htmlFor="label">Label</Label>
            <Input
              id="label"
              value={editedField.label ?? ""}
              onChange={(e) =>
                setEditedField({ ...editedField, label: e.target.value })
              }
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={editedField.description ?? ""}
              onChange={(e) =>
                setEditedField({ ...editedField, description: e.target.value })
              }
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="placeholder">Placeholder</Label>
            <Input
              id="placeholder"
              value={editedField.placeholder ?? ""}
              onChange={(e) =>
                setEditedField({ ...editedField, placeholder: e.target.value })
              }
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="className">className</Label>
            <Input
              id="className"
              value={editedField.className ?? ""}
              onChange={(e) =>
                setEditedField({ ...editedField, className: e.target.value })
              }
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={editedField.name ?? ""}
              onChange={(e) =>
                setEditedField({ ...editedField, name: e.target.value })
              }
            />
          </div>

          {settings.includes("inputType") && (
            <div className="space-y-1">
              <Label>Type</Label>
              <Select
                value={editedField.type || "text"}
                onValueChange={(value) =>
                  setEditedField({ ...editedField, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {settings.includes("range") && (
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1 flex flex-col gap-1">
                <Label htmlFor="min">
                  {editedField.variant === "Slider" ||
                  editedField.type === "number"
                    ? "Min value"
                    : "Min length"}
                </Label>
                <Input
                  id="min"
                  type="number"
                  value={editedField.min ?? ""}
                  onChange={(e) =>
                    setEditedField({
                      ...editedField,
                      min:
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                />
              </div>

              <div className="col-span-1 flex flex-col gap-1">
                <Label htmlFor="max">
                  {editedField.variant === "Slider" ||
                  editedField.type === "number"
                    ? "Max value"
                    : "Max length"}
                </Label>
                <Input
                  id="max"
                  type="number"
                  value={editedField.max ?? ""}
                  onChange={(e) =>
                    setEditedField({
                      ...editedField,
                      max:
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                />
              </div>

              {settings.includes("step") && (
                <div className="col-span-1 flex flex-col gap-1">
                  <Label htmlFor="step">Step</Label>
                  <Input
                    id="step"
                    type="number"
                    value={editedField.step ?? ""}
                    onChange={(e) =>
                      setEditedField({
                        ...editedField,
                        step:
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value),
                      })
                    }
                  />
                </div>
              )}
            </div>
          )}

          {settings.includes("locale") && (
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-1 flex flex-col gap-1">
                <Label>Locale</Label>
                <Select
                  value={editedField.locale ?? ""}
                  onValueChange={(value) =>
                    setEditedField({
                      ...editedField,
                      locale: value || undefined,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select locale" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {Object.keys(Locales).map((locale) => (
                      <SelectItem key={locale} value={locale}>
                        {locale}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-1 flex items-end gap-2 p-3 rounded">
                <Checkbox
                  id="hour12"
                  checked={Boolean(editedField.hour12)}
                  onCheckedChange={(checked) =>
                    setEditedField({
                      ...editedField,
                      hour12: Boolean(checked),
                    })
                  }
                />
                <Label htmlFor="hour12">12 Hour Clock</Label>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 border p-3 rounded">
              <Checkbox
                id="required"
                checked={Boolean(editedField.required)}
                onCheckedChange={(checked) =>
                  setEditedField({
                    ...editedField,
                    required: Boolean(checked),
                  })
                }
              />
              <Label htmlFor="required">Required</Label>
            </div>

            <div className="flex items-center gap-2 border p-3 rounded">
              <Checkbox
                id="disabled"
                checked={Boolean(editedField.disabled)}
                onCheckedChange={(checked) =>
                  setEditedField({
                    ...editedField,
                    disabled: Boolean(checked),
                  })
                }
              />
              <Label htmlFor="disabled">Disabled</Label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" onClick={handleSave}>
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
