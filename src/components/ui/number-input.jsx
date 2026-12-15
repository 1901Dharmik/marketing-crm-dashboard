import * as React from "react"
import { cn } from "@/lib/utils"

const NumberInput = React.forwardRef(({ className, onKeyDown, onPaste, ...props }, ref) => {
  const handleKeyDown = (e) => {
    if (["e", "E", "+", "-"].includes(e.key)) {
      e.preventDefault();
    }
    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  const handlePaste = (e) => {
    const pastedData = e.clipboardData.getData("Text");
    if (pastedData.includes("-")) {
      e.preventDefault();
    }
    if (onPaste) {
      onPaste(e);
    }
  };

  return (
    <input
      type="number"
      ref={ref}
      data-slot="number-input"
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      min={0}
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-1 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
        className
      )}
      {...props}
    />
  )
})
NumberInput.displayName = "NumberInput"

export { NumberInput }
