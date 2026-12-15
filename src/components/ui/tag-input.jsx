import * as React from "react"
import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const TagInput = React.forwardRef(
  ({ value = [], onChange, placeholder = "Add tag...", className, disabled, ...props }, ref) => {
    const [inputValue, setInputValue] = React.useState("")
    const [isFocused, setIsFocused] = React.useState(false)
    const containerRef = React.useRef(null)
    const inputRef = React.useRef(null)

    // Combine external ref (if any) with internal input ref
    React.useImperativeHandle(ref, () => inputRef.current)

    const handleContainerClick = () => {
      if (inputRef.current && !disabled) {
        inputRef.current.focus()
      }
    }

    const addTag = (tag) => {
      const trimmed = tag.trim()
      if (trimmed && !value.includes(trimmed)) {
        const newTags = [...value, trimmed]
        onChange?.(newTags)
      }
      setInputValue("")
    }

    const removeTag = (indexToRemove) => {
      if (disabled) return
      const newTags = value.filter((_, idx) => idx !== indexToRemove)
      onChange?.(newTags)
    }

    const handleKeyDown = (e) => {
      if (disabled) return

      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault()
        addTag(inputValue)
      } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
        e.preventDefault()
        removeTag(value.length - 1)
      }
    }

    const handleBlur = (e) => {
      setIsFocused(false)
      // Add current text as tag on blur if it contains text
      if (inputValue.trim()) {
        addTag(inputValue)
      }
    }

    return (
      <div
        ref={containerRef}
        onClick={handleContainerClick}
        className={cn(
          "flex min-h-9 w-full flex-wrap gap-1.5 rounded-lg border border-input bg-transparent px-3 py-1.5 text-base transition-colors outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          disabled && "pointer-events-none cursor-not-allowed bg-input/50 opacity-50 dark:bg-input/80",
          isFocused && "border-ring ring-3 ring-ring/50",
          className
        )}
      >
        <div className="flex flex-wrap gap-1.5 items-center w-full">
          {value.map((tag, idx) => (
            <Badge
              key={`${tag}-${idx}`}
              variant="secondary"
              className="h-6 gap-1 px-2 pl-2 text-xs flex items-center bg-primary-light text-secondary-foreground"
            >
              <span>{tag}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation()
                  removeTag(idx)
                }}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground outline-none transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            disabled={disabled}
            placeholder={value.length === 0 ? placeholder : ""}
            className="flex-1 min-w-[120px] bg-transparent py-0 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
            {...props}
          />
        </div>
      </div>
    )
  }
)

TagInput.displayName = "TagInput"

export { TagInput }
