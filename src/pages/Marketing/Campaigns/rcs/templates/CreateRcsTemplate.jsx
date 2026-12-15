import { useRef, useState } from "react"
import { useNavigate } from "react-router"
import { format } from "date-fns"
import { toast } from "sonner"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bold,
  Calendar,
  CheckCircle2,
  Copy,
  CornerDownLeft,
  ExternalLink,
  ImagePlus,
  Info,
  Italic,
  Layers,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Smartphone,
  Sparkles,
  Strikethrough,
  Trash2,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import EmojiPickerButton from "../../whatsapp/templates/components/EmojiPickerButton"
import RcsWizardTopBar from "../shared/components/RcsWizardTopBar"
import RcsPhonePreview from "../shared/components/RcsPhonePreview"
import RcsHowVariablesWork from "../shared/components/RcsHowVariablesWork"
import { useRcsStore } from "../shared/useRcsStore"
import { RCS_FORMAT_LABELS } from "../shared/rcsData"
import {
  extractVariableIndices,
  RCS_LIMITS,
  validateRcsTemplateBody,
  validateRcsTemplateSpec,
} from "../shared/rcsUtils"

const STEPS = [
  { num: 1, label: "Template Basics" },
  { num: 2, label: "Message Setup" },
  { num: 3, label: "Media & Actions" },
  { num: 4, label: "Review & Submit" },
]

const FORMAT_OPTIONS = [
  {
    id: "rich_card",
    label: "Rich Card",
    desc: "Vertical or horizontal media, 200-char title, 2,000-char body & up to 4 actions.",
    icon: Sparkles,
  },
  {
    id: "carousel",
    label: "Rich Carousel",
    desc: "2–10 swipeable rich cards with uniform media height & card buttons.",
    icon: Layers,
  },
  {
    id: "text",
    label: "Text Message",
    desc: "Verified RCS text (up to 3,072 chars) with up to 11 quick reply chips.",
    icon: MessageSquare,
  },
]

const VAR_OPTIONS = [
  "customer_name",
  "brand_name",
  "offer_value",
  "order_id",
  "expiry_date",
  "custom",
]

const VAR_SAMPLES = {
  customer_name: "Karan",
  brand_name: "Sajivan Kitchen",
  offer_value: "20%",
  order_id: "#4821",
  expiry_date: "31 Dec 2026",
  custom: "Sample",
}

const ACTION_TYPES = [
  { value: "url", label: "Open URL", placeholder: "https://sajivan.in/offers", icon: ExternalLink },
  { value: "dial", label: "Dial Phone", placeholder: "+91 98765 12121", icon: Phone },
  { value: "location", label: "View Location", placeholder: "Koramangala, Bengaluru", icon: MapPin },
  { value: "calendar", label: "Add to Calendar", placeholder: "Weekend Tasting · Sat 8 PM", icon: Calendar },
  { value: "copy", label: "Copy Text (OTP / Code)", placeholder: "SAJIVAN20", icon: Copy },
  { value: "reply", label: "Suggested Reply", placeholder: "postback_claim_offer", icon: MessageSquare },
]

const MEDIA_HEIGHTS = [
  { id: "short", label: "Short (112dp)" },
  { id: "medium", label: "Medium (168dp)" },
  { id: "tall", label: "Tall (264dp)" },
]

const inputCls =
  "h-9 rounded-lg border-border bg-card text-sm text-foreground placeholder:text-muted-foreground"

export default function CreateRcsTemplate() {
  const navigate = useNavigate()
  const addTemplate = useRcsStore((s) => s.addTemplate)
  const fileInputRef = useRef(null)
  const bodyTextareaRef = useRef(null)

  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const [showVariablesHelp, setShowVariablesHelp] = useState(false)
  const [previewSmsFallback, setPreviewSmsFallback] = useState(false)
  const [newReplyChip, setNewReplyChip] = useState("")
  const [isDragging, setIsDragging] = useState(false)

  const [formData, setFormData] = useState({
    name: "Weekend Rich Promo",
    format: "rich_card",
    orientation: "vertical",
    thumbnailAlignment: "left",
    carouselCardWidth: "medium",
    category: "Promotional",
    cardTitle: "Flat 20% Off — Verified Member Pass",
    body: "Hi {{1}}, enjoy {{3}} off your next dine-in or takeaway order at {{2}}. Tap below to reserve your table or copy your promo code.\n\nT&C Apply",
    variables: [
      { id: "v1", label: "customer_name", value: "Karan" },
      { id: "v2", label: "brand_name", value: "Sajivan Kitchen" },
      { id: "v3", label: "offer_value", value: "20%" },
    ],
    media: {
      url: "/whatsapp/postformat.png",
      name: "rich-card-banner.png",
      size: "1.4 MB",
      type: "image",
      height: "medium",
      fit: "cover",
    },
    carouselCards: [
      {
        id: "cc-1",
        title: "Chef's Signature Combo",
        description: "Flat 20% off for verified members this weekend.",
        image: "/whatsapp/one-time/biryani.png",
        actionLabel: "Order Now",
      },
      {
        id: "cc-2",
        title: "Complimentary Dessert",
        description: "Free chef dessert on orders above ₹999.",
        image: "/whatsapp/postformat.png",
        actionLabel: "Book Table",
      },
    ],
    actions: [
      { id: "act-1", type: "url", label: "Book Table", value: "https://sajivan.in/book" },
      { id: "act-2", type: "copy", label: "Copy SAJIVAN20", value: "SAJIVAN20" },
    ],
    quickReplies: ["Claim Offer", "View Menu"],
    smsFallback: "Sajivan Kitchen: Enjoy 20% off with code SAJIVAN20! Book at sajivan.in/book",
  })

  const patch = (p) => setFormData((prev) => ({ ...prev, ...p }))

  const maxBodyChars =
    formData.format === "text" ? RCS_LIMITS.textBody : RCS_LIMITS.cardDescription

  const syncVariablesFromBody = (nextBody) => {
    const indices = extractVariableIndices(nextBody)
    const maxIdx = indices.length ? Math.max(...indices) : 0
    setFormData((prev) => {
      const nextVars = [...prev.variables]
      if (nextVars.length > maxIdx) nextVars.splice(maxIdx)
      for (let i = nextVars.length + 1; i <= maxIdx; i++) {
        const used = new Set(nextVars.map((v) => v.label))
        const label = VAR_OPTIONS.find((o) => !used.has(o)) || "custom"
        nextVars.push({
          id: `v-${Date.now()}-${i}`,
          label,
          value: VAR_SAMPLES[label] ?? "",
        })
      }
      return { ...prev, body: nextBody, variables: nextVars }
    })
  }

  const wrapSelection = (marker) => {
    const ta = bodyTextareaRef.current
    if (!ta) return
    const start = ta.selectionStart ?? formData.body.length
    const end = ta.selectionEnd ?? formData.body.length
    const selected = formData.body.slice(start, end) || "text"
    const next =
      formData.body.slice(0, start) +
      `${marker}${selected}${marker}` +
      formData.body.slice(end)
    syncVariablesFromBody(next)
  }

  const insertNewline = () => {
    const ta = bodyTextareaRef.current
    if (!ta) {
      syncVariablesFromBody(`${formData.body}\n`)
      return
    }
    const start = ta.selectionStart ?? formData.body.length
    const end = ta.selectionEnd ?? formData.body.length
    const next = `${formData.body.slice(0, start)}\n${formData.body.slice(end)}`
    syncVariablesFromBody(next)
  }

  const handleInsertVariable = () => {
    const nextNum = formData.variables.length + 1
    const trimmed = formData.body.trim()
    if (!trimmed) {
      toast.error("Write some text before inserting a variable.")
      return
    }
    const suffix = ` {{${nextNum}}} details`
    syncVariablesFromBody(`${formData.body}${suffix}`)
  }

  const handleInsertEmoji = (emoji) => {
    syncVariablesFromBody(`${formData.body}${emoji}`)
  }

  const handleFileUpload = (file) => {
    if (!file) return
    const isImage = file.type.startsWith("image/")
    const isVideo = file.type.startsWith("video/")
    if (!isImage && !isVideo) {
      toast.error("Please select a PNG, JPG, GIF, or MP4 file.")
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      patch({
        media: {
          url: e.target.result,
          name: file.name,
          size: `${(file.size / 1048576).toFixed(1)} MB`,
          type: isImage ? "image" : "video",
          height: formData.media?.height || "medium",
          fit: formData.media?.fit || "cover",
        },
      })
    }
    reader.readAsDataURL(file)
  }

  const addAction = () => {
    if (formData.actions.length >= RCS_LIMITS.maxCardActions) {
      toast.error(`Google RBM supports up to ${RCS_LIMITS.maxCardActions} suggested actions per card.`)
      return
    }
    patch({
      actions: [
        ...formData.actions,
        {
          id: `act-${Date.now()}`,
          type: "url",
          label: "Learn More",
          value: "https://sajivan.in",
        },
      ],
    })
  }

  const updateAction = (id, updates) => {
    patch({
      actions: formData.actions.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })
  }

  const removeAction = (id) => {
    patch({ actions: formData.actions.filter((a) => a.id !== id) })
  }

  const addQuickReply = () => {
    const label = newReplyChip.trim()
    if (!label) return
    if (label.length > RCS_LIMITS.chipLabel) {
      toast.error(`Reply chip labels must be ${RCS_LIMITS.chipLabel} characters or fewer.`)
      return
    }
    if (formData.quickReplies.length >= RCS_LIMITS.maxChips) {
      toast.error(`Google RBM supports up to ${RCS_LIMITS.maxChips} suggested reply chips.`)
      return
    }
    patch({ quickReplies: [...formData.quickReplies, label] })
    setNewReplyChip("")
  }

  const removeQuickReply = (idx) => {
    patch({ quickReplies: formData.quickReplies.filter((_, i) => i !== idx) })
  }

  const addCarouselCard = () => {
    if (formData.carouselCards.length >= RCS_LIMITS.maxCarouselCards) {
      toast.error(`Google RBM allows up to ${RCS_LIMITS.maxCarouselCards} cards in a carousel.`)
      return
    }
    patch({
      carouselCards: [
        ...formData.carouselCards,
        {
          id: `cc-${Date.now()}`,
          title: `Card ${formData.carouselCards.length + 1}`,
          description: "Highlight a dish, offer, or booking option.",
          image: "/whatsapp/postformat.png",
          actionLabel: "View Offer",
        },
      ],
    })
  }

  const updateCarouselCard = (id, updates) => {
    patch({
      carouselCards: formData.carouselCards.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })
  }

  const removeCarouselCard = (id) => {
    if (formData.carouselCards.length <= RCS_LIMITS.minCarouselCards) {
      toast.error(`An RCS Carousel requires at least ${RCS_LIMITS.minCarouselCards} cards.`)
      return
    }
    patch({ carouselCards: formData.carouselCards.filter((c) => c.id !== id) })
  }

  const bodyCheck = validateRcsTemplateBody(formData.body, maxBodyChars)
  const specCheck = validateRcsTemplateSpec(formData)

  const goStep = (n) => {
    setStep(n)
    setMaxReached((m) => Math.max(m, n))
  }

  const handleNext = () => {
    if (step === 1 && !formData.name.trim()) {
      toast.error("Template name is required.")
      return
    }
    if (step === 2 && !bodyCheck.valid) {
      toast.error(bodyCheck.error)
      return
    }
    if (step < STEPS.length) {
      goStep(step + 1)
      return
    }
    if (!specCheck.valid) {
      toast.error(specCheck.issues[0])
      return
    }
    addTemplate({
      ...formData,
      status: "Pending",
      created: format(new Date(), "dd MMM, yyyy"),
    })
    toast.success(`RCS template "${formData.name}" submitted for carrier approval.`)
    navigate("/rcs-campaign/templates")
  }

  const handleSaveDraft = () => {
    addTemplate({
      ...formData,
      name: formData.name.trim() || "Untitled RCS Draft",
      status: "Pending",
      created: format(new Date(), "dd MMM, yyyy"),
    })
    toast.success("RCS template saved.")
    navigate("/rcs-campaign/templates")
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <RcsWizardTopBar
        steps={STEPS}
        currentStep={step}
        maxReached={maxReached}
        onStepChange={goStep}
        onExit={() => navigate("/rcs-campaign/templates")}
      />

      <div className="flex-1 min-h-0 flex items-stretch gap-8 px-6 lg:px-9 py-4 overflow-hidden">
        {/* Left Form Panel — aligned with WhatsApp CreateTemplate #F9FAFB + #F0F2F5 footer */}
        <div className="w-full max-w-[735px] xl:w-[735px] h-full bg-[#F9FAFB] border border-border rounded-xl overflow-hidden flex flex-col shrink-0">
          <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
            {/* Step 1: Template Basics */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Template Basics</h2>
                  <p className="mt-1 text-sm text-neutral-content">
                    Choose a Google RBM message format, layout orientation, and category.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rcs-tpl-name" className="text-sm font-semibold text-foreground">
                    Template Name <span className="text-error-content">*</span>
                  </Label>
                  <Input
                    id="rcs-tpl-name"
                    value={formData.name}
                    onChange={(e) => patch({ name: e.target.value })}
                    placeholder="e.g. Weekend Rich Promo"
                    className={inputCls}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-foreground">
                    RCS Message Format <span className="text-error-content">*</span>
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {FORMAT_OPTIONS.map((opt) => {
                      const Icon = opt.icon
                      const active = formData.format === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patch({ format: opt.id })}
                          className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? "border-primary bg-primary-light/60"
                              : "border-border bg-card hover:border-primary/50"
                          }`}
                        >
                          <span
                            className={`grid size-8 place-items-center rounded-lg ${
                              active
                                ? "bg-primary text-primary-foreground"
                                : "bg-neutral-background text-foreground"
                            }`}
                          >
                            <Icon className="size-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{opt.label}</p>
                            <p className="mt-0.5 text-xs text-neutral-content leading-4">
                              {opt.desc}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Rich Card Orientation (Vertical / Horizontal per Google RBM) */}
                {formData.format === "rich_card" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-border bg-card p-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-foreground uppercase tracking-wide">
                        Card Orientation
                      </Label>
                      <div className="flex gap-2">
                        {[
                          { id: "vertical", label: "Vertical" },
                          { id: "horizontal", label: "Horizontal" },
                        ].map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => patch({ orientation: o.id })}
                            className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              formData.orientation === o.id
                                ? "border-primary bg-primary-light text-primary font-semibold"
                                : "border-border bg-background text-neutral-content hover:text-foreground"
                            }`}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {formData.orientation === "horizontal" && (
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-foreground uppercase tracking-wide">
                          Thumbnail Alignment
                        </Label>
                        <div className="flex gap-2">
                          {[
                            { id: "left", label: "Left" },
                            { id: "right", label: "Right" },
                          ].map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => patch({ thumbnailAlignment: a.id })}
                              className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                formData.thumbnailAlignment === a.id
                                  ? "border-primary bg-primary-light text-primary font-semibold"
                                  : "border-border bg-background text-neutral-content hover:text-foreground"
                              }`}
                            >
                              {a.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Carousel Card Width (Small 120dp / Medium 136dp per Google RBM) */}
                {formData.format === "carousel" && (
                  <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                    <Label className="text-xs font-semibold text-foreground uppercase tracking-wide">
                      Carousel Card Width (Google RBM)
                    </Label>
                    <div className="flex gap-2 max-w-sm">
                      {[
                        { id: "small", label: "Small (120dp)" },
                        { id: "medium", label: "Medium (136dp)" },
                      ].map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => patch({ carouselCardWidth: w.id })}
                          className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            formData.carouselCardWidth === w.id
                              ? "border-primary bg-primary-light text-primary font-semibold"
                              : "border-border bg-background text-neutral-content hover:text-foreground"
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold text-foreground">
                    Category <span className="text-error-content">*</span>
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(val) => patch({ category: val })}
                  >
                    <SelectTrigger className={`w-full ${inputCls}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Promotional">Promotional</SelectItem>
                      <SelectItem value="Transactional">Transactional</SelectItem>
                      <SelectItem value="OTP">OTP / Authentication</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted-foreground leading-5">
                    <Info className="size-4 shrink-0 mt-0.5" />
                    Carrier &amp; Google Jibe verification reviews Promotional, Transactional, and OTP templates automatically.
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Message Setup — with WhatsApp-aligned formatting toolbar */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-foreground">Message Setup</h2>

                {formData.format !== "text" && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="rcs-card-title" className="text-sm font-semibold text-foreground">
                        Rich Card Title
                      </Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formData.cardTitle.length} / {RCS_LIMITS.cardTitle}
                      </span>
                    </div>
                    <Input
                      id="rcs-card-title"
                      maxLength={RCS_LIMITS.cardTitle}
                      value={formData.cardTitle}
                      onChange={(e) => patch({ cardTitle: e.target.value })}
                      placeholder="Headline displayed inside the RCS card"
                      className={inputCls}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <Label htmlFor="rcs-body" className="text-sm font-semibold text-foreground">
                      Message Body <span className="text-error-content">*</span>
                    </Label>
                    <div className="flex items-center gap-1 rounded-lg border border-border bg-card px-1.5 py-1">
                      <button
                        type="button"
                        title="Bold (*text*)"
                        aria-label="Bold"
                        onClick={() => wrapSelection("*")}
                        className="flex size-7 items-center justify-center rounded-md text-foreground hover:bg-neutral-background cursor-pointer"
                      >
                        <Bold className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Italic (_text_)"
                        aria-label="Italic"
                        onClick={() => wrapSelection("_")}
                        className="flex size-7 items-center justify-center rounded-md text-foreground hover:bg-neutral-background cursor-pointer"
                      >
                        <Italic className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Strikethrough (~text~)"
                        aria-label="Strikethrough"
                        onClick={() => wrapSelection("~")}
                        className="flex size-7 items-center justify-center rounded-md text-foreground hover:bg-neutral-background cursor-pointer"
                      >
                        <Strikethrough className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Insert new line"
                        aria-label="New line"
                        onClick={insertNewline}
                        className="flex size-7 items-center justify-center rounded-md text-foreground hover:bg-neutral-background cursor-pointer"
                      >
                        <CornerDownLeft className="size-3.5" />
                      </button>
                      <div className="mx-1 h-4 w-px bg-border" />
                      <EmojiPickerButton onEmojiSelect={handleInsertEmoji} />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleInsertVariable}
                        className="ml-1 h-7 gap-1 px-2.5 text-xs"
                      >
                        <Plus className="size-3.5" />
                        Add variable
                      </Button>
                    </div>
                  </div>

                  <Textarea
                    ref={bodyTextareaRef}
                    id="rcs-body"
                    rows={5}
                    value={formData.body}
                    onChange={(e) => syncVariablesFromBody(e.target.value)}
                    aria-invalid={!bodyCheck.valid}
                    placeholder="Write your verified RCS message..."
                    className="rounded-lg border-border bg-card text-sm leading-6"
                  />

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => setShowVariablesHelp(true)}
                      className="text-primary underline underline-offset-2 font-medium cursor-pointer"
                    >
                      How variables work?
                    </button>
                    <span className="text-muted-foreground tabular-nums">
                      {formData.body.length.toLocaleString("en-IN")} /{" "}
                      {maxBodyChars.toLocaleString("en-IN")} chars
                    </span>
                  </div>

                  {!bodyCheck.valid && (
                    <div className="flex items-center gap-1.5 text-xs text-error-content" role="alert">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{bodyCheck.error}</span>
                    </div>
                  )}
                </div>

                {/* Parameters & Sample Values */}
                {formData.variables.length > 0 && (
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-foreground">
                      Parameters &amp; Sample Values
                    </Label>
                    <div className="space-y-2.5">
                      {formData.variables.map((v, idx) => (
                        <div
                          key={v.id}
                          className="flex items-center gap-3 rounded-lg border border-border bg-card p-2.5"
                        >
                          <span className="w-12 shrink-0 text-xs font-mono font-semibold text-primary">
                            {`{{${idx + 1}}}`}
                          </span>
                          <Select
                            value={v.label}
                            onValueChange={(val) =>
                              patch({
                                variables: formData.variables.map((item) =>
                                  item.id === v.id
                                    ? { ...item, label: val, value: VAR_SAMPLES[val] ?? item.value }
                                    : item
                                ),
                              })
                            }
                          >
                            <SelectTrigger className="h-8 flex-1 border-border bg-card text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {VAR_OPTIONS.map((o) => (
                                <SelectItem key={o} value={o} className="text-xs">
                                  {o}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            value={v.value}
                            onChange={(e) =>
                              patch({
                                variables: formData.variables.map((item) =>
                                  item.id === v.id ? { ...item, value: e.target.value } : item
                                ),
                              })
                            }
                            placeholder="Sample value"
                            className="h-8 flex-1 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Carousel Card Editor (2–10 cards per Google RBM) */}
                {formData.format === "carousel" && (
                  <div className="space-y-3 border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Carousel Cards ({formData.carouselCards.length}/{RCS_LIMITS.maxCarouselCards})
                        </p>
                        <p className="text-xs text-neutral-content">
                          Google RBM supports 2 to 10 swipeable rich cards with uniform media height.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addCarouselCard}
                        className="gap-1"
                      >
                        <Plus className="size-3.5" /> Add Card
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {formData.carouselCards.map((card, i) => (
                        <div
                          key={card.id}
                          className="rounded-xl border border-border bg-card p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">
                              Card {i + 1}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label={`Remove card ${i + 1}`}
                              onClick={() => removeCarouselCard(card.id)}
                            >
                              <Trash2 className="size-3.5 text-neutral-content" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <Input
                              value={card.title}
                              maxLength={RCS_LIMITS.cardTitle}
                              onChange={(e) =>
                                updateCarouselCard(card.id, { title: e.target.value })
                              }
                              placeholder="Card title"
                              className="h-8 text-xs"
                            />
                            <Input
                              value={card.actionLabel}
                              maxLength={RCS_LIMITS.chipLabel}
                              onChange={(e) =>
                                updateCarouselCard(card.id, { actionLabel: e.target.value })
                              }
                              placeholder="Button label (max 25 chars)"
                              className="h-8 text-xs"
                            />
                          </div>
                          <Input
                            value={card.description}
                            onChange={(e) =>
                              updateCarouselCard(card.id, { description: e.target.value })
                            }
                            placeholder="Short card description"
                            className="h-8 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Media, Suggested Actions & SMS Fallback */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-foreground">
                  Media, Actions &amp; Fallback
                </h2>

                {/* Rich Card / Carousel Media Controls */}
                {formData.format !== "text" && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label className="text-sm font-semibold text-foreground">
                        {formData.format === "carousel" ? "Uniform Carousel Media Height" : "Card Media"}
                      </Label>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-0.5">
                          {MEDIA_HEIGHTS.map((h) => (
                            <button
                              key={h.id}
                              type="button"
                              onClick={() =>
                                patch({
                                  media: {
                                    ...(formData.media || {
                                      url: "/whatsapp/postformat.png",
                                      name: "rich-card-banner.png",
                                      size: "1.4 MB",
                                      type: "image",
                                      fit: "cover",
                                    }),
                                    height: h.id,
                                  },
                                })
                              }
                              className={`rounded-md px-2 py-1 text-[11px] transition-colors cursor-pointer ${
                                (formData.media?.height || "medium") === h.id
                                  ? "bg-primary-light font-semibold text-primary"
                                  : "text-neutral-content hover:text-foreground"
                              }`}
                            >
                              {h.label}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-0.5">
                          {[
                            { id: "cover", label: "Fill" },
                            { id: "contain", label: "Fit" },
                          ].map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() =>
                                formData.media &&
                                patch({ media: { ...formData.media, fit: f.id } })
                              }
                              className={`rounded-md px-2 py-1 text-[11px] transition-colors cursor-pointer ${
                                (formData.media?.fit || "cover") === f.id
                                  ? "bg-primary-light font-semibold text-primary"
                                  : "text-neutral-content hover:text-foreground"
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {formData.format === "rich_card" && (
                      <>
                        {formData.media ? (
                          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={formData.media.url}
                                alt={formData.media.name}
                                className="size-12 rounded-lg object-cover shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {formData.media.name}
                                </p>
                                <p className="text-xs text-neutral-content">{formData.media.size}</p>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-sm"
                              aria-label="Remove media"
                              onClick={() => patch({ media: null })}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => {
                              e.preventDefault()
                              setIsDragging(true)
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                              e.preventDefault()
                              setIsDragging(false)
                              const f = e.dataTransfer.files?.[0]
                              if (f) handleFileUpload(f)
                            }}
                            className={`flex h-28 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed bg-card text-sm transition-colors cursor-pointer ${
                              isDragging
                                ? "border-primary bg-primary-light/40 text-primary"
                                : "border-border text-neutral-content hover:border-primary hover:text-primary"
                            }`}
                          >
                            <ImagePlus className="size-5" />
                            <span className="font-medium">
                              Drag &amp; drop or click to upload image or video
                            </span>
                            <span className="text-xs text-muted-foreground">
                              16:9 recommended · PNG, JPG, GIF, MP4 up to 100MB (RBM limit)
                            </span>
                          </button>
                        )}

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/gif,video/mp4"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            if (f) handleFileUpload(f)
                            e.target.value = ""
                          }}
                        />
                      </>
                    )}
                  </div>
                )}

                {/* Suggested Actions (all 6 Google RBM action types, max 4) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-semibold text-foreground">
                        Suggested Actions ({formData.actions.length}/{RCS_LIMITS.maxCardActions})
                      </Label>
                      <p className="text-xs text-neutral-content">
                        Supports Open URL, Dial, Location, Calendar, Copy Text (OTP/Promo), and Reply.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addAction}
                      className="gap-1"
                    >
                      <Plus className="size-3.5" /> Add Action
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {formData.actions.map((act, idx) => {
                      const meta =
                        ACTION_TYPES.find((a) => a.value === act.type) || ACTION_TYPES[0]
                      const overLimit = (act.label?.length || 0) > RCS_LIMITS.chipLabel
                      return (
                        <div
                          key={act.id}
                          className="rounded-xl border border-border bg-card p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">
                              Action {idx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[11px] tabular-nums ${
                                  overLimit ? "text-error-content font-semibold" : "text-muted-foreground"
                                }`}
                              >
                                {act.label?.length || 0}/{RCS_LIMITS.chipLabel} chars
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label={`Remove action ${idx + 1}`}
                                onClick={() => removeAction(act.id)}
                              >
                                <Trash2 className="size-3.5 text-neutral-content" />
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <Select
                              value={act.type}
                              onValueChange={(val) => updateAction(act.id, { type: val })}
                            >
                              <SelectTrigger className="h-8 border-border bg-card text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ACTION_TYPES.map((t) => (
                                  <SelectItem key={t.value} value={t.value} className="text-xs">
                                    {t.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Input
                              value={act.label}
                              maxLength={RCS_LIMITS.chipLabel}
                              onChange={(e) => updateAction(act.id, { label: e.target.value })}
                              placeholder="Button label (max 25)"
                              className="h-8 text-xs"
                            />
                            <Input
                              value={act.value}
                              onChange={(e) => updateAction(act.id, { value: e.target.value })}
                              placeholder={meta.placeholder}
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Suggested Reply Chips (up to 11 per Google RBM) */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="rcs-quick-reply" className="text-sm font-semibold text-foreground">
                      Suggested Reply Chips ({formData.quickReplies.length}/{RCS_LIMITS.maxChips})
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      Max {RCS_LIMITS.chipLabel} chars per chip
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      id="rcs-quick-reply"
                      maxLength={RCS_LIMITS.chipLabel}
                      value={newReplyChip}
                      onChange={(e) => setNewReplyChip(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          addQuickReply()
                        }
                      }}
                      placeholder="e.g. Claim Offer, Book Tonight"
                      className={`flex-1 ${inputCls}`}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={addQuickReply}>
                      Add Chip
                    </Button>
                  </div>
                  {formData.quickReplies.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {formData.quickReplies.map((chip, idx) => (
                        <span
                          key={`${chip}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-primary-stroke bg-primary-light px-3 py-1 text-xs font-medium text-primary"
                        >
                          {chip}
                          <button
                            type="button"
                            aria-label={`Remove ${chip}`}
                            onClick={() => removeQuickReply(idx)}
                            className="hover:text-error-content cursor-pointer"
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* SMS Fallback Copy */}
                <div className="space-y-1.5">
                  <Label htmlFor="rcs-sms-fallback" className="text-sm font-semibold text-foreground">
                    Automatic SMS Fallback Text
                  </Label>
                  <Textarea
                    id="rcs-sms-fallback"
                    rows={2}
                    value={formData.smsFallback}
                    onChange={(e) => patch({ smsFallback: e.target.value })}
                    placeholder="Sent automatically if the recipient device does not support RCS."
                    className="rounded-lg border-border bg-card text-sm"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Review & Submit + Google RBM Spec Compliance */}
            {step === 4 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-foreground">Review &amp; Submit</h2>

                <div
                  className={`rounded-xl border p-4 ${
                    specCheck.valid
                      ? "border-success-content/30 bg-success-bg/60"
                      : "border-error-content/30 bg-error-bg/60"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {specCheck.valid ? (
                      <CheckCircle2 className="size-5 shrink-0 text-success-content mt-0.5" />
                    ) : (
                      <AlertCircle className="size-5 shrink-0 text-error-content mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {specCheck.valid
                          ? "Google RBM Specification Compliant"
                          : "RBM Spec Issues Found"}
                      </p>
                      {specCheck.valid ? (
                        <p className="text-xs text-neutral-content mt-0.5">
                          All card dimensions, character ceilings, action labels (≤25 chars), and reply chips meet Google Jibe guidelines.
                        </p>
                      ) : (
                        <ul className="mt-1 list-disc pl-4 text-xs text-error-content space-y-0.5">
                          {specCheck.issues.map((issue) => (
                            <li key={issue}>{issue}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { label: "Template Name", value: formData.name },
                    {
                      label: "Message Format",
                      value:
                        formData.format === "rich_card"
                          ? `Rich Card (${formData.orientation === "horizontal" ? `Horizontal · ${formData.thumbnailAlignment}` : "Vertical"})`
                          : formData.format === "carousel"
                            ? `Rich Carousel (${formData.carouselCards.length} cards · ${formData.carouselCardWidth})`
                            : RCS_FORMAT_LABELS[formData.format] || "Text Message",
                    },
                    { label: "Category", value: formData.category },
                    {
                      label: "Suggested Actions",
                      value:
                        formData.actions.length > 0
                          ? formData.actions.map((a) => `${a.label} (${a.type})`).join(", ")
                          : "None",
                    },
                    {
                      label: "Suggested Replies",
                      value:
                        formData.quickReplies.length > 0
                          ? formData.quickReplies.join(", ")
                          : "None",
                    },
                    {
                      label: "SMS Fallback",
                      value: formData.smsFallback || "Disabled",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-border bg-card px-4 py-3"
                    >
                      <p className="text-xs text-neutral-content">{item.label}</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Strip — matching WhatsApp #F0F2F5 */}
          <div className="bg-[#F0F2F5] border-t border-border flex items-center justify-between px-5 py-3 shrink-0">
            {step > 1 ? (
              <Button variant="link" onClick={() => goStep(step - 1)} className="gap-1.5 px-0">
                <ArrowLeft className="size-4" />
                Back
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              <Button variant="outline" className="bg-card" onClick={handleSaveDraft}>
                Save as Draft
              </Button>
              <Button onClick={handleNext} className="gap-1.5 min-w-[130px]">
                {step === STEPS.length ? "Submit Template" : "Next"}
                {step < STEPS.length && <ArrowRight className="size-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Right Side: Carrier Info Banner + Live RCS Phone Preview */}
        <div className="hidden xl:flex flex-1 h-full min-w-0 flex-col items-center gap-4">
          <div className="bg-warning-bg border border-warning-content/30 flex items-start gap-3 p-3 rounded-xl w-full max-w-[540px] shrink-0">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-warning-header">
              <Info className="size-4" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">RCS Carrier Verification</p>
              <p className="text-xs text-neutral-content leading-5">
                Verified RCS templates are reviewed by Google Jibe and carrier partners (typically within 15 minutes to 24 hours).
              </p>
            </div>
          </div>

          {/* Toggle RCS vs SMS fallback preview */}
          <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setPreviewSmsFallback(false)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                !previewSmsFallback
                  ? "bg-primary-light text-primary font-semibold"
                  : "text-neutral-content hover:text-foreground"
              }`}
            >
              <Smartphone className="size-3.5" />
              RCS View
            </button>
            <button
              type="button"
              onClick={() => setPreviewSmsFallback(true)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                previewSmsFallback
                  ? "bg-primary-light text-primary font-semibold"
                  : "text-neutral-content hover:text-foreground"
              }`}
            >
              SMS Fallback
            </button>
          </div>

          <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
            <div className="scale-[0.70] origin-center">
              <RcsPhonePreview
                step={step}
                format={formData.format}
                orientation={formData.orientation}
                thumbnailAlignment={formData.thumbnailAlignment}
                carouselCardWidth={formData.carouselCardWidth}
                cardTitle={formData.cardTitle}
                body={formData.body}
                variables={formData.variables}
                media={formData.media}
                carouselCards={formData.carouselCards}
                actions={formData.actions}
                quickReplies={formData.quickReplies}
                smsFallback={formData.smsFallback}
                showSmsFallback={previewSmsFallback}
              />
            </div>
          </div>
        </div>
      </div>

      <RcsHowVariablesWork
        open={showVariablesHelp}
        onClose={() => setShowVariablesHelp(false)}
        formData={formData}
      />
    </div>
  )
}
