import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from "lucide-react";

const TEMPLATES = [
  {
    title: "Celebrate birthdays",
    description:
      "Automatically send birthday wishes and offers on WhatsApp — once a year, fully hands-free.",
    icon: "/whatsapp/auto-birthday.png",
    href: "/whatsapp-campaign/automated/birthday",
  },
  {
    title: "Celebrate Anniversaries",
    description:
      "Strengthen bonds by surprising customers with warm wishes and offers on their anniversaries.",
    icon: "/whatsapp/auto-heart.png",
  },
  {
    title: "Rewards for Loyal Ones",
    description:
      "Keep diners coming back with an easy-to-use rewards program they’ll love.",
    icon: "/whatsapp/auto-rewards.png",
  },
  {
    title: "E-bills",
    description:
      "Automatically send digital bills to customers on WhatsApp after every order.",
    icon: "/whatsapp/auto-ebill.png",
  },
  {
    title: "Welcome First-time Customers",
    description:
      "Turn every first purchase into the start of a long-term bond with engaging post-sale promotions.",
    icon: "/whatsapp/auto-welcome.png",
  },
  {
    title: "Win Back Customers",
    description:
      "Turn lapsed visitors into regulars again with mouth-watering offers made just for them.",
    icon: "/whatsapp/auto-winback.png",
  },
  {
    title: "Post-Purchase Feedback",
    description:
      "Automatically ask customers for feedback after every purchase to improve service & build trust.",
    icon: "/whatsapp/auto-feedback.png",
  },
  {
    title: "Your Own Creations",
    description:
      "Use your approved WhatsApp templates to create custom automated campaigns.",
    icon: "/whatsapp/auto-pencil.png",
    flip: true,
    href: "/whatsapp-campaign/templates/create",
  },
]

/* Same landing treatment as OneTimeCampaigns: hidden scrollbars, cards with
   hover lift + zoom-inside-overflow image. */
export default function AutomatedCampaigns() {
  const navigate = useNavigate();

  return (
    <div className="h-full overflow-y-auto bg-neutral-background [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D2D6DB] pb-3">
          <h1 className="text-[20px] font-semibold text-black leading-[28px]">
            Automated Campaigns
          </h1>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] rounded-[8px] border-[#C52031] text-xs font-medium text-[#C52031] gap-1"
              onClick={() => navigate("/whatsapp-campaign/templates/create")}
            >
              <Plus className="size-4" />
              Create Your Own Template
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] rounded-[8px] border-[#D2D6DB] text-xs font-medium text-black gap-1"
              onClick={() => navigate("/whatsapp-campaign")}
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </div>
        </div>

        {/* Banner */}
        <div className="relative bg-[#FDF3F6] h-[180px] overflow-hidden rounded-[10px] shadow-sm">
          <div className="absolute right-[20px] -top-[34px] size-[220px]">
            <img
              src="/whatsapp/auto-birthday.png"
              alt=""
              className="w-full h-full object-contain pointer-events-none select-none transition-transform duration-500 ease-out hover:scale-110"
            />
          </div>
          <div className="absolute left-6 top-6 flex flex-col gap-[3px] max-w-[640px]">
            <h2 className="text-[17px] font-semibold leading-[24px] text-black">
              🎉 Never miss a{" "}
              <span className="text-[#C00339]">customer’s birthday</span> again
            </h2>
            <p className="mt-[8px] text-[13px] leading-[25px] text-[#646464]">
              Automatically send birthday wishes and offers on WhatsApp — once a
              year, fully hands-free.
            </p>
          </div>
          <Button
            size="sm"
            className="absolute left-[24px] bottom-[21px] h-[32px] rounded-[6px] bg-[#C52031] hover:bg-[#a81b2a] text-[13px] font-medium text-white px-[15px]"
            onClick={() => navigate("/whatsapp-campaign/automated/birthday")}
          >
            Create Auto Campaign
          </Button>
        </div>

        {/* Template cards */}
        <div className="pb-4">
          <h2 className="mb-[18px] mt-[38px] text-[15px] font-semibold leading-[24px] text-black">
            🤖 Automation Templates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {TEMPLATES.map((t) => (
              <button
                key={t.title}
                type="button"
                onClick={() =>
                  navigate(t.href ?? "/whatsapp-campaign/templates/create")
                }
                className="group relative h-[200px] w-full overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1361CE]/40 hover:shadow-lg"
              >
                {/* Title */}
                <h3 className="absolute left-[15px] top-[15px] text-[15px] font-semibold text-black leading-[22px] whitespace-nowrap">
                  {t.title}
                </h3>
                {/* Arrow */}
                <img
                  src="/whatsapp/arrowright01.svg"
                  alt=""
                  className="absolute right-[17px] top-[15px] size-5 transition-transform duration-300 group-hover:translate-x-0.5"
                />
                {/* Description */}
                <p className="absolute left-[15px] top-[43px] w-[283px] max-w-[calc(100%-50px)] text-[13px] text-[#646464] leading-[20px]">
                  {t.description}
                </p>
                {/* Illustration — zooms inside the card on hover */}
                <div
                  className={`absolute right-[-10px] bottom-[-10px] size-[110px] transition-transform duration-500 ease-out group-hover:scale-[1.15] ${
                    t.flip ? "-scale-x-100 group-hover:-scale-x-[1.15]" : ""
                  }`}
                >
                  <img
                    src={t.icon}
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
  );
}
