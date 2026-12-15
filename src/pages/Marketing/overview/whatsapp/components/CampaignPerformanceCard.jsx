
import {
  ChevronUp,
  ChevronDown,
  EyeIcon,
  MessageSquareText,
  Image,
  CakeIcon,
  PercentIcon,
} from "lucide-react";
import CampaignMessagingMetricsPanel from "@/components/custom/CampaignMessagingMetricsPanel";
// import { DefaultSkeleton } from "../../../../shared/skeletons/DefaultSkeleton";


const CampaignPerformanceCard = ({
  campaign,
  createMiniChart,
  createSentVsReadChart,
  chartReady = false,
  isExpanded = false,
  onToggleExpanded,
  onViewDetails,
  onViewConversations,
  variant = "default", // "default" | "calendar"
}) => {
  const getStatusBadgeClasses = (status) => {
    const s = String(status || "")?.toLowerCase();
    if (s === "completed") {
      return "bg-green-100 text-green-700 font-semibold";
    }
	  if (s === "automated campaign") {
      return "bg-blue-100 text-blue-700 font-semibold";
    }
    if (s === "scheduled"){
      return "bg-[#FFF8E5] text-[#D9A541] font-semibold";
    }
    return "bg-gray-100 text-gray-700 font-semibold";
  };

  const getCampaignTypeEmoji = (type) => {
    const typeLower = String(type || "").toLowerCase();
    if (typeLower.includes("discount") || typeLower.includes("%")) {
      return <PercentIcon className="w-3 h-3" />;
    }
    if (typeLower.includes("birthday")) {
      return <CakeIcon className="w-3 h-3" />;
    }
    if (typeLower.includes("automated")) {
      return "🤖";
    }
    return "📢";
  };
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };
  // Show skeleton if loading
//   if (isLoadingAds || isLoadingRecentAds) {
//     return <DefaultSkeleton />;
//   }

  // Compact calendar variant used inside Calendar sidebar
  if (variant === "calendar") {
    const messagesSent =
      campaign?.metrics?.messagesSent != null
        ? campaign.metrics.messagesSent.toLocaleString()
        : "-";
    const delivered =
      campaign?.metrics?.delivered != null
        ? campaign.metrics.delivered.toLocaleString()
        : "-";
    const read =
      campaign?.metrics?.read != null
        ? campaign.metrics.read.toLocaleString()
        : "-";
    const clicks =
      campaign?.metrics?.clicks != null
        ? campaign.metrics.clicks.toLocaleString()
        : "-";

    return (
      <div className="rounded-lg p-4 shadow-[0px_1.5px_3px_0.2px_#00000014] bg-[#F9FAFB]">
        <div className="flex items-start justify-between mb-4 gap-2">
          <div className="flex gap-4 flex-1">
            {/* Campaign Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h3 className="text-sm font-semibold text-black">
                  {campaign?.title || ""}
                </h3>
                {campaign?.sentDate && (
                  <div className="text-xs text-[#646464]">
                    | Sent On: {formatDate(campaign.sentDate)}
                  </div>
                )}
                {campaign?.status && (
                  <span
                    className={`px-3 py-1 text-xs rounded-full capitalize ${getStatusBadgeClasses(
                      campaign.status
                    )}`}
                  >
                    {campaign.status}
                  </span>
                )}
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-200">
                <i className="icon-[logos--whatsapp-icon] text-[48px]" />
                <span className="text-xs font-semibold text-black">
                  {campaign?.channel || "WhatsApp"}
                </span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={onViewDetails}
              className="px-4 py-2 flex items-center gap-2 text-xs font-medium text-black border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors bg-white"
            >
              <EyeIcon size={14} />
              View Performance
            </button>
          </div>
        </div>

        {/* Metrics row */}
        <div className="pt-4 mt-4 border-t border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-base font-semibold text-black">
                {messagesSent}
              </div>
              <div className="text-xs text-[#646464] mb-1">Messages Sent</div>
            </div>
            <div className="text-center">
              <div className="text-base font-semibold text-black">
                {delivered}
              </div>
              <div className="text-xs text-[#646464] mb-1">Delivered</div>
            </div>
            <div className="text-center">
              <div className="text-base font-semibold text-black">{read}</div>
              <div className="text-xs text-[#646464] mb-1">Read</div>
            </div>
            <div className="text-center">
              <div className="text-base font-semibold text-black">
                {clicks}
              </div>
              <div className="text-xs text-[#646464] mb-1">Clicks</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg p-4 border bg-muted/70">
      {/* Campaign Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex gap-4 flex-1">
          {/* Campaign Image */}
          <div className="relative">
            {campaign?.thumbnail ? (
              <img
                src={campaign?.thumbnail}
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
              <h3 className="text-sm font-semibold text-black">
                {campaign?.title || ""}
              </h3>
              {campaign?.sentDate && (
                <span className="text-xs text-[#646464]">
                  Sent On: {formatDate(campaign.sentDate)}
                </span>
              )}
              {campaign?.status && (
                <span
                  className={`px-3 py-1 text-xs rounded-full ${getStatusBadgeClasses(
                    campaign?.status
                  )}`}
                >
                  {campaign?.status || "status"}
                </span>
              )}
            </div>
            {campaign?.campaignTypes && campaign.campaignTypes.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                {campaign.campaignTypes.map((type, index) => (
                  <span
                    key={index}
                    className={`px-3 py-1 text-xs font-semibold rounded-full text-black bg-gray-200 flex items-center gap-1.5`}
                  >
                    {getCampaignTypeEmoji(type)} {type}
                  </span>
                ))}
              </div>
            )}
            {!isExpanded && (
                <div className="grid grid-cols-2 md:grid-cols-6 gap-4 pt-4">
                  <div   >
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.messagesSent?.toLocaleString() || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">
                      Messages Sent
                    </div>
                  </div>
                  <div   >
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.delivered?.toLocaleString() || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Delivered</div>
                  </div>
                  <div   >
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.readRate || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Read Rate</div>
                  </div>
                  <div  >
                    <div className="text-lg font-semibold text-black">
                      {campaign?.metrics?.clicks?.toLocaleString() || "-"}
                    </div>
                    <div className="text-xs text-[#646464] mb-1">Clicks</div>
                  </div>
                </div>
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
            onClick={onViewConversations}
            className="px-2 py-2 flex items-center gap-2 text-xs font-medium text-black border rounded-lg hover:bg-black/5 transition-colors"
          >
            <MessageSquareText size={18} />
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
          <CampaignMessagingMetricsPanel
            metrics={campaign?.metrics || {}}
            sentVsReadData={campaign?.sentVsReadData}
            trendData={campaign?.trendData || {}}
            createMiniChart={createMiniChart}
            createSentVsReadChart={createSentVsReadChart}
            chartReady={chartReady}
          />
        </div>
      )}
    </div>
  );
};

export default CampaignPerformanceCard;

