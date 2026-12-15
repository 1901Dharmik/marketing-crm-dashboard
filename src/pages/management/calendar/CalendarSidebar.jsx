import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { format } from "date-fns";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

// DUMMY IMPLEMENTATIONS FOR NOW
const CampaignCard = () => <div className="p-4 border rounded">CampaignCard Dummy</div>;
const CampaignPerformanceCard = () => <div className="p-4 border rounded">CampaignPerformanceCard Dummy</div>;


const CalendarSidebar = ({
  isOpen,
  onClose,
  selectedDate,
  events = [],
  canCreateAds = true,
  onProjectDeleted,
}) => {
  const navigate = useNavigate();
  const [emptyStateSelectedOption, setEmptyStateSelectedOption] =
    useState(null);
  const [overviewSelectedOption, setOverviewSelectedOption] = useState(null);
  const [activeTab, setActiveTab] = useState("Advertisements"); // 'Advertisements' | 'Campaigns'

  // Always reset to Advertisements tab when the sidebar is closed
  useEffect(() => {
    if (!isOpen) {
      setActiveTab("Advertisements");
    }
  }, [isOpen]);

  const dateStr = selectedDate || format(new Date(), "yyyy-MM-dd");
  const formattedDate = format(new Date(dateStr), "d MMMM, yyyy");
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const isToday = dateStr === todayStr;
  const isPast = dateStr < todayStr;
  const isFuture = dateStr > todayStr;
  const dateDisplay = isToday ? `${formattedDate} (Today)` : formattedDate;

  // Compute canCreateAds based on selected date (allow today and future dates)
  // Always compute based on the date to ensure accuracy
  // For future dates (not past), allow scheduling
  const computedCanCreateAds = !isPast; // This will be true for today and future dates

  // Filter events for the selected date
  const dateEvents = events.filter((e) => e.date === dateStr);

  // Separate ads and campaigns from API
  const adsFromApi = dateEvents.filter(
    (e) => e.eventType === "ads" || !e.eventType
  );
  const campaignsFromApi = dateEvents.filter((e) => e.eventType === "campaign");

  // Categorize ads only
  const completedAds = adsFromApi.filter((e) => e.type === "completed");
  const runningAds = adsFromApi.filter((e) => e.type === "running");
  const scheduledAds = adsFromApi.filter((e) => e.type === "scheduled");

  // Only use API campaigns
  const campaignEvents = campaignsFromApi;

  // Calculate summary metrics
  const totalChannels = new Set(
    [...completedAds, ...runningAds, ...scheduledAds].flatMap(
      (e) => e.channels || []
    )
  ).size;

  const totalLeads =
    completedAds.reduce((sum, e) => sum + (e.leads || e.count || 0), 0) +
    runningAds.reduce((sum, e) => sum + (e.leads || 0), 0);

  const totalOrders =
    completedAds.reduce((sum, e) => sum + (e.orders || 0), 0) +
    runningAds.reduce((sum, e) => sum + (e.orders || 0), 0);

  const totalImpressions =
    completedAds.reduce((sum, e) => sum + (e.impressions || 0), 0) +
    runningAds.reduce((sum, e) => sum + (e.impressions || 0), 0);

  const budgetAllocated = scheduledAds.reduce(
    (sum, e) => sum + (e.amount || 0),
    0
  );

  // Check if there are no actual ads (excluding holidays and other non-ad events)
  const hasNoAds =
    completedAds.length === 0 &&
    runningAds.length === 0 &&
    scheduledAds.length === 0;

  // Transform event data to CampaignCard format
  const transformEventToAdCampaign = (event) => {
    // If event has a project object, use it directly (preferred)
    if (event.project) {
      return {
        ...event.project,
        status:
          event.project.status ||
          (event.type === "completed"
            ? "Completed"
            : event.type === "running"
            ? "Running"
            : event.type === "scheduled"
            ? "Scheduled"
            : "Draft"),
      };
    }

    // Otherwise, construct campaign object from event data (API data)
    const statusMap = {
      completed: "Completed",
      running: "Running",
      scheduled: "Scheduled",
      draft: "Draft",
    };

    return {
      project_id: event.id,
      project_name: event.title || event.name,
      status: statusMap[event.type?.toLowerCase()] || "Draft",
      launch_date: event.date,
      channels: (event.channels || []).map((ch) =>
        typeof ch === "string" ? { name: ch } : ch
      ),
      metrics: {
        impressions: event.impressions || 0,
        clicks: event.clicks || 0,
        leads: event.leads || 0,
        orders: event.orders || 0,
        ctr: event.ctr || 0,
        budget_allocated: event.amount || event.spent || event.budget || 0,
      },
      creative_url: event.creative_url || null,
      creative_count: event.creative_count || 1,
      type: event.ad_type || 1,
    };
  };

  // Transform campaign event to CampaignPerformanceCard format
  const transformEventToCampaign = (event) => {
    // Transform API campaign data - use 'type' field which contains the status
    const transformed = {
      id: event.id,
      title: event.title,
      name: event.title,
      status: event.type || "completed",
      sentDate: event.date,
      channel: "WhatsApp",
      metrics: {
        messagesSent: event.messages_sent || 0,
        delivered: event.delivered || 0,
        read: event.read || 0,
        clicks: event.clicks || 0,
        readRate: `${event.readRate || 0}%`,
      },
    };
    return transformed;
  };

  const handleViewDetails = (campaign) => {
    // Navigate to the same ad details page used in the performance view
    navigate("/ad-details", { state: { id: campaign?.project_id } });
  };

  const handleViewConversations = (campaign) => {
    // Handle view conversations action
    console.log("View conversations for:", campaign);
    // You can navigate to conversations page or open a modal here
  };

  const handleContinueEditing = (projectId) => {
    // Handle continue editing action
    console.log("Continue editing project:", projectId);
    // You can navigate to edit page here
  };

  const handleProjectDeleted = (deletedId) => {
    if (onProjectDeleted) {
      onProjectDeleted(deletedId);
    }
  };

  // Header content for Offcanvas
  const totalAdsCount =
    completedAds.length + runningAds.length + scheduledAds.length;
  const totalCampaignsCount = campaignEvents.length;

  const getHeaderSubtitle = () => {
    if (totalAdsCount === 0 && totalCampaignsCount === 0) {
      return "0 Advertisements & 0 Campaigns";
    }

    const parts = [];

    if (totalAdsCount > 0) {
      const adsText = `${totalAdsCount} ${
        totalAdsCount === 1 ? "Advertisement" : "Advertisements"
      }`;
      parts.push(adsText);
    }

    if (totalCampaignsCount > 0) {
      const campaignsText = `${totalCampaignsCount} ${
        totalCampaignsCount === 1 ? "Campaign" : "Campaigns"
      }`;
      parts.push(campaignsText);
    }

    return `${parts.join(" & ")}`;
  };

  const headerContent = (
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="text-lg font-semibold text-foreground mb-1">
          {dateDisplay}
        </div>
        <div className="text-sm text-muted-foreground">{getHeaderSubtitle()}</div>
      </div>
    </div>
  );

  // Footer content for Offcanvas
  const footerContent = (
    <div className="flex justify-end">
      <Button variant="outline"
        onClick={onClose}
        className="px-6"
      >
        Back
      </Button>
    </div>
  );

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="right" className="w-full rounded-l-lg !max-w-[800px] sm:max-w-[800px] flex flex-col p-0">
        <SheetHeader className="border-b px-6">
          <SheetTitle asChild>{headerContent}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-auto px-6">
      <div className="pb-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 -mx-6">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab("Advertisements")}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "Advertisements"
                ? "border-primary text-primary font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Advertisements
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("Campaigns")}
            className={`ml-4 px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "Campaigns"
                ? "border-primary text-primary font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Campaigns
          </button>
        </div>

        {/* Advertisements Tab Content */}
        {activeTab === "Advertisements" && (
          <>
            {hasNoAds ? (
              /* Empty State */
              <div className="flex flex-col items-center justify-center py-12 px-6 text-center min-h-[400px]">
                <div className="mb-6 p-4 px-5 rounded-full bg-primary-light">
                 <span className="icon-[uim--calender] text-5xl text-primary"></span>
                </div>
                <p className="text-base font-medium text-foreground mb-2">
                  {isPast
                    ? "No advertisements were scheduled for this day"
                    : "No advertisements are scheduled for this day yet"}
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  {isPast
                    ? "You cannot schedule ads for past dates"
                    : "It's a good day to run festive or dine-in ads"}
                </p>
                {computedCanCreateAds && (
                  <button
                    onClick={() => navigate("/ads")}
                    className="flex items-center justify-center gap-2 rounded-md px-4 py-2 bg-primary text-white text-xs hover:bg-primary/90 transition-colors"
                  >
                    Schedule Ad
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Summary Section */}
                {(completedAds.length > 0 ||
                  runningAds.length > 0 ||
                  scheduledAds.length > 0) && (
                  <div className="mb-8 px-5">
                    <h2 className="text-md font-semibold text-foreground m-0 mb-4">
                      Summary
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 auto-cols-fr gap-4 grid-flow-row-dense">
                      {totalChannels > 0 && (
                        <div className="bg-white border border-border rounded-lg p-4 text-center">
                          <div className="text-lg font-semibold text-foreground mb-1">
                            {totalChannels}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Channels Utilized
                          </div>
                        </div>
                      )}
                      {totalLeads > 0 && (
                        <div className="bg-white border border-border rounded-lg p-4 text-center">
                          <div className="text-lg font-semibold text-foreground mb-1">
                            {totalLeads}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Total Leads
                          </div>
                        </div>
                      )}
                      {totalOrders > 0 && (
                        <div className="bg-white border border-border rounded-lg p-4 text-center">
                          <div className="text-lg font-semibold text-foreground mb-1">
                            {totalOrders}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Total Orders
                          </div>
                        </div>
                      )}
                      {totalImpressions > 0 && (
                        <div className="bg-white border border-border rounded-lg p-4 text-center">
                          <div className="text-lg font-semibold text-foreground mb-1">
                            {totalImpressions.toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Total Impressions
                          </div>
                        </div>
                      )}
                      {budgetAllocated > 0 && (
                        <div className="bg-white border border-border rounded-lg p-4 text-center">
                          <div className="text-lg font-semibold text-foreground mb-1">
                            ₹{budgetAllocated}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Budget Allocated
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {(completedAds.length > 0 ||
                  runningAds.length > 0 ||
                  scheduledAds.length > 0) && (
                  <div className="flex items-center justify-between mb-4 px-6">
                    <h2 className="text-md font-semibold text-foreground">
                      Advertisements
                    </h2>
                    {computedCanCreateAds && (
                      <button
                        onClick={() => navigate("/ads")}
                        className="flex items-center justify-center gap-2 rounded-md px-4 py-2 bg-primary text-white text-xs hover:bg-primary/90 transition-colors"
                      >
                        Schedule Ad
                      </button>
                    )}
                  </div>
                )}

                {/* Completed Ads */}
                {completedAds.length > 0 && (
                  <div className="mb-8 px-5">
                    <div className="flex flex-col gap-4 calendar-campaign-card-wrapper">
                      {completedAds.map((ad) => {
                        const campaign = transformEventToAdCampaign(ad);
                        return (
                          <CampaignCard
                            key={ad.id}
                            campaign={campaign}
                            variant="compact"
                            hideCreative={true}
                            onViewDetails={handleViewDetails}
                            onViewConversations={handleViewConversations}
                            onContinueEditing={handleContinueEditing}
                            onProjectDeleted={handleProjectDeleted}
                            isSampleData={false}
                            showViewPerformanceOnly={true}
                            hideSales={true}
                            removeMetricsPadding={true}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Running Ads */}
                {runningAds.length > 0 && (
                  <div className="mb-8 px-5">
                    <div className="flex flex-col gap-4 calendar-campaign-card-wrapper">
                      {runningAds.map((ad) => {
                        const campaign = transformEventToAdCampaign(ad);
                        return (
                          <CampaignCard
                            key={ad.id}
                            campaign={campaign}
                            variant="compact"
                            hideCreative={true}
                            onViewDetails={handleViewDetails}
                            onViewConversations={handleViewConversations}
                            onContinueEditing={handleContinueEditing}
                            onProjectDeleted={handleProjectDeleted}
                            isSampleData={false}
                            showViewPerformanceOnly={true}
                            hideSales={true}
                            removeMetricsPadding={true}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Scheduled Ads */}
                {scheduledAds.length > 0 && (
                  <div className="mb-8 px-5">
                    <div className="flex flex-col gap-4">
                      {scheduledAds.map((ad) => {
                        const campaign = transformEventToAdCampaign(ad);
                        return (
                          <CampaignCard
                            key={ad.id}
                            campaign={campaign}
                            variant="compact"
                            hideCreative={true}
                            onViewDetails={handleViewDetails}
                            onViewConversations={handleViewConversations}
                            onContinueEditing={handleContinueEditing}
                            onProjectDeleted={handleProjectDeleted}
                            isSampleData={false}
                            hideSales={true}
                            removeMetricsPadding={true}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* Campaigns Tab Content */}
        {activeTab === "Campaigns" && (
          <>
            {campaignEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-6 text-center min-h-[400px]">
                   <div className="mb-6 p-4 px-5 rounded-full bg-primary-light">
                 <span className="icon-[uim--calender] text-5xl text-primary"></span>
                </div>
                <p className="text-base font-medium text-foreground mb-2">
                  {isPast
                    ? "No campaigns were scheduled for this day"
                    : "No campaigns are scheduled for this day yet"}
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  {isPast
                    ? "You cannot schedule campaign for past dates"
                    : "Create a WhatsApp campaign to engage with your customers"}
                </p>
                {computedCanCreateAds && (
                  <button
                    onClick={() => navigate("/campaigns")}
                    className="flex items-center justify-center gap-2 rounded-md px-4 py-2 bg-primary text-white text-xs hover:bg-primary/90 transition-colors"
                  >
                    Schedule Campaign
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Campaigns Summary */}
                <div className="mb-8 px-5">
                  <h2 className="text-md font-semibold text-foreground m-0 mb-4">
                    Summary
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white border border-border rounded-lg p-4 text-center">
                      <div className="text-lg font-semibold text-foreground mb-1">
                        {campaignEvents.length > 0 ? 1 : 0}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Channels Utilized
                      </div>
                    </div>
                    <div className="bg-white border border-border rounded-lg p-4 text-center">
                      <div className="text-lg font-semibold text-foreground mb-1">
                        {campaignEvents
                          .reduce((sum, e) => sum + (e.messages_sent || 0), 0)
                          .toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Messages Sent
                      </div>
                    </div>
                    <div className="bg-white border border-border rounded-lg p-4 text-center">
                      <div className="text-lg font-semibold text-foreground mb-1">
                        {campaignEvents
                          .reduce((sum, e) => sum + (e.clicks || 0), 0)
                          .toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">Total Clicks</div>
                    </div>
                    <div className="bg-white border border-border rounded-lg p-4 text-center">
                      <div className="text-lg font-semibold text-foreground mb-1">
                        {(() => {
                          const totalReadRate = campaignEvents.reduce(
                            (sum, e) => sum + (e.readRate || 0),
                            0
                          );
                          const avgReadRate =
                            campaignEvents.length > 0
                              ? (totalReadRate / campaignEvents.length).toFixed(
                                  1
                                )
                              : 0;
                          return `${avgReadRate}%`;
                        })()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Avg Read Rate
                      </div>
                    </div>
                  </div>
                </div>

                {/* Campaigns List */}
                <div className="mb-8 px-5">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <h2 className="text-md font-semibold text-foreground">
                      Campaigns
                    </h2>
                    {computedCanCreateAds && (
                      <button
                        onClick={() => navigate("/campaigns")}
                        className="flex items-center justify-center gap-2 rounded-md px-4 py-2 bg-primary text-white text-xs hover:bg-primary/90 transition-colors"
                      >
                        Schedule Campaign
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col gap-4">
                    {campaignEvents.map((campaign) => (
                      <CampaignPerformanceCard
                        key={campaign.id}
                        campaign={transformEventToCampaign(campaign)}
                        variant="calendar"
                        isExpanded={false}
                        onViewDetails={() =>
                          navigate("/campaign-details", {
                            state: { campaignId: campaign.id },
                          })
                        }
                        onViewConversations={() => {}}
                        isLoadingAds={false}
                        isLoadingRecentAds={false}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
      </div>
        <SheetFooter className="border-t p-4">
          {footerContent}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default CalendarSidebar;
