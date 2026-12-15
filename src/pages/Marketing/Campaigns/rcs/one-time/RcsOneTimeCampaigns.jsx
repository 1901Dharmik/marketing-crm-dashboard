import { useRef } from "react"
import { useNavigate } from "react-router"
import { ArrowLeft, ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RCS_SPECIAL_EVENTS, RCS_TEMPLATE_PACKS } from "../shared/rcsData"

export default function RcsOneTimeCampaigns() {
  const navigate = useNavigate()
  const trackRef = useRef(null)

  const nudge = (dir) => {
    trackRef.current?.scrollBy({ left: dir * 190, behavior: "smooth" })
  }

  return (
    <div className="h-full overflow-y-auto bg-neutral-background [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="p-4 space-y-4">
        {/* Header — aligned with WhatsApp OneTimeCampaigns */}
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h1 className="text-[20px] font-semibold text-foreground leading-[28px]">
            One-Time Shoot RCS Campaigns
          </h1>
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] rounded-[8px] border-primary text-xs font-medium text-primary hover:bg-primary-light hover:text-primary gap-1"
              onClick={() => navigate("/rcs-campaign/templates/create")}
            >
              <Plus className="size-4" />
              Create Your Own Template
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] rounded-[8px] border-border text-xs font-medium text-foreground gap-1"
              onClick={() => navigate("/rcs-campaign")}
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </div>
        </div>

        {/* Hero banner — compact h-[180px] matching WhatsApp OneTimeCampaigns geometry */}
        <div className="relative bg-gradient-to-r from-[#0563E6] via-[#1361CE] to-[#2B82F6] h-[180px] overflow-hidden rounded-[10px] shadow-sm">
          <img
            src="/whatsapp/one-time/hero-art.svg"
            alt=""
            className="absolute right-0 top-0 h-[180px] w-[245px] pointer-events-none select-none opacity-95"
          />
          <div className="relative pl-[26px] pt-[24px] max-w-[640px]">
            <h2 className="text-[17px] font-semibold leading-[24px] text-white">
              Rich Cards. Swipeable Carousels. Instant Action Taps.
            </h2>
            <p className="mt-[8px] text-[13px] leading-[22px] text-white/85">
              Stand out inside Google Messages with verified RCS rich cards, suggested replies,
              and automatic SMS fallback for 100% reach.
            </p>
          </div>
          <Button
            size="sm"
            className="absolute left-[26px] bottom-[21px] h-[32px] rounded-[6px] bg-white text-foreground hover:bg-white/90 text-[13px] font-medium px-[15px]"
            onClick={() =>
              navigate("/rcs-campaign/one-time/templates", {
                state: { title: "All One-Time RCS Templates" },
              })
            }
          >
            Create Campaign
          </Button>
        </div>

        {/* Templates For Special Event — exact WhatsApp h-[205px] w-[170px] card geometry */}
        <div>
          <div className="mt-[28px] flex items-center justify-between">
            <h2 className="text-[15px] font-semibold leading-[24px] text-foreground">
              Templates For Special Event
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Scroll special events left"
                className="size-8 border-border bg-card"
                onClick={() => nudge(-1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Scroll special events right"
                className="size-8 border-border bg-card"
                onClick={() => nudge(1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>

          <div
            ref={trackRef}
            className="mb-2 flex snap-x gap-[20px] overflow-x-auto scroll-smooth pt-[16px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {RCS_SPECIAL_EVENTS.map((e) => (
              <button
                key={e.title}
                type="button"
                onClick={() =>
                  navigate("/rcs-campaign/one-time/templates", {
                    state: { title: `${e.title} — RCS Templates` },
                  })
                }
                aria-label={`${e.label} ${e.title}`}
                className="group relative h-[205px] w-[170px] shrink-0 snap-start overflow-hidden rounded-[12px] shadow-sm transition-shadow duration-300 hover:shadow-lg cursor-pointer"
                style={{ background: e.grad }}
              >
                <img
                  src={e.img}
                  alt={e.title}
                  className="absolute bottom-0 left-1/2 max-h-[140px] w-auto max-w-full origin-bottom -translate-x-1/2 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.1]"
                />
                <span className="absolute left-[14px] top-[18px] text-[12.5px] leading-[17px] text-white/95">
                  {e.label}
                </span>
                <span className="absolute left-[14px] top-[37px] right-[12px] text-left text-[16.5px] font-semibold leading-[22px] text-white">
                  {e.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Template Packs — exact WhatsApp h-[128px] w-[200px] vertical card geometry */}
        <div className="pb-4">
          <h2 className="mb-[18px] mt-[38px] text-[15px] font-semibold leading-[24px] text-foreground">
            RCS Template Packs
          </h2>
          <div className="flex flex-wrap gap-[20px]">
            {RCS_TEMPLATE_PACKS.map((p) => (
              <button
                key={p.title}
                type="button"
                onClick={() =>
                  navigate("/rcs-campaign/one-time/templates", {
                    state: { title: `${p.title} — RCS Templates` },
                  })
                }
                className="group flex h-[128px] w-[200px] flex-col rounded-[10px] border border-border bg-card px-[24px] pt-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md cursor-pointer"
              >
                <span
                  className="flex size-9 items-center justify-center rounded-[10px] text-lg leading-none transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: p.tint }}
                  aria-hidden="true"
                >
                  {p.emoji}
                </span>
                <span className="mt-[18px] text-[14.5px] font-semibold leading-[16px] text-foreground truncate w-full">
                  {p.title}
                </span>
                <span className="mt-[6px] text-[12px] leading-[12px] text-neutral-sub-content">
                  {p.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
