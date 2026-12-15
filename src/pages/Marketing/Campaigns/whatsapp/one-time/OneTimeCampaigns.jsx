import { useRef } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react"

/* Geometry sampled from the Figma export (@1x); card photos are the user's
   cutouts (image 1/5.png, Frame 20955861/19/97, split-screen) in
   /public/whatsapp/one-time/. Gradients sampled from the same frame. */
const EVENTS = [
  { img: "/whatsapp/one-time/ipl.svg", label: "Match Offer", title: "IPL Discounts", grad: "linear-gradient(180deg,#E41F21 0%,#0F0C2E 100%)" },
  { img: "/whatsapp/one-time/national.png", label: "Templates for", title: "National Events", grad: "linear-gradient(180deg,#E9780E 0%,#4CB050 100%)" },
  { img: "/whatsapp/one-time/festivals.png", label: "Templates for", title: "Festivals", grad: "linear-gradient(180deg,#F1BC5C 0%,#C8825A 100%)" },
  { img: "/whatsapp/one-time/dhanteras.png", label: "Shubh Labh", title: "Dhanteras Special", grad: "linear-gradient(180deg,#F59E0B 0%,#B45309 100%)" },
  { img: "/whatsapp/one-time/diwali.png", label: "Festival of Lights", title: "Diwali Special", grad: "linear-gradient(180deg,#F59E0B 0%,#7C2D12 100%)" },
  { img: "/whatsapp/one-time/karwachauth.png", label: "Moonlit Love", title: "Karwa Chauth", grad: "linear-gradient(180deg,#E11D48 0%,#4C0519 100%)" },
  { img: "/whatsapp/one-time/holi.png", label: "Colors of Joy", title: "Holi Special", grad: "linear-gradient(180deg,#8E2DE2 0%,#F72585 100%)" },
  { img: "/whatsapp/one-time/navratri.png", label: "Dandiya Nights", title: "Navratri Treats", grad: "linear-gradient(180deg,#F97316 0%,#9333EA 100%)" },
  { img: "/whatsapp/one-time/durgapuja.png", label: "Joy Maa Durga", title: "Durga Puja", grad: "linear-gradient(180deg,#B91C1C 0%,#7C2D12 100%)" },
  { img: "/whatsapp/one-time/shivratri.png", label: "Har Har Mahadev", title: "Maha Shivratri", grad: "linear-gradient(180deg,#1E3A8A 0%,#0F172A 100%)" },
  { img: "/whatsapp/one-time/uttarayan.png", label: "Kite Festival", title: "Uttarayan Special", grad: "linear-gradient(180deg,#0284C7 0%,#F59E0B 100%)" },
  { img: "/whatsapp/one-time/pongal.png", label: "Harvest Feast", title: "Pongal Celebrations", grad: "linear-gradient(180deg,#15803D 0%,#D97706 100%)" },
  { img: "/whatsapp/one-time/gudipadwa.png", label: "New Beginnings", title: "Gudi Padwa / Ugadi", grad: "linear-gradient(180deg,#F97316 0%,#15803D 100%)" },
  { img: "/whatsapp/one-time/janmashtami.png", label: "Makhan Chor", title: "Janmashtami", grad: "linear-gradient(180deg,#2563EB 0%,#F59E0B 100%)" },
  { img: "/whatsapp/one-time/hanuman.png", label: "Sankat Mochan", title: "Hanuman Jayanti", grad: "linear-gradient(180deg,#EA580C 0%,#7C2D12 100%)" },
  { img: "/whatsapp/one-time/ramnavami.png", label: "Divine Blessings", title: "Ram Navami", grad: "linear-gradient(180deg,#D97706 0%,#78350F 100%)" },
  { img: "/whatsapp/one-time/dasera.png", label: "Victory of Good", title: "Dussehra Special", grad: "linear-gradient(180deg,#DC2626 0%,#7C2D12 100%)" },
  { img: "/whatsapp/one-time/ganesh.png", label: "Bappa Special", title: "Ganesh Utsav", grad: "linear-gradient(180deg,#F1BC5C 0%,#C8825A 100%)" },
  { img: "/whatsapp/one-time/onam.png", label: "Grand Feast", title: "Onam Celebrations", grad: "linear-gradient(180deg,#059669 0%,#CA8A04 100%)" },
  { img: "/whatsapp/one-time/baisakhi.png", label: "Harvest Joy", title: "Baisakhi Treats", grad: "linear-gradient(180deg,#EAB308 0%,#C2410C 100%)" },
  { img: "/whatsapp/one-time/gurpurab.png", label: "Waheguru Blessings", title: "Gurpurab Special", grad: "linear-gradient(180deg,#1D4ED8 0%,#D97706 100%)" },
  { img: "/whatsapp/one-time/chhathpuja.png", label: "Surya Arghya", title: "Chhath Puja", grad: "linear-gradient(180deg,#EA580C 0%,#B45309 100%)" },
  { img: "/whatsapp/one-time/eid.png", label: "Feast & Joy", title: "Eid Mubarak", grad: "linear-gradient(180deg,#059669 0%,#064E3B 100%)" },
  { img: "/whatsapp/one-time/rakhi.png", label: "Sibling Treats", title: "Raksha Bandhan", grad: "linear-gradient(180deg,#E11D48 0%,#881337 100%)" },
  { img: "/whatsapp/one-time/christmas.png", label: "Holiday Treats", title: "Christmas Special", grad: "linear-gradient(180deg,#DC2626 0%,#15803D 100%)" },
  { img: "/whatsapp/one-time/newyear.png", label: "Party Special", title: "New Year Bash", grad: "linear-gradient(180deg,#1B2A6B 0%,#6A11CB 100%)" },
  { img: "/whatsapp/one-time/valentines.png", label: "Celebrate Love", title: "Valentine's Day", grad: "linear-gradient(180deg,#E41F21 0%,#FF98A4 100%)" },
  { img: "/whatsapp/one-time/mothers.png", label: "Unconditional Love", title: "Mother's Day", grad: "linear-gradient(180deg,#FB7185 0%,#E11D48 100%)" },
  { img: "/whatsapp/one-time/fathers.png", label: "My Superhero", title: "Father's Day", grad: "linear-gradient(180deg,#3B82F6 0%,#1E3A8A 100%)" },
  { img: "/whatsapp/one-time/teachers.png", label: "Celebrate", title: "Teacher's Day", grad: "linear-gradient(180deg,#0284C7 0%,#0F172A 100%)" },
  { img: "/whatsapp/one-time/friendship.png", label: "Squad Deals", title: "Friendship Day", grad: "linear-gradient(180deg,#06B6D4 0%,#0284C7 100%)" },
  { img: "/whatsapp/one-time/yoga.png", label: "Mind & Body", title: "Yoga Day", grad: "linear-gradient(180deg,#10B981 0%,#065F46 100%)" },
  { img: "/whatsapp/one-time/environment.png", label: "Go Green", title: "Environment Day", grad: "linear-gradient(180deg,#34D399 0%,#047857 100%)" },
  { img: "/whatsapp/one-time/womens.png", label: "Celebrate", title: "Women's Day", grad: "linear-gradient(180deg,#EC3FB0 0%,#FFAFCB 100%)" },
  { img: "/whatsapp/one-time/mens.png", label: "Celebrate", title: "Men's Day", grad: "linear-gradient(180deg,#EF3B4F 0%,#FF98A4 100%)" },
  { img: "/whatsapp/one-time/biryani.png", label: "Food Feast", title: "Biryani Festival", grad: "linear-gradient(180deg,#D97706 0%,#451A03 100%)" },
  { img: "/whatsapp/one-time/sports.png", label: "Templates for", title: "Sports Events", grad: "linear-gradient(180deg,#FBA391 0%,#F74F2C 100%)" },
]

const TEMPLATE_PACKS = [
  { title: "Best Selling Dishes", emoji: "🍕", tint: "#FBEADB" },
  { title: "Festivals Pack", emoji: "🎉", tint: "#FCE9E4" },
  { title: "Valentine's Day", emoji: "💗", tint: "#FDE4EE" },
  { title: "Offers & Discounts", emoji: "🏷️", tint: "#F5F3D0" },
  { title: "Season/ Thematics", emoji: "☂️", tint: "#E5F1FA" },
  { title: "Location Based", emoji: "📍", tint: "#FBE4E4" },
  { title: "Weekend Specials", emoji: "🎆", tint: "#E0F4EF" },
  { title: "Summer Chill Deals", emoji: "🏝️", tint: "#FCF0D9" },
  { title: "Lunch Time Delights", emoji: "🍜", tint: "#EFEAF7" },
  { title: "Beer O'Clock Specials", emoji: "🍺", tint: "#E7F5DD" },
  { title: "Coffee Cravings", emoji: "☕", tint: "#F5E9DC" },
]

export default function OneTimeCampaigns() {
  const navigate = useNavigate()
  // every card starts the same flow: pick a template first, the picker
  // hands the chosen template to the create wizard in router state
  const goCreate = () => navigate("/whatsapp-campaign/one-time/templates")

  /* events carousel: page by one card (+ gap) per arrow press */
  const trackRef = useRef(null)
  const nudge = (dir) =>
    trackRef.current?.scrollBy({ left: dir * 190, behavior: "smooth" })

  return (
    <div className="h-full overflow-y-auto bg-neutral-background [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D2D6DB] pb-3">
          <h1 className="text-[20px] font-semibold text-black leading-[28px]">
            One-Time Shoot Campaigns
          </h1>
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

        {/* Hero banner — flat #1B958F, cricketers art flush right */}
        <div className="relative bg-[#1B958F] h-[180px] overflow-hidden rounded-[10px] shadow-sm">
          <img
            src="/whatsapp/one-time/hero-art.svg"
            alt=""
            className="absolute right-0 top-0 h-[180px] w-[245px] pointer-events-none select-none"
          />
          <div className="relative pl-[26px] pt-[26px] max-w-[640px]">
            <h2 className="text-[17px] font-semibold leading-[24px] text-white">
              Powerplay Offers. Death Over Rush. 🏏🔥
            </h2>
            <p className="mt-[8px] text-[13px] leading-[25px] text-white/85">
              Capture peak match moments with smart WhatsApp campaigns and fill
              your outlet during every crucial over.
            </p>
          </div>
          <Button
            size="sm"
            className="absolute left-[24px] bottom-[21px] h-[32px] rounded-[6px] bg-white text-black hover:bg-white/90 text-[13px] font-medium px-[15px]"
            onClick={goCreate}
          >
            Create Campaign
          </Button>
        </div>

        {/* Templates For Special Event — carousel */}
        <div>
          <div className="mt-[28px] flex items-center justify-between">
            <h2 className="text-[15px] font-semibold leading-[24px] text-black">
              🔥 Templates For Special Event
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Scroll left"
                className="size-8 border-[#D2D6DB] bg-white"
                onClick={() => nudge(-1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Scroll right"
                className="size-8 border-[#D2D6DB] bg-white"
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
            {EVENTS.map((e) => (
              <button
                key={e?.img}
                type="button"
                onClick={goCreate}
                aria-label={`${e.label} ${e.title}`}
                className="group relative h-[205px] w-[170px] shrink-0 snap-start overflow-hidden rounded-[12px] shadow-sm transition-shadow duration-300 hover:shadow-lg"
                style={{ background: e.grad }}
              >
                <img
                  src={e?.img}
                  alt="no img found"
                  className="absolute bottom-0 left-1/2 max-h-[140px] w-auto max-w-full origin-bottom -translate-x-1/2 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.1]"
                />
                <span className="absolute left-[14px] top-[18px] text-[12.5px] leading-[17px] text-white/95">
                  {e.label}
                </span>
                <span className="absolute left-[14px] top-[37px] text-[16.5px] font-semibold leading-[22px] text-white">
                  {e.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Template Packs */}
        <div className="pb-4">
          <h2 className="mb-[18px] mt-[38px] text-[15px] font-semibold leading-[24px] text-black">
            📦 Template Packs
          </h2>
          <div className="flex flex-wrap gap-[21px]">
            {TEMPLATE_PACKS.map((p) => (
              <button
                key={p.title}
                type="button"
                onClick={goCreate}
                className="group flex h-[128px] w-[200px] flex-col rounded-[10px] border border-[#E5E5E5] bg-white px-[26px] pt-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1361CE]/40 hover:shadow-md"
              >
                <span
                  className="flex size-9 items-center justify-center rounded-[10px] text-lg leading-none transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: p.tint }}
                >
                  {p.emoji}
                </span>
                <span className="mt-[19px] text-[15px] font-semibold leading-[15px] text-black">
                  {p.title}
                </span>
                <span className="mt-[6px] text-[12px] leading-[12px] text-[#979797]">
                  11 Templates
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
