import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * Shared centered stepper header matching WhatsApp's exact TopBar chrome
 * across all RCS wizards (Template, One-Time, Automated).
 */
export default function RcsWizardTopBar({
  steps = [],
  currentStep = 1,
  maxReached = 1,
  onStepChange,
  onExit,
}) {
  return (
    <div className="grid h-[56px] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-[#D2D6DB] bg-white px-6">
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
                className={`flex items-center gap-3 ${
                  clickable ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <span
                  className={`flex size-[24px] items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    isCompleted
                      ? "bg-[#039855] text-white"
                      : isCurrent
                        ? "bg-[#3A84EC] text-white"
                        : "bg-[#DEE2E5] text-black"
                  }`}
                >
                  {isCompleted ? <Check className="size-3.5" /> : s.num}
                </span>
                <span
                  className={`whitespace-nowrap text-sm font-semibold ${
                    isCurrent ? "text-black" : "text-[#646464]"
                  }`}
                >
                  {s.label}
                </span>
              </button>
              {idx < steps.length - 1 && (
                <div className="mx-3 h-px w-8 xl:w-12 bg-[#DEE2E5]" />
              )}
            </div>
          )
        })}
      </nav>
      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="px-6" onClick={onExit}>
          Exit
        </Button>
      </div>
    </div>
  )
}
