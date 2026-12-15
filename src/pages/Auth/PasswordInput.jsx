import { useState, forwardRef } from "react"
import { Input } from "@/components/ui/input"

const PasswordInput = forwardRef(function PasswordInput(
  { id, placeholder = "••••••••", className = "", ...props },
  ref
) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative flex items-center">
      <Input
        ref={ref}
        id={id}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        className={`h-9 pr-9 text-xs sm:text-[13px] bg-white border-neutral-stroke/80 placeholder:text-neutral-content/40 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20 ${className}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        className="absolute right-2.5 rounded p-1 text-neutral-content/60 transition-colors hover:text-neutral-text"
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show
          ? <i className="icon-[solar--eye-closed-linear] size-3.5" />
          : <i className="icon-[solar--eye-linear] size-3.5" />
        }
      </button>
    </div>
  )
})

export default PasswordInput
