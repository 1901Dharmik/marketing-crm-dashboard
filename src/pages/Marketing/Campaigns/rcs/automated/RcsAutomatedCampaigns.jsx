import { useNavigate } from "react-router"
import { ArrowLeft, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RCS_AUTOMATION_CARDS } from "../shared/rcsData"

export default function RcsAutomatedCampaigns() {
  const navigate = useNavigate()

  return (
    <div className="h-full overflow-y-auto bg-neutral-background [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="p-4 space-y-4">
        {/* Header — aligned with WhatsApp AutomatedCampaigns */}
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h1 className="text-[20px] font-semibold text-foreground leading-[28px]">
            Automated RCS Campaigns
          </h1>
          <div className="flex items-center gap-3">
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

        {/* Hero Banner — compact h-[180px] soft RCS blue tint matching WhatsApp AutomatedCampaigns */}
        <div className="relative bg-[#EEF5FF] border border-primary-stroke/40 h-[180px] overflow-hidden rounded-[10px] shadow-sm">
          <div className="absolute right-[20px] -top-[34px] size-[220px]">
            <img
              src="/whatsapp/auto-birthday.png"
              alt=""
              className="w-full h-full object-contain pointer-events-none select-none transition-transform duration-500 ease-out hover:scale-110"
            />
          </div>
          <div className="absolute left-6 top-6 flex flex-col gap-[3px] max-w-[640px]">
            <h2 className="text-[17px] font-semibold leading-[24px] text-foreground">
              Never miss a{" "}
              <span className="text-primary">customer&apos;s birthday</span> again
            </h2>
            <p className="mt-[8px] text-[13px] leading-[22px] text-neutral-content">
              Automatically send verified RCS birthday rich cards and one-tap gift passes — once
              a year, fully hands-free with automatic SMS fallback.
            </p>
          </div>
          <Button
            size="sm"
            className="absolute left-[24px] bottom-[21px] h-[32px] rounded-[6px] text-[13px] font-medium px-[15px]"
            onClick={() =>
              navigate("/rcs-campaign/automated/birthday", {
                state: { title: "Celebrate Birthdays — RCS Templates" },
              })
            }
          >
            Create Auto Campaign
          </Button>
        </div>

        {/* Automation Template Cards — exact WhatsApp h-[200px] 3-column geometry */}
        <div className="pb-4">
          <h2 className="mb-[18px] mt-[38px] text-[15px] font-semibold leading-[24px] text-foreground">
            RCS Automation Templates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {RCS_AUTOMATION_CARDS.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() =>
                  navigate(card.href, {
                    state: {
                      title: `${card.title} — RCS Templates`,
                      categoryKey: card.categoryKey,
                    },
                  })
                }
                className="group relative h-[200px] w-full overflow-hidden rounded-[12px] border border-border bg-card text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg cursor-pointer"
              >
                {/* Title */}
                <h3 className="absolute left-[15px] top-[15px] text-[15px] font-semibold text-foreground leading-[22px] whitespace-nowrap">
                  {card.title}
                </h3>
                {/* Arrow */}
                <img
                  src="/whatsapp/arrowright01.svg"
                  alt=""
                  className="absolute right-[17px] top-[15px] size-5 transition-transform duration-300 group-hover:translate-x-0.5"
                />
                {/* Description */}
                <p className="absolute left-[15px] top-[43px] w-[283px] max-w-[calc(100%-50px)] text-[13px] text-neutral-content leading-[20px]">
                  {card.description}
                </p>
                {/* Illustration — zooms inside the card on hover */}
                <div
                  className={`absolute right-[-10px] bottom-[-10px] size-[110px] transition-transform duration-500 ease-out group-hover:scale-[1.15] ${
                    card.flip ? "-scale-x-100 group-hover:-scale-x-[1.15]" : ""
                  }`}
                >
                  <img
                    src={card.icon}
                    alt=""
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
