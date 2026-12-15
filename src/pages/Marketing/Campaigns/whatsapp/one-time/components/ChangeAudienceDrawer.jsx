import { useEffect, useRef, useState } from "react"
import { CheckCircle2, ChevronDown, Plus, Sparkles, Users, Wand2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

/* ────────────────────────────────────────────────────────────
   Change Audience drawer (Side Drawer 0-3 + Steps mocks).
   Two ways to build a custom segment:
   · Describe an ideal audience → Generate → "N Customers Found"
   · Create using advance filters → name + visit pills +
     spending/gender cards
   Emits { id, title, count, desc } upward; the wizard renders it
   as a Custom Audience segment card. ponytail: counts are mock —
   wire to the audience-stats API when the backend lands.
   ──────────────────────────────────────────────────────────── */

const VISIT_OPTIONS = ["15 Days", "30 Days", "45 Days"]

/* Idea chips shown under the AI prompt input — tap to fill it */
const PROMPT_IDEAS = [
  "Regulars who spent ₹1500+ this month",
  "Young families who haven't visited in 30 days",
  "Weekend diners near Koramangala",
]

/* ponytail: mock filter populations; replace with real segment stats */
const SPENDING_OPTIONS = [
  { id: "low", label: "Low", range: "₹0 - 500", count: 438 },
  { id: "medium", label: "Medium", range: "₹501 - 1500", count: 296 },
  { id: "high", label: "High", range: "₹1501 - 3000", count: 87 },
]
const GENDER_OPTIONS = [
  { id: "male", label: "Male", count: 512 },
  { id: "female", label: "Female", count: 394 },
  { id: "other", label: "Others", count: 46 },
]

/* Blue "👤 N" population chip, shared with the wizard's segment cards */
export function CountChip({ count }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E7F0FD] px-2 py-0.5 text-xs font-medium tabular-nums text-[#3A84EC]">
      <Users className="size-3" />
      {count}
    </span>
  )
}

const Label = ({ children, required, htmlFor }) => (
  <label htmlFor={htmlFor} className="mb-3 block text-sm font-semibold text-black">
    {children}
    {required && <span className="ml-0.5 text-[#D92D20]">*</span>}
  </label>
)

const Pill = ({ active, children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-full px-5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A84EC] ${
      active
        ? "bg-[#039855] text-white"
        : "bg-[#F1F2F3] text-black hover:bg-[#E4E6E8]"
    }`}
  >
    {children}
  </button>
)

/* Spending/gender selectable card — same green-selected language as SegmentCard */
function FilterCard({ option, desc, active, onToggle }) {
  return (
    <label
      className={`flex cursor-pointer items-start justify-between gap-3 rounded-[12px] border bg-white px-4 py-3.5 transition-colors ${
        active
          ? "border-[#039855] bg-[#039855]/[0.03]"
          : "border-[#D2D6DB] hover:border-[#039855]/50"
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-black">{option.label}</p>
          <CountChip count={option.count} />
        </div>
        {desc && <p className="mt-1 text-sm text-[#646464]">{desc}</p>}
      </div>
      <Checkbox
        checked={active}
        onCheckedChange={onToggle}
        className="mt-1 size-[18px] shrink-0 rounded-[5px] border-[#979797] data-[state=checked]:border-[#039855] data-[state=checked]:bg-white data-[state=checked]:text-[#039855]"
      />
    </label>
  )
}

/* One shared "result" surface for both paths — AI and filters — so the
   estimated reach always shows in the same place, same style. */
function ResultBanner({ tone = "success", count, source, onClear }) {
  if (tone === "loading") {
    return (
      <div
        role="status"
        className="mt-4 flex animate-pulse items-center gap-3 rounded-[12px] border border-dashed border-[#979797]/40 bg-[#F9FAFB] px-4 py-3"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#E7F0FD]">
          <Sparkles className="size-4 text-[#3A84EC]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#646464]">Studying the data…</p>
          <p className="text-xs text-[#979797]">Matching customers to your description</p>
        </div>
      </div>
    )
  }
  return (
    <div className="mt-4 flex items-center gap-3 rounded-[12px] border border-[#039855]/30 bg-[#F0FBF6] px-4 py-3" role="status">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#039855]/10">
        {tone === "success" ? (
          <CheckCircle2 className="size-4 text-[#039855]" />
        ) : (
          <Users className="size-4 text-[#039855]" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold tabular-nums text-black">
          {count.toLocaleString("en-IN")} Customers Found
        </p>
        <p className="truncate text-xs text-[#646464]">{source}</p>
      </div>
      {onClear && (
        <button
          type="button"
          aria-label="Clear audience"
          onClick={onClear}
          className="shrink-0 rounded-full p-1 text-[#646464] transition-colors hover:bg-black/5 hover:text-[#D92D20]"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

const EMPTY = {
  prompt: "",
  phase: "idle", // idle | loading | done
  aiCount: 0,
  showFilters: false,
  name: "",
  visited: "",
  notVisited: "",
  spending: [],
  gender: [],
}

export default function ChangeAudienceDrawer({ open, onOpenChange, initial, onSave }) {
  const [st, setSt] = useState(EMPTY)
  const [tried, setTried] = useState(false)
  const timerRef = useRef(null)
  const patch = (p) => setSt((s) => ({ ...s, ...p }))

  /* Re-open restores the saved segment (name, filters, or AI result) for
     editing; fresh open starts clean. ponytail: filter snapshot on the
     segment — swap for the audiences API record when the backend lands. */
  useEffect(() => {
    if (!open) return
    setTried(false)
    if (!initial) {
      setSt(EMPTY)
    } else if (initial.title === "AI Audience") {
      setSt({ ...EMPTY, prompt: initial.desc, phase: "done", aiCount: initial.count })
    } else {
      setSt({
        ...EMPTY,
        name: initial.title,
        showFilters: true,
        visited: initial.filters?.visited ?? "",
        notVisited: initial.filters?.notVisited ?? "",
        spending: initial.filters?.spending ?? [],
        gender: initial.filters?.gender ?? [],
      })
    }
    return () => clearTimeout(timerRef.current)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const filtersSelected = !!(
    st.visited || st.notVisited || st.spending.length || st.gender.length
  )
  const filtersActive = st.showFilters && filtersSelected
  const hasResult = st.phase === "done" || filtersActive

  /* Deterministic mock count for the AI path (no Date/random in render). */
  const runGenerate = () => {
    const prompt = st.prompt.trim()
    if (!prompt || st.phase === "loading") return
    patch({ phase: "loading" })
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const n = 932 + ((prompt.length * 41) % 880)
      patch({ phase: "done", aiCount: n })
    }, 1600)
  }

  /* Intersection-ish mock: spending ∩ gender ≈ smaller group, else the sum. */
  const spendingSum = SPENDING_OPTIONS.filter((o) => st.spending.includes(o.id)).reduce((s, o) => s + o.count, 0)
  const genderSum = GENDER_OPTIONS.filter((o) => st.gender.includes(o.id)).reduce((s, o) => s + o.count, 0)
  const filterCount = (() => {
    if (spendingSum && genderSum) return Math.min(spendingSum, genderSum)
    const groupSum = spendingSum + genderSum
    if (groupSum) return groupSum
    if (st.visited) return 640
    if (st.notVisited) return 210
    return st.aiCount
  })()
  const count = filtersActive ? filterCount : st.aiCount

  const clearAll = () => {
    clearTimeout(timerRef.current)
    setTried(false)
    setSt(EMPTY)
  }

  const handleSave = () => {
    if (!hasResult || (filtersActive && !st.name.trim())) {
      setTried(true)
      return
    }
    const parts = []
    if (st.visited) parts.push(`Visited in last ${st.visited}`)
    if (st.notVisited) parts.push(`No visit in last ${st.notVisited}`)
    if (st.spending.length)
      parts.push(
        `${SPENDING_OPTIONS.filter((o) => st.spending.includes(o.id)).map((o) => o.label).join("/")} spenders`
      )
    if (st.gender.length)
      parts.push(
        GENDER_OPTIONS.filter((o) => st.gender.includes(o.id)).map((o) => o.label).join("/")
      )
    onSave({
      id: "custom",
      title: st.name.trim() || "AI Audience",
      count,
      desc: filtersActive ? parts.join(" · ") : st.prompt.trim(),
      filters: filtersActive
        ? {
            visited: st.visited,
            notVisited: st.notVisited,
            spending: st.spending,
            gender: st.gender,
          }
        : null,
    })
    onOpenChange(false)
  }

  const cancel = () => {
    clearTimeout(timerRef.current)
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 p-0 sm:max-w-[660px]"
        aria-describedby={undefined}
      >
        <SheetHeader variant="fixed" className="border-b border-[#D2D6DB] pr-12">
          <SheetTitle className="text-base font-semibold text-black">
            Change Audience
          </SheetTitle>
          <SheetDescription className="text-sm text-[#646464]">
            Select the target audience for whom you want to run the campaign.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-8 pt-6">
          {/* ── AI: describe your ideal audience ── */}
          <div className="rounded-[14px] bg-gradient-to-r from-[#AFC3F5] via-[#D9C7F6] to-[#EBC4EE] p-px">
            <div className="rounded-[13px] bg-[#F2F5FD] px-5 pb-5 pt-4">
              <div className="flex items-center gap-2">
                <Wand2 className="size-4 text-[#3A84EC]" />
                <p className="text-sm font-semibold text-black">
                  Describe Your Ideal Audience
                </p>
                <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#3A84EC]">
                  AI
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-[12px] bg-white px-4 py-3 ring-1 ring-[#D2D6DB] transition-shadow focus-within:ring-[#3A84EC]">
                <input
                  id="ai-audience-prompt"
                  aria-label="Describe your ideal audience"
                  value={st.prompt}
                  onChange={(e) => patch({ prompt: e.target.value, phase: "idle", aiCount: 0 })}
                  onKeyDown={(e) => e.key === "Enter" && runGenerate()}
                  placeholder="Customers who visited in the last 30 days and spend more than…"
                  className="min-w-0 flex-1 bg-transparent text-sm text-black outline-none placeholder:text-[#979797]"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 shrink-0 gap-1.5 rounded-[10px] border-[#D2D6DB] bg-white text-sm font-semibold text-black disabled:opacity-40"
                  disabled={!st.prompt.trim() || st.phase === "loading"}
                  onClick={runGenerate}
                >
                  <Sparkles className="size-4" />
                  Generate
                </Button>
              </div>
              {!filtersActive && st.phase === "idle" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {PROMPT_IDEAS.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => patch({ prompt: idea, phase: "idle", aiCount: 0 })}
                      className="rounded-full border border-[#D2D6DB] bg-white px-3 py-1 text-xs text-[#646464] transition-colors hover:border-[#3A84EC]/50 hover:text-[#3A84EC]"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {st.phase === "loading" && <ResultBanner tone="loading" />}
          {st.phase === "done" && !filtersActive && (
            <ResultBanner
              count={st.aiCount}
              source={`From your description: “${st.prompt.trim()}”`}
              onClear={() => patch({ phase: "idle", aiCount: 0 })}
            />
          )}

          {/* ── OR divider ── */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-0 flex-1 border-t border-dashed border-[#D2D6DB]" />
            <span className="text-sm font-bold text-black">OR</span>
            <div className="h-0 flex-1 border-t border-dashed border-[#D2D6DB]" />
          </div>

          {/* ── Advance filters ── */}
          {!st.showFilters ? (
            <button
              type="button"
              onClick={() => patch({ showFilters: true })}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#979797] bg-white text-sm font-medium text-black transition-colors hover:border-[#039855] hover:text-[#039855]"
            >
              <Plus className="size-4" />
              Create using advance filters
            </button>
          ) : (
            <div className="rounded-[14px] border border-[#D2D6DB] bg-white">
              {/* section header doubles as the collapse toggle */}
              <button
                type="button"
                onClick={() => patch({ showFilters: false })}
                className="flex w-full items-center justify-between gap-3 rounded-t-[13px] bg-[#F9FAFB] px-5 py-3 text-left"
                aria-expanded
              >
                <span>
                  <span className="text-sm font-semibold text-black">Advance Filters</span>
                  <span className="ml-2 text-xs text-[#646464]">
                    Build the segment by behaviour, spending &amp; demographics
                  </span>
                </span>
                <ChevronDown className="size-4 shrink-0 rotate-180 text-[#646464]" />
              </button>

              <div className="flex flex-col gap-7 px-5 py-5">
                <div>
                  <Label required htmlFor="segment-name">
                    Name Your Segment
                  </Label>
                  <input
                    id="segment-name"
                    value={st.name}
                    onChange={(e) => patch({ name: e.target.value })}
                    placeholder="e.g. Weekend VIPs"
                    aria-invalid={tried && filtersActive && !st.name.trim()}
                    className={`h-[38px] w-full rounded-[7px] border bg-white px-3 text-sm text-black placeholder:text-[#979797] outline-none transition-colors focus:border-primary ${
                      tried && filtersActive && !st.name.trim()
                        ? "border-[#D92D20]"
                        : "border-[#D2D6DB]"
                    }`}
                  />
                  {tried && filtersActive && !st.name.trim() && (
                    <p className="mt-2 text-sm font-medium text-[#D92D20]" role="alert">
                      Segment name is required.
                    </p>
                  )}
                </div>

                {/* visit behaviour — mutually exclusive */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <Label>Visited in last</Label>
                    <div className="flex flex-wrap gap-2">
                      {VISIT_OPTIONS.map((v) => (
                        <Pill
                          key={v}
                          active={st.visited === v}
                          onClick={() =>
                            patch({
                              visited: st.visited === v ? "" : v,
                              notVisited: "",
                            })
                          }
                        >
                          {v}
                        </Pill>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Haven&apos;t visited in last</Label>
                    <div className="flex flex-wrap gap-2">
                      {VISIT_OPTIONS.map((v) => (
                        <Pill
                          key={v}
                          active={st.notVisited === v}
                          onClick={() =>
                            patch({
                              notVisited: st.notVisited === v ? "" : v,
                              visited: "",
                            })
                          }
                        >
                          {v}
                        </Pill>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Spending is</Label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {SPENDING_OPTIONS.map((o) => (
                      <FilterCard
                        key={o.id}
                        option={o}
                        desc={o.range}
                        active={st.spending.includes(o.id)}
                        onToggle={() =>
                          patch({
                            spending: st.spending.includes(o.id)
                              ? st.spending.filter((x) => x !== o.id)
                              : [...st.spending, o.id],
                          })
                        }
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Customers who are</Label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {GENDER_OPTIONS.map((o) => (
                      <FilterCard
                        key={o.id}
                        option={o}
                        active={st.gender.includes(o.id)}
                        onToggle={() =>
                          patch({
                            gender: st.gender.includes(o.id)
                              ? st.gender.filter((x) => x !== o.id)
                              : [...st.gender, o.id],
                          })
                        }
                      />
                    ))}
                  </div>
                </div>

                {/* live reach estimate for the filter path */}
                {filtersActive && (
                  <ResultBanner count={filterCount} source="Based on selected filters" />
                )}
              </div>
            </div>
          )}

          {tried && !hasResult && (
            <p className="mt-6 text-sm font-medium text-[#D92D20]" role="alert">
              Generate an audience or pick at least one filter to continue.
            </p>
          )}
        </div>

        <SheetFooter
          variant="fixed"
          className="flex-row items-center justify-between gap-3 border-[#D2D6DB] bg-[#FAFAFA] px-5 py-4"
        >
          {/* live summary — what Save will actually produce */}
          <div className="min-w-0 flex-1 text-sm">
            {hasResult ? (
              <span className="text-[#646464]">
                <span className="font-semibold tabular-nums text-black">
                  {count.toLocaleString("en-IN")}
                </span>{" "}
                customers
                <span className="mx-1.5 text-[#D2D6DB]">·</span>
                <span className="font-medium text-black">
                  {filtersActive ? st.name.trim() || "Untitled segment" : "AI Audience"}
                </span>
              </span>
            ) : (
              <span className="text-[#979797]">No audience selected yet</span>
            )}
            {hasResult && (
              <button
                type="button"
                onClick={clearAll}
                className="ml-3 font-medium text-[#3A84EC] underline underline-offset-2 transition-colors hover:text-[#2A6EC8]"
              >
                Clear all
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Button variant="outline" className="px-7" onClick={cancel}>
              Cancel
            </Button>
            <Button
              className={`px-7 transition-all active:translate-y-px ${!hasResult && "opacity-60"}`}
              onClick={handleSave}
            >
              Save
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
