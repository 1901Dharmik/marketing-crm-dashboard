import { useRef } from "react"
import { useNavigate } from "react-router"
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RCS_SPECIAL_EVENTS, RCS_TEMPLATE_PACKS } from "../shared/rcsData"

function EventCard({ item, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex h-[176px] w-[158px] shrink-0 flex-col items-center justify-between overflow-hidden rounded-xl p-3 text-center transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
      style={{ background: item.grad }}
    >
      <div className="relative z-10 flex h-[86px] w-full items-center justify-center">
        <img
          src={item.img}
          alt={item.title}
          className="h-[80px] w-[80px] object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-105"
        />
      </div>
      <div className="relative z-10 w-full">
        <p className="text-[11px] font-medium text-white/85 leading-4">{item.label}</p>
        <p className="truncate text-[13px] font-semibold text-white leading-5">{item.title}</p>
      </div>
    </button>
  )
}

export default function RcsOneTimeCampaigns() {
  const navigate = useNavigate()
  const scrollRef = useRef(null)

  const scrollEvents = (direction) => {
    scrollRef.current?.scrollBy({ left: direction * 360, behavior: "smooth" })
  }

  return (
    <div className="min-h-full bg-neutral-background p-4 md:p-5">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h1 className="text-[20px] font-semibold leading-[28px] text-foreground">
              One-Time RCS Campaigns
            </h1>
            <p className="text-xs text-neutral-content">
              Launch verified RCS rich cards, interactive carousels, and suggested-action broadcasts.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              className="gap-1.5"
              onClick={() => navigate("/rcs-campaign/templates/create")}
            >
              <Sparkles className="size-3.5" />
              Create Your Own Template
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => navigate("/rcs-campaign")}
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </div>
        </div>

        {/* Hero banner */}
        <div className="relative overflow-hidden rounded-2xl border border-primary-stroke bg-gradient-to-r from-[#0563E6] via-[#1B73EB] to-[#3A84EC] p-6 text-white shadow-sm">
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-[600px] space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                Verified RCS Business Messaging
              </span>
              <h2 className="text-2xl font-semibold tracking-tight leading-tight">
                Stand out in Google Messages with rich cards &amp; one-tap actions
              </h2>
              <p className="text-sm text-white/85 leading-6">
                Pick a pre-approved seasonal pack or rich menu carousel. Every broadcast includes
                automatic SMS fallback so 100% of your audience is reached.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  size="sm"
                  className="bg-white text-primary hover:bg-white/90"
                  onClick={() =>
                    navigate("/rcs-campaign/one-time/templates", {
                      state: { title: "All One-Time RCS Templates" },
                    })
                  }
                >
                  Browse All Templates
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  onClick={() => navigate("/rcs-campaign/one-time/create")}
                >
                  Start From Scratch
                </Button>
              </div>
            </div>

            <div className="hidden md:flex shrink-0 items-center gap-3">
              <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-right backdrop-blur-xs">
                <p className="text-xs text-white/75">Avg. RCS Read Rate</p>
                <p className="text-2xl font-semibold tabular-nums">81.6%</p>
              </div>
              <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-right backdrop-blur-xs">
                <p className="text-xs text-white/75">Action Tap CTR</p>
                <p className="text-2xl font-semibold tabular-nums">28.4%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Special Events horizontal carousel */}
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Special Events</h2>
              <p className="text-xs text-neutral-content">
                Festive and high-engagement occasions tailored for RCS Rich Cards &amp; Carousels
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Scroll special events left"
                onClick={() => scrollEvents(-1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Scroll special events right"
                onClick={() => scrollEvents(1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex gap-3.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {RCS_SPECIAL_EVENTS.map((ev) => (
              <EventCard
                key={ev.title}
                item={ev}
                onClick={() =>
                  navigate("/rcs-campaign/one-time/templates", {
                    state: { title: `${ev.title} — RCS Templates` },
                  })
                }
              />
            ))}
          </div>
        </section>

        {/* Template Packs grid */}
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-foreground">RCS Template Packs</h2>
            <p className="text-xs text-neutral-content">
              Curated packs with verified headers, media ratios, and interactive reply chips
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {RCS_TEMPLATE_PACKS.map((pack) => (
              <button
                key={pack.title}
                type="button"
                onClick={() =>
                  navigate("/rcs-campaign/one-time/templates", {
                    state: { title: `${pack.title} — RCS Templates` },
                  })
                }
                className="group flex items-center gap-3.5 rounded-xl border border-border bg-card p-3.5 text-left transition-all hover:border-primary/60 hover:shadow-xs cursor-pointer"
              >
                <div
                  className="flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl transition-transform group-hover:scale-105"
                  style={{ backgroundColor: pack.tint }}
                  aria-hidden="true"
                >
                  {pack.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                    {pack.title}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-content">{pack.count}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
