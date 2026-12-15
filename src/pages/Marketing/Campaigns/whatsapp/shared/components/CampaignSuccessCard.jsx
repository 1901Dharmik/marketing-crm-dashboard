import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Network, FileText, LineChart, ArrowRight } from "lucide-react"
import CampaignPreview from "./CampaignPreview"

const NEXT_STEPS = [
  {
    icon: Network,
    title: "Integrate remaining channels",
    desc: "Reach more customers by connecting additional platforms for seamless multi-channel marketing.",
    to: "/whatsapp-campaign",
  },
  {
    icon: FileText,
    title: "Browse approved templates",
    desc: "Use ready-to-send WhatsApp templates to launch campaigns instantly without approval delays.",
    to: "/whatsapp-campaign",
  },
  {
    icon: LineChart,
    title: "Monitor campaign performance",
    desc: "Track message delivery, reads, and clicks to understand what's working and optimize your strategy.",
    to: "/whatsapp-campaign",
  },
]

/* Full success screen from outlets (5).png — congrats + next steps on the
   left, WhatsApp phone showing the "Thanks for launching!" seal on the right. */
export default function CampaignSuccessCard({ continueTo = "/whatsapp-campaign/automated/birthday" }) {
  const navigate = useNavigate()

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden">
      {/* ─── Left: congrats + next steps ─── */}
      <div className="flex-1 min-w-0 flex flex-col overflow-y-auto">
        <div className="bg-white px-12 pb-10 pt-12 shrink-0">
          <p className="text-2xl font-semibold text-black">Congratulations! 🎉</p>
          <p className="mt-2 text-base text-[#646464]">
            Your campaign has been launched successfully.
          </p>
          <Button
            className="mt-6 gap-2 px-5"
            onClick={() => navigate(continueTo)}
          >
            Continue to Creation <ArrowRight className="size-4" />
          </Button>
        </div>

        <div className="flex-1 bg-[#F9FAFB] px-12 py-8">
          <p className="mb-7 text-base font-semibold text-black">
            Here's what you can do next:
          </p>
          <div className="flex max-w-[640px] flex-col gap-7">
            {NEXT_STEPS.map(({ icon: Icon, title, desc, to }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-[#D2D6DB] bg-white">
                  <Icon className="size-4 text-black" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-black">{title}</p>
                  <p className="mt-0.5 text-xs text-[#646464]">{desc}</p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={title}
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

      {/* ─── Right: phone with launch seal ─── */}
      <div className="w-[420px] shrink-0 flex items-center justify-center">
        <div className="scale-[0.6] origin-center">
          <CampaignPreview success />
        </div>
      </div>
    </div>
  )
}
