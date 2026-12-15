import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * Shared centered stepper header for all RCS wizards (Template, One-Time, Automated).
 */
export default function RcsWizardTopBar({
  steps = [],
  currentStep = 1,
  maxReached = 1,
  onStepChange,
  onExit,
}) {
  return (
    <div className="grid h-[56px] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-border bg-card px-6">
      <div />
      <nav aria-label="Wizard steps" className="flex items-center justify-center overflow-x-auto">
        {steps.map((s, idx) => {
          const clickable = onStepChange && s.num <= maxReached
          const isCompleted = s.num < currentStep
          const isCurrent = s.num === currentStep
          return (
            <div key={s.num} className="flex items-center">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepChange(s.num)}
                className={`flex items-center gap-2.5 ${
                  clickable ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    isCompleted
                      ? "bg-success-content text-white"
                      : isCurrent
                        ? "bg-primary text-primary-foreground"
                        : "bg-neutral-disabled text-foreground"
                  }`}
                >
                  {isCompleted ? <Check className="size-3.5" /> : s.num}
                </span>
                <span
                  className={`whitespace-nowrap text-sm font-semibold ${
                    isCurrent ? "text-foreground" : "text-neutral-content"
                  }`}
                >
                  {s.label}
                </span>
              </button>
              {idx < steps.length - 1 && (
                <div className="mx-3 h-px w-10 bg-border" />
              )}
            </div>
          )
        })}
      </nav>
      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="px-5" onClick={onExit}>
          Exit
        </Button>
      </div>
    </div>
  )
}
