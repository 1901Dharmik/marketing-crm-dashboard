import { useState } from "react"
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  MoreVertical,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Smile,
} from "lucide-react"
import { formatRcsTextToHtml } from "../rcsUtils"

const MEDIA_HEIGHT = {
  short: "h-[88px]",
  medium: "h-[124px]",
  tall: "h-[164px]",
}

const ACTION_ICONS = {
  url: ExternalLink,
  dial: Phone,
  location: MapPin,
  calendar: Calendar,
  copy: Copy,
  reply: MessageSquare,
}

function FormattedBody({ body = "", variables = [] }) {
  const parts = String(body ?? "").split(/(\{\{\d+\}\})/g)
  return (
    <p className="text-[12.5px] leading-[18px] text-foreground whitespace-pre-wrap break-words">
      {parts.map((part, idx) => {
        if (/^\{\{\d+\}\}$/.test(part)) {
          const v = variables[parseInt(part.slice(2, -2), 10) - 1]
          return (
            <span key={idx} className="font-semibold text-primary">
              {v?.value || part}
            </span>
          )
        }
        return (
          <span
            key={idx}
            dangerouslySetInnerHTML={{ __html: formatRcsTextToHtml(part) }}
          />
        )
      })}
    </p>
  )
}

function LaunchSeal() {
  const pts = Array.from({ length: 30 }, (_, i) => {
    const r = i % 2 ? 41 : 48
    const a = (i / 30) * 2 * Math.PI
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`
  }).join(" ")

  return (
    <svg viewBox="0 0 100 100" className="size-[96px]" aria-hidden="true">
      <polygon points={pts} fill="#0563E6" />
      <path
        d="M33 52l11 11 23-25"
        stroke="#fff"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function RcsPhonePreview({
  brandName = "Sajivan Kitchen",
  format = "rich_card",
  orientation = "vertical",
  thumbnailAlignment = "left",
  carouselCardWidth = "medium",
  cardTitle = "",
  body = "",
  variables = [],
  media = null,
  carouselCards = [],
  actions = [],
  quickReplies = [],
  smsFallback = "",
  showSmsFallback = false,
  success = false,
  step = 3,
}) {
  const [carouselIdx, setCarouselIdx] = useState(0)
  const [copiedId, setCopiedId] = useState(null)
  const hasContent = Boolean(String(body ?? "").trim() || String(cardTitle ?? "").trim())
  const showMessage = step >= 1 && hasContent
  const mediaHeightClass = MEDIA_HEIGHT[media?.height] || MEDIA_HEIGHT.medium
  const mediaFitClass = media?.fit === "contain" ? "object-contain bg-secondary" : "object-cover"

  const safeCards =
    carouselCards.length > 0
      ? carouselCards
      : [
          {
            id: "default-1",
            title: cardTitle || "Featured Rich Card",
            description: body || "Add carousel items to preview swipeable RCS cards.",
            image: media?.url || "/whatsapp/postformat.png",
            actionLabel: actions[0]?.label || "Explore Now",
          },
        ]

  const clampedIdx = Math.min(carouselIdx, safeCards.length - 1)
  const activeCard = safeCards[clampedIdx]

  const handleActionClick = (act) => {
    if (act.type === "copy") {
      setCopiedId(act.id || act.label)
      setTimeout(() => setCopiedId(null), 1500)
    }
  }

  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="relative w-[355px] h-[720px] select-none">
        {/* Outer phone frame */}
        <div className="absolute inset-0 rounded-[50px] bg-[#111318] p-[3px] shadow-xl">
          <div className="relative h-full w-full rounded-[47px] bg-[#1A1D24] p-[10px]">
            {/* Screen */}
            <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[38px] bg-[#F8FAFC]">
              {/* Status bar */}
              <div className="flex h-[36px] shrink-0 items-center justify-between bg-white px-6 pt-2">
                <span className="text-xs font-semibold tabular-nums text-foreground">9:41</span>
                <div className="h-[18px] w-[78px] rounded-full bg-[#111318]" />
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-foreground">
                  <span>5G</span>
                  <span className="inline-block h-2.5 w-4 rounded-[3px] border border-foreground p-[1px]">
                    <span className="block h-full w-3/4 rounded-[1px] bg-foreground" />
                  </span>
                </div>
              </div>

              {success ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-gradient-to-b from-white to-primary-light/60 px-6 text-center">
                  <LaunchSeal />
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-foreground">RCS Campaign Launched!</p>
                    <p className="text-xs text-neutral-content">
                      Verified rich messages are queued for delivery.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Google Messages / RCS Verified Business Header */}
                  <div className="flex shrink-0 items-center justify-between border-b border-border bg-white px-3 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <ArrowLeft className="size-4 shrink-0 text-neutral-content" />
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {brandName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {brandName}
                          </span>
                          <BadgeCheck className="size-3.5 shrink-0 fill-primary text-white" />
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-primary">
                          <ShieldCheck className="size-2.5 shrink-0" />
                          <span>Verified RCS Business</span>
                        </div>
                      </div>
                    </div>
                    <MoreVertical className="size-4 shrink-0 text-neutral-content" />
                  </div>

                  {/* Chat viewport */}
                  <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="text-center">
                      <span className="text-[10px] font-medium text-neutral-sub-content">
                        {showSmsFallback ? "SMS Fallback Preview" : "RCS message · Today 9:41 AM"}
                      </span>
                    </div>

                    {showSmsFallback ? (
                      <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#E8ECF2] px-3.5 py-2.5">
                        <p className="text-[12.5px] leading-[18px] text-foreground whitespace-pre-wrap">
                          {smsFallback?.trim() ||
                            "SMS fallback text will be delivered automatically to devices without RCS support."}
                        </p>
                        <p className="mt-1.5 text-[10px] text-neutral-sub-content">
                          Text message (SMS)
                        </p>
                      </div>
                    ) : !showMessage ? (
                      <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white border border-border px-3.5 py-3 shadow-xs">
                        <p className="text-xs text-neutral-content">
                          Your RCS message preview will appear here as you configure the content.
                        </p>
                      </div>
                    ) : format === "text" ? (
                      <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[#EAF1FB] px-3.5 py-2.5 shadow-xs">
                        {cardTitle && (
                          <p className="mb-1 text-[13px] font-semibold text-foreground">
                            {cardTitle}
                          </p>
                        )}
                        <FormattedBody body={body} variables={variables} />
                      </div>
                    ) : format === "carousel" ? (
                      <div className="space-y-2">
                        {body && (
                          <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-[#EAF1FB] px-3 py-2">
                            <FormattedBody body={body} variables={variables} />
                          </div>
                        )}
                        {/* Active Carousel Card */}
                        <div className="flex items-stretch gap-2 overflow-hidden">
                          <div
                            className={`${
                              carouselCardWidth === "small" ? "w-[228px]" : "w-[266px]"
                            } shrink-0 overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all`}
                          >
                            <div className={`relative w-full bg-secondary ${mediaHeightClass}`}>
                              {activeCard?.image ? (
                                <img
                                  src={activeCard.image}
                                  alt={activeCard.title || "Carousel item"}
                                  className={`h-full w-full ${mediaFitClass}`}
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-neutral-sub-content">
                                  <ImageIcon className="size-6" />
                                </div>
                              )}
                              {safeCards.length > 1 && (
                                <div className="absolute right-2 top-2 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-medium tabular-nums text-white">
                                  {clampedIdx + 1} / {safeCards.length}
                                </div>
                              )}
                            </div>
                            <div className="p-3">
                              <p className="text-[13px] font-semibold text-foreground leading-snug">
                                {activeCard?.title || "Carousel Card"}
                              </p>
                              <p className="mt-1 text-[11.5px] leading-[16px] text-neutral-content">
                                {activeCard?.description || ""}
                              </p>
                            </div>
                            {activeCard?.actionLabel && (
                              <div className="border-t border-border px-3 py-2 text-center">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                                  <ExternalLink className="size-3.5" />
                                  {activeCard.actionLabel}
                                </span>
                              </div>
                            )}
                          </div>
                          {safeCards.length > 1 && (
                            <div className="w-8 shrink-0 rounded-l-2xl border border-r-0 border-border bg-white/75 opacity-60" />
                          )}
                        </div>

                        {safeCards.length > 1 && (
                          <div className="flex items-center justify-between px-1">
                            <button
                              type="button"
                              aria-label="Previous carousel card"
                              onClick={() =>
                                setCarouselIdx((i) => (i - 1 + safeCards.length) % safeCards.length)
                              }
                              className="flex size-6 items-center justify-center rounded-full border border-border bg-white text-foreground hover:bg-muted cursor-pointer"
                            >
                              <ChevronLeft className="size-3.5" />
                            </button>
                            <div className="flex items-center gap-1">
                              {safeCards.map((c, idx) => (
                                <button
                                  key={c.id || idx}
                                  type="button"
                                  aria-label={`View card ${idx + 1}`}
                                  onClick={() => setCarouselIdx(idx)}
                                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                    idx === clampedIdx
                                      ? "w-4 bg-primary"
                                      : "w-1.5 bg-neutral-disabled"
                                  }`}
                                />
                              ))}
                            </div>
                            <button
                              type="button"
                              aria-label="Next carousel card"
                              onClick={() => setCarouselIdx((i) => (i + 1) % safeCards.length)}
                              className="flex size-6 items-center justify-center rounded-full border border-border bg-white text-foreground hover:bg-muted cursor-pointer"
                            >
                              <ChevronRight className="size-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : orientation === "horizontal" ? (
                      /* Horizontal Standalone RCS Rich Card */
                      <div className="w-[292px] overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
                        <div
                          className={`flex items-stretch ${
                            thumbnailAlignment === "right" ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          {media?.url && (
                            <div className="w-[104px] shrink-0 overflow-hidden bg-secondary">
                              {media.type === "video" ? (
                                <video
                                  src={media.url}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <img
                                  src={media.url}
                                  alt={cardTitle || "RCS Rich Card media"}
                                  className={`h-full w-full ${mediaFitClass}`}
                                />
                              )}
                            </div>
                          )}
                          <div className="flex-1 min-w-0 p-2.5 space-y-1">
                            {cardTitle && (
                              <p className="text-[12.5px] font-semibold text-foreground leading-tight line-clamp-2">
                                {cardTitle}
                              </p>
                            )}
                            <div className="line-clamp-4">
                              <FormattedBody body={body} variables={variables} />
                            </div>
                          </div>
                        </div>

                        {actions.length > 0 && (
                          <div className="divide-y divide-border border-t border-border">
                            {actions.map((act) => {
                              const Icon = ACTION_ICONS[act.type] || ExternalLink
                              const isCopied = copiedId === (act.id || act.label)
                              return (
                                <button
                                  key={act.id || act.label}
                                  type="button"
                                  onClick={() => handleActionClick(act)}
                                  className="flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-light/40 transition-colors cursor-pointer"
                                >
                                  {isCopied ? (
                                    <Check className="size-3.5 shrink-0 text-success-content" />
                                  ) : (
                                    <Icon className="size-3.5 shrink-0" />
                                  )}
                                  <span className="truncate">
                                    {isCopied ? "Copied!" : act.label || "Action"}
                                  </span>
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Vertical Standalone RCS Rich Card */
                      <div className="w-[276px] overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
                        {media?.url && (
                          <div className={`w-full overflow-hidden bg-secondary ${mediaHeightClass}`}>
                            {media.type === "video" ? (
                              <video
                                src={media.url}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <img
                                src={media.url}
                                alt={cardTitle || "RCS Rich Card media"}
                                className={`h-full w-full ${mediaFitClass}`}
                              />
                            )}
                          </div>
                        )}
                        <div className="p-3 space-y-1.5">
                          {cardTitle && (
                            <p className="text-[13.5px] font-semibold text-foreground leading-[18px]">
                              {cardTitle}
                            </p>
                          )}
                          <FormattedBody body={body} variables={variables} />
                        </div>

                        {actions.length > 0 && (
                          <div className="divide-y divide-border border-t border-border">
                            {actions.map((act) => {
                              const Icon = ACTION_ICONS[act.type] || ExternalLink
                              const isCopied = copiedId === (act.id || act.label)
                              return (
                                <button
                                  key={act.id || act.label}
                                  type="button"
                                  onClick={() => handleActionClick(act)}
                                  className="flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-light/40 transition-colors cursor-pointer"
                                >
                                  {isCopied ? (
                                    <Check className="size-3.5 shrink-0 text-success-content" />
                                  ) : (
                                    <Icon className="size-3.5 shrink-0" />
                                  )}
                                  <span className="truncate">
                                    {isCopied ? "Copied!" : act.label || "Action"}
                                  </span>
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Suggested Reply Chips */}
                    {!showSmsFallback && showMessage && quickReplies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {quickReplies.filter(Boolean).map((reply, i) => (
                          <span
                            key={`${reply}-${i}`}
                            className="inline-flex items-center rounded-full border border-primary/30 bg-white px-2.5 py-1 text-[11px] font-medium text-primary shadow-2xs"
                          >
                            {reply}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Google Messages Composer Bar */}
                  <div className="flex h-[56px] shrink-0 items-center gap-2 border-t border-border bg-white px-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-neutral-content">
                      <Plus className="size-4" />
                    </span>
                    <div className="flex h-8 flex-1 items-center justify-between rounded-full bg-secondary px-3 text-[11px] text-neutral-sub-content">
                      <span>RCS message</span>
                      <Smile className="size-3.5" />
                    </div>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Send className="size-3.5" />
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
