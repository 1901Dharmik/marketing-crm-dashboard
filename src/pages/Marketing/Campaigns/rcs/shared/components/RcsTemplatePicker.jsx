import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { ArrowLeft, ArrowRight, Layers, MessageSquare, Search, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import RcsMiniPhone from "./RcsMiniPhone"
import RcsPhonePreview from "./RcsPhonePreview"
import { RCS_FORMAT_LABELS } from "../rcsData"

const OFFERS = ["All", "BOGO", "Free Item", "Discount", "No Offer"]

function RcsTemplateCard({ template, isSelected, onClick }) {
  const FormatIcon = template.format === "carousel" ? Layers : MessageSquare

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex gap-4 bg-white rounded-[10px] p-4 text-left items-stretch transition-all cursor-pointer ${
        isSelected
          ? "border-2 border-[#3A84EC] shadow-sm"
          : "border border-[#D2D6DB] hover:border-[#3A84EC]/70"
      }`}
    >
      <div className="relative w-[150px] h-[118px] shrink-0 bg-[#F9FAFB] border border-[#E5E7EB] rounded-[8px] overflow-hidden">
        <RcsMiniPhone template={template} />
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <p className="text-base font-semibold text-black leading-6 truncate">
            {template.title}{" "}
            <span className="text-sm font-normal italic text-[#646464]">
              ({template.category})
            </span>
          </p>
          <p className="text-sm text-[#646464] leading-5 line-clamp-2 mt-0.5">
            {template.preview}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-2 text-xs text-[#646464]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#3A84EC]">
              <FormatIcon className="size-3.5" />
              {RCS_FORMAT_LABELS[template.format] || "Rich Card"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-black">{template.badge}</span>
          </div>
          <ArrowRight className="size-4 text-[#646464] shrink-0" />
        </div>
      </div>
    </button>
  )
}

/**
 * Reusable RCS template picker matching WhatsApp's OneTimeCampaignTemplates
 * and BirthdayCampaigns exact visual geometry and split preview rail.
 */
export default function RcsTemplatePicker({
  heading,
  recommendedSubtitle,
  templates = [],
  backTo,
  createTo,
  stateKey = "rcsTemplate",
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [offer, setOffer] = useState("All")
  const [selectedId, setSelectedId] = useState(() => templates[0]?.id ?? "")
  const [previewMode, setPreviewMode] = useState("rcs")

  const recommended = templates.find((t) => t.recommended) || templates[0]

  const rows = useMemo(
    () =>
      templates.filter(
        (t) =>
          !t.recommended &&
          (offer === "All" || t.badge === offer) &&
          (!query.trim() ||
            `${t.title} ${t.preview} ${t.cardTitle || ""}`
              .toLowerCase()
              .includes(query.trim().toLowerCase()))
      ),
    [templates, query, offer]
  )

  const active = templates.find((t) => t.id === selectedId) || recommended

  const handleUseTemplate = () => {
    navigate(createTo, { state: { [stateKey]: active } })
  }

  return (
    <div className="h-[calc(100vh-56px)] overflow-hidden bg-white flex flex-col">
      <div className="flex flex-col p-4 gap-4 flex-1 min-h-0">
        {/* Page header matching WhatsApp exactly */}
        <div className="flex items-center justify-between border-b border-[#D2D6DB] pb-3 shrink-0">
          <h1 className="text-[20px] font-semibold text-black leading-[28px]">
            {heading}
          </h1>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => navigate(backTo)}
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </div>

        <div className="flex gap-4 items-stretch flex-1 min-h-0">
          {/* Left: search + rounded-full offer pill bar + scrollable cards */}
          <div className="flex-1 min-w-0 flex flex-col gap-4 min-h-0">
            <div className="flex items-center justify-between gap-4 flex-wrap shrink-0">
              <div className="relative w-[320px] max-w-full shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#646464]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search template"
                  aria-label="Search template"
                  className="w-full h-9 rounded-[8px] border border-[#D2D6DB] bg-white pl-9 pr-3 text-sm text-black placeholder:text-[#979797] outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center bg-white border border-[#D2D6DB] rounded-full p-1">
                {OFFERS.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOffer(o)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      offer === o
                        ? "bg-[#E7F0FD] text-[#3A84EC]"
                        : "text-black hover:bg-[#F1F2F3]"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pr-2 flex flex-col gap-4">
              {recommended &&
                !query.trim() &&
                (offer === "All" || recommended.badge === offer) && (
                  <div className="bg-[#F0F6FF] rounded-[10px] p-4 shrink-0">
                    <div className="mb-3">
                      <p className="text-base font-semibold text-black leading-6">
                        Recommended for You
                      </p>
                      <p className="text-sm text-[#646464] leading-5">
                        {recommendedSubtitle}
                      </p>
                    </div>
                    <RcsTemplateCard
                      template={recommended}
                      isSelected={active?.id === recommended.id}
                      onClick={() => setSelectedId(recommended.id)}
                    />
                  </div>
                )}

              {rows.map((t) => (
                <RcsTemplateCard
                  key={t.id}
                  template={t}
                  isSelected={active?.id === t.id}
                  onClick={() => setSelectedId(t.id)}
                />
              ))}

              {rows.length === 0 &&
                !(
                  recommended &&
                  !query.trim() &&
                  (offer === "All" || recommended.badge === offer)
                ) && (
                  <div className="rounded-[10px] border border-dashed border-[#D2D6DB] bg-[#F9FAFB] py-12 text-center">
                    <p className="text-sm font-medium text-black">No templates found</p>
                    <p className="mt-1 text-xs text-[#646464]">
                      Try clearing your search or switching offer filters.
                    </p>
                  </div>
                )}
            </div>
          </div>

          {/* Right: sticky live RCS / SMS phone preview + CTA */}
          <div className="w-[256px] shrink-0 flex flex-col items-center justify-start border-l border-[#D2D6DB] pl-4 pb-2">
            <div className="mb-2 flex items-center gap-1 rounded-full border border-[#D2D6DB] bg-[#F9FAFB] p-0.5">
              <button
                type="button"
                onClick={() => setPreviewMode("rcs")}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                  previewMode === "rcs"
                    ? "bg-primary text-primary-foreground"
                    : "text-[#646464] hover:text-black"
                }`}
              >
                <Smartphone className="size-3" />
                RCS
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("sms")}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                  previewMode === "sms"
                    ? "bg-primary text-primary-foreground"
                    : "text-[#646464] hover:text-black"
                }`}
              >
                SMS Fallback
              </button>
            </div>

            <div className="w-[224px] h-[420px] shrink-0 flex items-center justify-center overflow-hidden">
              <div className="w-[355px] h-[720px] shrink-0 scale-[0.58] origin-center">
                <RcsPhonePreview
                  format={active?.format || "rich_card"}
                  cardTitle={active?.cardTitle}
                  body={active?.body}
                  media={
                    active?.image
                      ? { url: active.img || "/whatsapp/postformat.png", type: "image", height: "medium" }
                      : null
                  }
                  carouselCards={active?.carouselCards || []}
                  actions={active?.actions || []}
                  quickReplies={active?.quickReplies || []}
                  smsFallback={`${active?.cardTitle || active?.title}: ${active?.preview || ""}`}
                  showSmsFallback={previewMode === "sms"}
                />
              </div>
            </div>

            <Button
              size="sm"
              onClick={handleUseTemplate}
              className="mt-2 w-[144px] whitespace-nowrap"
            >
              Use Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
