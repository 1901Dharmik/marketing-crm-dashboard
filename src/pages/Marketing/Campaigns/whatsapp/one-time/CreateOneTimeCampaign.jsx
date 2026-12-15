import { useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CircleX,
  ImagePlus,
  Info,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"
import CampaignPreview from "../shared/components/CampaignPreview"
import CampaignSuccessCard from "../shared/components/CampaignSuccessCard"
import ChangeAudienceDrawer, { CountChip } from "./components/ChangeAudienceDrawer"

/* ────────────────────────────────────────────────────────────
   One-Time campaign wizard (outlets 0-4 mocks).
   Left: 5-step form panel · Right: live WhatsApp phone preview.
   Colours/radii follow the OneTimeCampaigns + automated-wizard
   conventions; buttons keep the theme's brand red.
   ──────────────────────────────────────────────────────────── */

const ONE_TIME_STEPS = [
  { num: 1, label: "Campaign Basics" },
  { num: 2, label: "Message Setup" },
  { num: 3, label: "Audience Selection" },
  { num: 4, label: "Schedule & Test" },
  { num: 5, label: "Review & Launch" },
]

const CAMPAIGN_TYPES = ["₹ Discount", "% Discount", "Free Item", "BOGO"]

/* ponytail: mock segments from the mock; fetch from the audiences API when wiring */
const SEGMENTS = [
  { id: "all", title: "All Customers", count: 200, desc: "All customers present in your database will be selected" },
  { id: "new", title: "New Comers", count: 120, desc: "Following customers recently made their first purchase" },
  { id: "loyal", title: "Loyal Customers", count: 20, desc: "Following customers have made more than 5 purchases" },
  { id: "low", title: "Low Spenders", count: 12, desc: "Following customers have spent below ₹500 in total" },
  { id: "risk", title: "At Risk", count: 32, desc: "Following customers haven't made their purchase since 2 months" },
]

const COUNTRY_CODES = ["+91", "+1", "+44"]

/* ponytail: static rates from the mock; compute from the pricing API on launch */
const COST_PER_MSG = 0.15
const GST_RATE = 0.18
const CREDIT_BALANCE = 60000

/* "HH:mm" → "12:00 A.M." (review card format) */
const fmtTime = (t) => {
  const [h, m] = String(t || "0").split(":").map(Number)
  return `${h % 12 || 12}:${String(m ?? 0).padStart(2, "0")} ${h >= 12 ? "P.M." : "A.M."}`
}

/* "12 Feb 2026, 12:00 A.M." */
const fmtSchedule = (date, time) =>
  date ? `${format(date, "d MMM yyyy")}, ${fmtTime(time)}` : "Not scheduled"

const RequiredLabel = ({ children, ...props }) => (
  <Label className="mb-2 block text-sm font-semibold text-black" {...props}>
    {children}
    <span className="ml-0.5 text-xs text-[#D92D20]">*</span>
  </Label>
)

const SectionLabel = ({ children, required }) => (
  <Label className="mb-2 block text-base font-semibold text-black">
    {children}
    {required && <span className="text-[#D92D20]">*</span>}
  </Label>
)

const Helper = ({ children }) => (
  <p className="mt-2 flex items-start gap-1.5 text-sm leading-5 text-[#979797]">
    <Info className="mt-0.5 size-4 shrink-0" />
    {children}
  </p>
)

/* Inline validation error — shown once the user presses Next with gaps. */
const ErrorText = ({ children }) => (
  <p className="mt-2 text-sm font-medium text-[#D92D20]" role="alert">
    {children}
  </p>
)

const inputCls =
  "h-[34px] rounded-[7px] border-[#D2D6DB] bg-white text-sm text-black placeholder:text-[#979797] focus-visible:border-primary focus-visible:ring-0"
const selectCls =
  "h-[34px] rounded-[8px] border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0"

/* The template body carries literal placeholders; split it into literal
   parts + editable tokens so Message Setup can expose them as fields and
   the phone preview can re-substitute the values live. */
const TOKEN_RE = /(\{\{offer value\}\}|\{\{restaurant name\}\})/i
const tokenKey = (t) => (/\boffer\b/i.test(t) ? "offerValue" : "restaurantName")

function parseBody(body) {
  return String(body ?? "").split(TOKEN_RE).filter(Boolean)
}

/* ─── Top bar: centered stepper + Exit (right) ─── */
function TopBar({ step, setStep, maxReached, onExit }) {
  return (
    <div className="grid h-[56px] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-[#D2D6DB] bg-white px-6">
      <div />
      <div className="flex items-center justify-center">
        {ONE_TIME_STEPS.map((s, i) => (
          <div key={s.num} className="flex items-center">
            <button
              type="button"
              disabled={s.num > maxReached}
              onClick={() => setStep(s.num)}
              className={`flex items-center gap-3 ${s.num <= maxReached ? "cursor-pointer" : "cursor-default"}`}
            >
              <span
                className={`flex size-[24px] items-center justify-center rounded-full text-xs font-semibold ${
                  s.num < step
                    ? "bg-[#039855] text-white"
                    : s.num === step
                      ? "bg-[#3A84EC] text-white"
                      : "bg-[#DEE2E5] text-black"
                }`}
              >
                {s.num < step ? <Check className="size-3.5" /> : s.num}
              </span>
              <span
                className={`whitespace-nowrap text-sm font-semibold ${
                  s.num === step ? "text-black" : "text-[#646464]"
                }`}
              >
                {s.label}
              </span>
            </button>
            {i < ONE_TIME_STEPS.length - 1 && (
              <div className="mx-3 h-px w-10 bg-[#DEE2E5]" />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="px-6" onClick={onExit}>
          Exit
        </Button>
      </div>
    </div>
  )
}

/* ─── Scheduling calendar popover (date + time) ─── */
function SchedulePicker({ date, time, setDate, setTime }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-[34px] items-center gap-2 rounded-[8px] border border-[#D2D6DB] bg-white px-3 text-sm text-black transition-colors hover:border-[#039855]/60"
      >
        <CalendarDays className="size-4 text-[#646464]" />
        {date ? `${format(date, "dd-MM-yyyy")}, ${fmtTime(time).toLowerCase()}` : "Pick date & time"}
      </button>
      {open && (
        <div
          className="absolute left-0 top-[42px] z-20 rounded-[12px] border border-[#D2D6DB] bg-white p-2 shadow-lg"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
          }}
        >
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              if (d) setDate(d)
            }}
            captionLayout="dropdown"
          />
          <div className="flex items-center gap-2 border-t border-[#EBEDEE] px-2 pb-1 pt-2">
            <Label className="text-xs font-medium text-[#646464]">Time</Label>
            <Input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Step 3: audience segment card ─── */
function SegmentCard({ seg, checked, onToggle }) {
  return (
    <label
      className={`flex cursor-pointer items-start justify-between gap-4 rounded-[12px] border bg-white px-4 py-3.5 transition-colors ${
        checked ? "border-[#039855]" : "border-[#D2D6DB] hover:border-[#039855]/50"
      }`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-black">{seg.title}</p>
          <CountChip count={seg.count} />
        </div>
        <p className="mt-0.5 text-sm leading-5 text-[#646464]">{seg.desc}</p>
      </div>
      <Checkbox
        checked={checked}
        onCheckedChange={onToggle}
        className="mt-1 size-[18px] shrink-0 rounded-[5px] border-[#979797] data-[state=checked]:border-[#039855] data-[state=checked]:bg-white data-[state=checked]:text-[#039855]"
      />
    </label>
  )
}

export default function CreateOneTimeCampaign() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const template = state?.template ?? state?.oneTimeTemplate

  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const [launched, setLaunched] = useState(false)
  const [tried, setTried] = useState(false)
  const [segmentQuery, setSegmentQuery] = useState("")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [customAud, setCustomAud] = useState(null)

  const parts = useMemo(() => parseBody(template?.body), [template])

  const [form, setForm] = useState(() => ({
    name: template?.title ?? "",
    type: CAMPAIGN_TYPES[0],
    offerValue: "100",
    restaurantName: "Black Knight",
    media: template?.image
      ? {
          url: template.img ?? "/whatsapp/one-time/valentines.png",
          name: `${template.title || "campaign"}.png`,
          size: "2.1MB",
        }
      : null,
    ctaLabel: "",
    ctaPhone: "98765 12121",
    ctaCc: "+91",
    audience: ["all"],
    when: "later", // "now" | "later"
    date: new Date(),
    time: "00:00",
    testCc: "+91",
    testPhone: "",
  }))
  const patch = (p) => setForm((f) => ({ ...f, ...p }))

  const goStep = (n) => {
    setStep(n)
    setTried(false)
    setMaxReached((m) => Math.max(m, n))
  }

  /* ── image upload (step 2) ── */
  const fileRef = useRef(null)
  const handleFile = (file) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file")
      return
    }
    const reader = new FileReader()
    reader.onload = (e) =>
      patch({
        media: {
          url: e.target.result,
          name: file.name,
          size: `${(file.size / 1048576).toFixed(1)}MB`,
        },
      })
    reader.readAsDataURL(file)
  }

  /* ── step validation ── */
  const selectedSegments = SEGMENTS.filter((s) => form.audience.includes(s.id))
  const audienceCount =
    selectedSegments.reduce((sum, s) => sum + s.count, 0) + (customAud?.count ?? 0)
  const audienceLabel = [...selectedSegments.map((s) => s.title), customAud?.title]
    .filter(Boolean)
    .join(", ")
  const selectedCount = form.audience.length + (customAud ? 1 : 0)
  const totalSegments = SEGMENTS.length + 1
  const filteredSegments = SEGMENTS.filter(
    (s) =>
      !segmentQuery ||
      s.title.toLowerCase().includes(segmentQuery) ||
      s.desc.toLowerCase().includes(segmentQuery)
  )
  const stepValid =
    (step === 1 && !!form.name.trim()) ||
    (step === 2 && !!form.offerValue.trim() && !!form.restaurantName.trim()) ||
    (step === 3 && (form.audience.length > 0 || !!customAud)) ||
    (step === 4 && (form.when === "now" || !!form.date)) ||
    step === 5

  const totalCredits = (audienceCount * COST_PER_MSG * (1 + GST_RATE)).toFixed(1)

  const handleNext = () => {
    if (!stepValid) {
      setTried(true)
      return
    }
    if (step < ONE_TIME_STEPS.length) return goStep(step + 1)
    setLaunched(true)
  }

  /* live message used by the phone preview: tokens → bold (single-star
     markdown, the format markdownToHtml inside CampaignPreview converts) */
  const previewBody = parts.map((p) =>
    TOKEN_RE.test(p) ? `*${form[tokenKey(p)]}*` : p
  )

  /* ─── success screen — reuses the shared wizard success card ─── */
  if (launched) {
    return (
      <div className="flex h-screen flex-col overflow-hidden bg-white">
        <CampaignSuccessCard continueTo="/whatsapp-campaign/one-time/templates" />
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white">
      <TopBar
        step={step}
        setStep={goStep}
        maxReached={maxReached}
        onExit={() => navigate("/whatsapp-campaign/one-time")}
      />

      <div className="flex flex-1 items-stretch gap-8 overflow-hidden px-9 py-4">
        {/* ─── Left: form panel ─── */}
        <div className="flex h-full w-full max-w-[735px] shrink-0 flex-col overflow-hidden rounded-[12px] bg-[#F9FAFB] xl:w-[735px]">
          <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-6 pt-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xl font-semibold leading-7 text-black">
                  {ONE_TIME_STEPS[step - 1].label}
                </p>
                {step === 3 && (
                  <p className="mt-1 text-sm text-[#646464]">
                    Set the audience to whom you want to reach with this
                    campaign.
                  </p>
                )}
              </div>
              {step === 3 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-[38px] shrink-0 gap-1.5 rounded-[8px] border-[#D2D6DB] bg-white px-4 text-sm font-medium text-black transition-colors hover:border-[#039855]/50 hover:text-[#039855]"
                  onClick={() => setDrawerOpen(true)}
                >
                  <Plus className="size-4" />
                  Custom Segment
                </Button>
              )}
            </div>

            {/* ── Step 1: Campaign Basics ── */}
            {step === 1 && (
              <div className="flex flex-col gap-6">
                <div>
                  <RequiredLabel htmlFor="ot-name">Campaign Name</RequiredLabel>
                  <Input
                    id="ot-name"
                    value={form.name}
                    onChange={(e) => patch({ name: e.target.value })}
                    placeholder="e.g. Valentine's Special"
                    className={inputCls}
                  />
                  <Helper>
                    This name is internal and helps you identify the campaign
                    later.
                  </Helper>
                  {tried && !form.name.trim() && (
                    <ErrorText>Campaign name is required.</ErrorText>
                  )}
                </div>
                <div>
                  <RequiredLabel>Campaign Type</RequiredLabel>
                  <Select
                    value={form.type}
                    onValueChange={(v) => patch({ type: v })}
                  >
                    <SelectTrigger className={`w-full ${selectCls}`}>
                      <SelectValue placeholder="Select campaign type" />
                    </SelectTrigger>
                    <SelectContent>
                      {CAMPAIGN_TYPES.map((t) => (
                        <SelectItem key={t} value={t} className="text-sm">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* ── Step 2: Message Setup ── */}
            {step === 2 && (
              <div className="flex flex-col gap-6">
                <div>
                  <RequiredLabel>Body</RequiredLabel>
                  <div className="min-h-[150px] rounded-[10px] border border-[#D2D6DB] bg-white px-4 py-3.5 text-sm leading-6 text-black">
                    {parts.map((p, i) =>
                      TOKEN_RE.test(p) ? (
                        <span key={i} className="font-semibold text-[#027A48]">
                          {form[tokenKey(p)] || p}
                        </span>
                      ) : (
                        <span key={i}>{p}</span>
                      )
                    )}
                  </div>
                  <Helper>
                    The message comes from your chosen template. Fill the
                    details below to personalise it.
                  </Helper>
                </div>

                <div>
                  <RequiredLabel>Offer Value</RequiredLabel>
                  <div className="flex h-[34px] items-center rounded-[7px] border border-[#D2D6DB] bg-white focus-within:border-primary">
                    <span className="flex h-full w-[42px] items-center justify-center border-r border-[#D2D6DB] text-sm text-[#646464]">
                      ₹
                    </span>
                    <input
                      value={form.offerValue}
                      onChange={(e) =>
                        patch({ offerValue: e.target.value.replace(/[^\d.]/g, "") })
                      }
                      inputMode="decimal"
                      placeholder="100"
                      className="h-full flex-1 rounded-r-[7px] bg-transparent px-3 text-sm text-black outline-none placeholder:text-[#979797]"
                    />
                  </div>
                  {tried && !form.offerValue.trim() && (
                    <ErrorText>Offer value is required.</ErrorText>
                  )}
                </div>

                <div>
                  <RequiredLabel>Restaurant Name</RequiredLabel>
                  <Input
                    value={form.restaurantName}
                    onChange={(e) => patch({ restaurantName: e.target.value })}
                    placeholder="e.g. Black Knight"
                    className={inputCls}
                  />
                  {tried && !form.restaurantName.trim() && (
                    <ErrorText>Restaurant name is required.</ErrorText>
                  )}
                </div>

                <div>
                  <Label className="mb-2 block text-sm font-semibold text-black">
                    Image
                  </Label>
                  {form.media ? (
                    <div className="flex items-center gap-3 rounded-[10px] border border-[#D2D6DB] bg-white px-4 py-3">
                      <img
                        src={form.media.url}
                        alt={form.media.name}
                        className="size-[48px] shrink-0 rounded-[8px] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-black">
                          {form.media.name}
                        </p>
                        <p className="text-xs text-[#646464]">
                          {form.media.size}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Remove image"
                        onClick={() => patch({ media: null })}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="flex h-[64px] w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#979797] bg-white text-sm font-medium text-[#646464] hover:border-primary hover:text-primary"
                    >
                      <ImagePlus className="size-4" />
                      Drag &amp; drop or browse
                    </button>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleFile(f)
                      e.target.value = ""
                    }}
                  />
                  <Helper>
                    Recommended size 512 × 512 px in JPG, GIF or PNG format
                    up-to max size of 5MB.
                  </Helper>
                </div>

                <div>
                  <RequiredLabel>Call to Action</RequiredLabel>
                  <div className="flex items-center gap-3">
                    <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#DEE2E5] text-xs font-semibold text-black">
                      1
                    </span>
                    <Input
                      value={form.ctaLabel}
                      onChange={(e) => patch({ ctaLabel: e.target.value })}
                      placeholder="Call Now"
                      className={`w-[250px] ${inputCls}`}
                    />
                    <div className="flex flex-1 items-center h-[34px] rounded-[7px] border border-[#D2D6DB] bg-white">
                      <Select
                        value={form.ctaCc}
                        onValueChange={(v) => patch({ ctaCc: v })}
                      >
                        <SelectTrigger className="h-5 w-[64px] shrink-0 border-none bg-transparent pl-3 shadow-none focus:ring-0">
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
                      <input
                        value={form.ctaPhone}
                        onChange={(e) =>
                          patch({ ctaPhone: e.target.value.replace(/[^\d\s+]/g, "") })
                        }
                        placeholder="98765 12121"
                        className="h-full flex-1 bg-transparent px-2 text-sm text-black outline-none placeholder:text-[#979797]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 3: Audience Selection ── */}
            {step === 3 && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <div className="relative w-[320px] max-w-full">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#979797]" />
                    <input
                      placeholder="Search segment"
                      onChange={(e) => {
                        const q = e.target.value.toLowerCase()
                        setSegmentQuery(q)
                      }}
                      className="h-[34px] w-full rounded-[7px] border border-[#D2D6DB] bg-white pl-9 pr-3 text-sm text-black placeholder:text-[#979797] outline-none transition-colors focus:border-primary"
                    />
                  </div>
                  {(form.audience.length > 0 || customAud) && (
                    <button
                      type="button"
                      onClick={() => {
                        patch({ audience: [] })
                        setCustomAud(null)
                      }}
                      className="text-sm font-medium text-[#3A84EC] underline underline-offset-2 transition-colors hover:text-[#2A6EC8]"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                <p className="-mt-1 text-sm text-[#646464]">
                  <span className="font-semibold tabular-nums text-black">
                    {selectedCount}
                  </span>{" "}
                  of {totalSegments} segments ·{" "}
                  <span className="font-semibold tabular-nums text-black">
                    {audienceCount.toLocaleString("en-IN")}
                  </span>{" "}
                  customers
                </p>

                {filteredSegments.length === 0 ? (
                  <div className="rounded-[12px] border border-dashed border-[#D2D6DB] bg-white px-4 py-10 text-center text-sm text-[#646464]">
                    No segment matches your search.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {filteredSegments.map((seg) => (
                      <SegmentCard
                        key={seg.id}
                        seg={seg}
                        checked={form.audience.includes(seg.id)}
                        onToggle={() =>
                          patch({
                            audience: form.audience.includes(seg.id)
                              ? form.audience.filter((a) => a !== seg.id)
                              : [...form.audience, seg.id],
                          })
                        }
                      />
                    ))}
                  </div>
                )}
                {/* Custom Audience card — opens the Change Audience drawer */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={customAud ? `Edit ${customAud.title}` : "Create custom audience"}
                  onClick={() => setDrawerOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setDrawerOpen(true)
                    }
                  }}
                  className={`flex cursor-pointer items-start justify-between gap-4 rounded-[12px] border bg-white px-4 py-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A84EC] ${
                    customAud
                      ? "border-[#039855]"
                      : "border-[#D2D6DB] hover:border-[#039855]/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-black">
                        {customAud ? customAud.title : "Custom Audience"}
                      </p>
                      {customAud && <CountChip count={customAud.count} />}
                    </div>
                    <p className="mt-0.5 truncate text-sm leading-5 text-[#646464]">
                      {customAud ? customAud.desc : "Create Audience of your choice."}
                    </p>
                  </div>
                  {customAud ? (
                    <button
                      type="button"
                      aria-label="Remove custom audience"
                      className="mt-0.5 shrink-0 rounded-full text-[#646464] transition-colors hover:text-[#D92D20]"
                      onClick={(e) => {
                        e.stopPropagation()
                        setCustomAud(null)
                      }}
                    >
                      <CircleX className="size-5" />
                    </button>
                  ) : (
                    <Plus className="mt-1 size-4 shrink-0 text-[#979797]" />
                  )}
                </div>
                {tried && selectedCount === 0 && (
                  <ErrorText>Select at least one audience segment to continue.</ErrorText>
                )}
              </div>
            )}

            {/* ── Step 4: Schedule & Test ── */}
            {step === 4 && (
              <div className="flex flex-col gap-6">
                <div>
                  <SectionLabel required>
                    When do you wish to send this campaign?
                  </SectionLabel>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: "now", label: "Send Now" },
                      { id: "later", label: "Send Later" },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-[10px] border bg-white px-4 py-3.5 text-sm font-medium text-black transition-colors ${
                          form.when === opt.id
                            ? "border-[#039855]"
                            : "border-[#D2D6DB] hover:border-[#039855]/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="send-when"
                          checked={form.when === opt.id}
                          onChange={() => patch({ when: opt.id })}
                          className="size-4 accent-[#039855]"
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </div>

                {form.when === "later" && (
                  <div>
                    <SchedulePicker
                      date={form.date}
                      time={form.time}
                      setDate={(d) => patch({ date: d })}
                      setTime={(t) => patch({ time: t })}
                    />
                    <Helper>
                      Make sure you have enough credits at the scheduled time.
                    </Helper>
                    {tried && !form.date && (
                      <ErrorText>Pick a date and time to schedule.</ErrorText>
                    )}
                  </div>
                )}

                <hr className="border-[#D2D6DB]" />

                <div>
                  <SectionLabel>
                    On which phone number do you want to test the campaign?
                  </SectionLabel>
                  <div className="flex items-center gap-3">
                    <div className="flex h-[36px] w-[250px] items-center rounded-[7px] border border-[#D2D6DB] bg-white">
                      <Select
                        value={form.testCc}
                        onValueChange={(v) => patch({ testCc: v })}
                      >
                        <SelectTrigger className="h-5 w-[64px] shrink-0 border-none bg-transparent pl-3 shadow-none focus:ring-0">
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
                      <input
                        value={form.testPhone}
                        onChange={(e) =>
                          patch({ testPhone: e.target.value.replace(/[^\d\s+]/g, "") })
                        }
                        placeholder="98765 12123"
                        className="h-full flex-1 bg-transparent px-2 text-sm text-black outline-none placeholder:text-[#979797]"
                      />
                    </div>
                    <Button
                      variant="outline"
                      className="h-[36px] px-6"
                      disabled={!form.testPhone.trim()}
                      onClick={() => toast.success("Test message sent")}
                    >
                      Test Now
                    </Button>
                  </div>
                  <Helper>
                    The following message will be sent just for testing
                    purposes. No data will be recorded for it.
                  </Helper>
                </div>
              </div>
            )}

            {/* ── Step 5: Review & Launch ── */}
            {step === 5 && (
              <div className="flex flex-col gap-5">
                {[
                  {
                    label: "Restaurant Name",
                    value: form.restaurantName || "-",
                    editStep: 2,
                  },
                  {
                    label: "Offer Value",
                    value: `₹ ${form.offerValue || "-"}`,
                    editStep: 2,
                  },
                  {
                    label: "Audience",
                    value: audienceLabel
                      ? `${audienceLabel} - ${audienceCount}`
                      : "No segment selected",
                    editStep: 3,
                  },
                  {
                    label: "Scheduled On",
                    value:
                      form.when === "now"
                        ? "Right now"
                        : fmtSchedule(form.date, form.time),
                    editStep: 4,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-[10px] bg-white px-5 py-4"
                  >
                    <div>
                      <p className="text-sm text-[#646464]">{row.label}</p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {row.value}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Edit ${row.label}`}
                      className="rounded-[8px]"
                      onClick={() => goStep(row.editStep)}
                    >
                      <Pencil className="size-4 text-[#646464]" />
                    </Button>
                  </div>
                ))}

                {/* Credits summary */}
                <div className="rounded-[10px] bg-white px-5 py-4">
                  <div className="flex items-center justify-between rounded-[8px] bg-[#F1F2F3] px-4 py-3">
                    <span className="text-sm text-black">Credit Balance 🪙</span>
                    <span className="text-base font-semibold tabular-nums text-black">
                      {CREDIT_BALANCE.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm text-[#646464]">Cost per message</span>
                    <span className="text-sm font-medium tabular-nums text-black">
                      ₹{COST_PER_MSG}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-sm text-[#646464]">GST per message (18%)</span>
                    <span className="text-sm font-medium tabular-nums text-black">
                      ₹{(COST_PER_MSG * GST_RATE).toFixed(3)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-sm text-[#646464]">Audience</span>
                    <span className="text-sm font-medium tabular-nums text-black">
                      {audienceCount}
                    </span>
                  </div>
                  <hr className="my-4 border-[#EBEDEE]" />
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-black">Total</span>
                    <span className="text-lg font-bold tabular-nums text-black">
                      ₹{totalCredits}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-5 text-black">
                    A total of {totalCredits} credits will be deducted from your
                    available balance. (₹1 = 1 credit)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ─── Footer strip: Back (left link) / Save as Draft / Next ─── */}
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
                variant="outline"
                className="px-6 text-[#C81E1E] transition-all active:translate-y-px hover:text-[#C81E1E]"
                onClick={() => toast.success("Draft saved")}
              >
                Save as Draft
              </Button>
              <Button
                className="gap-2 px-6 transition-all active:translate-y-px"
                onClick={handleNext}
              >
                {step === ONE_TIME_STEPS.length ? "Launch Campaign" : "Next"}
                {step !== ONE_TIME_STEPS.length && <ArrowRight className="size-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* ─── Right: live WhatsApp preview (hidden below xl) ─── */}
        <div className="hidden h-full min-w-0 flex-1 items-center justify-center overflow-hidden xl:flex">
          <div className="scale-[0.6] origin-center">
            <CampaignPreview
              step={step}
              form={{
                body: previewBody.join(""),
                variables: [],
                media: form.media,
                ctaLabel: form.ctaLabel?.trim() ? form.ctaLabel : "Call Now",
              }}
            />
          </div>
        </div>
      </div>

      <ChangeAudienceDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        initial={customAud}
        onSave={setCustomAud}
      />
    </div>
  )
}
