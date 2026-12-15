import { useMemo } from "react"

export default function PasswordStrengthMeter({ password = "" }) {
  const criteria = useMemo(() => [
    { label: "12+ characters", met: password.length >= 12 },
    { label: "At least 1 number", met: /\d/.test(password) },
    { label: "Uppercase letter", met: /[A-Z]/.test(password) },
    { label: "Special symbol", met: /[^A-Za-z0-9]/.test(password) },
  ], [password])

  const strength = useMemo(() => {
    if (!password) return 0
    return criteria.filter((c) => c.met).length
  }, [password, criteria])

  const { label, colorClass, widthClass } = useMemo(() => {
    switch (strength) {
      case 0: return { label: "", colorClass: "bg-neutral-disabled", widthClass: "w-0" }
      case 1: return { label: "Weak", colorClass: "bg-rose-500", widthClass: "w-1/4" }
      case 2: return { label: "Fair", colorClass: "bg-amber-500", widthClass: "w-2/4" }
      case 3: return { label: "Good", colorClass: "bg-blue-500", widthClass: "w-3/4" }
      default: return { label: "Strong", colorClass: "bg-emerald-500", widthClass: "w-full" }
    }
  }, [strength])

  if (!password) return null

  return (
    <div className="pt-2 text-sm">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-neutral-content">Password strength</span>
          <span className={`font-medium ${strength < 2 ? "text-rose-600" : strength === 2 ? "text-amber-600" : strength === 3 ? "text-blue-600" : "text-emerald-600"}`}>
            {label}
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-stroke">
          <div className={`h-full rounded-full transition-all duration-300 ${colorClass} ${widthClass}`} />
        </div>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        {criteria.map((c, i) => (
          <li key={i} className={`flex items-center gap-1.5 ${c.met ? "text-emerald-600" : "text-neutral-content"}`}>
            {c.met
              ? <i className="icon-[solar--check-circle-bold-duotone] size-3.5 shrink-0" />
              : <i className="icon-[solar--circle-bold-duotone] size-3.5 shrink-0 text-neutral-disabled" />
            }
            <span>{c.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
