import { useRef, useState } from "react"
import { useSearchParams } from "react-router"
import RcsOverview from "./components/RcsOverview"
import RcsCampaignsList from "./components/RcsCampaignsList"

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "campaigns", label: "Campaigns" },
]

export default function RcsCampaignPerformance() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab =
    searchParams.get("tab") === "campaigns" ? "campaigns" : "overview"
  const [activeTab, setActiveTab] = useState(initialTab)
  const scrollRef = useRef(null)

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setSearchParams(tabId === "overview" ? {} : { tab: tabId }, { replace: true })
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }

  return (
    <div className="flex h-[calc(100vh-52px)] flex-col overflow-hidden bg-white">
      {/* Top Bar matching WhatsApp CampaignPerformance */}
      <div className="shrink-0 border-b border-[#D2D6DB] bg-white px-4 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5">
          <h1 className="text-base font-semibold text-[#212121]">
            RCS Campaign Performance
          </h1>
          <span className="text-xs text-[#646464]">
            Last 30 days • Verified RCS Business Messaging
          </span>
        </div>

        <div className="flex items-center gap-6" role="tablist" aria-label="RCS Performance Views">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`relative pb-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#0563E6] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#0563E6]"
                    : "text-[#646464] hover:text-[#212121]"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Scrollable Content Body */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5 bg-white">
        {activeTab === "overview" ? <RcsOverview /> : <RcsCampaignsList />}
      </div>
    </div>
  )
}
