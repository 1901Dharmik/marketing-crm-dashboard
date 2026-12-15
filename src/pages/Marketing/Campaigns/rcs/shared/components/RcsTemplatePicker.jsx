import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { ArrowLeft, ArrowRight, Layers, MessageSquare, Search, Sparkles } from "lucide-react"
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
      className={`w-full flex gap-4 bg-card rounded-xl p-4 text-left items-stretch transition-all cursor-pointer ${
        isSelected
          ? "border-2 border-primary shadow-sm ring-1 ring-primary/20"
          : "border border-border hover:border-primary/60"
      }`}
    >
      <div className="relative w-[150px] h-[118px] shrink-0 bg-neutral-background border border-border rounded-lg overflow-hidden">
        <RcsMiniPhone template={template} />
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <p className="text-base font-semibold text-foreground leading-6 truncate">
            {template.title}{" "}
            <span className="text-sm font-normal italic text-neutral-content">
              ({template.category})
            </span>
          </p>
          <p className="text-sm text-neutral-content leading-5 line-clamp-2 mt-0.5">
            {template.preview}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-2 text-xs text-neutral-content">
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              <FormatIcon className="size-3.5" />
              {RCS_FORMAT_LABELS[template.format] || "Rich Card"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-foreground">{template.badge}</span>
          </div>
          <ArrowRight className="size-4 text-neutral-content shrink-0" />
        </div>
      </div>
    </button>
  )
}

/**
 * Reusable RCS template picker shared by One-Time and Automated RCS campaign flows.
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
    <div className="h-[calc(100vh-56px)] overflow-hidden bg-neutral-background flex flex-col">
      <div className="flex flex-col p-4 gap-4 flex-1 min-h-0">
        {/* Page header */}
        <div className="flex items-center justify-between border-b border-border pb-3 shrink-0">
          <h1 className="text-[20px] font-semibold text-foreground leading-[28px]">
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
          {/* Left: search + offer filter + scrollable cards */}
          <div className="flex-1 min-w-0 flex flex-col gap-4 min-h-0">
            <div className="flex items-center justify-between gap-4 flex-wrap shrink-0">
              <div className="relative w-[320px] max-w-full shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search RCS template"
                  aria-label="Search RCS template"
                  className="w-full h-9 rounded-lg border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center bg-card border border-border rounded-full p-1">
                {OFFERS.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOffer(o)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      offer === o
                        ? "bg-primary-light text-primary"
                        : "text-foreground hover:bg-muted"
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
                  <div className="bg-primary-light/70 border border-primary-stroke/60 rounded-xl p-4 shrink-0">
                    <div className="mb-3 flex items-start gap-2">
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div>
                        <p className="text-base font-semibold text-foreground leading-6">
                          Recommended for You
                        </p>
                        <p className="text-sm text-neutral-content leading-5">
                          {recommendedSubtitle}
                        </p>
                      </div>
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
                !(recommended && !query.trim() && (offer === "All" || recommended.badge === offer)) && (
                  <div className="rounded-xl border border-dashed border-border bg-card py-12 text-center">
                    <p className="text-sm font-medium text-foreground">No templates found</p>
                    <p className="mt-1 text-xs text-neutral-content">
                      Try clearing your search or switching offer filters.
                    </p>
                  </div>
                )}
            </div>
          </div>

          {/* Right: fixed live RCS phone preview + CTA */}
          <div className="w-[252px] shrink-0 flex flex-col items-center justify-start border-l border-border pl-4 pb-2">
            <div className="w-[224px] h-[440px] shrink-0 flex items-center justify-center overflow-hidden">
              <div className="w-[355px] h-[720px] shrink-0 scale-[0.6] origin-center">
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
                />
              </div>
            </div>

            <Button
              size="sm"
              onClick={handleUseTemplate}
              className="mt-2 w-[140px] whitespace-nowrap"
            >
              Use Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
