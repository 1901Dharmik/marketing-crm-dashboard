import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import Overview from "./shared/Overview";
import CampaignsPerformance from "./shared/CampaignsPerformance";
// import { periodOptions } from "../../../constants/advertisements/advertisementConstants";

const CampaignPerformance = () => {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('campaignsperformancetab') || 'overview';
  });
  
  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'campaigns', label: 'Campaigns' }
  ];
  
  const navigate = useNavigate();
  const [selectedPeriod] = useState("This Month");

  const handleTabChange = (tabKey) => {
    localStorage.setItem('campaignsperformancetab', tabKey);
    setActiveTab(tabKey);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-52px)] overflow-hidden">
      {/* Header and Navigation */}
      <div className="shrink-0 bg-white pt-4">
        <div className="flex items-between justify-between gap-3 px-4">
          <div className="flex items-center gap-3 text-lg font-semibold">
            Campaigns Performance
          </div>
          <div className="flex items-center gap-3">
            {/* {activeTab === "overview" && (
              <Dropdown
                options={periodOptions}
                selectedOption={selectedPeriod}
                onSelect={setSelectedPeriod}
                width="w-40"
              />
            )} */}
            <Button variant="outline" size="sm"
              onClick={() => navigate("/whatsapp-campaign")}
              className="text-primary border-primary hover:bg-primary-light"
            >
              <span className="text-sm leading-none">
                <Plus size={16} />
              </span>
              <span>Create Campaign</span>
            </Button>
          </div>
        </div>
        {/* Navigation Tabs */}
        <div className="mt-2 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex gap-0">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  className={`px-4 py-3 text-sm font-semibold transition-colors ${
                    activeTab === tab.key
                      ? "text-black bg-pink-50 border-b-2 border-red-700"
                      : "text-black bg-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {activeTab === "overview" && <Overview selectedPeriod={selectedPeriod} />}
        {activeTab === "campaigns" && <CampaignsPerformance />}
      </div>
    </div>
  );
};

export default CampaignPerformance;
