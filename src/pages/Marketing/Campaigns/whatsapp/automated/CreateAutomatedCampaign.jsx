import { useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import CampaignForm, { STEPS } from "./components/CampaignForm"
import CampaignPreview from "../shared/components/CampaignPreview"
import CampaignSuccessCard from "../shared/components/CampaignSuccessCard"

/* Variable names shown as chips in the preview, in order of appearance */
const VAR_LABELS = ["customer name", "restaurant name", "item name"]

/* Step-2 field config per variable label (matches the outlets mock) */
const VAR_FIELDS = {
  "customer name": {
    display: "Customer Name",
    disabled: true,
    note: "Customer data is directly fetched from your database and so it cannot be edited",
  },
  "restaurant name": { display: "Restaurant Name" },
  "item name": {
    display: 'Add free "Item" from your POS',
    type: "select",
    // ponytail: hardcoded POS items; wire to products API when connecting
    options: ["Blueberry cheesecake", "Chocolate brownie", "Garlic bread", "Free coffee"],
  },
}

/* Fallback sample values so step-2 fields are never blank */
const DEFAULT_VALUES = {
  "customer name": "Karan",
  "restaurant name": "Pizza Cafe",
  "item name": "Blueberry cheesecake",
}

/* Turn a template body into {{n}} tokens + variables, keeping each
   token's original value so the preview shows the template's data:
   "Hi Karan" → "Hi {{1}}" (Karan), *bold* / **bold** → {{2}}, {{3}}, … */
function tokenize(template) {
  const variables = []
  const push = (label, value) => {
    variables.push({ label, value })
    return `{{${variables.length}}}`
  }
  const body = (template?.body ?? "")
    .replace(/^Hi (\w+)/, (_, w) => `Hi ${push(VAR_LABELS[variables.length] ?? w, w)}`)
    .replace(/\*{1,2}([^*\n]+?)\*{1,2}/g, (_, w) => push(VAR_LABELS[variables.length] ?? w, w))
  return {
    body,
    variables: variables.map((v, i) => {
      const field = VAR_FIELDS[v.label] ?? {}
      const options =
        field.type === "select"
          ? [v.value, ...(field.options ?? [])].filter(Boolean)
          : undefined
      return {
        id: `v${i + 1}`,
        label: v.label,
        value: v.value || DEFAULT_VALUES[v.label] || (options?.length ? options[0] : ""),
        type: "text",
        ...field,
        ...(options ? { options: [...new Set(options)] } : {}),
      }
    }),
  }
}

/* ─── Top bar: centered stepper + Exit (right) ─── */
function TopBar({ step, onExit }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center bg-white border-b border-[#D2D6DB] h-[56px] px-6 shrink-0">
      <div />
      <div className="flex items-center justify-center">
        {STEPS.map((s, i) => (
          <div key={s.num} className="flex items-center">
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center justify-center size-[24px] rounded-full text-xs font-semibold ${
                  s.num < step
                    ? "bg-[#039855] text-white"
                    : s.num === step
                      ? "bg-[#3A84EC] text-white"
                      : "bg-[#DEE2E5] text-black"
                }`}
              >
                {s.num < step ? <Check className="size-3.5" /> : s.num}
              </div>
              <span
                className={`text-sm font-semibold whitespace-nowrap ${
                  s.num === step ? "text-black" : "text-[#646464]"
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="w-14 h-px mx-3 bg-[#DEE2E5]" />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          className="px-6"
          onClick={onExit}
        >
          Exit
        </Button>
      </div>
    </div>
  )
}

export default function CreateAutomatedCampaign() {
  const navigate = useNavigate()
  const location = useLocation()
  const template = location.state?.template

  const [step, setStep] = useState(1)
  const [launched, setLaunched] = useState(false)
  const [form, setForm] = useState(() => ({
    name: template?.title ?? "Birthday Campaign",
    sendOffset: "5 Days",
    sendWhen: "before the birthday",
    sendTime: "09:00",
    cc: "+91",
    phone: "",
    media: template?.image ? { url: "/whatsapp/postformat.png", name: "img1.png", size: "2.1MB" } : null,
    ctaLabel: template?.ctaLabel ?? "Grab Now",
    ctaUrl: template?.ctaUrl ?? "www.example.com",
    ...tokenize(template),
  }))
  const patch = (p) => setForm((f) => ({ ...f, ...p }))

  if (!template) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-3 bg-white">
        <p className="text-sm text-[#646464]">No template selected.</p>
        <Button size="sm" onClick={() => navigate("/whatsapp-campaign/automated/birthday")}>
          Choose a template
        </Button>
      </div>
    )
  }

  const handleNext = () => {
    if (step < STEPS.length) return setStep((s) => s + 1)
    setLaunched(true)
  }

  return (
    <div className="relative h-screen bg-white flex flex-col overflow-hidden">
      {!launched && <TopBar step={step} onExit={() => navigate("/whatsapp-campaign")} />}

      {launched ? (
        <CampaignSuccessCard />
      ) : (
      <div className="flex-1 min-h-0 flex items-stretch gap-8 px-9 py-4 overflow-hidden">
        <CampaignForm
          step={step}
          setStep={setStep}
          form={form}
          patch={patch}
          template={template}
          onNext={handleNext}
        />

        <div className="flex-1 h-full min-w-0 flex flex-col gap-5 overflow-hidden">
          {/* Warning Banner */}
          <div className="bg-[#FFF8E5] shadow flex items-start p-2 rounded-lg w-full max-w-[620px] shrink-0 self-start">
            <div className="flex gap-2 w-full">
              <div className="bg-white shadow-[0px_1.5px_3px_rgba(0,0,0,0.08)] flex items-center justify-center size-9 rounded-full shrink-0">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM11 15H9V9H11V15ZM11 7H9V5H11V7Z" fill="#DC9203"/>
                </svg>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-semibold text-black">Message Preview</p>
                <p className="text-sm text-[#646464]">
                  This is how your automated campaign message will appear to customers on WhatsApp.
                </p>
              </div>
            </div>
          </div>

          {/* iPhone Mockup */}
          <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
            <div className="scale-[0.6] origin-center">
              <CampaignPreview step={step} form={form} template={template} />
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  )
}
