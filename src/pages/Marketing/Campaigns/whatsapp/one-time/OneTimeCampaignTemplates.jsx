import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Search, ArrowLeft } from "lucide-react"
import TemplatePreview from "../shared/components/TemplatePreview"

const OFFERS = ["All", "BOGO", "Free Item", "Discount", "No Offer"]

const TNC = "\n\nT&C Apply"

const TEMPLATES = [
  {
    id: "loved-ones-free-1",
    title: "Valentine's Special",
    category: "Marketing",
    preview:
      "Hi {{customer_name}} 😊 This Valentine's, save while you celebrate 💕 Enjoy ₹100 OFF at Black Knight…",
    badge: "Free Item",
    image: true,
    recommended: true,
    body:
      "Hi {{customer_name}} 👋\n\nThis Valentine's, save while you celebrate 💕 Enjoy a free *dessert for two* on us at *Pizza Cafe*! 🍰\nJust visit us and we’ll take care of the rest 😊" +
      TNC,
  },
  {
    id: "loved-ones-discount",
    title: "Surprise your Valentine 🥳",
    category: "Marketing",
    preview:
      "Hi {{customer_name}} 😊 This Valentine's, save while you celebrate 💕 Enjoy ₹100 OFF at Black Knight…",
    badge: "Discount",
    image: true,
    body:
      "Hi {{customer_name}} 👋\n\nThis Valentine's, save while you celebrate 💕 Enjoy **20% off** your entire order at **Pizza Cafe**! 🍰\nJust visit us and we’ll take care of the rest 😊" +
      TNC,
  },
  {
    id: "loved-ones-bogo",
    title: "Valentine's Special",
    category: "Marketing",
    preview:
      "Hi {{customer_name}} 😊 This Valentine's, treat your loved one 💕 A buy 1 get 1 free drink at Black Knight…",
    badge: "BOGO",
    image: false,
    body:
      "Hi {{customer_name}} 👋\n\nThis Valentine's, treat your loved one 💕 Enjoy a **buy 1 get 1 free** drink at **Pizza Cafe**! 🍹\nJust visit us and we’ll take care of the rest 😊" +
      TNC,
  },
  {
    id: "loved-ones-free-2",
    title: "Valentine's Special",
    category: "Marketing",
    preview:
      "Hi {{customer_name}} 😊 This Valentine's, celebrate love 💕 A free dessert on us at Black Knight…",
    badge: "Free Item",
    image: false,
    body:
      "Hi {{customer_name}} 👋\n\nThis Valentine's, celebrate love 💕 Enjoy a free **dessert** on us at **Pizza Cafe**! 🍰\nJust visit us and we’ll take care of the rest 😊" +
      TNC,
  },
  {
    id: "loved-ones-no-offer",
    title: "Love Notes, No Offers",
    category: "Marketing",
    preview:
      "Hi {{customer_name}} 🥳 Happy Valentine's from all of us at Black Knight! 💕 To celebrate your special day…",
    badge: "No Offer",
    image: false,
    body:
      "Hi {{customer_name}} 👋\n\nHappy Valentine's from all of us at **Black Knight**! 💕\n\nWishing you and your loved one a wonderful day 🌹\nJust visit us and we’ll take care of the rest 😊" +
      TNC,
  },
]

/* Tiny iPhone (black bezel + island) peek shown in each card's left thumb panel */
function MiniPhone({ template }) {
  const image = template?.image

  return (
    <div className="absolute top-[5px] left-1/2 -translate-x-1/2 w-[128px] rounded-[16px] bg-black p-[3px] select-none pointer-events-none">
      <div className="rounded-[13px] overflow-hidden bg-[#F0F0F0]">
        {/* status bar + dynamic island */}
        <div className="relative flex items-center justify-between px-1.5 pt-[3px]">
          <span className="text-[5px] font-semibold text-black">9:41</span>
          <div className="absolute left-1/2 top-[2px] -translate-x-1/2 h-[5px] w-[26px] rounded-full bg-black" />
          <span className="text-[5px] text-black">●●</span>
        </div>
        {/* chat header */}
        <div className="flex items-center gap-1 px-1.5 py-1">
          <img src="/whatsapp/perfil.svg" alt="" className="size-[10px] rounded-full" />
          <span className="text-[5px] font-medium text-black truncate">Pizza Cafe</span>
          <img src="/whatsapp/verification.svg" alt="" className="size-[5px]" />
        </div>
        {/* chat body */}
        <div className="px-1 pb-1 bg-[#EFE7DE] min-h-[72px]">
          <div className="relative bg-[#E7FFDB] rounded-[4px] p-1 w-[104px]">
            <img
              src="/whatsapp/bubblevector.svg"
              alt=""
              className="absolute -top-px left-[-3px] size-[5px]"
            />
            {image && (
              <img
                src="/whatsapp/postformat.png"
                alt=""
                className="mb-[2px] w-full h-[32px] object-cover rounded-[2px]"
              />
            )}
            <p className="text-[5px] leading-[7px] text-black line-clamp-3">
              {template.preview}
            </p>
          </div>
        </div>
        {/* composer */}
        <div className="flex items-center gap-1 px-1 py-[3px] bg-[#F0F0F0]">
          <span className="text-[6px] text-[#646464]">+</span>
          <div className="h-[7px] flex-1 rounded-full bg-white border border-[#E0E0E0]" />
          <span className="text-[6px] text-[#646464]">🎤</span>
        </div>
      </div>
    </div>
  )
}

function TemplateCard({ t, isSelected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex gap-4 bg-white rounded-[12px] p-4 text-left items-stretch transition-all ${isSelected
        ? "border-2 border-[#1361CE] shadow-sm ring-1 ring-[#1361CE]/20"
        : "border border-[#D2D6DB] hover:border-[#1361CE]/60"
        }`}
    >
      <div className="relative w-[150px] h-[118px] shrink-0 bg-[#F9FAFB] border border-[#EBEDEE] rounded-[8px] overflow-hidden">
        <MiniPhone template={t} />
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <p className="text-base font-semibold text-black leading-6 truncate">
            {t.title}{" "}
            <span className="text-sm font-normal italic text-[#646464]">
              ({t.category})
            </span>
          </p>
          <p className="text-sm text-[#646464] leading-5 truncate mt-0.5">
            {t.preview}
          </p>
        </div>
        <div className="flex items-end justify-between">
          <span className="bg-[#EEF0F2] rounded-[16px] px-2 py-[3px] text-xs font-semibold text-black">
            {t.badge}
          </span>
          <img src="/whatsapp/arrowright01.svg" alt="" className="size-5" />
        </div>
      </div>
    </button>
  )
}

export default function OneTimeCampaignTemplates() {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [offer, setOffer] = useState("All")
  const [selected, setSelected] = useState(0)

  const recommended = TEMPLATES.find((t) => t.recommended) || TEMPLATES[0]
  const rows = useMemo(
    () =>
      TEMPLATES.filter(
        (t) =>
          !t.recommended &&
          (offer === "All" || t.badge === offer) &&
          (!query ||
            (t.title + " " + t.preview)
              .toLowerCase()
              .includes(query.toLowerCase()))
      ),
    [query, offer]
  )

  // Rail mockup follows the selected template accurately
  const active = TEMPLATES[selected] ?? recommended
  const formData = {
    chatName: "Pizza Cafe",
    body: active.body,
    media: active.image ? { url: "/whatsapp/postformat.png", type: "image" } : null,
    ctas: [{ id: "cta-1", label: "Call Now" }],
    variables: [],
  }

  const handleUseTemplate = () => {
    navigate("/whatsapp-campaign/one-time/create", { state: { oneTimeTemplate: active } })
  }

  return (
    <div className="h-[calc(100vh-56px)] overflow-hidden bg-neutral-background flex flex-col">
      <div className="flex flex-col p-4 gap-4 flex-1 min-h-0">
        {/* ─── Page header (pinned) ─── */}
        <div className="flex items-center justify-between border-b border-[#D2D6DB] pb-3 shrink-0">
          <h1 className="text-[20px] font-semibold text-black leading-[28px]">
            Templates for Your Loved ones
          </h1>
          <Button
            variant="outline"
            size="sm"
            className="h-[34px] rounded-[8px] border-[#D2D6DB] text-xs font-medium text-black gap-1 cursor-pointer"
            onClick={() => navigate("/whatsapp-campaign/one-time")}
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </div>

        <div className="flex gap-4 items-stretch flex-1 min-h-0">
          {/* ─── Left: search + filter + template list (scrollable) ─── */}
          <div className="flex-1 min-w-0 flex flex-col gap-4 min-h-0">
            {/* Search + filter bar (pinned) */}
            <div className="flex items-center justify-between gap-4 flex-wrap shrink-0">
              <div className="relative w-[320px] max-w-full shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#979797]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search template"
                  className="w-full h-[34px] rounded-[7px] border border-[#D2D6DB] bg-white pl-9 pr-3 text-sm text-black placeholder:text-[#979797] outline-none focus:border-primary"
                />
              </div>
              {/* segmented offer filter */}
              <div className="flex items-center bg-white border border-[#D2D6DB] rounded-[50px] p-[6px]">
                {OFFERS.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOffer(o)}
                    className={`rounded-[50px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      offer === o
                        ? "bg-[#EEF5FF] text-[#1361CE]"
                        : "text-black hover:bg-[#EEF5FF]/50"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Templates list container */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-2 flex flex-col gap-4">
              {/* Recommended for You */}
              {!query && (offer === "All" || recommended.badge === offer) && (
                <div className="bg-[#F0F6FF] rounded-[12px] p-4 shrink-0">
                  <div className="mb-4">
                    <p className="text-base font-semibold text-black leading-6">
                      🔥 Recommended for You
                    </p>
                    <p className="text-sm text-[#646464] leading-5">
                      This template performs well for seasonal campaigns and is
                      widely used by similar businesses.
                    </p>
                  </div>
                  <TemplateCard
                    t={recommended}
                    isSelected={selected === TEMPLATES.indexOf(recommended)}
                    onClick={() => setSelected(TEMPLATES.indexOf(recommended))}
                  />
                </div>
              )}

              {rows.map((t) => (
                <TemplateCard
                  key={t.title + t.badge}
                  t={t}
                  isSelected={selected === TEMPLATES.indexOf(t)}
                  onClick={() => setSelected(TEMPLATES.indexOf(t))}
                />
              ))}
              {rows.length === 0 && (
                <p className="text-sm text-[#646464] text-center py-10">
                  No templates match your search.
                </p>
              )}
            </div>
          </div>

          {/* ─── Right: fixed phone preview (relative to selected template) + CTA ─── */}
          <div className="w-[240px] shrink-0 flex flex-col items-center justify-start border-l border-[#D2D6DB] pl-3 pb-2">
            <div className="w-[218px] h-[440px] shrink-0 flex items-center justify-center overflow-hidden">
              <div className="w-[355px] h-[720px] shrink-0 scale-[0.59] origin-center">
                <TemplatePreview step={3} formData={formData} />
              </div>
            </div>
            
            <Button
              size="sm"
              onClick={handleUseTemplate}
              className="mt-1 h-[34px] w-[110px] rounded-[8px] text-xs font-medium shrink-0 text-white shadow-sm transition-colors cursor-pointer"
            >
              Use Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
