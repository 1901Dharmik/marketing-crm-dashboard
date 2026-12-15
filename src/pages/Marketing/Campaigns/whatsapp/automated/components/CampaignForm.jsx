import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Gift, ArrowRight, ArrowLeft, Info, Trash2, Pencil, ChevronDown, ChevronUp } from "lucide-react"
import { toast } from "sonner"

export const STEPS = [
  { num: 1, label: "Campaign Basics" },
  { num: 2, label: "Message Setup" },
  { num: 3, label: "Schedule & Test" },
  { num: 4, label: "Review & Launch" },
]

const SEND_OFFSETS = ["1 Day", "2 Days", "3 Days", "5 Days", "7 Days"]
const SEND_WHENS = ["before the birthday", "after the birthday"]
const COUNTRY_CODES = ["+91", "+1", "+44"]
const ALLOCATIONS = ["₹1000", "₹5000", "₹10,000", "Other amount"]

/* "09:00" → "9:00 A.M." (review card format) */
const fmtTime = (t) => {
  const [h, m] = String(t || "0").split(":").map(Number)
  return `${h % 12 || 12}:${String(m ?? 0).padStart(2, "0")} ${h >= 12 ? "P.M." : "A.M."}`
}

const RequiredLabel = ({ children, ...props }) => (
  <Label className="mb-2 block text-sm font-semibold text-black" {...props}>
    {children}
    <span className="text-[#D92D20] text-xs ml-0.5">*</span>
  </Label>
)

/* Label above a step-3 section */
const SectionLabel = ({ children, required }) => (
  <Label className="mb-2 block text-base font-semibold text-black">
    {children}
    {required && <span className="text-[#D92D20]">*</span>}
  </Label>
)

const inputCls =
  "h-[34px] rounded-[7px] border-[#D2D6DB] bg-white text-sm text-black placeholder:text-[#979797] focus-visible:border-primary focus-visible:ring-0"
const selectCls =
  "h-[34px] rounded-[8px] border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0"

export default function CampaignForm({ step, setStep, form, patch, template, onNext }) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [alloc, setAlloc] = useState(ALLOCATIONS[0])

  const setVar = (i, value) =>
    patch({ variables: form.variables.map((v, j) => (j === i ? { ...v, value } : v)) })

  const stepValid =
    (step === 1 && !!form.name.trim()) ||
    (step === 2 &&
      form.variables.every((v) => v.disabled || !!v.value) &&
      !!form.media &&
      !!form.ctaLabel.trim()) ||
    (step === 3 && !!form.sendOffset && !!form.sendWhen && !!form.sendTime) ||
    step === 4

  return (
    <div className="w-[735px] h-full shrink-0 bg-[#F9FAFB] rounded-[12px] flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-7 pt-7 pb-6">
        <p className="text-xl font-semibold text-black leading-7 mb-6">
          {STEPS[step - 1].label}
        </p>

        <div className="flex flex-col">
            {/* ── Step 1: Campaign Basics ── */}
            {step === 1 && (
              <div className="flex flex-col gap-6">
                <div className="flex gap-3 bg-white rounded-[10px] px-4 py-3.5">
                  <span className="text-base leading-5 shrink-0">💡</span>
                  <p className="text-sm text-black leading-5">
                    Once this campaign is activated, customers will
                    automatically receive this message on or before their
                    birthdays — no manual sending required.
                  </p>
                </div>
                <div>
                  <RequiredLabel htmlFor="campaign-name">Campaign Name</RequiredLabel>
                  <Input
                    id="campaign-name"
                    value={form.name}
                    onChange={(e) => patch({ name: e.target.value })}
                    placeholder="e.g. Birthday Treat Just for You"
                    className={inputCls}
                  />
                </div>
                <div>
                  <RequiredLabel>Campaign Type</RequiredLabel>
                  <Badge
                    variant="outline"
                    className="h-[34px] gap-2 rounded-full border-[#D2D6DB] bg-white px-3 text-sm font-medium text-black"
                  >
                    <Gift className="size-4 text-[#646464]" />
                    {template.badge}
                  </Badge>
                </div>
              </div>
            )}

            {/* ── Step 2: Message Setup ── */}
            {step === 2 && (
              <div className="flex flex-col gap-6">
                {form.variables.map((v, i) => (
                  <div key={v.id}>
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#DEE2E5] text-xs font-semibold text-black">
                        {i + 1}
                      </span>
                      <Label className="m-0 text-base font-semibold text-black">
                        {v.display ?? v.label}
                        <span className="text-[#D92D20]">*</span>
                      </Label>
                    </div>
                    {v.type === "select" ? (
                      <Select value={v.value} onValueChange={(val) => setVar(i, val)}>
                        <SelectTrigger className={`w-full ${selectCls} data-[placeholder]:text-[#979797]`}>
                          <SelectValue placeholder={`Select ${v.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {(v.options ?? []).map((o) => (
                            <SelectItem key={o} value={o} className="text-sm">
                              {o}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        disabled={v.disabled}
                        value={v.value}
                        placeholder={v.label}
                        onChange={(e) => setVar(i, e.target.value)}
                        className={`${inputCls} disabled:bg-[#F1F2F3] disabled:text-[#979797]`}
                      />
                    )}
                    {v.note && (
                      <p className="mt-2 flex items-start gap-1.5 text-sm text-[#979797] leading-5">
                        <Info className="mt-0.5 size-4 shrink-0" />
                        {v.note}
                      </p>
                    )}
                  </div>
                ))}

                <div>
                  <RequiredLabel>Media</RequiredLabel>
                  {form.media ? (
                    <div className="flex items-center gap-3 rounded-[10px] border border-[#D2D6DB] bg-white px-4 py-3">
                      <img src={form.media.url} alt="" className="size-[48px] shrink-0 rounded-[8px] object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-black">{form.media.name}</p>
                        <p className="text-xs text-[#646464]">{form.media.size}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Remove media"
                        onClick={() => patch({ media: null })}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => patch({ media: { url: "/whatsapp/postformat.png", name: "img1.png", size: "2.1MB" } })}
                      className="flex h-[64px] w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#979797] bg-white text-sm font-medium text-[#646464] hover:border-primary hover:text-primary"
                    >
                      <Gift className="size-4" /> Add image
                    </button>
                  )}
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-[#979797] leading-5">
                    <Info className="mt-0.5 size-4 shrink-0" />
                    Recommended size 512 × 512 px in JPG, GIF or PNG format up-to
                    max size of 5MB.
                  </p>
                </div>

                <div>
                  <RequiredLabel>Call to Action</RequiredLabel>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      value={form.ctaLabel}
                      placeholder="Grab Now"
                      onChange={(e) => patch({ ctaLabel: e.target.value })}
                      className={`${inputCls} bg-[#F1F2F3]`}
                    />
                    <Input
                      value={form.ctaUrl}
                      placeholder="www.example.com"
                      onChange={(e) => patch({ ctaUrl: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 3: Schedule & Test ── */}
            {step === 3 && (
              <div className="flex flex-col gap-6">
                <div>
                  <SectionLabel required>When do you wish to send the message?</SectionLabel>
                  <div className="flex gap-3">
                    <Select value={form.sendOffset} onValueChange={(v) => patch({ sendOffset: v })}>
                      <SelectTrigger className={`w-[200px] ${selectCls}`}>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {SEND_OFFSETS.map((o) => (
                          <SelectItem key={o} value={o} className="text-sm">{o}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={form.sendWhen} onValueChange={(v) => patch({ sendWhen: v })}>
                      <SelectTrigger className={`flex-1 ${selectCls}`}>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {SEND_WHENS.map((o) => (
                          <SelectItem key={o} value={o} className="text-sm">{o}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <SectionLabel required>What time do you wish to send this message?</SectionLabel>
                  <Input
                    type="time"
                    value={form.sendTime}
                    onChange={(e) => patch({ sendTime: e.target.value })}
                    className={`w-[200px] ${selectCls}`}
                  />
                </div>

                <hr className="border-[#D2D6DB]" />

                <div>
                  <SectionLabel>On which phone number do you want to test the campaign?</SectionLabel>
                  <div className="flex items-center gap-3">
                    <div className="flex">
                      <Select value={form.cc} onValueChange={(v) => patch({ cc: v })}>
                        <SelectTrigger className="w-[72px] h-[34px] rounded-r-none border-r-0 border-[#D2D6DB] bg-white text-sm text-black focus-visible:border-primary focus-visible:ring-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COUNTRY_CODES.map((c) => (
                            <SelectItem key={c} value={c} className="text-sm">{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        value={form.phone}
                        placeholder="98765 12123"
                        onChange={(e) => patch({ phone: e.target.value })}
                        className="w-[250px] h-[36px] rounded-l-none border-[#D2D6DB] bg-white text-sm text-black placeholder:text-[#979797] focus-visible:border-primary focus-visible:ring-0"
                      />
                    </div>
                    <Button variant="outline" className="h-[36px] px-6" onClick={() => toast.success("Test message sent")}>
                      Test Now
                    </Button>
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-[#979797] leading-5">
                    <Info className="mt-0.5 size-4 shrink-0" />
                    The following message will be send just for the testing
                    purpose. No data will be recorded for it.
                  </p>
                </div>
              </div>
            )}

            {/* ── Step 4: Review & Launch ── */}
            {step === 4 && (
              <div className="flex flex-col gap-5">
                {/* Campaign Details — collapsible, Edit jumps back to the wizard */}
                <div className="bg-white rounded-[10px]">
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="text-base font-semibold text-black">Campaign Details</span>
                    <div className="flex items-center gap-3">
                      {detailsOpen && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-[34px] gap-2 rounded-[10px] border-[#D2D6DB] px-4 text-sm font-medium text-black"
                          onClick={() => setStep(1)}
                        >
                          Edit <Pencil className="size-4 text-[#646464]" />
                        </Button>
                      )}
                      <button
                        type="button"
                        aria-label="Toggle campaign details"
                        onClick={() => setDetailsOpen((o) => !o)}
                      >
                        {detailsOpen ? <ChevronUp className="size-5" /> : <ChevronDown className="size-5" />}
                      </button>
                    </div>
                  </div>
                  {detailsOpen && (
                    <div className="flex flex-col gap-5 px-5 pb-5">
                      {form.variables
                        .filter((v) => !v.disabled)
                        .map((v) => (
                          <div key={v.id}>
                            <p className="text-sm text-[#646464]">{v.display ?? v.label}</p>
                            <p className="mt-1 text-sm font-semibold text-black">{v.value}</p>
                          </div>
                        ))}
                      <div>
                        <p className="text-sm text-[#646464]">When do you wish to send the message?</p>
                        <p className="mt-1 text-sm font-semibold text-black">
                          {form.sendOffset} {form.sendWhen}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#646464]">
                          What time do you wish to send this automated campaign?
                        </p>
                        <p className="mt-1 text-sm font-semibold text-black">{fmtTime(form.sendTime)}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Total Cost for Message */}
                {/* ponytail: static rates from the mock; compute from a pricing API when wiring launch */}
                <div className="bg-white rounded-[10px] px-5 py-4">
                  <p className="mb-4 text-base font-semibold text-black">Total Cost for Message</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#646464]">Cost per message</span>
                    <span className="text-sm font-medium text-black">₹0.15</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-[#646464]">GST per message (18%)</span>
                    <span className="text-sm font-medium text-black">₹0.027</span>
                  </div>
                  <hr className="my-4 border-[#EBEDEE]" />
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-black">Total</span>
                    <span className="text-lg font-bold text-black">₹0.177</span>
                  </div>
                </div>

                {/* Credit Balance + allocation */}
                {/* ponytail: 60,000 is mock; fetch real balance with the billing API */}
                <div className="bg-white rounded-[10px] px-5 py-4">
                  <p className="mb-4 text-base font-semibold text-black">Credit Balance</p>
                  <div className="flex items-center justify-between rounded-[8px] bg-[#F1F2F3] px-4 py-3">
                    <span className="text-sm text-black">Available Credit Balance 🪙</span>
                    <span className="text-lg font-semibold text-black">60,000</span>
                  </div>
                  <p className="mb-3 mt-5 text-sm font-semibold text-black">
                    How much amount would you like to allocate for this campaign?
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {ALLOCATIONS.map((a) => (
                      <label
                        key={a}
                        className={`flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-3 text-sm font-medium text-black ${
                          alloc === a ? "border-[#039855]" : "border-[#D2D6DB]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="campaign-allocation"
                          checked={alloc === a}
                          onChange={() => setAlloc(a)}
                          className="size-4 accent-[#039855]"
                        />
                        {a}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>

      {/* ─── Footer strip: Back (left link) / Save as Draft / Next ─── */}
      <div className="flex items-center justify-between bg-[#F1F2F3] px-5 py-3 shrink-0">
          {step > 1 ? (
            <Button variant="link" onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="size-4" /> Back
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-3">
            <Button
              variant={step === 4 ? "outline" : "secondary"}
              className={`px-6`}
              onClick={() => toast.success("Draft saved")}
            >
              Save as Draft
            </Button>
            <Button
              className={`px-6 gap-3`}
              disabled={!stepValid}
              onClick={onNext}
            >
              {step === STEPS.length ? "Activate Campaign" : "Next"}
              {step !== STEPS.length && <ArrowRight className="size-4" />}
            </Button>
          </div>
        </div>
    </div>
  )
}
