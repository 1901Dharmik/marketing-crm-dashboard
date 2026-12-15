import { useNavigate } from "react-router"
import { ArrowRight, FileText, LineChart, Network } from "lucide-react"
import { Button } from "@/components/ui/button"
import RcsPhonePreview from "./RcsPhonePreview"

const NEXT_STEPS = [
  {
    icon: Network,
    title: "Manage all RCS campaigns",
    desc: "Return to your RCS dashboard to track live status, remaining credits, and schedules.",
    to: "/rcs-campaign",
  },
  {
    icon: FileText,
    title: "Browse verified RCS templates",
    desc: "Use pre-approved rich cards, carousels, and suggested reply chips to launch faster.",
    to: "/rcs-campaign/templates",
  },
  {
    icon: LineChart,
    title: "Monitor RCS campaign performance",
    desc: "Track RCS delivery, rich card read rates, action clicks, and SMS fallback reach.",
    to: "/rcs-campaign/performance",
  },
]

export default function RcsCampaignSuccessCard({
  title = "Congratulations!",
  subtitle = "Your RCS campaign has been launched successfully.",
  continueLabel = "Continue to Creation",
  continueTo = "/rcs-campaign/one-time",
}) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-white">
      {/* Left: congrats + next steps (exact WhatsApp layout) */}
      <div className="flex flex-1 min-w-0 flex-col overflow-y-auto">
        <div className="shrink-0 bg-white px-12 pb-10 pt-12">
          <h1 className="text-2xl font-semibold text-black">{title}</h1>
          <p className="mt-2 text-base text-[#646464]">{subtitle}</p>
          <Button className="mt-6 gap-2 px-5" onClick={() => navigate(continueTo)}>
            {continueLabel}
            <ArrowRight className="size-4" />
          </Button>
        </div>

        <div className="flex-1 bg-[#F9FAFB] px-12 py-8">
          <h2 className="mb-7 text-base font-semibold text-black">
            Here&apos;s what you can do next:
          </h2>
          <div className="flex max-w-[640px] flex-col gap-7">
            {NEXT_STEPS.map(({ icon: Icon, title: itemTitle, desc, to }) => (
              <div key={itemTitle} className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-[#D2D6DB] bg-white">
                  <Icon className="size-4 text-black" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-black">{itemTitle}</p>
                  <p className="mt-0.5 text-xs text-[#646464] leading-5">{desc}</p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={itemTitle}
                  className="size-7 shrink-0 rounded-full"
                  onClick={() => navigate(to)}
                >
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: phone with RCS launch seal */}
      <div className="hidden lg:flex w-[420px] shrink-0 items-center justify-center bg-white">
        <div className="scale-[0.6] origin-center">
          <RcsPhonePreview success />
        </div>
      </div>
    </div>
  )
}
