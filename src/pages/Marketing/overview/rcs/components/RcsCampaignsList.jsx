import { useState } from "react"
import { useNavigate } from "react-router"
import { ChevronDown, ChevronUp, MessageSquareText } from "lucide-react"
import { Button } from "@/components/ui/button"
import CampaignMessagingMetricsPanel from "@/components/custom/CampaignMessagingMetricsPanel"
import { RCS_DETAILED_CAMPAIGNS } from "../../../Campaigns/rcs/shared/rcsData"

export default function RcsCampaignsList() {
  const navigate = useNavigate()
  const [expandedIds, setExpandedIds] = useState(() => ({
    [RCS_DETAILED_CAMPAIGNS[0]?.id]: true,
  }))

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  return (
    <div className="space-y-4 pb-6">
      {RCS_DETAILED_CAMPAIGNS.map((campaign) => {
        const isExpanded = Boolean(expandedIds[campaign.id])
        const isAutomated = campaign.status === "Automated Campaign"

        return (
          <div
            key={campaign.id}
            className="rounded-lg border border-[#D2D6DB] bg-muted/60 p-4 transition-colors"
          >
            {/* Card Header Row matching WhatsApp CampaignPerformanceCard */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <img
                  src={campaign.thumbnail}
                  alt={campaign.title}
                  className="size-20 shrink-0 rounded-lg border border-[#E5E7EB] bg-white object-cover"
                />
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-[#212121]">
                      {campaign.title}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isAutomated
                          ? "bg-[#EFF8FF] text-[#0563E6]"
                          : "bg-[#ECFDF3] text-[#027A48]"
                      }`}
                    >
                      {campaign.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#646464]">
                    Sent On: <span className="font-medium text-[#344054]">{campaign.sentDate}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {campaign.campaignTypes.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-[#374151]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Actions */}
              <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[#0563E6] text-[#0563E6] hover:bg-[#F0F6FF] hover:text-[#0563E6] cursor-pointer"
                  onClick={() =>
                    navigate("/rcs-campaign/details", {
                      state: { campaignId: campaign.id },
                    })
                  }
                >
                  View Details
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open conversations"
                  className="bg-white cursor-pointer"
                  onClick={() => navigate("/conversations")}
                >
                  <MessageSquareText size={17} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={isExpanded ? "Collapse metrics" : "Expand metrics"}
                  aria-expanded={isExpanded}
                  className="bg-white cursor-pointer"
                  onClick={() => toggleExpanded(campaign.id)}
                >
                  {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </Button>
              </div>
            </div>

            {/* Body: Expanded CampaignMessagingMetricsPanel OR Collapsed Horizontal Metric Strip */}
            <div className="mt-4">
              {isExpanded ? (
                <CampaignMessagingMetricsPanel
                  metrics={campaign.metrics}
                  sentVsReadData={campaign.sentVsReadData}
                  trendData={campaign.trendData}
                  chartReady={true}
                />
              ) : (
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 sm:grid-cols-5">
                  <div>
                    <p className="text-xs text-[#646464]">Messages Sent</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-[#212121]">
                      {campaign.metrics.messagesSent.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#646464]">Delivered</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-[#212121]">
                      {campaign.metrics.delivered.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#646464]">Read Rate</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-[#039855]">
                      {campaign.metrics.readRate}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#646464]">Action Clicks</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-[#0563E6]">
                      {campaign.metrics.clicks.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#646464]">SMS Fallback</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-[#646464]">
                      {campaign.metrics.smsFallback.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
