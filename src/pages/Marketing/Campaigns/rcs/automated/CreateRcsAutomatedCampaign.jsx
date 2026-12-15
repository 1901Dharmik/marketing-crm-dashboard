import { useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Pencil,
  Send,
  Smartphone,
  Upload,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import RcsCampaignSuccessCard from "../shared/components/RcsCampaignSuccessCard"
import RcsPhonePreview from "../shared/components/RcsPhonePreview"
import RcsWizardTopBar from "../shared/components/RcsWizardTopBar"
import { RCS_AUTOMATED_TEMPLATES, RCS_FORMAT_LABELS } from "../shared/rcsData"
import { calculateRcsCost, formatClockTime } from "../shared/rcsUtils"
import { useRcsStore } from "../shared/useRcsStore"

const STEPS = [
  { num: 1, label: "Basics" },
  { num: 2, label: "Message" },
  { num: 3, label: "Trigger" },
  { num: 4, label: "Review" },
]

const TRIGGER_TIMINGS = [
  { id: "on_day", label: "On the birthday" },
  { id: "1_day_before", label: "1 day before" },
  { id: "3_days_before", label: "3 days before" },
  { id: "7_days_before", label: "7 days before" },
]

const BUDGET_PRESETS = [500, 1000, 2500, 5000]

export default function CreateRcsAutomatedCampaign() {
  const navigate = useNavigate()
  const location = useLocation()
  const fileRef = useRef(null)

  const addCampaign = useRcsStore((s) => s.addCampaign)
  const availableCredits = useRcsStore((s) => s.credits)

  const initialTpl = location.state?.rcsAutoTemplate || RCS_AUTOMATED_TEMPLATES[0]

  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const [activated, setActivated] = useState(false)
  const [previewMode, setPreviewMode] = useState("rcs")

  // Step 1: Basics
  const [campaignName, setCampaignName] = useState(
    initialTpl?.title || "Birthday Interactive Treat"
  )
  const [format, setFormat] = useState(initialTpl?.format || "rich_card")
  const [enableSmsFallback, setEnableSmsFallback] = useState(true)

  // Step 2: Message
  const [cardTitle, setCardTitle] = useState(
    initialTpl?.cardTitle || "Happy Birthday Karan!"
  )
  const [body, setBody] = useState(
    initialTpl?.body ||
      "Hi Karan,\n\nHappy Birthday from all of us at *Sajivan Kitchen*!\n\nEnjoy a complimentary *Blueberry cheesecake* on us.\n\nT&C Apply"
  )
  const [media, setMedia] = useState(
    initialTpl?.image
      ? { url: initialTpl.img || "/whatsapp/postformat.png", type: "image", height: "medium" }
      : null
  )
  const [ctaLabel, setCtaLabel] = useState(
    initialTpl?.actions?.[0]?.label || "Claim Birthday Treat"
  )
  const [ctaUrl, setCtaUrl] = useState(
    initialTpl?.actions?.[0]?.value || "https://sajivan.in/birthday"
  )
  const [quickReplies] = useState(
    initialTpl?.quickReplies || ["Book Tonight", "Remind Me Later"]
  )
  const [smsFallback, setSmsFallback] = useState(
    "Happy Birthday from Sajivan Kitchen! Enjoy a complimentary dessert on your visit."
  )

  // Step 3: Trigger & Test
  const [triggerTiming, setTriggerTiming] = useState("on_day")
  const [sendTime, setSendTime] = useState("10:00")
  const [creditBudget, setCreditBudget] = useState(1000)
  const [testPhone, setTestPhone] = useState("")

  const unitPricing = useMemo(() => calculateRcsCost({ audienceCount: 1, format }), [format])
  const estimatedMessages = Math.floor(creditBudget / (unitPricing.total || 0.33))

  const goStep = (target) => {
    setStep(target)
    setMaxReached((m) => Math.max(m, target))
  }

  const handleNext = () => {
    if (step === 1 && !campaignName.trim()) {
      toast.error("Please enter an automation name.")
      return
    }
    if (step === 2 && !body.trim()) {
      toast.error("Please enter a message body.")
      return
    }
    if (step < 4) goStep(step + 1)
  }

  const handleUploadMedia = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setMedia({
      url: URL.createObjectURL(file),
      type: file.type.startsWith("video/") ? "video" : "image",
      height: "medium",
    })
    toast.success("Media updated.")
  }

  const handleSendTest = () => {
    const digits = testPhone.replace(/\D/g, "")
    if (digits.length < 10) {
      toast.error("Enter a valid 10-digit mobile number.")
      return
    }
    toast.success(`Test automated RCS sent to +91 ${digits.slice(-10)}.`)
  }

  const handleActivate = () => {
    addCampaign({
      name: campaignName.trim() || "Automated RCS Journey",
      type: "Automated",
      format,
      audience: "Always on",
      schedule: "Always on",
      status: "Running",
      results: "—",
      creditsNote: `${creditBudget.toLocaleString("en-IN")} credits allocated`,
    })
    setActivated(true)
    toast.success("Automated RCS campaign activated!")
  }

  const previewActions = useMemo(
    () => (ctaLabel.trim() ? [{ id: "auto-cta", type: "url", label: ctaLabel, value: ctaUrl }] : []),
    [ctaLabel, ctaUrl]
  )

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-neutral-background">
      <RcsWizardTopBar
        steps={STEPS}
        currentStep={activated ? 5 : step}
        maxReached={activated ? 4 : maxReached}
        onStepChange={activated ? undefined : goStep}
        onExit={() => navigate("/rcs-campaign/automated")}
      />

      {activated ? (
        <RcsCampaignSuccessCard
          title="Automation Is Now Live!"
          subtitle={`"${campaignName}" is actively listening and will automatically deliver verified RCS messages at ${formatClockTime(sendTime)}.`}
          continueLabel="Back to RCS Dashboard"
          continueTo="/rcs-campaign"
        />
      ) : (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-6 lg:px-10">
              <div className="mx-auto max-w-[740px] space-y-6">
                {/* STEP 1: BASICS */}
                {step === 1 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Automated Campaign Basics
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Configure your always-on RCS automation identity and delivery format.
                      </p>
                    </div>

                    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
                      <div className="space-y-2">
                        <Label htmlFor="rcs-auto-name">
                          Automation Name <span className="text-error-content">*</span>
                        </Label>
                        <Input
                          id="rcs-auto-name"
                          value={campaignName}
                          onChange={(e) => setCampaignName(e.target.value)}
                          placeholder="e.g. Birthday Interactive Treat"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>RCS Format</Label>
                        <div className="flex flex-wrap gap-2.5">
                          {Object.entries(RCS_FORMAT_LABELS).map(([key, label]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setFormat(key)}
                              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                format === key
                                  ? "border-primary bg-primary-light text-primary"
                                  : "border-border bg-background text-foreground hover:bg-muted"
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-neutral-background px-4 py-3.5">
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            Enable SMS Fallback
                          </p>
                          <p className="text-xs text-neutral-content">
                            Automatically send an SMS if a customer&apos;s device cannot receive RCS.
                          </p>
                        </div>
                        <Switch
                          checked={enableSmsFallback}
                          onCheckedChange={setEnableSmsFallback}
                          aria-label="Enable SMS fallback"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 2: MESSAGE */}
                {step === 2 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Customize Automated RCS Message
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Edit the verified card copy, media banner, and suggested action link.
                      </p>
                    </div>

                    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
                      {format !== "text" && (
                        <div className="space-y-2">
                          <Label htmlFor="rcs-auto-title">Rich Card Title</Label>
                          <Input
                            id="rcs-auto-title"
                            value={cardTitle}
                            onChange={(e) => setCardTitle(e.target.value)}
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="rcs-auto-body">
                          Message Body <span className="text-error-content">*</span>
                        </Label>
                        <Textarea
                          id="rcs-auto-body"
                          rows={5}
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                        />
                      </div>

                      {format === "rich_card" && (
                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={handleUploadMedia}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => fileRef.current?.click()}
                          >
                            <Upload className="size-3.5" />
                            Change Media
                          </Button>
                          {media?.url && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-error-content hover:text-error-content"
                              onClick={() => setMedia(null)}
                            >
                              Remove Media
                            </Button>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="rcs-auto-cta">Suggested Action Label</Label>
                          <Input
                            id="rcs-auto-cta"
                            value={ctaLabel}
                            onChange={(e) => setCtaLabel(e.target.value)}
                            placeholder="Claim Birthday Treat"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="rcs-auto-url">Action URL</Label>
                          <Input
                            id="rcs-auto-url"
                            value={ctaUrl}
                            onChange={(e) => setCtaUrl(e.target.value)}
                            placeholder="https://sajivan.in/birthday"
                          />
                        </div>
                      </div>

                      {enableSmsFallback && (
                        <div className="space-y-1.5 border-t border-border pt-4">
                          <Label htmlFor="rcs-auto-sms">SMS Fallback Text</Label>
                          <Textarea
                            id="rcs-auto-sms"
                            rows={2}
                            value={smsFallback}
                            onChange={(e) => setSmsFallback(e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* STEP 3: TRIGGER & BUDGET */}
                {step === 3 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Trigger Schedule &amp; Credit Budget
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Decide when the automated RCS triggers and allocate monthly credits.
                      </p>
                    </div>

                    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
                      <div className="space-y-2">
                        <Label>When should this RCS send?</Label>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {TRIGGER_TIMINGS.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setTriggerTiming(t.id)}
                              className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                                triggerTiming === t.id
                                  ? "border-primary bg-primary-light text-primary"
                                  : "border-border bg-background text-foreground hover:bg-muted"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="rcs-auto-time">Daily Send Time</Label>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-content" />
                            <Input
                              id="rcs-auto-time"
                              type="time"
                              value={sendTime}
                              onChange={(e) => setSendTime(e.target.value)}
                              className="pl-9"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label>Credit Allocation</Label>
                          <div className="flex flex-wrap gap-2">
                            {BUDGET_PRESETS.map((amt) => (
                              <button
                                key={amt}
                                type="button"
                                onClick={() => setCreditBudget(amt)}
                                className={`rounded-lg border px-3 py-2 text-xs font-semibold tabular-nums cursor-pointer ${
                                  creditBudget === amt
                                    ? "border-primary bg-primary-light text-primary"
                                    : "border-border bg-background text-foreground hover:bg-muted"
                                }`}
                              >
                                {amt.toLocaleString("en-IN")}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-border pt-4">
                        <Label htmlFor="rcs-auto-test-phone">Send Test RCS Preview</Label>
                        <div className="flex flex-wrap gap-2">
                          <div className="flex items-center rounded-md border border-border bg-neutral-background px-3 text-sm text-neutral-content">
                            +91
                          </div>
                          <Input
                            id="rcs-auto-test-phone"
                            value={testPhone}
                            onChange={(e) => setTestPhone(e.target.value)}
                            placeholder="98765 43210"
                            className="flex-1 min-w-[180px]"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            className="gap-1.5"
                            onClick={handleSendTest}
                          >
                            <Send className="size-3.5" />
                            Send Test
                          </Button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 4: REVIEW & ACTIVATE */}
                {step === 4 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Review &amp; Activate Automation
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Confirm trigger rules and per-message RCS cost before turning this journey on.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-border bg-card p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-content">
                              Automation
                            </span>
                            <button
                              type="button"
                              onClick={() => goStep(1)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                            >
                              <Pencil className="size-3" /> Edit
                            </button>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold text-foreground">
                            {campaignName}
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-content">
                            {RCS_FORMAT_LABELS[format]} ·{" "}
                            {enableSmsFallback ? "SMS Fallback On" : "RCS Only"}
                          </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-content">
                              Trigger Schedule
                            </span>
                            <button
                              type="button"
                              onClick={() => goStep(3)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                            >
                              <Pencil className="size-3" /> Edit
                            </button>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold text-foreground">
                            {TRIGGER_TIMINGS.find((t) => t.id === triggerTiming)?.label}
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-content">
                            Dispatches daily at {formatClockTime(sendTime)}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-border bg-card p-5">
                        <div className="flex items-center justify-between border-b border-border pb-3">
                          <h2 className="text-sm font-semibold text-foreground">
                            Automated Credit Allocation
                          </h2>
                          <span className="text-xs text-neutral-content">
                            Wallet:{" "}
                            <strong className="tabular-nums text-foreground">
                              {availableCredits.toLocaleString("en-IN")} credits
                            </strong>
                          </span>
                        </div>
                        <div className="mt-3 space-y-2 text-sm">
                          <div className="flex justify-between text-neutral-content">
                            <span>Rate per RCS ({RCS_FORMAT_LABELS[format]} incl. 18% GST)</span>
                            <span className="tabular-nums text-foreground">
                              ₹{unitPricing.total.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between text-neutral-content">
                            <span>Allocated Credit Pool</span>
                            <span className="tabular-nums text-foreground">
                              {creditBudget.toLocaleString("en-IN")} credits
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-border pt-2.5 text-base font-semibold text-foreground">
                            <span>Estimated Automated Sends</span>
                            <span className="tabular-nums text-primary">
                              ~{estimatedMessages.toLocaleString("en-IN")} messages
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Bottom bar */}
            <div className="flex h-[68px] shrink-0 items-center justify-between border-t border-border bg-card px-6 lg:px-10">
              <div>
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => goStep(step - 1)}
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </Button>
                )}
              </div>
              {step < 4 ? (
                <Button type="button" className="gap-1.5 px-6" onClick={handleNext}>
                  Continue
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button type="button" className="gap-1.5 px-6" onClick={handleActivate}>
                  Activate Automation
                  <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Right: Live Phone Preview */}
          <div className="hidden lg:flex w-[400px] shrink-0 flex-col items-center justify-center border-l border-border bg-card px-4 py-4">
            <div className="mb-3 flex items-center gap-1 rounded-full border border-border bg-neutral-background p-1">
              <button
                type="button"
                onClick={() => setPreviewMode("rcs")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  previewMode === "rcs"
                    ? "bg-primary text-primary-foreground"
                    : "text-neutral-content hover:text-foreground"
                }`}
              >
                <Smartphone className="size-3.5" />
                RCS Preview
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("sms")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  previewMode === "sms"
                    ? "bg-primary text-primary-foreground"
                    : "text-neutral-content hover:text-foreground"
                }`}
              >
                SMS Fallback
              </button>
            </div>

            <div className="flex h-[540px] w-[270px] items-center justify-center overflow-hidden">
              <div className="scale-[0.72] origin-center">
                <RcsPhonePreview
                  format={format}
                  cardTitle={cardTitle}
                  body={body}
                  media={format === "rich_card" ? media : null}
                  carouselCards={initialTpl?.carouselCards || []}
                  actions={previewActions}
                  quickReplies={quickReplies}
                  smsFallback={smsFallback}
                  showSmsFallback={previewMode === "sms"}
                  step={step}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
