import { useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CircleX,
  Image as ImageIcon,
  Info,
  Layers,
  MessageSquare,
  Pencil,
  Plus,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import ChangeAudienceDrawer, {
  CountChip,
} from "../../whatsapp/one-time/components/ChangeAudienceDrawer"
import RcsCampaignSuccessCard from "../shared/components/RcsCampaignSuccessCard"
import RcsPhonePreview from "../shared/components/RcsPhonePreview"
import RcsWizardTopBar from "../shared/components/RcsWizardTopBar"
import {
  RCS_FORMAT_LABELS,
  RCS_ONE_TIME_TEMPLATES,
  RCS_SEGMENTS,
} from "../shared/rcsData"
import {
  RCS_LIMITS,
  RCS_RATES,
  calculateRcsCost,
  formatClockTime,
  renderRcsMessage,
} from "../shared/rcsUtils"
import { useRcsStore } from "../shared/useRcsStore"

const STEPS = [
  { num: 1, label: "Campaign Basics" },
  { num: 2, label: "Message Setup" },
  { num: 3, label: "Audience Selection" },
  { num: 4, label: "Schedule & Test" },
  { num: 5, label: "Review & Launch" },
]

const OFFER_TYPES = ["Discount", "BOGO", "Free Item", "No Offer"]
const COUNTRY_CODES = ["+91", "+1", "+44"]

const FORMAT_OPTIONS = [
  { id: "rich_card", label: "Rich Card", icon: Sparkles, desc: "Media banner + title + actions" },
  { id: "carousel", label: "Rich Carousel", icon: Layers, desc: "2–10 swipeable rich cards" },
  { id: "text", label: "Text Message", icon: MessageSquare, desc: "Verified text + reply chips" },
]

const ACTION_TYPES = [
  { value: "url", label: "Open URL", placeholder: "https://sajivan.in/book" },
  { value: "dial", label: "Dial Phone", placeholder: "+91 98765 12121" },
  { value: "location", label: "View Location", placeholder: "Indiranagar, Bengaluru" },
  { value: "calendar", label: "Calendar Event", placeholder: "Weekend Dinner Pass" },
  { value: "copy", label: "Copy Code", placeholder: "FESTIVE100" },
  { value: "reply", label: "Suggested Reply", placeholder: "Claim Offer" },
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

const ErrorText = ({ children }) => (
  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#D92D20]" role="alert">
    <AlertCircle className="size-3.5 shrink-0" />
    {children}
  </p>
)

const formatDateLabel = (iso) => {
  if (!iso) return "—"
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

/* Highlighted {{token}} body preview identical to WhatsApp Step 2 */
function HighlightedBody({ body, values }) {
  const parts = String(body ?? "").split(/(\{\{[^}]+\}\})/g)
  return (
    <p className="whitespace-pre-wrap text-sm leading-6 text-black">
      {parts.map((part, idx) => {
        const match = part.match(/^\{\{([^}]+)\}\}$/)
        if (!match) return <span key={idx}>{part}</span>
        const key = match[1].trim().toLowerCase().replace(/\s+/g, "_")
        const resolved = values[key] || match[1].trim()
        return (
          <span
            key={idx}
            className="mx-0.5 inline-block rounded bg-[#E7F0FD] px-1.5 py-0.5 text-xs font-semibold text-[#3A84EC]"
          >
            {resolved}
          </span>
        )
      })}
    </p>
  )
}

/* WhatsApp-exact SegmentCard */
function SegmentCard({ segment, checked, onToggle }) {
  return (
    <label
      className={`flex cursor-pointer items-start justify-between gap-3 rounded-[12px] border bg-white px-4 py-3.5 transition-colors ${
        checked
          ? "border-[#039855] bg-[#039855]/[0.03]"
          : "border-[#D2D6DB] hover:border-[#039855]/50"
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-black">{segment.title}</p>
          <CountChip count={segment.count} />
        </div>
        <p className="mt-1 text-sm text-[#646464]">{segment.desc}</p>
      </div>
      <Checkbox
        checked={checked}
        onCheckedChange={onToggle}
        className="mt-1 size-[18px] shrink-0 rounded-[5px] border-[#979797] data-[state=checked]:border-[#039855] data-[state=checked]:bg-white data-[state=checked]:text-[#039855]"
      />
    </label>
  )
}

export default function CreateRcsOneTimeCampaign() {
  const navigate = useNavigate()
  const location = useLocation()
  const fileRef = useRef(null)
  const carouselFileRefs = useRef({})

  const addCampaign = useRcsStore((s) => s.addCampaign)
  const availableCredits = useRcsStore((s) => s.credits)

  const initialTpl = location.state?.rcsTemplate || RCS_ONE_TIME_TEMPLATES[0]
  const eventTitle = location.state?.eventTitle

  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const [tried, setTried] = useState(false)
  const [launched, setLaunched] = useState(false)
  const [previewMode, setPreviewMode] = useState("rcs")
  const [audienceDrawerOpen, setAudienceDrawerOpen] = useState(false)
  const [editingRawBody, setEditingRawBody] = useState(false)

  // Step 1: Campaign Basics
  const [campaignName, setCampaignName] = useState(
    eventTitle || initialTpl?.title || "Festive Rich Card Offer"
  )
  const [offerType, setOfferType] = useState(initialTpl?.badge || "Discount")
  const [format, setFormat] = useState(initialTpl?.format || "rich_card")
  const [enableSmsFallback, setEnableSmsFallback] = useState(true)

  // Step 2: Message Setup
  const [cardTitle, setCardTitle] = useState(
    initialTpl?.cardTitle || "Flat ₹100 OFF — Celebrate With Us"
  )
  const [offerValue, setOfferValue] = useState("100")
  const [restaurantName, setRestaurantName] = useState("Sajivan Kitchen")
  const [body, setBody] = useState(
    initialTpl?.body ||
      "Hi {{customer_name}},\n\nCelebrate this season with us! Enjoy ₹{{offer value}} OFF on your next order at {{restaurant name}}.\n\nT&C Apply"
  )
  const [orientation, setOrientation] = useState(initialTpl?.orientation || "vertical")
  const [thumbnailAlignment, setThumbnailAlignment] = useState(
    initialTpl?.thumbnailAlignment || "left"
  )
  const [carouselCardWidth, setCarouselCardWidth] = useState(
    initialTpl?.carouselCardWidth || "medium"
  )
  const [media, setMedia] = useState(
    initialTpl?.image
      ? {
          url: initialTpl.img || "/whatsapp/postformat.png",
          name: "rcs-banner.png",
          size: "1.4MB",
          type: "image",
          height: "medium",
        }
      : null
  )
  const [carouselCards, setCarouselCards] = useState(
    initialTpl?.carouselCards?.length >= 2
      ? initialTpl.carouselCards
      : [
          {
            id: "c1",
            title: "Signature Combo",
            description: "Flat ₹100 off on handcrafted mains.",
            image: "/whatsapp/one-time/biryani.png",
            actionLabel: "Order Now",
          },
          {
            id: "c2",
            title: "Festive Dessert Platter",
            description: "Complimentary sweet box on orders above ₹999.",
            image: "/whatsapp/postformat.png",
            actionLabel: "Claim Offer",
          },
        ]
  )
  const [actions, setActions] = useState(
    initialTpl?.actions?.length
      ? initialTpl.actions
      : [{ id: "a1", type: "url", label: "Book Table", value: "https://sajivan.in/book" }]
  )
  const [quickReplies, setQuickReplies] = useState(
    initialTpl?.quickReplies?.length ? initialTpl.quickReplies : ["Claim Offer", "View Menu"]
  )
  const [newChip, setNewChip] = useState("")
  const [smsFallback, setSmsFallback] = useState(
    `Special offer from Sajivan Kitchen: Enjoy ₹100 OFF on your next order! Visit sajivan.in/book`
  )

  // Step 3: Audience Selection
  const [selectedSegments, setSelectedSegments] = useState(["all"])
  const [customAudience, setCustomAudience] = useState(null)

  // Step 4: Schedule & Test
  const [scheduleType, setScheduleType] = useState("now")
  const [scheduleDate, setScheduleDate] = useState("2026-12-20")
  const [scheduleTime, setScheduleTime] = useState("10:00")
  const [cc, setCc] = useState("+91")
  const [testPhone, setTestPhone] = useState("")

  const tokenValues = useMemo(
    () => ({
      customer_name: "Karan",
      offer_value: offerValue || "100",
      restaurant_name: restaurantName || "Sajivan Kitchen",
    }),
    [offerValue, restaurantName]
  )

  const resolvedBody = useMemo(
    () => renderRcsMessage(body, [], tokenValues),
    [body, tokenValues]
  )

  const allSegments = useMemo(
    () => (customAudience ? [...RCS_SEGMENTS, customAudience] : RCS_SEGMENTS),
    [customAudience]
  )

  const audienceCount = useMemo(
    () =>
      allSegments
        .filter((s) => selectedSegments.includes(s.id))
        .reduce((sum, s) => sum + s.count, 0),
    [allSegments, selectedSegments]
  )

  const pricing = useMemo(
    () => calculateRcsCost({ audienceCount, format }),
    [audienceCount, format]
  )

  const stepErrors = useMemo(() => {
    const errs = {}
    if (step === 1) {
      if (!campaignName.trim()) errs.campaignName = "Please enter a campaign name."
    }
    if (step === 2) {
      if (!body.trim()) errs.body = "Message body cannot be empty."
      if (format === "rich_card" && !cardTitle.trim()) {
        errs.cardTitle = "Rich Card title is required."
      }
      if (format === "carousel" && carouselCards.length < RCS_LIMITS.minCarouselCards) {
        errs.carousel = `Add at least ${RCS_LIMITS.minCarouselCards} carousel cards.`
      }
    }
    if (step === 3) {
      if (selectedSegments.length === 0) {
        errs.audience = "Select at least one customer segment to continue."
      }
    }
    if (step === 4 && scheduleType === "later") {
      if (!scheduleDate) errs.scheduleDate = "Pick a launch date."
      if (!scheduleTime) errs.scheduleTime = "Pick a launch time."
    }
    return errs
  }, [
    step,
    campaignName,
    body,
    format,
    cardTitle,
    carouselCards.length,
    selectedSegments.length,
    scheduleType,
    scheduleDate,
    scheduleTime,
  ])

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
      handleLaunch()
    }
  }

  const toggleSegment = (id) => {
    setSelectedSegments((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleSaveCustomAudience = (segment) => {
    setCustomAudience(segment)
    setSelectedSegments((prev) => (prev.includes(segment.id) ? prev : [...prev, segment.id]))
    toast.success(`Custom segment "${segment.title}" applied.`)
  }

  const handleRemoveCustomAudience = (e) => {
    e.stopPropagation()
    setCustomAudience(null)
    setSelectedSegments((prev) => prev.filter((id) => id !== "custom"))
  }

  const handleUploadMedia = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const sizeMb = `${(file.size / (1024 * 1024)).toFixed(1)}MB`
    setMedia({
      url: URL.createObjectURL(file),
      name: file.name,
      size: sizeMb,
      type: file.type.startsWith("video/") ? "video" : "image",
      height: media?.height || "medium",
    })
    toast.success("RCS media attached.")
  }

  const handleUploadCarouselImage = (cardId, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setCarouselCards((prev) =>
      prev.map((card) => (card.id === cardId ? { ...card, image: url } : card))
    )
    toast.success("Carousel card media updated.")
  }

  const addCarouselCard = () => {
    if (carouselCards.length >= RCS_LIMITS.maxCarouselCards) {
      toast.error(`Google RBM allows up to ${RCS_LIMITS.maxCarouselCards} carousel cards.`)
      return
    }
    setCarouselCards((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        title: `Featured Item ${prev.length + 1}`,
        description: "Describe this offer or product highlight.",
        image: "/whatsapp/postformat.png",
        actionLabel: "Explore",
      },
    ])
  }

  const updateCarouselCard = (id, key, val) => {
    setCarouselCards((prev) => prev.map((c) => (c.id === id ? { ...c, [key]: val } : c)))
  }

  const removeCarouselCard = (id) => {
    if (carouselCards.length <= RCS_LIMITS.minCarouselCards) {
      toast.error(`A Rich Carousel requires at least ${RCS_LIMITS.minCarouselCards} cards.`)
      return
    }
    setCarouselCards((prev) => prev.filter((c) => c.id !== id))
  }

  const addAction = () => {
    if (actions.length >= RCS_LIMITS.maxCardActions) {
      toast.error(`Google RBM allows up to ${RCS_LIMITS.maxCardActions} suggested actions per card.`)
      return
    }
    setActions((prev) => [
      ...prev,
      { id: `act-${Date.now()}`, type: "url", label: "Learn More", value: "https://sajivan.in" },
    ])
  }

  const updateAction = (id, field, val) => {
    setActions((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: val } : a)))
  }

  const removeAction = (id) => {
    setActions((prev) => prev.filter((a) => a.id !== id))
  }

  const addQuickReply = () => {
    const trimmed = newChip.trim()
    if (!trimmed) return
    if (trimmed.length > RCS_LIMITS.chipLabel) {
      toast.error(`Reply chip cannot exceed ${RCS_LIMITS.chipLabel} characters.`)
      return
    }
    if (quickReplies.length >= RCS_LIMITS.maxChips) {
      toast.error(`Google RBM allows up to ${RCS_LIMITS.maxChips} suggested reply chips.`)
      return
    }
    setQuickReplies((prev) => [...prev, trimmed])
    setNewChip("")
  }

  const handleSendTest = () => {
    const digits = testPhone.replace(/\D/g, "")
    if (digits.length < 10) {
      toast.error("Enter a valid 10-digit mobile number.")
      return
    }
    toast.success(`Test RCS message sent to ${cc} ${digits.slice(-10)}.`)
  }

  const handleSaveDraft = () => {
    addCampaign({
      name: campaignName.trim() || "Untitled RCS Campaign",
      type: "One-time",
      format,
      audience: audienceCount ? audienceCount.toLocaleString("en-IN") : "—",
      schedule: "Draft",
      status: "Draft",
      results: "—",
    })
    toast.success("RCS campaign saved as draft.")
    navigate("/rcs-campaign")
  }

  const handleLaunch = () => {
    addCampaign({
      name: campaignName.trim() || "Untitled RCS Campaign",
      type: "One-time",
      format,
      audience: audienceCount.toLocaleString("en-IN"),
      schedule:
        scheduleType === "later"
          ? `${formatDateLabel(scheduleDate)}, ${formatClockTime(scheduleTime)}`
          : "Just now",
      status: scheduleType === "later" ? "Scheduled" : "Running",
      results: "—",
    })
    setLaunched(true)
    toast.success("RCS campaign launched successfully!")
  }

  const selectedSegmentNames = allSegments
    .filter((s) => selectedSegments.includes(s.id))
    .map((s) => s.title)
    .join(", ")

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-white">
      {!launched && (
        <RcsWizardTopBar
          steps={STEPS}
          currentStep={step}
          maxReached={maxReached}
          onStepChange={goStep}
          onExit={() => navigate("/rcs-campaign")}
        />
      )}

      {launched ? (
        <RcsCampaignSuccessCard
          title="Congratulations!"
          subtitle={`Your RCS campaign "${campaignName}" is ${
            scheduleType === "later"
              ? `scheduled for ${formatDateLabel(scheduleDate)} at ${formatClockTime(scheduleTime)}`
              : "now live and delivering verified rich messages"
          }.`}
          continueLabel="Back to RCS Dashboard"
          continueTo="/rcs-campaign"
        />
      ) : (
        <div className="flex min-h-0 flex-1 items-stretch gap-8 overflow-hidden px-9 py-4">
          {/* ─── Left Panel (WhatsApp 735px #F9FAFB card + #F1F2F3 sticky footer) ─── */}
          <div className="flex h-full w-full max-w-[735px] xl:w-[735px] shrink-0 flex-col overflow-hidden rounded-[12px] bg-[#F9FAFB]">
            <div className="flex-1 min-h-0 overflow-y-auto px-7 pt-7 pb-6">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold leading-7 text-black">
                    {STEPS[step - 1].label}
                  </h1>
                  {step === 3 && (
                    <p className="mt-1 text-sm text-[#646464]">
                      {selectedSegments.length} of {allSegments.length} segments ·{" "}
                      <span className="font-semibold tabular-nums text-black">
                        {audienceCount.toLocaleString("en-IN")}
                      </span>{" "}
                      customers
                    </p>
                  )}
                </div>

                {step === 3 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-[34px] gap-2 rounded-[8px] border-[#D2D6DB] bg-white px-3.5 text-sm font-medium text-black"
                    onClick={() => setAudienceDrawerOpen(true)}
                  >
                    <SlidersHorizontal className="size-3.5" />
                    Custom Segment
                  </Button>
                )}
              </div>

              {/* ── STEP 1: CAMPAIGN BASICS ── */}
              {step === 1 && (
                <div className="flex flex-col gap-6">
                  <div>
                    <RequiredLabel htmlFor="rcs-ot-name">Campaign Name</RequiredLabel>
                    <Input
                      id="rcs-ot-name"
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      placeholder="e.g. Festive Rich Card Offer"
                      className={`${inputCls} ${
                        tried && stepErrors.campaignName ? "border-[#D92D20]" : ""
                      }`}
                    />
                    {tried && stepErrors.campaignName ? (
                      <ErrorText>{stepErrors.campaignName}</ErrorText>
                    ) : (
                      <p className="mt-1.5 text-xs text-[#646464]">
                        This name is internal and helps you identify the campaign later.
                      </p>
                    )}
                  </div>

                  <div>
                    <RequiredLabel>Offer Type</RequiredLabel>
                    <Select value={offerType} onValueChange={setOfferType}>
                      <SelectTrigger className={`w-full ${selectCls}`}>
                        <SelectValue placeholder="Select offer type" />
                      </SelectTrigger>
                      <SelectContent>
                        {OFFER_TYPES.map((o) => (
                          <SelectItem key={o} value={o} className="text-sm">
                            {o}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <RequiredLabel>RCS Message Format</RequiredLabel>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {FORMAT_OPTIONS.map((opt) => {
                        const Icon = opt.icon
                        const active = format === opt.id
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFormat(opt.id)}
                            className={`flex flex-col items-start rounded-[10px] border p-3.5 text-left transition-colors cursor-pointer ${
                              active
                                ? "border-[#3A84EC] bg-[#F0F6FF]"
                                : "border-[#D2D6DB] bg-white hover:border-[#3A84EC]/60"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between">
                              <span
                                className={`flex size-8 items-center justify-center rounded-lg ${
                                  active
                                    ? "bg-[#3A84EC] text-white"
                                    : "bg-[#F1F2F3] text-[#646464]"
                                }`}
                              >
                                <Icon className="size-4" />
                              </span>
                              <span className="text-xs font-semibold tabular-nums text-[#646464]">
                                ₹{RCS_RATES[opt.id].toFixed(2)}/msg
                              </span>
                            </div>
                            <p className="mt-2.5 text-sm font-semibold text-black">{opt.label}</p>
                            <p className="mt-0.5 text-xs text-[#646464]">{opt.desc}</p>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-[10px] border border-[#D2D6DB] bg-white px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-black">Automatic SMS Fallback</p>
                      <p className="mt-0.5 text-xs text-[#646464]">
                        Automatically deliver a plain SMS if a recipient&apos;s device does not support RCS.
                      </p>
                    </div>
                    <Switch
                      checked={enableSmsFallback}
                      onCheckedChange={setEnableSmsFallback}
                      aria-label="Enable automatic SMS fallback"
                    />
                  </div>
                </div>
              )}

              {/* ── STEP 2: MESSAGE SETUP ── */}
              {step === 2 && (
                <div className="flex flex-col gap-6">
                  {/* Live Tokenized Body Card (WhatsApp style) */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <RequiredLabel className="mb-0">Message Body</RequiredLabel>
                      <button
                        type="button"
                        onClick={() => setEditingRawBody((v) => !v)}
                        className="text-xs font-semibold text-[#3A84EC] hover:underline cursor-pointer"
                      >
                        {editingRawBody ? "Preview Tokens" : "Edit Raw Copy"}
                      </button>
                    </div>

                    {editingRawBody ? (
                      <Textarea
                        rows={4}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Write your verified RCS message..."
                        className="rounded-[10px] border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0"
                      />
                    ) : (
                      <div className="rounded-[10px] border border-[#D2D6DB] bg-white px-4 py-3.5">
                        <HighlightedBody body={body} values={tokenValues} />
                      </div>
                    )}
                    {tried && stepErrors.body && <ErrorText>{stepErrors.body}</ErrorText>}
                  </div>

                  {/* Quick Variable Fields (WhatsApp style ₹ prefix + Restaurant Name) */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="rcs-offer-val" className="mb-2 block text-sm font-semibold text-black">
                        Offer Value
                      </Label>
                      <div className="flex">
                        <span className="flex h-[34px] items-center rounded-l-[7px] border border-r-0 border-[#D2D6DB] bg-[#F1F2F3] px-3 text-sm font-semibold text-[#646464]">
                          ₹
                        </span>
                        <Input
                          id="rcs-offer-val"
                          value={offerValue}
                          onChange={(e) => setOfferValue(e.target.value)}
                          placeholder="100"
                          className="h-[34px] rounded-l-none rounded-r-[7px] border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="rcs-rest-name" className="mb-2 block text-sm font-semibold text-black">
                        Restaurant / Brand Name
                      </Label>
                      <Input
                        id="rcs-rest-name"
                        value={restaurantName}
                        onChange={(e) => setRestaurantName(e.target.value)}
                        placeholder="Sajivan Kitchen"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  {/* Rich Card Title & Layout Controls */}
                  {format !== "text" && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <RequiredLabel htmlFor="rcs-card-title" className="mb-0">
                            Rich Card Title
                          </RequiredLabel>
                          <span className="text-[11px] tabular-nums text-[#646464]">
                            {cardTitle.length}/{RCS_LIMITS.cardTitle}
                          </span>
                        </div>
                        <Input
                          id="rcs-card-title"
                          value={cardTitle}
                          maxLength={RCS_LIMITS.cardTitle}
                          onChange={(e) => setCardTitle(e.target.value)}
                          placeholder="Flat ₹100 OFF — Celebrate With Us"
                          className={`${inputCls} ${
                            tried && stepErrors.cardTitle ? "border-[#D92D20]" : ""
                          }`}
                        />
                        {tried && stepErrors.cardTitle && (
                          <ErrorText>{stepErrors.cardTitle}</ErrorText>
                        )}
                      </div>

                      {format === "rich_card" ? (
                        <div>
                          <Label className="mb-2 block text-sm font-semibold text-black">
                            Card Orientation
                          </Label>
                          <Select value={orientation} onValueChange={setOrientation}>
                            <SelectTrigger className={`w-full ${selectCls}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="vertical" className="text-sm">
                                Vertical Card (Banner Top)
                              </SelectItem>
                              <SelectItem value="horizontal" className="text-sm">
                                Horizontal Card (Thumbnail Side)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        <div>
                          <Label className="mb-2 block text-sm font-semibold text-black">
                            Carousel Card Width
                          </Label>
                          <Select value={carouselCardWidth} onValueChange={setCarouselCardWidth}>
                            <SelectTrigger className={`w-full ${selectCls}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="small" className="text-sm">
                                Small (Compact 120dp)
                              </SelectItem>
                              <SelectItem value="medium" className="text-sm">
                                Medium (Standard 232dp)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Rich Card Media Upload (WhatsApp thumbnail card style) */}
                  {format === "rich_card" && (
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <Label className="text-sm font-semibold text-black">Card Media</Label>
                        {orientation === "horizontal" ? (
                          <div className="flex items-center gap-1 rounded-lg border border-[#D2D6DB] bg-white p-0.5 text-xs">
                            {["left", "right"].map((side) => (
                              <button
                                key={side}
                                type="button"
                                onClick={() => setThumbnailAlignment(side)}
                                className={`rounded-md px-2.5 py-0.5 font-medium capitalize cursor-pointer ${
                                  thumbnailAlignment === side
                                    ? "bg-[#E7F0FD] text-[#3A84EC]"
                                    : "text-[#646464]"
                                }`}
                              >
                                {side}
                              </button>
                            ))}
                          </div>
                        ) : (
                          media && (
                            <div className="flex items-center gap-1 rounded-lg border border-[#D2D6DB] bg-white p-0.5 text-xs">
                              {["short", "medium", "tall"].map((h) => (
                                <button
                                  key={h}
                                  type="button"
                                  onClick={() => setMedia((m) => ({ ...m, height: h }))}
                                  className={`rounded-md px-2.5 py-0.5 font-medium capitalize cursor-pointer ${
                                    media.height === h
                                      ? "bg-[#E7F0FD] text-[#3A84EC]"
                                      : "text-[#646464]"
                                  }`}
                                >
                                  {h}
                                </button>
                              ))}
                            </div>
                          )
                        )}
                      </div>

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
                              {media.name || "rcs-banner.png"}
                            </p>
                            <p className="text-xs text-[#646464]">{media.size || "1.4MB"}</p>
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
                          className="flex h-[64px] w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#979797] bg-white text-sm font-medium text-[#646464] transition-colors hover:border-primary hover:text-primary cursor-pointer"
                        >
                          <ImageIcon className="size-4" />
                          Upload rich card image or video
                        </button>
                      )}
                      <p className="mt-2 flex items-start gap-1.5 text-xs text-[#646464]">
                        <Info className="mt-0.5 size-3.5 shrink-0" />
                        Recommended 1440 × 720 px (2:1) JPG, PNG, or MP4 up to 10MB for crisp Google Messages rendering.
                      </p>
                    </div>
                  )}

                  {/* Carousel Cards Manager (2–10 cards) */}
                  {format === "carousel" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold text-black">
                          Carousel Cards ({carouselCards.length}/{RCS_LIMITS.maxCarouselCards})
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1.5 bg-white text-xs"
                          onClick={addCarouselCard}
                        >
                          <Plus className="size-3.5" />
                          Add Card
                        </Button>
                      </div>
                      <div className="space-y-3">
                        {carouselCards.map((card, idx) => (
                          <div
                            key={card.id}
                            className="rounded-[10px] border border-[#D2D6DB] bg-white p-3.5 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-black">
                                Card {idx + 1}
                              </span>
                              <div className="flex items-center gap-2">
                                <input
                                  ref={(el) => {
                                    carouselFileRefs.current[card.id] = el
                                  }}
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleUploadCarouselImage(card.id, e)}
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="h-7 text-xs"
                                  onClick={() => carouselFileRefs.current[card.id]?.click()}
                                >
                                  Change Image
                                </Button>
                                {carouselCards.length > RCS_LIMITS.minCarouselCards && (
                                  <button
                                    type="button"
                                    aria-label={`Remove card ${idx + 1}`}
                                    onClick={() => removeCarouselCard(card.id)}
                                    className="rounded p-1 text-[#646464] hover:text-[#D92D20] cursor-pointer"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              <Input
                                value={card.title}
                                onChange={(e) => updateCarouselCard(card.id, "title", e.target.value)}
                                placeholder="Card title"
                                className={inputCls}
                              />
                              <Input
                                value={card.actionLabel}
                                onChange={(e) =>
                                  updateCarouselCard(card.id, "actionLabel", e.target.value)
                                }
                                placeholder="Button label (max 25 chars)"
                                maxLength={RCS_LIMITS.chipLabel}
                                className={inputCls}
                              />
                            </div>
                            <Input
                              value={card.description}
                              onChange={(e) =>
                                updateCarouselCard(card.id, "description", e.target.value)
                              }
                              placeholder="Short card description"
                              className={inputCls}
                            />
                          </div>
                        ))}
                      </div>
                      {tried && stepErrors.carousel && <ErrorText>{stepErrors.carousel}</ErrorText>}
                    </div>
                  )}

                  {/* Suggested Actions (up to 4 — shadcn Select) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-semibold text-black">
                        Suggested Actions ({actions.length}/{RCS_LIMITS.maxCardActions})
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 bg-white text-xs"
                        disabled={actions.length >= RCS_LIMITS.maxCardActions}
                        onClick={addAction}
                      >
                        <Plus className="size-3.5" />
                        Add Action
                      </Button>
                    </div>
                    <div className="space-y-2.5">
                      {actions.map((act) => {
                        const typeMeta =
                          ACTION_TYPES.find((t) => t.value === act.type) || ACTION_TYPES[0]
                        return (
                          <div
                            key={act.id}
                            className="grid grid-cols-1 gap-2 rounded-[10px] border border-[#D2D6DB] bg-white p-3 sm:grid-cols-[148px_1fr_1fr_auto] items-center"
                          >
                            <Select
                              value={act.type}
                              onValueChange={(val) => updateAction(act.id, "type", val)}
                            >
                              <SelectTrigger className={`w-full ${selectCls}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ACTION_TYPES.map((t) => (
                                  <SelectItem key={t.value} value={t.value} className="text-sm">
                                    {t.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Input
                              value={act.label}
                              maxLength={RCS_LIMITS.chipLabel}
                              onChange={(e) => updateAction(act.id, "label", e.target.value)}
                              placeholder="Button label (25 chars)"
                              className={inputCls}
                            />
                            <Input
                              value={act.value}
                              onChange={(e) => updateAction(act.id, "value", e.target.value)}
                              placeholder={typeMeta.placeholder}
                              className={inputCls}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Remove action"
                              className="size-8 text-[#646464] hover:text-[#D92D20]"
                              onClick={() => removeAction(act.id)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Suggested Reply Chips (up to 11) */}
                  <div className="space-y-2.5">
                    <Label className="text-sm font-semibold text-black">
                      Suggested Reply Chips ({quickReplies.length}/{RCS_LIMITS.maxChips})
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {quickReplies.map((chip, idx) => (
                        <span
                          key={`${chip}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#3A84EC]/30 bg-white px-3 py-1 text-xs font-medium text-[#3A84EC]"
                        >
                          {chip}
                          <button
                            type="button"
                            aria-label={`Remove ${chip}`}
                            onClick={() =>
                              setQuickReplies((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-[#646464] hover:text-[#D92D20] cursor-pointer"
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={newChip}
                        maxLength={RCS_LIMITS.chipLabel}
                        onChange={(e) => setNewChip(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addQuickReply()
                          }
                        }}
                        placeholder="Add quick reply chip (max 25 chars)..."
                        className={inputCls}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-[34px] bg-white px-4"
                        onClick={addQuickReply}
                      >
                        Add
                      </Button>
                    </div>
                  </div>

                  {/* SMS Fallback Copy */}
                  {enableSmsFallback && (
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <Label htmlFor="rcs-sms-fallback" className="text-sm font-semibold text-black">
                          SMS Fallback Text
                        </Label>
                        <span className="text-[11px] tabular-nums text-[#646464]">
                          {smsFallback.length} chars · {Math.max(1, Math.ceil(smsFallback.length / 160))}{" "}
                          SMS
                        </span>
                      </div>
                      <Textarea
                        id="rcs-sms-fallback"
                        rows={2}
                        value={smsFallback}
                        onChange={(e) => setSmsFallback(e.target.value)}
                        className="rounded-[10px] border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ── STEP 3: AUDIENCE SELECTION (Exact WhatsApp Style) ── */}
              {step === 3 && (
                <div className="flex flex-col gap-3">
                  {RCS_SEGMENTS.map((seg) => (
                    <SegmentCard
                      key={seg.id}
                      segment={seg}
                      checked={selectedSegments.includes(seg.id)}
                      onToggle={() => toggleSegment(seg.id)}
                    />
                  ))}

                  {/* Custom Audience slot (identical to WhatsApp) */}
                  {customAudience ? (
                    <div
                      onClick={() => toggleSegment(customAudience.id)}
                      className={`flex cursor-pointer items-start justify-between gap-3 rounded-[12px] border bg-white px-4 py-3.5 transition-colors ${
                        selectedSegments.includes(customAudience.id)
                          ? "border-[#039855] bg-[#039855]/[0.03]"
                          : "border-[#D2D6DB] hover:border-[#039855]/50"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-black">
                            {customAudience.title}
                          </p>
                          <CountChip count={customAudience.count} />
                          <span className="rounded-full bg-[#E7F0FD] px-2 py-0.5 text-[11px] font-medium text-[#3A84EC]">
                            Custom
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#646464]">{customAudience.desc}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Edit custom audience"
                          onClick={(e) => {
                            e.stopPropagation()
                            setAudienceDrawerOpen(true)
                          }}
                          className="rounded p-1 text-[#646464] hover:text-black cursor-pointer"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Remove custom audience"
                          onClick={handleRemoveCustomAudience}
                          className="rounded p-1 text-[#646464] hover:text-[#D92D20] cursor-pointer"
                        >
                          <CircleX className="size-4" />
                        </button>
                        <Checkbox
                          checked={selectedSegments.includes(customAudience.id)}
                          onCheckedChange={() => toggleSegment(customAudience.id)}
                          className="size-[18px] shrink-0 rounded-[5px] border-[#979797] data-[state=checked]:border-[#039855] data-[state=checked]:bg-white data-[state=checked]:text-[#039855]"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAudienceDrawerOpen(true)}
                      className="flex h-[58px] w-full items-center justify-center gap-2 rounded-[12px] border border-dashed border-[#979797] bg-white text-sm font-medium text-[#646464] transition-colors hover:border-primary hover:text-primary cursor-pointer"
                    >
                      <Plus className="size-4" />
                      Create Custom Audience
                    </button>
                  )}

                  {tried && stepErrors.audience && <ErrorText>{stepErrors.audience}</ErrorText>}
                </div>
              )}

              {/* ── STEP 4: SCHEDULE & TEST (Exact WhatsApp Style) ── */}
              {step === 4 && (
                <div className="flex flex-col gap-6">
                  <div>
                    <RequiredLabel>When do you wish to send this campaign?</RequiredLabel>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        {
                          id: "now",
                          title: "Send Now",
                          desc: "Deliver verified RCS immediately after launch",
                        },
                        {
                          id: "later",
                          title: "Send Later",
                          desc: "Schedule a specific date and time",
                        },
                      ].map((opt) => (
                        <label
                          key={opt.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-[10px] border bg-white px-4 py-3.5 transition-colors ${
                            scheduleType === opt.id
                              ? "border-[#039855]"
                              : "border-[#D2D6DB] hover:border-[#039855]/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="rcs-schedule-type"
                            checked={scheduleType === opt.id}
                            onChange={() => setScheduleType(opt.id)}
                            className="mt-0.5 size-4 accent-[#039855]"
                          />
                          <div>
                            <p className="text-sm font-semibold text-black">{opt.title}</p>
                            <p className="mt-0.5 text-xs text-[#646464]">{opt.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {scheduleType === "later" && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <RequiredLabel htmlFor="rcs-sched-date">Date</RequiredLabel>
                        <Input
                          id="rcs-sched-date"
                          type="date"
                          value={scheduleDate}
                          onChange={(e) => setScheduleDate(e.target.value)}
                          className={selectCls}
                        />
                        {tried && stepErrors.scheduleDate && (
                          <ErrorText>{stepErrors.scheduleDate}</ErrorText>
                        )}
                      </div>
                      <div>
                        <RequiredLabel htmlFor="rcs-sched-time">Time</RequiredLabel>
                        <Input
                          id="rcs-sched-time"
                          type="time"
                          value={scheduleTime}
                          onChange={(e) => setScheduleTime(e.target.value)}
                          className={selectCls}
                        />
                        {tried && stepErrors.scheduleTime && (
                          <ErrorText>{stepErrors.scheduleTime}</ErrorText>
                        )}
                      </div>
                    </div>
                  )}

                  <hr className="border-[#D2D6DB]" />

                  <div>
                    <Label className="mb-2 block text-base font-semibold text-black">
                      On which phone number do you want to test the campaign?
                    </Label>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex">
                        <Select value={cc} onValueChange={setCc}>
                          <SelectTrigger className="h-[36px] w-[72px] rounded-r-none border-r-0 border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {COUNTRY_CODES.map((code) => (
                              <SelectItem key={code} value={code} className="text-sm">
                                {code}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          value={testPhone}
                          onChange={(e) => setTestPhone(e.target.value)}
                          placeholder="98765 12123"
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
                    <p className="mt-2 flex items-start gap-1.5 text-sm text-[#979797] leading-5">
                      <Info className="mt-0.5 size-4 shrink-0" />
                      The following message will be sent just for testing purposes. No credits will be deducted.
                    </p>
                  </div>
                </div>
              )}

              {/* ── STEP 5: REVIEW & LAUNCH (Exact WhatsApp Stacked Rows + Credits Card) ── */}
              {step === 5 && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4 rounded-[10px] bg-white px-5 py-4">
                    <div>
                      <p className="text-xs font-medium text-[#646464]">Campaign Basics</p>
                      <p className="mt-1 text-sm font-semibold text-black">{campaignName}</p>
                      <p className="mt-0.5 text-xs text-[#646464]">
                        {RCS_FORMAT_LABELS[format]} · {offerType} ·{" "}
                        {enableSmsFallback ? "SMS Fallback Enabled" : "RCS Only"}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Edit campaign basics"
                      className="size-8 shrink-0 rounded-lg border-[#D2D6DB]"
                      onClick={() => goStep(1)}
                    >
                      <Pencil className="size-3.5 text-[#646464]" />
                    </Button>
                  </div>

                  <div className="flex items-start justify-between gap-4 rounded-[10px] bg-white px-5 py-4">
                    <div>
                      <p className="text-xs font-medium text-[#646464]">Target Audience</p>
                      <p className="mt-1 text-sm font-semibold tabular-nums text-black">
                        {audienceCount.toLocaleString("en-IN")} customers
                      </p>
                      <p className="mt-0.5 text-xs text-[#646464]">{selectedSegmentNames}</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Edit audience"
                      className="size-8 shrink-0 rounded-lg border-[#D2D6DB]"
                      onClick={() => goStep(3)}
                    >
                      <Pencil className="size-3.5 text-[#646464]" />
                    </Button>
                  </div>

                  <div className="flex items-start justify-between gap-4 rounded-[10px] bg-white px-5 py-4">
                    <div>
                      <p className="text-xs font-medium text-[#646464]">Schedule</p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {scheduleType === "now"
                          ? "Send Immediately"
                          : `${formatDateLabel(scheduleDate)} at ${formatClockTime(scheduleTime)}`}
                      </p>
                      <p className="mt-0.5 text-xs text-[#646464]">
                        {actions.length} suggested action(s) · {quickReplies.length} reply chip(s)
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Edit schedule"
                      className="size-8 shrink-0 rounded-lg border-[#D2D6DB]"
                      onClick={() => goStep(4)}
                    >
                      <Pencil className="size-3.5 text-[#646464]" />
                    </Button>
                  </div>

                  {/* Credits Card (exact WhatsApp layout) */}
                  <div className="rounded-[10px] bg-white px-5 py-4">
                    <p className="mb-3 text-base font-semibold text-black">Credits</p>
                    <div className="mb-4 flex items-center justify-between rounded-[8px] bg-[#F1F2F3] px-4 py-3">
                      <span className="text-sm text-black">Available Credit Balance</span>
                      <span className="text-base font-semibold tabular-nums text-black">
                        {availableCredits.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[#646464]">
                          Cost per message ({RCS_FORMAT_LABELS[format]})
                        </span>
                        <span className="font-medium tabular-nums text-black">
                          ₹{pricing.unitCost.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#646464]">GST per message (18%)</span>
                        <span className="font-medium tabular-nums text-black">
                          ₹{pricing.gstPerMessage.toFixed(4)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#646464]">Audience</span>
                        <span className="font-medium tabular-nums text-black">
                          {audienceCount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <hr className="my-3 border-[#EBEDEE]" />
                      <div className="flex items-center justify-between">
                        <span className="text-base font-semibold text-black">Total</span>
                        <span className="text-lg font-bold tabular-nums text-black">
                          ₹{pricing.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                    <p className="mt-3 flex items-start gap-1.5 text-xs text-[#646464]">
                      <Info className="mt-0.5 size-3.5 shrink-0" />
                      Credits are deducted only for successfully delivered RCS or fallback SMS messages.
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
                  {step === STEPS.length ? "Launch Campaign" : "Next"}
                  {step !== STEPS.length && <ArrowRight className="size-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* ─── Right Panel: Live RCS / SMS Phone Preview ─── */}
          <div className="hidden xl:flex flex-1 h-full min-w-0 flex-col items-center justify-between overflow-hidden py-1">
            {/* Subtle RCS/SMS mode switcher */}
            <div className="flex items-center gap-1 rounded-full border border-[#D2D6DB] bg-[#F9FAFB] p-1 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewMode("rcs")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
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
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  previewMode === "sms"
                    ? "bg-primary text-primary-foreground"
                    : "text-[#646464] hover:text-black"
                }`}
              >
                SMS Fallback
              </button>
            </div>

            <div className="flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden">
              <div className="scale-[0.68] 2xl:scale-[0.76] origin-center">
                <RcsPhonePreview
                  brandName={restaurantName || "Sajivan Kitchen"}
                  format={format}
                  orientation={orientation}
                  thumbnailAlignment={thumbnailAlignment}
                  carouselCardWidth={carouselCardWidth}
                  cardTitle={cardTitle}
                  body={resolvedBody}
                  media={format === "rich_card" ? media : null}
                  carouselCards={carouselCards}
                  actions={actions}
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

      {/* WhatsApp-parity Custom Audience Drawer */}
      <ChangeAudienceDrawer
        open={audienceDrawerOpen}
        onOpenChange={setAudienceDrawerOpen}
        initial={customAudience}
        onSave={handleSaveCustomAudience}
      />
    </div>
  )
}
