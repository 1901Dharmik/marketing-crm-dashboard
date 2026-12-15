"use client";
import * as React from "react"
import { Clock2Icon } from "lucide-react"
import { cn } from "cn"
import { InputGroupButton } from "@/components/ui/input-group"
import { PickerField } from "./picker-field"
import { PickerPopup } from "./picker-popup"
import { TimeColumns } from "./time-columns"

function TimeField({
  pickerLabel,
  popoverProps,
  ...props
}) {
  return (
    <PickerField type="time" {...props}>
      <ClockPopover
        label={pickerLabel}
        value={props.value}
        onValueChange={props.onValueChange}
        disabled={props.disabled}
        min={props.min}
        max={props.max}
        step={props.step}
        popoverProps={popoverProps}
      />
    </PickerField>
  )
}

function ClockPopover({
  label,
  disabled,
  popoverProps,
  ...clock
}) {
  const popupRef = React.useRef(null)
  return (
    <PickerPopup
      inBox
      popoverProps={{
        onOpenAutoFocus: (event) => {
          event.preventDefault()
          popupRef.current?.focus()
        },
        ...popoverProps,
        ref: popupRef,
        className: cn("p-0", popoverProps?.className),
      }}
      title={label}
      trigger={
        <InputGroupButton size="icon-xs" aria-label={label}>
          <Clock2Icon />
        </InputGroupButton>
      }
      disabled={disabled}
    >
      <TimeColumns {...clock} />
    </PickerPopup>
  )
}

export { ClockPopover, TimeField }
