import { useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  MapPin,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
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
  calculateRcsCost,
  formatClockTime,
  renderRcsMessage,
} from "../shared/rcsUtils"
import { useRcsStore } from "../shared/useRcsStore"

const STEPS = [
  { num: 1, label: "Basics" },
  { num: 2, label: "Message" },
  { num: 3, label: "Audience" },
  { num: 4, label: "Schedule" },
  { num: 5, label: "Review" },
]

const OFFER_TYPES = ["Discount", "BOGO", "Free Item", "No Offer"]

const FORMAT_OPTIONS = [
  {
    id: "rich_card",
    label: "Rich Card",
    desc: "Hero media, bold title, body & action buttons",
    icon: ImageIcon,
  },
  {
    id: "carousel",
    label: "Rich Carousel",
    desc: "Swipeable multi-card menu or product offers",
    icon: Layers,
  },
  {
    id: "text",
    label: "Text Message",
    desc: "Verified text with quick-reply chips",
    icon: MessageSquare,
  },
]

const ACTION_TYPES = [
  { id: "url", label: "Open URL", icon: ExternalLink },
  { id: "dial", label: "Dial Number", icon: Phone },
  { id: "location", label: "Open Map", icon: MapPin },
]

const formatShortDate = (date) => {
  if (!date) return "Today"
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default function CreateRcsOneTimeCampaign() {
  const navigate = useNavigate()
  const location = useLocation()
  const fileRef = useRef(null)

  const addCampaign = useRcsStore((s) => s.addCampaign)
  const availableCredits = useRcsStore((s) => s.credits)

  const initialTpl = location.state?.rcsTemplate || RCS_ONE_TIME_TEMPLATES[0]

  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const [launched, setLaunched] = useState(false)
  const [previewMode, setPreviewMode] = useState("rcs") // rcs | sms

  // Step 1: Basics
  const [campaignName, setCampaignName] = useState(
    initialTpl?.title || "Festive Rich Card Broadcast"
  )
  const [offerType, setOfferType] = useState(initialTpl?.badge || "Discount")
  const [format, setFormat] = useState(initialTpl?.format || "rich_card")
  const [enableSmsFallback, setEnableSmsFallback] = useState(true)

  // Step 2: Message Setup
  const [cardTitle, setCardTitle] = useState(
    initialTpl?.cardTitle || "Flat ₹100 OFF — Celebrate With Us"
  )
  const [body, setBody] = useState(
    initialTpl?.body ||
      "Hi {{customer_name}},\n\nCelebrate this week with us! Enjoy ₹{{offer value}} OFF on your next order at {{restaurant name}}.\n\nT&C Apply"
  )
  const [offerValue, setOfferValue] = useState("100")
  const [restaurantName, setRestaurantName] = useState("Sajivan Kitchen")
  const [media, setMedia] = useState(
    initialTpl?.image
      ? { url: initialTpl.img || "/whatsapp/postformat.png", type: "image", height: "medium" }
      : { url: "/whatsapp/postformat.png", type: "image", height: "medium" }
  )
  const [carouselCards, setCarouselCards] = useState(
    initialTpl?.carouselCards?.length
      ? initialTpl.carouselCards
      : [
          {
            id: "c1",
            title: "Signature Combo",
            description: "Handcrafted mains + welcome cooler.",
            image: "/whatsapp/one-time/biryani.png",
            actionLabel: "Order Now",
          },
          {
            id: "c2",
            title: "Festive Dessert Platter",
            description: "Complimentary sweet box on dine-in.",
            image: "/whatsapp/postformat.png",
            actionLabel: "Book Table",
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
  const [newReply, setNewReply] = useState("")
  const [smsFallback, setSmsFallback] = useState(
    "Celebrate with Sajivan Kitchen! Enjoy ₹100 OFF on your next visit. Book at sajivan.in/book"
  )

  // Step 3: Audience
  const [segmentQuery, setSegmentQuery] = useState("")
  const [selectedSegments, setSelectedSegments] = useState(["all"])
  const [customSegment, setCustomSegment] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Step 4: Schedule & Test
  const [sendMode, setSendMode] = useState("now") // now | later
  const [scheduleDate, setScheduleDate] = useState(() => new Date())
  const [scheduleTime, setScheduleTime] = useState("10:30")
  const [testPhone, setTestPhone] = useState("")
  const [testSent, setTestSent] = useState(false)

  const allSegments = useMemo(
    () => (customSegment ? [customSegment, ...RCS_SEGMENTS] : RCS_SEGMENTS),
    [customSegment]
  )

  const filteredSegments = useMemo(() => {
    const q = segmentQuery.trim().toLowerCase()
    if (!q) return allSegments
    return allSegments.filter(
      (seg) =>
        seg.title.toLowerCase().includes(q) || seg.desc.toLowerCase().includes(q)
    )
  }, [allSegments, segmentQuery])

  const totalAudience = useMemo(() => {
    return allSegments
      .filter((seg) => selectedSegments.includes(seg.id))
      .reduce((acc, seg) => acc + seg.count, 0)
  }, [allSegments, selectedSegments])

  const selectedSegmentNames = useMemo(
    () =>
      allSegments
        .filter((seg) => selectedSegments.includes(seg.id))
        .map((seg) => seg.title),
    [allSegments, selectedSegments]
  )

  const renderedBody = useMemo(
    () =>
      renderRcsMessage(body, [], {
        customer_name: "Karan",
        offer_value: offerValue || "100",
        "offer value": offerValue || "100",
        restaurant_name: restaurantName || "Sajivan Kitchen",
        "restaurant name": restaurantName || "Sajivan Kitchen",
      }),
    [body, offerValue, restaurantName]
  )

  const pricing = useMemo(
    () => calculateRcsCost({ audienceCount: totalAudience, format }),
    [totalAudience, format]
  )

  const goStep = (target) => {
    setStep(target)
    setMaxReached((m) => Math.max(m, target))
  }

  const handleNext = () => {
    if (step === 1 && !campaignName.trim()) {
      toast.error("Please enter a campaign name to continue.")
      return
    }
    if (step === 2 && !body.trim()) {
      toast.error("Please enter a message body for your RCS campaign.")
      return
    }
    if (step === 3 && totalAudience === 0) {
      toast.error("Select at least one customer segment.")
      return
    }
    if (step < 5) {
      goStep(step + 1)
    }
  }

  const toggleSegment = (id) => {
    setSelectedSegments((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleUploadMedia = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setMedia({
      url,
      type: file.type.startsWith("video/") ? "video" : "image",
      height: media?.height || "medium",
    })
    toast.success("Media updated for RCS Rich Card.")
  }

  const handleAddAction = () => {
    if (actions.length >= 3) {
      toast.error("RCS supports up to 3 suggested actions per card.")
      return
    }
    setActions((prev) => [
      ...prev,
      { id: `act-${Date.now()}`, type: "url", label: "Visit Website", value: "https://sajivan.in" },
    ])
  }

  const handleAddReply = () => {
    const trimmed = newReply.trim()
    if (!trimmed) return
    if (quickReplies.length >= 4) {
      toast.error("Up to 4 quick reply chips are recommended.")
      return
    }
    setQuickReplies((prev) => [...prev, trimmed])
    setNewReply("")
  }

  const handleSendTest = () => {
    const cleaned = testPhone.replace(/\D/g, "")
    if (cleaned.length < 10) {
      toast.error("Enter a valid 10-digit mobile number to send a test RCS message.")
      return
    }
    setTestSent(true)
    toast.success(`Test RCS preview sent to +91 ${cleaned.slice(-10)}.`)
  }

  const handleSaveDraft = () => {
    addCampaign({
      name: campaignName.trim() || "Untitled RCS Broadcast",
      type: "One-time",
      format,
      audience: totalAudience.toLocaleString("en-IN"),
      schedule: "Draft",
      status: "Draft",
    })
    toast.success("RCS campaign saved as draft.")
    navigate("/rcs-campaign")
  }

  const handleLaunch = () => {
    if (totalAudience === 0) {
      toast.error("Please select an audience before launching.")
      return
    }
    addCampaign({
      name: campaignName.trim() || "RCS Broadcast",
      type: "One-time",
      format,
      audience: totalAudience.toLocaleString("en-IN"),
      schedule:
        sendMode === "now"
          ? formatShortDate(new Date())
          : `${formatShortDate(scheduleDate)}, ${formatClockTime(scheduleTime)}`,
      status: sendMode === "now" ? "Running" : "Scheduled",
      creditsUsed: pricing.total,
    })
    setLaunched(true)
    toast.success("RCS campaign launched successfully!")
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-neutral-background">
      <RcsWizardTopBar
        steps={STEPS}
        currentStep={launched ? 6 : step}
        maxReached={launched ? 5 : maxReached}
        onStepChange={launched ? undefined : goStep}
        onExit={() => navigate("/rcs-campaign")}
      />

      {launched ? (
        <RcsCampaignSuccessCard
          title="Your RCS Campaign Is Live!"
          subtitle={`"${campaignName}" is queued for ${totalAudience.toLocaleString("en-IN")} customers (${
            sendMode === "now"
              ? "sending now"
              : `scheduled for ${formatShortDate(scheduleDate)} at ${formatClockTime(scheduleTime)}`
          }).`}
          continueLabel="View RCS Dashboard"
          continueTo="/rcs-campaign"
        />
      ) : (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left: Form Panel */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-6 lg:px-10">
              <div className="mx-auto max-w-[740px] space-y-6">
                {/* STEP 1: BASICS */}
                {step === 1 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Campaign Basics
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Name your one-time RCS broadcast and select the interactive card format.
                      </p>
                    </div>

                    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
                      <div className="space-y-2">
                        <Label htmlFor="rcs-ot-name">
                          Campaign Name <span className="text-error-content">*</span>
                        </Label>
                        <Input
                          id="rcs-ot-name"
                          value={campaignName}
                          onChange={(e) => setCampaignName(e.target.value)}
                          placeholder="e.g. Weekend Rich Menu Offer"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Offer Type</Label>
                        <div className="flex flex-wrap gap-2">
                          {OFFER_TYPES.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setOfferType(t)}
                              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                offerType === t
                                  ? "border-primary bg-primary-light text-primary"
                                  : "border-border bg-background text-foreground hover:bg-muted"
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>RCS Message Format</Label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {FORMAT_OPTIONS.map(({ id, label, desc, icon: Icon }) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setFormat(id)}
                              className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                                format === id
                                  ? "border-2 border-primary bg-primary-light/50"
                                  : "border-border bg-background hover:border-primary/50"
                              }`}
                            >
                              <span className="flex size-8 items-center justify-center rounded-lg bg-primary-light text-primary">
                                <Icon className="size-4" />
                              </span>
                              <div>
                                <p className="text-sm font-semibold text-foreground">{label}</p>
                                <p className="mt-0.5 text-xs text-neutral-content leading-4">
                                  {desc}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-neutral-background px-4 py-3.5">
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            Automatic SMS Fallback
                          </p>
                          <p className="text-xs text-neutral-content">
                            Deliver a plain SMS automatically if a recipient&apos;s device does not support RCS.
                          </p>
                        </div>
                        <Switch
                          checked={enableSmsFallback}
                          onCheckedChange={setEnableSmsFallback}
                          aria-label="Toggle automatic SMS fallback"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 2: MESSAGE SETUP */}
                {step === 2 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Configure RCS Rich Message
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Customize the verified card header, personalized offer tokens, media, and action buttons.
                      </p>
                    </div>

                    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
                      {format !== "text" && (
                        <div className="space-y-2">
                          <Label htmlFor="rcs-card-title">Rich Card Title</Label>
                          <Input
                            id="rcs-card-title"
                            value={cardTitle}
                            onChange={(e) => setCardTitle(e.target.value)}
                            placeholder="e.g. Flat ₹100 OFF — Weekend Special"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="rcs-offer-val">Offer Value Token</Label>
                          <Input
                            id="rcs-offer-val"
                            value={offerValue}
                            onChange={(e) => setOfferValue(e.target.value)}
                            placeholder="e.g. 100 or 20%"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="rcs-brand-val">Business / Outlet Name</Label>
                          <Input
                            id="rcs-brand-val"
                            value={restaurantName}
                            onChange={(e) => setRestaurantName(e.target.value)}
                            placeholder="Sajivan Kitchen"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="rcs-body">
                            Message Body <span className="text-error-content">*</span>
                          </Label>
                          <span className="text-xs tabular-nums text-neutral-content">
                            {body.length} / 2000
                          </span>
                        </div>
                        <Textarea
                          id="rcs-body"
                          rows={5}
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                          placeholder="Write your RCS message..."
                        />
                        <p className="text-xs text-neutral-content">
                          Supported tokens: <code className="font-semibold text-primary">{"{{customer_name}}"}</code>,{" "}
                          <code className="font-semibold text-primary">{"{{offer value}}"}</code>,{" "}
                          <code className="font-semibold text-primary">{"{{restaurant name}}"}</code>
                        </p>
                      </div>

                      {format === "rich_card" && (
                        <div className="space-y-2.5">
                          <Label>Rich Card Media</Label>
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
                              Upload Image / Video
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
                            <div className="ml-auto flex items-center gap-1.5 text-xs">
                              <span className="text-neutral-content">Height:</span>
                              {["short", "medium", "tall"].map((h) => (
                                <button
                                  key={h}
                                  type="button"
                                  onClick={() =>
                                    setMedia((m) =>
                                      m ? { ...m, height: h } : { url: "/whatsapp/postformat.png", type: "image", height: h }
                                    )
                                  }
                                  className={`rounded-md px-2 py-1 capitalize cursor-pointer ${
                                    media?.height === h
                                      ? "bg-primary-light font-semibold text-primary"
                                      : "text-neutral-content hover:bg-muted"
                                  }`}
                                >
                                  {h}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {format === "carousel" && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label>Carousel Cards ({carouselCards.length})</Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="gap-1"
                              onClick={() =>
                                setCarouselCards((prev) => [
                                  ...prev,
                                  {
                                    id: `card-${Date.now()}`,
                                    title: `Card ${prev.length + 1}`,
                                    description: "Highlight an exclusive offer or menu dish.",
                                    image: "/whatsapp/postformat.png",
                                    actionLabel: "Explore",
                                  },
                                ])
                              }
                            >
                              <Plus className="size-3.5" />
                              Add Card
                            </Button>
                          </div>
                          <div className="space-y-2.5">
                            {carouselCards.map((card, idx) => (
                              <div
                                key={card.id}
                                className="grid grid-cols-1 gap-2.5 rounded-lg border border-border bg-neutral-background p-3 sm:grid-cols-[1fr_1fr_auto]"
                              >
                                <Input
                                  aria-label={`Carousel card ${idx + 1} title`}
                                  value={card.title}
                                  onChange={(e) =>
                                    setCarouselCards((prev) =>
                                      prev.map((c) =>
                                        c.id === card.id ? { ...c, title: e.target.value } : c
                                      )
                                    )
                                  }
                                  placeholder="Card title"
                                />
                                <Input
                                  aria-label={`Carousel card ${idx + 1} button`}
                                  value={card.actionLabel}
                                  onChange={(e) =>
                                    setCarouselCards((prev) =>
                                      prev.map((c) =>
                                        c.id === card.id ? { ...c, actionLabel: e.target.value } : c
                                      )
                                    )
                                  }
                                  placeholder="Button label"
                                />
                                {carouselCards.length > 1 && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label="Delete carousel card"
                                    onClick={() =>
                                      setCarouselCards((prev) =>
                                        prev.filter((c) => c.id !== card.id)
                                      )
                                    }
                                  >
                                    <Trash2 className="size-4 text-error-content" />
                                  </Button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Suggested Actions */}
                      <div className="space-y-3 border-t border-border pt-4">
                        <div className="flex items-center justify-between">
                          <Label>Suggested Action Buttons</Label>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-1"
                            onClick={handleAddAction}
                          >
                            <Plus className="size-3.5" />
                            Add Action
                          </Button>
                        </div>

                        <div className="space-y-2.5">
                          {actions.map((act) => (
                            <div
                              key={act.id}
                              className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-neutral-background p-3 sm:grid-cols-[130px_1fr_1fr_auto]"
                            >
                              <select
                                aria-label="Action type"
                                value={act.type}
                                onChange={(e) =>
                                  setActions((prev) =>
                                    prev.map((a) =>
                                      a.id === act.id ? { ...a, type: e.target.value } : a
                                    )
                                  )
                                }
                                className="h-9 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground outline-none"
                              >
                                {ACTION_TYPES.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                              <Input
                                aria-label="Action label"
                                value={act.label}
                                onChange={(e) =>
                                  setActions((prev) =>
                                    prev.map((a) =>
                                      a.id === act.id ? { ...a, label: e.target.value } : a
                                    )
                                  )
                                }
                                placeholder="Button label"
                              />
                              <Input
                                aria-label="Action destination"
                                value={act.value}
                                onChange={(e) =>
                                  setActions((prev) =>
                                    prev.map((a) =>
                                      a.id === act.id ? { ...a, value: e.target.value } : a
                                    )
                                  )
                                }
                                placeholder="https://... or phone"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Remove action"
                                onClick={() =>
                                  setActions((prev) => prev.filter((a) => a.id !== act.id))
                                }
                              >
                                <Trash2 className="size-4 text-error-content" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Quick Replies */}
                      <div className="space-y-2.5 border-t border-border pt-4">
                        <Label>Suggested Reply Chips</Label>
                        <div className="flex flex-wrap gap-2">
                          {quickReplies.map((chip, idx) => (
                            <span
                              key={`${chip}-${idx}`}
                              className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-light px-3 py-1 text-xs font-medium text-primary"
                            >
                              {chip}
                              <button
                                type="button"
                                aria-label={`Remove ${chip}`}
                                onClick={() =>
                                  setQuickReplies((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="hover:text-error-content cursor-pointer"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Input
                            value={newReply}
                            onChange={(e) => setNewReply(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                handleAddReply()
                              }
                            }}
                            placeholder="Add quick reply chip (e.g. Reserve Table)"
                          />
                          <Button type="button" variant="outline" onClick={handleAddReply}>
                            Add
                          </Button>
                        </div>
                      </div>

                      {enableSmsFallback && (
                        <div className="space-y-2 border-t border-border pt-4">
                          <Label htmlFor="rcs-sms-fallback">SMS Fallback Message</Label>
                          <Textarea
                            id="rcs-sms-fallback"
                            rows={2}
                            value={smsFallback}
                            onChange={(e) => setSmsFallback(e.target.value)}
                            placeholder="Plain text sent if RCS is unavailable on the recipient's phone"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* STEP 3: AUDIENCE */}
                {step === 3 && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-xl font-semibold text-foreground">
                          Select Target Audience
                        </h1>
                        <p className="mt-1 text-sm text-neutral-content">
                          Choose verified RCS-reachable segments or build a custom segment.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => setDrawerOpen(true)}
                      >
                        <Sparkles className="size-3.5 text-primary" />
                        {customSegment ? "Edit Custom Audience" : "Create Custom Audience"}
                      </Button>
                    </div>

                    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative flex-1 min-w-[220px]">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input
                            value={segmentQuery}
                            onChange={(e) => setSegmentQuery(e.target.value)}
                            placeholder="Search segments..."
                            className="pl-9"
                          />
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setSelectedSegments(allSegments.map((s) => s.id))}
                            className="font-semibold text-primary hover:underline cursor-pointer"
                          >
                            Select all
                          </button>
                          <span className="text-border">|</span>
                          <button
                            type="button"
                            onClick={() => setSelectedSegments([])}
                            className="font-medium text-neutral-content hover:text-foreground cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {filteredSegments.map((seg) => {
                          const checked = selectedSegments.includes(seg.id)
                          return (
                            <label
                              key={seg.id}
                              className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${
                                checked
                                  ? "border-primary bg-primary-light/40"
                                  : "border-border bg-background hover:border-primary/50"
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-semibold text-foreground">
                                    {seg.title}
                                  </p>
                                  <CountChip count={seg.count.toLocaleString("en-IN")} />
                                </div>
                                <p className="mt-1 text-xs text-neutral-content">{seg.desc}</p>
                              </div>
                              <Checkbox
                                checked={checked}
                                onCheckedChange={() => toggleSegment(seg.id)}
                                className="mt-0.5"
                              />
                            </label>
                          )
                        })}
                      </div>

                      <div className="flex items-center justify-between rounded-lg bg-neutral-background px-4 py-3 text-sm">
                        <span className="text-neutral-content">Estimated Reach</span>
                        <span className="font-semibold tabular-nums text-foreground">
                          {totalAudience.toLocaleString("en-IN")} customers
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 4: SCHEDULE & TEST */}
                {step === 4 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Schedule &amp; Test Delivery
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Send your RCS broadcast immediately or schedule it for peak engagement hours.
                      </p>
                    </div>

                    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setSendMode("now")}
                          className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                            sendMode === "now"
                              ? "border-2 border-primary bg-primary-light/40"
                              : "border-border bg-background hover:border-primary/50"
                          }`}
                        >
                          <p className="text-sm font-semibold text-foreground">Send Immediately</p>
                          <p className="mt-1 text-xs text-neutral-content">
                            Start delivering RCS messages right after review.
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSendMode("later")}
                          className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                            sendMode === "later"
                              ? "border-2 border-primary bg-primary-light/40"
                              : "border-border bg-background hover:border-primary/50"
                          }`}
                        >
                          <p className="text-sm font-semibold text-foreground">Schedule for Later</p>
                          <p className="mt-1 text-xs text-neutral-content">
                            Pick a date and time for automated dispatch.
                          </p>
                        </button>
                      </div>

                      {sendMode === "later" && (
                        <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-neutral-background p-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label>Delivery Date</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="w-full justify-start gap-2 bg-card font-normal"
                                >
                                  <CalendarIcon className="size-4 text-neutral-content" />
                                  {formatShortDate(scheduleDate)}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={scheduleDate}
                                  onSelect={(d) => d && setScheduleDate(d)}
                                />
                              </PopoverContent>
                            </Popover>
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="rcs-schedule-time">Delivery Time</Label>
                            <div className="relative">
                              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-content" />
                              <Input
                                id="rcs-schedule-time"
                                type="time"
                                value={scheduleTime}
                                onChange={(e) => setScheduleTime(e.target.value)}
                                className="bg-card pl-9"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Send Test RCS */}
                      <div className="space-y-3 border-t border-border pt-4">
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            Send a Test RCS Message
                          </p>
                          <p className="text-xs text-neutral-content">
                            Preview how the verified sender badge, media card, and buttons render on your phone.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <div className="flex items-center rounded-md border border-border bg-neutral-background px-3 text-sm font-medium text-neutral-content">
                            +91
                          </div>
                          <Input
                            value={testPhone}
                            onChange={(e) => setTestPhone(e.target.value)}
                            placeholder="98765 43210"
                            aria-label="Test mobile number"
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
                        {testSent && (
                          <p className="text-xs font-medium text-success-content">
                            Test RCS delivered to +91 {testPhone.replace(/\D/g, "").slice(-10)}.
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 5: REVIEW & LAUNCH */}
                {step === 5 && (
                  <>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        Review &amp; Launch RCS Campaign
                      </h1>
                      <p className="mt-1 text-sm text-neutral-content">
                        Verify your campaign details and estimated RCS credit usage before sending.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* Summary cards */}
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-border bg-card p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-content">
                              Campaign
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
                            {RCS_FORMAT_LABELS[format]} · {offerType} ·{" "}
                            {enableSmsFallback ? "SMS Fallback On" : "RCS Only"}
                          </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-content">
                              Audience
                            </span>
                            <button
                              type="button"
                              onClick={() => goStep(3)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                            >
                              <Pencil className="size-3" /> Edit
                            </button>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold tabular-nums text-foreground">
                            {totalAudience.toLocaleString("en-IN")} customers
                          </p>
                          <p className="mt-0.5 truncate text-xs text-neutral-content">
                            {selectedSegmentNames.join(", ") || "None selected"}
                          </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-4 sm:col-span-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-content">
                              Schedule
                            </span>
                            <button
                              type="button"
                              onClick={() => goStep(4)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                            >
                              <Pencil className="size-3" /> Edit
                            </button>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold text-foreground">
                            {sendMode === "now"
                              ? "Send immediately upon launch"
                              : `Scheduled for ${formatShortDate(scheduleDate)} at ${formatClockTime(scheduleTime)}`}
                          </p>
                        </div>
                      </div>

                      {/* Credit Breakdown */}
                      <div className="rounded-xl border border-border bg-card p-5">
                        <div className="flex items-center justify-between border-b border-border pb-3">
                          <h2 className="text-sm font-semibold text-foreground">
                            RCS Credit Summary
                          </h2>
                          <span className="text-xs text-neutral-content">
                            Available Balance:{" "}
                            <strong className="tabular-nums text-foreground">
                              {availableCredits.toLocaleString("en-IN")} credits
                            </strong>
                          </span>
                        </div>
                        <div className="mt-3 space-y-2 text-sm">
                          <div className="flex justify-between text-neutral-content">
                            <span>
                              {totalAudience.toLocaleString("en-IN")} × ₹{pricing.unitCost.toFixed(2)} ({RCS_FORMAT_LABELS[format]})
                            </span>
                            <span className="tabular-nums text-foreground">
                              ₹{pricing.subtotal.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between text-neutral-content">
                            <span>GST (18%)</span>
                            <span className="tabular-nums text-foreground">
                              ₹{pricing.totalGst.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-border pt-2.5 text-base font-semibold text-foreground">
                            <span>Estimated Total</span>
                            <span className="tabular-nums text-primary">
                              ₹{pricing.total.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Sticky bottom action footer */}
            <div className="flex h-[68px] shrink-0 items-center justify-between border-t border-border bg-card px-6 lg:px-10">
              <div className="flex items-center gap-2.5">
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
                <Button type="button" variant="ghost" onClick={handleSaveDraft}>
                  Save as Draft
                </Button>
              </div>

              {step < 5 ? (
                <Button type="button" className="gap-1.5 px-6" onClick={handleNext}>
                  Continue
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button type="button" className="gap-1.5 px-6" onClick={handleLaunch}>
                  Launch RCS Campaign
                  <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Right: Live RCS Phone Preview */}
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
                  brandName={restaurantName || "Sajivan Kitchen"}
                  format={format}
                  cardTitle={cardTitle}
                  body={renderedBody}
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

      <ChangeAudienceDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        initial={customSegment}
        onSave={(seg) => {
          setCustomSegment(seg)
          setSelectedSegments((prev) => (prev.includes(seg.id) ? prev : [seg.id, ...prev]))
          toast.success(`Custom segment "${seg.title}" added.`)
        }}
      />
    </div>
  )
}
