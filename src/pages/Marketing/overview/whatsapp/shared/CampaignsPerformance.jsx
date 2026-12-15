import { useState } from "react";
import CampaignPerformanceCard from "@/pages/Marketing/overview/whatsapp/components/CampaignPerformanceCard";
import { useNavigate } from "react-router";
import { sampleCampaigns } from "@/constants/campaignperformace/sampleDashboardData";

const CampaignsPerformance = () => {
  const [expandedCampaignId, setExpandedCampaignId] = useState(() => sampleCampaigns[0]?.id ?? null);
  const navigate = useNavigate();

  const handleToggleExpanded = (campaignId) => {
    setExpandedCampaignId((prev) => (prev === campaignId ? null : campaignId));
  };

  const handleViewDetails = (campaign) => {
    if (campaign?.id) {
      navigate("/whatsapp-campaign/details", {
        state: { campaignId: campaign.id },
      });
    }
  };

  const handleViewConversations = (campaign) => {
    if (campaign) {
      navigate("/conversations", {
        state: { fromCampaignPerformance: true },
      });
    }
  };

  return (
    <div className="bg-white">
      {sampleCampaigns.length > 0 ? (
        <div className="mb-8">
          <div className="space-y-4">
            {sampleCampaigns.map((campaign) => (
              <CampaignPerformanceCard
                key={campaign?.id}
                campaign={campaign}
                chartReady
                isExpanded={expandedCampaignId === campaign.id}
                onToggleExpanded={() => handleToggleExpanded(campaign.id)}
                onViewDetails={() => handleViewDetails(campaign)}
                onViewConversations={() => handleViewConversations(campaign)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <h3 className="text-lg font-normal">Your Completed Campaigns Will Appear Here</h3>
          <p className="text-center text-gray-400 text-sm max-w-lg">
            Once your campaigns finish running, you&apos;ll be able to view their performance, engagement, and audience insights — all in one place.
          </p>
        </div>
      )}
    </div>
  );
};

export default CampaignsPerformance;
