"use client";
import { CalendarIcon } from "lucide-react"
import { InputGroupButton } from "@/components/ui/input-group"
import { PickerField } from "./picker-field"
import { PickerPopup } from "./picker-popup"

function PickerBox({
  pickerLabel,
  popupActions,
  presentation,
  popoverProps,
  dialogProps,
  children,
  ...props
}) {
  return (
    <PickerField {...props}>
      <PickerPopup
        inBox
        presentation={presentation}
        popoverProps={popoverProps}
        dialogProps={dialogProps}
        title={pickerLabel}
        trigger={
          <InputGroupButton size="icon-xs" aria-label={pickerLabel}>
            <CalendarIcon />
          </InputGroupButton>
        }
        disabled={props.disabled}
        popupActions={popupActions}
      >
        {children}
      </PickerPopup>
    </PickerField>
  )
}

export { PickerBox }
