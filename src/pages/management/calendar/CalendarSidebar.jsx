import { useState } from "react"
import { useNavigate } from "react-router"
import { format, parseISO } from "date-fns"
import { toast } from "sonner"
import {
  Calendar as CalendarIcon,
  CircleCheck,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const STATUS_BADGE = {
  completed: {
    label: "Completed",
    cls: "bg-success-bg text-success-content",
    icon: CircleCheck,
  },
  running: {
    label: "Running",
    cls: "bg-prediction-bg text-prediction-content",
    icon: Clock,
  },
  scheduled: {
    label: "Scheduled",
    cls: "bg-warning-bg text-warning-header",
    icon: CalendarIcon,
  },
}

const CHANNEL_BADGE_STYLE = {
  RCS: "bg-primary-light text-primary border-primary-stroke",
  WhatsApp: "bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]",
  Email: "bg-[#F4F3FF] text-[#5925DC] border-[#D9D6FE]",
  Meta: "bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]",
  "Google Ads": "bg-[#FFF6ED] text-[#C4320A] border-[#FDDCAB]",
  "Swiggy Dineout": "bg-[#FFF4ED] text-[#C4320A] border-[#FDBA8C]",
  Zomato: "bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]",
}

function EventDetailCard({ item, onView, onDelete }) {
  const statusMeta = STATUS_BADGE[String(item.type || "scheduled").toLowerCase()] || STATUS_BADGE.scheduled
  const StatusIcon = statusMeta.icon
  const channels = item.channels?.length ? item.channels : item.channel ? [item.channel] : ["RCS"]
  const isCampaign = item.eventType === "campaign"

  return (
    <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={`rounded-full px-2 py-0.5 text-[11px] font-semibold gap-1 ${statusMeta.cls}`}>
              <StatusIcon className="size-3" />
              {statusMeta.label}
            </Badge>
            {channels.map((ch) => (
              <span
                key={ch}
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                  CHANNEL_BADGE_STYLE[ch] || "bg-muted text-foreground border-border"
                }`}
              >
                {ch}
              </span>
            ))}
          </div>
          <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onView(item)}
            className="h-7 px-2.5 text-xs gap-1"
          >
            Details
            <ExternalLink className="size-3" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`Delete ${item.title}`}
            onClick={() => onDelete(item)}
            className="text-neutral-content hover:text-error-content"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 border-t border-border pt-3">
        {isCampaign ? (
          <>
            <div>
              <p className="text-[11px] text-neutral-content">Audience / Sent</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {(item.messages_sent || 0).toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-content">Read Rate</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {item.readRate ? `${item.readRate}%` : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-content">Clicks</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {(item.clicks || 0).toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-content">Budget</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                ₹{(item.amount || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="text-[11px] text-neutral-content">Budget</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                ₹{(item.amount || 0).toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-content">Impressions</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {(item.impressions || 0).toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-content">Leads</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {(item.leads || 0).toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-content">Orders</p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {(item.orders || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function CalendarSidebar({
  isOpen,
  onClose,
  selectedDate,
  events = [],
  onProjectDeleted,
  onQuickSchedule,
}) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState("Campaigns")

  const dateStr = selectedDate || format(new Date(), "yyyy-MM-dd")
  const parsedDate = parseISO(dateStr)
  const formattedDate = format(parsedDate, "d MMMM, yyyy")
  const todayStr = format(new Date(), "yyyy-MM-dd")
  const isToday = dateStr === todayStr
  const isPast = dateStr < todayStr
  const dateDisplay = isToday ? `${formattedDate} (Today)` : formattedDate
  const canSchedule = !isPast

  const dateEvents = events.filter((e) => e.date === dateStr)
  const adsEvents = dateEvents.filter((e) => e.eventType === "ads" || !e.eventType)
  const campaignEvents = dateEvents.filter((e) => e.eventType === "campaign")

  const totalChannels = new Set(
    adsEvents.flatMap((e) => e.channels || (e.channel ? [e.channel] : []))
  ).size
  const totalLeads = adsEvents.reduce((sum, e) => sum + (e.leads || 0), 0)
  const totalImpressions = adsEvents.reduce((sum, e) => sum + (e.impressions || 0), 0)
  const totalAdsBudget = adsEvents.reduce((sum, e) => sum + (e.amount || 0), 0)

  const campaignChannels = new Set(
    campaignEvents.flatMap((e) => e.channels || (e.channel ? [e.channel] : []))
  ).size
  const totalSent = campaignEvents.reduce((sum, e) => sum + (e.messages_sent || 0), 0)
  const totalClicks = campaignEvents.reduce((sum, e) => sum + (e.clicks || 0), 0)
  const ratedCampaigns = campaignEvents.filter((e) => (e.readRate || 0) > 0)
  const avgReadRate =
    ratedCampaigns.length > 0
      ? (
          ratedCampaigns.reduce((sum, e) => sum + (e.readRate || 0), 0) /
          ratedCampaigns.length
        ).toFixed(1)
      : "—"

  const subtitle = `${campaignEvents.length} ${
    campaignEvents.length === 1 ? "Campaign" : "Campaigns"
  } & ${adsEvents.length} ${adsEvents.length === 1 ? "Advertisement" : "Advertisements"}`

  const handleViewItem = (item) => {
    onClose()
    if (item.route) {
      navigate(item.route)
      return
    }
    const ch = String(item.channel || item.channels?.[0] || "").toLowerCase()
    if (ch.includes("rcs")) {
      navigate("/rcs-campaign/details")
    } else if (ch.includes("whatsapp")) {
      navigate("/whatsapp-campaign/details")
    } else if (ch.includes("email")) {
      navigate("/email-campaign-details")
    } else {
      navigate("/rcs-campaign/performance")
    }
  }

  const handleDeleteItem = (item) => {
    onProjectDeleted?.(item.id)
    toast.success(`Removed "${item.title}" from ${formattedDate}.`)
  }

  const handleOpenChange = (open) => {
    if (!open) {
      onClose()
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full rounded-l-lg !max-w-[760px] sm:max-w-[760px] flex flex-col p-0"
      >
        <SheetHeader className="border-b border-border px-6 py-4">
          <SheetTitle asChild>
            <div className="flex items-start justify-between gap-4 pr-6">
              <div>
                <div className="text-lg font-semibold text-foreground">{dateDisplay}</div>
                <div className="text-sm font-normal text-neutral-content mt-0.5">
                  {subtitle}
                </div>
              </div>
              {canSchedule && (
                <Button
                  type="button"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => onQuickSchedule?.(dateStr)}
                >
                  <Plus className="size-3.5" />
                  Schedule Event
                </Button>
              )}
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-auto px-6 py-4">
          {/* Tabs */}
          <div className="flex border-b border-border mb-5">
            {[
              { key: "Campaigns", label: `Campaigns (${campaignEvents.length})` },
              { key: "Advertisements", label: `Advertisements (${adsEvents.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-sm border-b-2 -mb-px transition-colors cursor-pointer ${
                  activeTab === tab.key
                    ? "border-primary text-primary font-semibold"
                    : "border-transparent font-medium text-neutral-content hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "Campaigns" ? (
            campaignEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
                  <CalendarIcon className="size-7" />
                </div>
                <p className="text-base font-semibold text-foreground">
                  {isPast
                    ? "No campaigns ran on this day"
                    : "No campaigns scheduled for this day yet"}
                </p>
                <p className="mt-1 text-sm text-neutral-content max-w-sm">
                  {isPast
                    ? "Past dates are read-only for scheduling new broadcasts."
                    : "Schedule an RCS Rich Card, WhatsApp Broadcast, or Email campaign."}
                </p>
                {canSchedule && (
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    <Button size="sm" onClick={() => onQuickSchedule?.(dateStr, "campaign")}>
                      Schedule on Calendar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onClose()
                        navigate("/rcs-campaign/one-time")
                      }}
                    >
                      Launch RCS Campaign
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Channels", value: campaignChannels },
                    { label: "Messages Sent", value: totalSent.toLocaleString("en-IN") },
                    { label: "Total Clicks", value: totalClicks.toLocaleString("en-IN") },
                    { label: "Avg Read Rate", value: avgReadRate === "—" ? "—" : `${avgReadRate}%` },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-lg border border-border bg-card p-3.5 text-center"
                    >
                      <div className="text-lg font-semibold tabular-nums text-foreground">
                        {stat.value}
                      </div>
                      <div className="text-xs text-neutral-content mt-0.5">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {campaignEvents.map((item) => (
                    <EventDetailCard
                      key={item.id}
                      item={item}
                      onView={handleViewItem}
                      onDelete={handleDeleteItem}
                    />
                  ))}
                </div>
              </div>
            )
          ) : adsEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
                <CalendarIcon className="size-7" />
              </div>
              <p className="text-base font-semibold text-foreground">
                {isPast
                  ? "No advertisements ran on this day"
                  : "No advertisements scheduled for this day yet"}
              </p>
              <p className="mt-1 text-sm text-neutral-content max-w-sm">
                {isPast
                  ? "You cannot schedule ads on past dates."
                  : "Plan Meta, Google Ads, Swiggy Dineout, or Zomato promotions for this day."}
              </p>
              {canSchedule && (
                <Button
                  size="sm"
                  className="mt-5"
                  onClick={() => onQuickSchedule?.(dateStr, "ads")}
                >
                  Schedule Advertisement
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Channels", value: totalChannels },
                  { label: "Impressions", value: totalImpressions.toLocaleString("en-IN") },
                  { label: "Total Leads", value: totalLeads.toLocaleString("en-IN") },
                  { label: "Budget", value: `₹${totalAdsBudget.toLocaleString("en-IN")}` },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-border bg-card p-3.5 text-center"
                  >
                    <div className="text-lg font-semibold tabular-nums text-foreground">
                      {stat.value}
                    </div>
                    <div className="text-xs text-neutral-content mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                {adsEvents.map((item) => (
                  <EventDetailCard
                    key={item.id}
                    item={item}
                    onView={handleViewItem}
                    onDelete={handleDeleteItem}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <SheetFooter className="border-t border-border p-4">
          <div className="flex justify-end w-full">
            <Button variant="outline" onClick={onClose} className="px-6">
              Close
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
