import {
  ChevronUp,
  ChevronDown,
  EyeIcon,
  Mail,
  Image,
  TagIcon,
  RepeatIcon,
} from "lucide-react";
import CampaignMetricsPanel from "./CampaignMetricsPanel";

const CampaignPerformanceCard = ({
  campaign,
  chartReady = false,
  isExpanded = false,
  onToggleExpanded,
  onViewDetails,
  onViewRecipients,
}) => {
  const getStatusBadgeClasses = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "completed") return "bg-green-100 text-green-700 font-semibold";
    if (s === "running") return "bg-[#FFF0F1] text-[#C52031] font-semibold";
    if (s === "automated campaign") return "bg-blue-100 text-blue-700 font-semibold";
    if (s === "scheduled") return "bg-[#FFF8E5] text-[#D9A541] font-semibold";
    return "bg-gray-100 text-gray-700 font-semibold";
  };

  const getCampaignTypeIcon = (type) => {
    const t = String(type || "").toLowerCase();
    if (t.includes("promotional") || t.includes("discount")) return <TagIcon className="w-3 h-3" />;
    if (t.includes("automated")) return <RepeatIcon className="w-3 h-3" />;
    return "📢";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Full SES metric set goes straight to the panel; rates are derived there.
  const panelMetrics = campaign?.metrics;

  const panelTrendData = {
    sent: campaign?.trendData?.sent || [],
    delivered: campaign?.trendData?.delivered || [],
    read: campaign?.trendData?.read || [],
    clicks: campaign?.trendData?.clicks || [],
  };

  return (
    <div className="rounded-lg p-4 border bg-muted/70">
      {/* Campaign Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex gap-4 flex-1">
          {/* Campaign Image */}
          <div className="relative">
            {campaign?.thumbnail ? (
              <img
                src={campaign.thumbnail}
                alt={campaign?.title || ""}
                className="w-20 h-20 rounded-md object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-md bg-gray-200 flex items-center justify-center">
                <Image size={40} className="text-gray-400" />
              </div>
            )}
          </div>

          {/* Campaign Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h3 className="text-sm font-semibold text-black">{campaign?.title || ""}</h3>
              {campaign?.sentDate && (
                <span className="text-xs text-[#646464]">
                  Sent On: {formatDate(campaign.sentDate)}
                </span>
              )}
              {campaign?.status && (
                <span
                  className={`px-3 py-1 text-xs rounded-full ${getStatusBadgeClasses(campaign?.status)}`}
                >
                  {campaign?.status}
                </span>
              )}
            </div>

            {campaign?.campaignTypes?.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                {campaign.campaignTypes.map((type, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 text-xs font-semibold rounded-full text-black bg-gray-200 flex items-center gap-1.5"
                  >
                    {getCampaignTypeIcon(type)} {type}
                  </span>
                ))}
              </div>
            )}

            {!isExpanded && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4">
                  <div>
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.emailsSent?.toLocaleString() || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Emails Sent</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.delivered?.toLocaleString() || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Delivered</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.openRate ? `${campaign.metrics.openRate}%` : "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Open Rate</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.clicks?.toLocaleString() || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Clicks</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.bounces?.toLocaleString() || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Bounces</div>
                  </div>
                </div>

                {/* Non-delivery consequences, shown only when they actually happened */}
                {(campaign?.metrics?.bounces > 0 ||
                  campaign?.metrics?.complaints > 0 ||
                  campaign?.metrics?.rejected > 0 ||
                  campaign?.metrics?.delayed > 0 ||
                  campaign?.metrics?.unsubscribed > 0) && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs text-[#646464]">
                    {campaign.metrics.bounces > 0 && (
                      <span>Bounced <strong className="text-black">{campaign.metrics.bounces.toLocaleString()}</strong></span>
                    )}
                    {campaign.metrics.complaints > 0 && (
                      <span>Complaints <strong className="text-black">{campaign.metrics.complaints.toLocaleString()}</strong></span>
                    )}
                    {campaign.metrics.rejected > 0 && (
                      <span>Rejected <strong className="text-black">{campaign.metrics.rejected.toLocaleString()}</strong></span>
                    )}
                    {campaign.metrics.delayed > 0 && (
                      <span>Delayed <strong className="text-black">{campaign.metrics.delayed.toLocaleString()}</strong></span>
                    )}
                    {campaign.metrics.unsubscribed > 0 && (
                      <span>Unsubscribed <strong className="text-black">{campaign.metrics.unsubscribed.toLocaleString()}</strong></span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onViewDetails}
            className="px-4 py-2 bg-white flex items-center gap-2 text-xs font-medium text-[#C52031] border-[1px] border-[#C52031] rounded-lg hover:bg-[#C52031]/5 transition-colors"
          >
            <EyeIcon size={14} />
            View Details
          </button>
          <button
            onClick={onViewRecipients}
            className="px-2 py-2 flex items-center gap-2 text-xs font-medium text-black border rounded-lg hover:bg-black/5 transition-colors"
          >
            <Mail size={18} />
          </button>
          {onToggleExpanded && (
            <button
              onClick={onToggleExpanded}
              className="p-2 text-[#646464] hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
          )}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="mt-4">
          <CampaignMetricsPanel
            metrics={panelMetrics}
            sentVsClickData={campaign?.sentVsClickData}
            trendData={panelTrendData}
            chartReady={chartReady}
          />
        </div>
      )}
    </div>
  );
};

export default CampaignPerformanceCard;
