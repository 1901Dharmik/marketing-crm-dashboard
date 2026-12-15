import { useState } from "react"
import { useNavigate } from "react-router"
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Image as ImageIcon,
  Layers,
  MessageSquareText,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Button } from "@/components/ui/button"
import { RCS_DETAILED_CAMPAIGNS } from "../../../Campaigns/rcs/shared/rcsData"

const getStatusBadgeClasses = (status) => {
  const s = String(status || "").toLowerCase()
  if (s === "completed") return "bg-success-bg text-success-content font-semibold"
  if (s.includes("automated")) return "bg-primary-light text-primary font-semibold"
  if (s === "scheduled") return "bg-warning-bg text-warning-header font-semibold"
  return "bg-muted text-foreground font-semibold"
}

const formatDate = (dateString) => {
  if (!dateString) return ""
  const d = new Date(dateString)
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default function RcsCampaignsList() {
  const navigate = useNavigate()
  const [expandedId, setExpandedId] = useState(RCS_DETAILED_CAMPAIGNS[0]?.id || null)

  return (
    <div className="space-y-4">
      {RCS_DETAILED_CAMPAIGNS.map((campaign) => {
        const isExpanded = expandedId === campaign.id
        const chartData = (campaign.sentVsReadData?.dates || []).map((date, idx) => ({
          date,
          Sent: campaign.sentVsReadData.sent[idx] || 0,
          Read: campaign.sentVsReadData.read[idx] || 0,
        }))

        return (
          <div
            key={campaign.id}
            className="rounded-xl border border-border bg-card p-4 shadow-2xs transition-shadow hover:shadow-xs"
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-1 min-w-[260px] gap-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-border bg-neutral-background">
                  {campaign.thumbnail ? (
                    <img
                      src={campaign.thumbnail}
                      alt={campaign.title}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-neutral-sub-content">
                      <ImageIcon className="size-7" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-sm font-semibold text-foreground">{campaign.title}</h3>
                    <span className="text-xs text-neutral-content">
                      Sent On: {formatDate(campaign.sentDate)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs ${getStatusBadgeClasses(
                        campaign.status
                      )}`}
                    >
                      {campaign.status}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {campaign.campaignTypes.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-neutral-background px-2.5 py-0.5 text-xs font-medium text-foreground"
                      >
                        <Layers className="size-3 text-primary" />
                        {tag}
                      </span>
                    ))}
                  </div>

                  {!isExpanded && (
                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
                      <div>
                        <p className="text-base font-semibold tabular-nums text-foreground">
                          {campaign.metrics.messagesSent.toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-neutral-content">Messages Sent</p>
                      </div>
                      <div>
                        <p className="text-base font-semibold tabular-nums text-foreground">
                          {campaign.metrics.delivered.toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-neutral-content">Delivered</p>
                      </div>
                      <div>
                        <p className="text-base font-semibold tabular-nums text-foreground">
                          {campaign.metrics.readRate}
                        </p>
                        <p className="text-xs text-neutral-content">Read Rate</p>
                      </div>
                      <div>
                        <p className="text-base font-semibold tabular-nums text-foreground">
                          {campaign.metrics.clicks.toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-neutral-content">Action Clicks</p>
                      </div>
                      <div>
                        <p className="text-base font-semibold tabular-nums text-foreground">
                          {campaign.metrics.smsFallback.toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-neutral-content">SMS Fallback</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 border-primary text-primary hover:bg-primary-light hover:text-primary"
                  onClick={() =>
                    navigate("/rcs-campaign/details", {
                      state: { campaignId: campaign.id },
                    })
                  }
                >
                  <Eye className="size-3.5" />
                  View Details
                </Button>
                <Button
                  size="icon-sm"
                  variant="outline"
                  aria-label="Open conversations"
                  onClick={() => navigate("/conversations")}
                >
                  <MessageSquareText className="size-4" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={isExpanded ? "Collapse metrics" : "Expand metrics"}
                  onClick={() => setExpandedId(isExpanded ? null : campaign.id)}
                >
                  {isExpanded ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Expanded Metrics Panel */}
            {isExpanded && (
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 lg:grid-cols-12">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
                  <div className="rounded-lg border border-border bg-neutral-background p-3">
                    <p className="text-xs text-neutral-content">Messages Sent</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                      {campaign.metrics.messagesSent.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-neutral-background p-3">
                    <p className="text-xs text-neutral-content">Delivered (RCS + SMS)</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                      {campaign.metrics.delivered.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-neutral-background p-3">
                    <p className="text-xs text-neutral-content">Read Rate</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-primary">
                      {campaign.metrics.readRate}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-neutral-background p-3">
                    <p className="text-xs text-neutral-content">Suggested Action Clicks</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-success-content">
                      {campaign.metrics.clicks.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-neutral-background p-3 lg:col-span-7">
                  <p className="mb-2 text-xs font-semibold text-foreground">
                    Sent vs. Read Over 7 Days
                  </p>
                  <div className="h-[175px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#646464" }} />
                        <YAxis tick={{ fontSize: 11, fill: "#646464" }} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "8px",
                            border: "1px solid #D2D6DB",
                            fontSize: "12px",
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                        <Bar dataKey="Sent" fill="#0563E6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Read" fill="#039855" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
