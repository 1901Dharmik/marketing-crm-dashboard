import { useState } from "react"
import { useNavigate } from "react-router"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import RcsOverview from "./components/RcsOverview"
import RcsCampaignsList from "./components/RcsCampaignsList"

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "campaigns", label: "Campaigns" },
]

export default function RcsCampaignPerformance() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(
    () => localStorage.getItem("rcs_campaigns_performance_tab") || "overview"
  )

  const handleTabChange = (key) => {
    localStorage.setItem("rcs_campaigns_performance_tab", key)
    setActiveTab(key)
  }

  return (
    <div className="flex h-[calc(100vh-52px)] flex-col overflow-hidden bg-neutral-background">
      {/* Header & Tabs */}
      <div className="shrink-0 bg-card pt-4">
        <div className="flex items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3 text-lg font-semibold text-foreground">
            RCS Campaigns Performance
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/rcs-campaign")}
            className="gap-1.5 border-primary text-primary hover:bg-primary-light hover:text-primary"
          >
            <Plus className="size-4" />
            Create Campaign
          </Button>
        </div>

        <div className="mt-2 border-b border-border bg-card">
          <div className="flex">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleTabChange(tab.key)}
                  className={`px-5 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "border-b-2 border-primary bg-primary-light/60 text-primary"
                      : "bg-card text-foreground hover:text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {activeTab === "overview" ? <RcsOverview /> : <RcsCampaignsList />}
      </div>
    </div>
  )
}
