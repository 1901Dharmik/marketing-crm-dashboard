import { useNavigate } from "react-router"
import { ArrowRight, FileText, LineChart, Network } from "lucide-react"
import { Button } from "@/components/ui/button"
import RcsPhonePreview from "./RcsPhonePreview"

const NEXT_STEPS = [
  {
    icon: LineChart,
    title: "Monitor RCS campaign performance",
    desc: "Track RCS delivery, rich card reads, suggested action taps, and SMS fallback reach.",
    to: "/rcs-campaign/performance",
  },
  {
    icon: FileText,
    title: "Browse verified RCS templates",
    desc: "Launch faster using pre-approved rich cards, carousels, and suggested reply chips.",
    to: "/rcs-campaign/templates",
  },
  {
    icon: Network,
    title: "Manage all RCS campaigns",
    desc: "Return to the RCS dashboard to view live campaigns, credits, and upcoming schedules.",
    to: "/rcs-campaign",
  },
]

export default function RcsCampaignSuccessCard({
  title = "Congratulations!",
  subtitle = "Your RCS campaign has been launched successfully.",
  continueLabel = "Back to RCS Dashboard",
  continueTo = "/rcs-campaign",
}) {
  const navigate = useNavigate()

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden bg-background">
      {/* Left: congrats + next steps */}
      <div className="flex-1 min-w-0 flex flex-col overflow-y-auto">
        <div className="bg-card px-12 pb-10 pt-12 shrink-0 border-b border-border">
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          <p className="mt-2 text-base text-neutral-content">{subtitle}</p>
          <Button className="mt-6 gap-2 px-5" onClick={() => navigate(continueTo)}>
            {continueLabel}
            <ArrowRight className="size-4" />
          </Button>
        </div>

        <div className="flex-1 bg-neutral-background px-12 py-8">
          <h2 className="mb-6 text-base font-semibold text-foreground">
            Here&apos;s what you can do next:
          </h2>
          <div className="flex max-w-[640px] flex-col gap-5">
            {NEXT_STEPS.map(({ icon: Icon, title: itemTitle, desc, to }) => (
              <div
                key={itemTitle}
                className="flex items-start gap-3.5 rounded-xl border border-border bg-card p-4"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">{itemTitle}</p>
                  <p className="mt-0.5 text-xs text-neutral-content leading-5">{desc}</p>
                </div>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={itemTitle}
                  className="shrink-0 rounded-full"
                  onClick={() => navigate(to)}
                >
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: RCS phone launch seal */}
      <div className="hidden lg:flex w-[420px] shrink-0 items-center justify-center border-l border-border bg-card">
        <div className="scale-[0.6] origin-center">
          <RcsPhonePreview success />
        </div>
      </div>
    </div>
  )
}
