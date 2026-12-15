import { useState } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { toast } from "sonner"
import TemplateForm from "./components/TemplateForm"
import MessageSetup from "./components/MessageSetup"
import MediaCTA from "./components/MediaCTA"
import ReviewSubmit from "./components/ReviewSubmit"
import TemplatePreview from "../shared/components/TemplatePreview"

const STEPS = [
  { num: 1, label: "Template Basics" },
  { num: 2, label: "Message Setup" },
  { num: 3, label: "Media & CTA" },
  { num: 4, label: "Review & Submit" },
]

const CreateTemplate = () => {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    display_name: "Template 1",
    type: "no-offer",
    template_category: "UTILITY",
    header: "Sample Template",
    body:
      "Hi {{1}} 👋,\n\nCelebrate your meal 🍛 with us at {{2}} and get {{3}}% Off.\nBring your friends and make it a memorable visit.\n\nT&C Apply",
    variables: [
      { id: "v1", label: "customer_name", value: "John" },
      { id: "v2", label: "restaurant_name", value: "Pizza Hub" },
      { id: "v3", label: "offer_value", value: "10" },
    ],
  })

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* ─── Top Bar — Stepper + Exit ─── */}
      <div className="flex items-center justify-between border-b border-[#D2D6DB] pl-[351px] pr-6 py-1 shrink-0">
        <div className="flex items-center gap-0">
          {STEPS.map((step, i) => (
            <div key={step.num} className="flex items-center py-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center size-[25px] rounded-full text-xs font-semibold ${
                    step.num < currentStep
                      ? "bg-[#039855] text-white"
                      : step.num === currentStep
                        ? "bg-[#3A84EC] text-white"
                        : "bg-[#DEE2E5] text-black"
                  }`}
                >
                  {step.num}
                </div>
                <span
                  className={`text-sm font-semibold whitespace-nowrap ${
                    step.num === currentStep ? "text-black" : "text-[#646464]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="w-[50px] h-px mx-2 border-t border-[#DEE2E5]" />
              )}
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" className="h-[34px] rounded-[8px] text-xs font-medium" onClick={() => navigate("/whatsapp-campaign")}>
          Exit
        </Button>
      </div>

      {/* ─── Main Content ─── */}
      <div className="flex-1 min-h-0 flex items-start gap-8 px-9 py-4 overflow-hidden">
        {/* ─── Left Panel ─── */}
        <div className="w-[735px] h-full bg-[#F9FAFB] rounded-xl overflow-hidden flex flex-col shrink-0">
          <div className="flex-1 min-h-0 overflow-y-auto p-6">
            {currentStep === 1 ? (
              <TemplateForm formData={formData} setFormData={setFormData} />
            ) : currentStep === 2 ? (
              <MessageSetup formData={formData} setFormData={setFormData} />
            ) : currentStep === 3 ? (
              <MediaCTA formData={formData} setFormData={setFormData} />
            ) : (
              <ReviewSubmit formData={formData} setFormData={setFormData} />
            )}
          </div>

          {/* ─── Bottom Strip ─── */}
          <div className="bg-[#F0F2F5] flex items-center justify-between px-4 py-3 shrink-0">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((s) => s - 1)}
                className="flex items-center gap-1.5 text-xs text-black underline"
              >
                <img src="/whatsapp/arrowleft.svg" alt="" className="w-4 h-4" />
                Back
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              <Button variant="outline" className="min-w-[130px] text-primary border-primary">
                Save as Draft
              </Button>
              <Button
                className="min-w-[130px]"
                onClick={() => {
                  if (currentStep === 2) {
                    const trimmed = (formData.body ?? "").trim()
                    if (!trimmed) {
                      toast.error("Template body cannot be empty.")
                      return
                    }
                    if (/^\s*\{\{\d+\}\}/.test(trimmed)) {
                      toast.error("Variables cannot be placed at the start of the message body.")
                      return
                    }
                    if (/\{\{\d+\}\}\s*$/.test(trimmed)) {
                      toast.error("Variables cannot be placed at the end of the message body.")
                      return
                    }
                  }
                  setCurrentStep((s) => Math.min(s + 1, STEPS.length))
                }}
              >
                {currentStep === STEPS.length ? "Submit" : "Next"}
                <ArrowRight className="size-[18px] ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* ─── Right Side ─── */}
        <div className="flex-1 h-full min-w-0 flex flex-col gap-5">
          {/* Warning Banner */}
          <div className="bg-[#FFF8E5] shadow flex items-start p-2 rounded-lg w-full max-w-[620px] shrink-0 self-start">
            <div className="flex gap-2 w-full">
              <div className="bg-white shadow-[0px_1.5px_3px_rgba(0,0,0,0.08)] flex items-center justify-center size-9 rounded-full shrink-0">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM11 15H9V9H11V15ZM11 7H9V5H11V7Z" fill="#DC9203"/>
                </svg>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-semibold text-black">Template Approval Required</p>
                <p className="text-sm text-[#646464]">
                  Your custom template will be reviewed by Meta after submission. Approval usually
                  takes 24–48 hours.
                </p>
              </div>
            </div>
          </div>

          {/* iPhone 16 Plus Mockup */}
          <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
            <div className="scale-[0.6] origin-center">
              <TemplatePreview step={currentStep} formData={formData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateTemplate