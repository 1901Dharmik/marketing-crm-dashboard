import { useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Gift,
  Info,
  Layers,
  MessageSquare,
  Pencil,
  Smartphone,
  Sparkles,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import RcsCampaignSuccessCard from "../shared/components/RcsCampaignSuccessCard"
import RcsPhonePreview from "../shared/components/RcsPhonePreview"
import RcsWizardTopBar from "../shared/components/RcsWizardTopBar"
import { RCS_AUTOMATED_TEMPLATES, RCS_FORMAT_LABELS } from "../shared/rcsData"
import { RCS_LIMITS, RCS_RATES, calculateRcsCost, formatClockTime } from "../shared/rcsUtils"
import { useRcsStore } from "../shared/useRcsStore"

const STEPS = [
  { num: 1, label: "Campaign Basics" },
  { num: 2, label: "Message Setup" },
  { num: 3, label: "Schedule & Test" },
  { num: 4, label: "Review & Launch" },
]

const SEND_OFFSETS = ["On the day", "1 Day", "2 Days", "3 Days", "5 Days", "7 Days"]
const SEND_WHENS = ["before the birthday", "after the birthday"]
const COUNTRY_CODES = ["+91", "+1", "+44"]
const ALLOCATIONS = [
  { label: "₹1,000", amount: 1000 },
  { label: "₹2,500", amount: 2500 },
  { label: "₹5,000", amount: 5000 },
  { label: "₹10,000", amount: 10000 },
]
const POS_ITEMS = [
  "Blueberry cheesecake",
  "Belgian chocolate cake",
  "Garlic bread platter",
  "Artisan cold coffee",
]

const FORMAT_OPTIONS = [
  { id: "rich_card", label: "Rich Card", icon: Sparkles },
  { id: "carousel", label: "Rich Carousel", icon: Layers },
  { id: "text", label: "Text Message", icon: MessageSquare },
]

const inputCls =
  "h-[34px] rounded-[7px] border-[#D2D6DB] bg-white text-sm text-black placeholder:text-[#979797] focus-visible:border-primary focus-visible:ring-0"
const selectCls =
  "h-[34px] rounded-[8px] border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0"

const RequiredLabel = ({ children, ...props }) => (
  <Label className="mb-2 block text-sm font-semibold text-black" {...props}>
    {children}
    <span className="ml-0.5 text-xs text-[#D92D20]">*</span>
  </Label>
)

const SectionLabel = ({ children, required }) => (
  <Label className="mb-2 block text-base font-semibold text-black">
    {children}
    {required && <span className="ml-0.5 text-[#D92D20]">*</span>}
  </Label>
)

const ErrorText = ({ children }) => (
  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#D92D20]" role="alert">
    <AlertCircle className="size-3.5 shrink-0" />
    {children}
  </p>
)

export default function CreateRcsAutomatedCampaign() {
  const navigate = useNavigate()
  const location = useLocation()
  const fileRef = useRef(null)

  const addCampaign = useRcsStore((s) => s.addCampaign)
  const availableCredits = useRcsStore((s) => s.credits)

  const initialTpl = location.state?.rcsAutoTemplate || RCS_AUTOMATED_TEMPLATES[0]

  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const [tried, setTried] = useState(false)
  const [activated, setActivated] = useState(false)
  const [previewMode, setPreviewMode] = useState("rcs")
  const [detailsOpen, setDetailsOpen] = useState(true)

  // Step 1: Basics
  const [campaignName, setCampaignName] = useState(
    initialTpl?.title || "Warm Birthday Rich Card"
  )
  const [format, setFormat] = useState(initialTpl?.format || "rich_card")
  const [enableSmsFallback, setEnableSmsFallback] = useState(true)

  // Step 2: Message Setup (WhatsApp numbered variables + RCS card fields)
  const [restaurantName, setRestaurantName] = useState("Sajivan Kitchen")
  const [offerItem, setOfferItem] = useState("Blueberry cheesecake")
  const [cardTitle, setCardTitle] = useState(initialTpl?.cardTitle || "Happy Birthday Karan!")
  const [media, setMedia] = useState(
    initialTpl?.image
      ? {
          url: initialTpl.img || "/whatsapp/postformat.png",
          name: "birthday-card.png",
          size: "1.8MB",
          type: "image",
          height: "medium",
        }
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
    "Happy Birthday from Sajivan Kitchen! Enjoy a complimentary Blueberry cheesecake on your visit."
  )

  // Step 3: Schedule & Test
  const [sendOffset, setSendOffset] = useState("5 Days")
  const [sendWhen, setSendWhen] = useState("before the birthday")
  const [sendTime, setSendTime] = useState("09:00")
  const [cc, setCc] = useState("+91")
  const [testPhone, setTestPhone] = useState("")

  // Step 4: Review & Allocation
  const [creditBudget, setCreditBudget] = useState(ALLOCATIONS[0].amount)

  const renderedBody = useMemo(() => {
    const base =
      initialTpl?.body ||
      "Hi Karan,\n\nHappy Birthday from all of us at *Sajivan Kitchen*!\n\nTo celebrate your special day, enjoy a complimentary *Blueberry cheesecake* on us.\n\nT&C Apply"
    return base
      .replace(/\*Sajivan Kitchen\*/g, `*${restaurantName || "Sajivan Kitchen"}*`)
      .replace(/\*Blueberry cheesecake\*/g, `*${offerItem || "Blueberry cheesecake"}*`)
  }, [initialTpl?.body, restaurantName, offerItem])

  const unitPricing = useMemo(() => calculateRcsCost({ audienceCount: 1, format }), [format])
  const estimatedMessages = Math.floor(creditBudget / (unitPricing.total || 0.33))

  const stepErrors = useMemo(() => {
    const errs = {}
    if (step === 1 && !campaignName.trim()) {
      errs.campaignName = "Campaign name is required."
    }
    if (step === 2) {
      if (!restaurantName.trim()) errs.restaurantName = "Restaurant name is required."
      if (format !== "text" && !cardTitle.trim()) errs.cardTitle = "Rich Card title is required."
      if (!ctaLabel.trim()) errs.ctaLabel = "Call to action label is required."
    }
    if (step === 3 && !sendTime) {
      errs.sendTime = "Select a daily send time."
    }
    return errs
  }, [step, campaignName, restaurantName, format, cardTitle, ctaLabel, sendTime])

  const goStep = (target) => {
    setTried(false)
    setStep(target)
    setMaxReached((m) => Math.max(m, target))
  }

  const handleNext = () => {
    if (Object.keys(stepErrors).length > 0) {
      setTried(true)
      return
    }
    if (step < STEPS.length) {
      goStep(step + 1)
    } else {
      handleActivate()
    }
  }

  const handleUploadMedia = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setMedia({
      url: URL.createObjectURL(file),
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)}MB`,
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
    toast.success(`Test automated RCS sent to ${cc} ${digits.slice(-10)}.`)
  }

  const handleSaveDraft = () => {
    addCampaign({
      name: campaignName.trim() || "Automated RCS Journey",
      type: "Automated",
      format,
      audience: "Always on",
      schedule: "Draft",
      status: "Draft",
      results: "—",
    })
    toast.success("Automated RCS campaign saved as draft.")
    navigate("/rcs-campaign")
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

  const triggerSummary =
    sendOffset === "On the day" ? "On the birthday" : `${sendOffset} ${sendWhen}`

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-white">
      {!activated && (
        <RcsWizardTopBar
          steps={STEPS}
          currentStep={step}
          maxReached={maxReached}
          onStepChange={goStep}
          onExit={() => navigate("/rcs-campaign/automated")}
        />
      )}

      {activated ? (
        <RcsCampaignSuccessCard
          title="Congratulations!"
          subtitle={`Your automated RCS campaign "${campaignName}" is now live and will send automatically at ${formatClockTime(sendTime)}.`}
          continueLabel="Back to RCS Dashboard"
          continueTo="/rcs-campaign"
        />
      ) : (
        <div className="flex min-h-0 flex-1 items-stretch gap-8 overflow-hidden px-9 py-4">
          {/* ─── Left Panel (Exact WhatsApp 735px #F9FAFB card + #F1F2F3 sticky footer) ─── */}
          <div className="flex h-full w-full max-w-[735px] xl:w-[735px] shrink-0 flex-col overflow-hidden rounded-[12px] bg-[#F9FAFB]">
            <div className="flex-1 min-h-0 overflow-y-auto px-7 pt-7 pb-6">
              <h1 className="mb-6 text-xl font-semibold leading-7 text-black">
                {STEPS[step - 1].label}
              </h1>

              {/* ── STEP 1: CAMPAIGN BASICS ── */}
              {step === 1 && (
                <div className="flex flex-col gap-6">
                  <div className="flex gap-3 rounded-[10px] bg-white px-4 py-3.5">
                    <span className="shrink-0 text-base leading-5" aria-hidden="true">
                      💡
                    </span>
                    <p className="text-sm leading-5 text-black">
                      Once this RCS automation is activated, customers will automatically receive
                      this verified rich message on or before their birthdays — no manual sending
                      required.
                    </p>
                  </div>

                  <div>
                    <RequiredLabel htmlFor="rcs-auto-name">Campaign Name</RequiredLabel>
                    <Input
                      id="rcs-auto-name"
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      placeholder="e.g. Warm Birthday Rich Card"
                      className={`${inputCls} ${
                        tried && stepErrors.campaignName ? "border-[#D92D20]" : ""
                      }`}
                    />
                    {tried && stepErrors.campaignName && (
                      <ErrorText>{stepErrors.campaignName}</ErrorText>
                    )}
                  </div>

                  <div>
                    <RequiredLabel>Campaign Type</RequiredLabel>
                    <Badge
                      variant="outline"
                      className="h-[34px] gap-2 rounded-full border-[#D2D6DB] bg-white px-3.5 text-sm font-medium text-black"
                    >
                      <Gift className="size-4 text-[#646464]" />
                      {initialTpl?.badge || "Free Item"}
                    </Badge>
                  </div>

                  <div>
                    <RequiredLabel>RCS Format</RequiredLabel>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {FORMAT_OPTIONS.map((opt) => {
                        const Icon = opt.icon
                        const active = format === opt.id
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFormat(opt.id)}
                            className={`flex items-center justify-between rounded-[10px] border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                              active
                                ? "border-[#3A84EC] bg-[#F0F6FF]"
                                : "border-[#D2D6DB] bg-white hover:border-[#3A84EC]/60"
                            }`}
                          >
                            <span className="flex items-center gap-2 text-sm font-semibold text-black">
                              <Icon
                                className={`size-4 ${active ? "text-[#3A84EC]" : "text-[#646464]"}`}
                              />
                              {opt.label}
                            </span>
                            <span className="text-xs font-medium tabular-nums text-[#646464]">
                              ₹{RCS_RATES[opt.id].toFixed(2)}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-[10px] border border-[#D2D6DB] bg-white px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-black">Automatic SMS Fallback</p>
                      <p className="mt-0.5 text-xs text-[#646464]">
                        Fallback to standard SMS automatically if RCS is unavailable on the device.
                      </p>
                    </div>
                    <Switch
                      checked={enableSmsFallback}
                      onCheckedChange={setEnableSmsFallback}
                      aria-label="Enable SMS fallback"
                    />
                  </div>
                </div>
              )}

              {/* ── STEP 2: MESSAGE SETUP (WhatsApp Numbered Variables + RCS Card) ── */}
              {step === 2 && (
                <div className="flex flex-col gap-6">
                  {/* Variable 1: Customer Name (disabled from DB) */}
                  <div>
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#DEE2E5] text-xs font-semibold text-black">
                        1
                      </span>
                      <Label className="m-0 text-base font-semibold text-black">
                        Customer Name<span className="text-[#D92D20]">*</span>
                      </Label>
                    </div>
                    <Input
                      disabled
                      value="Karan"
                      className={`${inputCls} disabled:bg-[#F1F2F3] disabled:text-[#979797]`}
                    />
                    <p className="mt-2 flex items-start gap-1.5 text-sm leading-5 text-[#979797]">
                      <Info className="mt-0.5 size-4 shrink-0" />
                      Customer data is directly fetched from your database and so it cannot be edited.
                    </p>
                  </div>

                  {/* Variable 2: Restaurant Name */}
                  <div>
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#DEE2E5] text-xs font-semibold text-black">
                        2
                      </span>
                      <Label htmlFor="rcs-auto-rest" className="m-0 text-base font-semibold text-black">
                        Restaurant Name<span className="text-[#D92D20]">*</span>
                      </Label>
                    </div>
                    <Input
                      id="rcs-auto-rest"
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      placeholder="Sajivan Kitchen"
                      className={`${inputCls} ${
                        tried && stepErrors.restaurantName ? "border-[#D92D20]" : ""
                      }`}
                    />
                    {tried && stepErrors.restaurantName && (
                      <ErrorText>{stepErrors.restaurantName}</ErrorText>
                    )}
                  </div>

                  {/* Variable 3: Free Item from POS */}
                  <div>
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#DEE2E5] text-xs font-semibold text-black">
                        3
                      </span>
                      <Label className="m-0 text-base font-semibold text-black">
                        Add free &quot;Item&quot; from your POS<span className="text-[#D92D20]">*</span>
                      </Label>
                    </div>
                    <Select value={offerItem} onValueChange={setOfferItem}>
                      <SelectTrigger className={`w-full ${selectCls}`}>
                        <SelectValue placeholder="Select POS item" />
                      </SelectTrigger>
                      <SelectContent>
                        {POS_ITEMS.map((item) => (
                          <SelectItem key={item} value={item} className="text-sm">
                            {item}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {format !== "text" && (
                    <div>
                      <RequiredLabel htmlFor="rcs-auto-card-title">Rich Card Title</RequiredLabel>
                      <Input
                        id="rcs-auto-card-title"
                        value={cardTitle}
                        maxLength={RCS_LIMITS.cardTitle}
                        onChange={(e) => setCardTitle(e.target.value)}
                        className={`${inputCls} ${
                          tried && stepErrors.cardTitle ? "border-[#D92D20]" : ""
                        }`}
                      />
                      {tried && stepErrors.cardTitle && (
                        <ErrorText>{stepErrors.cardTitle}</ErrorText>
                      )}
                    </div>
                  )}

                  {/* Media Upload Card (Exact WhatsApp thumbnail style) */}
                  {format === "rich_card" && (
                    <div>
                      <RequiredLabel>Media</RequiredLabel>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={handleUploadMedia}
                      />
                      {media ? (
                        <div className="flex items-center gap-3 rounded-[10px] border border-[#D2D6DB] bg-white px-4 py-3">
                          <img
                            src={media.url}
                            alt=""
                            className="size-[48px] shrink-0 rounded-[8px] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-black">
                              {media.name || "birthday-card.png"}
                            </p>
                            <p className="text-xs text-[#646464]">{media.size || "1.8MB"}</p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => fileRef.current?.click()}
                          >
                            Replace
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label="Remove media"
                            onClick={() => setMedia(null)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className="flex h-[64px] w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#979797] bg-white text-sm font-medium text-[#646464] hover:border-primary hover:text-primary cursor-pointer"
                        >
                          <Gift className="size-4" /> Add rich card image
                        </button>
                      )}
                      <p className="mt-2 flex items-start gap-1.5 text-sm leading-5 text-[#979797]">
                        <Info className="mt-0.5 size-4 shrink-0" />
                        Recommended size 1440 × 720 px in JPG, PNG, or MP4 up to max size of 10MB.
                      </p>
                    </div>
                  )}

                  {/* Call to Action */}
                  <div>
                    <RequiredLabel>Suggested Action</RequiredLabel>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        value={ctaLabel}
                        maxLength={RCS_LIMITS.chipLabel}
                        placeholder="Claim Birthday Treat"
                        onChange={(e) => setCtaLabel(e.target.value)}
                        className={`${inputCls} ${
                          tried && stepErrors.ctaLabel ? "border-[#D92D20]" : ""
                        }`}
                      />
                      <Input
                        value={ctaUrl}
                        placeholder="https://sajivan.in/birthday"
                        onChange={(e) => setCtaUrl(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    {tried && stepErrors.ctaLabel && <ErrorText>{stepErrors.ctaLabel}</ErrorText>}
                  </div>

                  {enableSmsFallback && (
                    <div>
                      <Label htmlFor="rcs-auto-sms" className="mb-2 block text-sm font-semibold text-black">
                        SMS Fallback Text
                      </Label>
                      <Textarea
                        id="rcs-auto-sms"
                        rows={2}
                        value={smsFallback}
                        onChange={(e) => setSmsFallback(e.target.value)}
                        className="rounded-[10px] border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ── STEP 3: SCHEDULE & TEST (Exact WhatsApp Style) ── */}
              {step === 3 && (
                <div className="flex flex-col gap-6">
                  <div>
                    <SectionLabel required>When do you wish to send the message?</SectionLabel>
                    <div className="flex flex-wrap gap-3">
                      <Select value={sendOffset} onValueChange={setSendOffset}>
                        <SelectTrigger className={`w-[200px] ${selectCls}`}>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {SEND_OFFSETS.map((o) => (
                            <SelectItem key={o} value={o} className="text-sm">
                              {o}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {sendOffset !== "On the day" && (
                        <Select value={sendWhen} onValueChange={setSendWhen}>
                          <SelectTrigger className={`flex-1 min-w-[200px] ${selectCls}`}>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            {SEND_WHENS.map((o) => (
                              <SelectItem key={o} value={o} className="text-sm">
                                {o}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>

                  <div>
                    <SectionLabel required>What time do you wish to send this message?</SectionLabel>
                    <Input
                      type="time"
                      value={sendTime}
                      onChange={(e) => setSendTime(e.target.value)}
                      className={`w-[200px] ${selectCls}`}
                    />
                    {tried && stepErrors.sendTime && <ErrorText>{stepErrors.sendTime}</ErrorText>}
                  </div>

                  <hr className="border-[#D2D6DB]" />

                  <div>
                    <SectionLabel>
                      On which phone number do you want to test the campaign?
                    </SectionLabel>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex">
                        <Select value={cc} onValueChange={setCc}>
                          <SelectTrigger className="h-[36px] w-[72px] rounded-r-none border-r-0 border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {COUNTRY_CODES.map((c) => (
                              <SelectItem key={c} value={c} className="text-sm">
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          value={testPhone}
                          placeholder="98765 12123"
                          onChange={(e) => setTestPhone(e.target.value)}
                          className="h-[36px] w-[240px] rounded-l-none border-[#D2D6DB] bg-white text-sm text-black placeholder:text-[#979797] focus-visible:border-primary focus-visible:ring-0"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-[36px] bg-white px-6"
                        onClick={handleSendTest}
                      >
                        Test Now
                      </Button>
                    </div>
                    <p className="mt-2 flex items-start gap-1.5 text-sm leading-5 text-[#979797]">
                      <Info className="mt-0.5 size-4 shrink-0" />
                      The following message will be sent just for testing purposes. No data will be
                      recorded for it.
                    </p>
                  </div>
                </div>
              )}

              {/* ── STEP 4: REVIEW & LAUNCH (Exact WhatsApp Collapsible Details + Cost + Allocation) ── */}
              {step === 4 && (
                <div className="flex flex-col gap-5">
                  {/* Collapsible Campaign Details */}
                  <div className="rounded-[10px] bg-white">
                    <div className="flex items-center justify-between px-5 py-4">
                      <span className="text-base font-semibold text-black">Campaign Details</span>
                      <div className="flex items-center gap-3">
                        {detailsOpen && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-[34px] gap-2 rounded-[10px] border-[#D2D6DB] px-4 text-sm font-medium text-black"
                            onClick={() => goStep(1)}
                          >
                            Edit <Pencil className="size-3.5 text-[#646464]" />
                          </Button>
                        )}
                        <button
                          type="button"
                          aria-label="Toggle campaign details"
                          onClick={() => setDetailsOpen((o) => !o)}
                          className="cursor-pointer"
                        >
                          {detailsOpen ? (
                            <ChevronUp className="size-5 text-black" />
                          ) : (
                            <ChevronDown className="size-5 text-black" />
                          )}
                        </button>
                      </div>
                    </div>
                    {detailsOpen && (
                      <div className="flex flex-col gap-4 border-t border-[#EBEDEE] px-5 py-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-[#646464]">Campaign Name</p>
                            <p className="mt-0.5 text-sm font-semibold text-black">{campaignName}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#646464]">RCS Format &amp; Fallback</p>
                            <p className="mt-0.5 text-sm font-semibold text-black">
                              {RCS_FORMAT_LABELS[format]} ·{" "}
                              {enableSmsFallback ? "SMS Fallback On" : "RCS Only"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#646464]">Restaurant Name</p>
                            <p className="mt-0.5 text-sm font-semibold text-black">
                              {restaurantName}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#646464]">Complimentary POS Item</p>
                            <p className="mt-0.5 text-sm font-semibold text-black">{offerItem}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#646464]">When to Send</p>
                            <p className="mt-0.5 text-sm font-semibold text-black">
                              {triggerSummary}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#646464]">Daily Send Time</p>
                            <p className="mt-0.5 text-sm font-semibold text-black">
                              {formatClockTime(sendTime)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Total Cost for Message */}
                  <div className="rounded-[10px] bg-white px-5 py-4">
                    <p className="mb-4 text-base font-semibold text-black">
                      Total Cost for Message
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#646464]">
                        Cost per RCS ({RCS_FORMAT_LABELS[format]})
                      </span>
                      <span className="text-sm font-medium tabular-nums text-black">
                        ₹{unitPricing.unitCost.toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-[#646464]">GST per message (18%)</span>
                      <span className="text-sm font-medium tabular-nums text-black">
                        ₹{unitPricing.gstPerMessage.toFixed(4)}
                      </span>
                    </div>
                    <hr className="my-4 border-[#EBEDEE]" />
                    <div className="flex items-center justify-between">
                      <span className="text-base font-semibold text-black">Total per message</span>
                      <span className="text-lg font-bold tabular-nums text-black">
                        ₹{unitPricing.total.toFixed(3)}
                      </span>
                    </div>
                  </div>

                  {/* Credit Balance + Radio Allocation (Exact WhatsApp Style) */}
                  <div className="rounded-[10px] bg-white px-5 py-4">
                    <p className="mb-4 text-base font-semibold text-black">Credit Balance</p>
                    <div className="flex items-center justify-between rounded-[8px] bg-[#F1F2F3] px-4 py-3">
                      <span className="text-sm text-black">Available RCS Credit Balance</span>
                      <span className="text-lg font-semibold tabular-nums text-black">
                        {availableCredits.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="mb-3 mt-5 text-sm font-semibold text-black">
                      How much budget would you like to allocate for this automated campaign?
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {ALLOCATIONS.map((a) => (
                        <label
                          key={a.label}
                          className={`flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-3 text-sm font-medium text-black ${
                            creditBudget === a.amount ? "border-[#039855]" : "border-[#D2D6DB]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="rcs-auto-allocation"
                            checked={creditBudget === a.amount}
                            onChange={() => setCreditBudget(a.amount)}
                            className="size-4 accent-[#039855]"
                          />
                          {a.label}
                        </label>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-[#646464]">
                      Covers approximately{" "}
                      <strong className="tabular-nums text-black">
                        {estimatedMessages.toLocaleString("en-IN")}
                      </strong>{" "}
                      automated RCS deliveries.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* ─── Pinned Footer Strip (Exact WhatsApp #F1F2F3 bar) ─── */}
            <div className="flex shrink-0 items-center justify-between bg-[#F1F2F3] px-5 py-3">
              {step > 1 ? (
                <Button variant="link" onClick={() => goStep(step - 1)}>
                  <ArrowLeft className="size-4" /> Back
                </Button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant={step === STEPS.length ? "outline" : "secondary"}
                  className="px-6"
                  onClick={handleSaveDraft}
                >
                  Save as Draft
                </Button>
                <Button type="button" className="gap-2 px-6" onClick={handleNext}>
                  {step === STEPS.length ? "Activate Campaign" : "Next"}
                  {step !== STEPS.length && <ArrowRight className="size-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* ─── Right Panel: Warning Banner + Live RCS / SMS Phone Preview (Exact WhatsApp Automated Layout) ─── */}
          <div className="hidden xl:flex flex-1 h-full min-w-0 flex-col items-center gap-3 overflow-hidden">
            {/* Message Preview Banner (Exact WhatsApp yellow info bar) */}
            <div className="flex w-full max-w-[540px] shrink-0 items-start justify-between gap-3 rounded-lg bg-[#FFF8E5] p-2.5 shadow-2xs">
              <div className="flex items-start gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white shadow-[0px_1.5px_3px_rgba(0,0,0,0.08)]">
                  <Info className="size-4 text-[#DC9203]" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs font-semibold text-black">Message Preview</p>
                  <p className="text-xs text-[#646464]">
                    This is how your automated campaign will appear in Google Messages (RCS).
                  </p>
                </div>
              </div>
            </div>

            {/* RCS / SMS toggle */}
            <div className="flex shrink-0 items-center gap-1 rounded-full border border-[#D2D6DB] bg-[#F9FAFB] p-1">
              <button
                type="button"
                onClick={() => setPreviewMode("rcs")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  previewMode === "rcs"
                    ? "bg-primary text-primary-foreground"
                    : "text-[#646464] hover:text-black"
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
                    : "text-[#646464] hover:text-black"
                }`}
              >
                SMS Fallback
              </button>
            </div>

            <div className="flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden">
              <div className="scale-[0.62] 2xl:scale-[0.7] origin-center">
                <RcsPhonePreview
                  brandName={restaurantName || "Sajivan Kitchen"}
                  format={format}
                  cardTitle={cardTitle}
                  body={renderedBody}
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
