import { useNavigate } from "react-router"
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RCS_AUTOMATION_CARDS } from "../shared/rcsData"

export default function RcsAutomatedCampaigns() {
  const navigate = useNavigate()

  return (
    <div className="min-h-full bg-neutral-background p-4 md:p-5">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h1 className="text-[20px] font-semibold leading-[28px] text-foreground">
              Automated RCS Campaigns
            </h1>
            <p className="text-xs text-neutral-content">
              Set always-on verified RCS journeys triggered by birthdays, orders, and loyalty milestones.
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

        {/* Highlight Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-primary-stroke bg-gradient-to-r from-[#0563E6] via-[#1E72EB] to-[#4A91F2] p-6 text-white shadow-sm">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-[600px] space-y-2">
              <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
                Most Popular Automation
              </span>
              <h2 className="text-2xl font-semibold leading-tight">
                Automate Birthday Rich Cards &amp; Interactive Gift Passes
              </h2>
              <p className="text-sm text-white/85 leading-6">
                Greet customers automatically on their birthday with verified RCS cards, one-tap table
                reservation links, and instant SMS fallback.
              </p>
              <div className="pt-1">
                <Button
                  size="sm"
                  className="gap-1.5 bg-white text-primary hover:bg-white/90"
                  onClick={() =>
                    navigate("/rcs-campaign/automated/birthday", {
                      state: { title: "Celebrate Birthdays — RCS Templates" },
                    })
                  }
                >
                  Explore Birthday Templates
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>

            <div className="hidden md:flex shrink-0 items-center justify-center rounded-2xl bg-white/15 p-4 backdrop-blur-xs">
              <img
                src="/whatsapp/auto-birthday.png"
                alt="Automated Birthday RCS"
                className="size-24 object-contain drop-shadow-md"
              />
            </div>
          </div>
        </div>

        {/* 3-Column Automation Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {RCS_AUTOMATION_CARDS.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() =>
                navigate(card.href, {
                  state: { title: `${card.title} — RCS Templates`, categoryKey: card.categoryKey },
                })
              }
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 text-left transition-all hover:border-primary/60 hover:shadow-xs cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary-light p-2.5">
                  <img
                    src={card.icon}
                    alt={card.title}
                    className={`size-10 object-contain transition-transform group-hover:scale-105 ${
                      card.flip ? "-scale-x-100" : ""
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-foreground group-hover:text-primary">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-neutral-content">
                    {card.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold text-primary">
                <span>Configure RCS Automation</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
