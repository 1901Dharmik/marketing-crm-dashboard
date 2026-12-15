import KPICard from '@/components/custom/KPICard'
import ConversionFunnelChart from '../components/performance/ConversionFunnelChart'
import PerformanceOverTimeChart from '../components/performance/PerformanceOverTimeChart'
import TopCampaignsChart from '../components/performance/TopCampaignChart'
import BestTimeToEngageChart from '../components/performance/BestTimeToEngageChart'

const kpiData = [
  { title: 'Campaigns', value: 24, change: '+12.5%', isPositive: true, changeLabel: 'vs last month' },
  { title: 'Messages Sent', value: '18.2K', change: '+5.2%', isPositive: true, changeLabel: 'vs last month' },
  { title: 'Read Rate', value: '72.4%', change: '+8.3%', isPositive: true, changeLabel: 'vs last month' },
  { title: 'Clicks', value: '3.2K', change: '+4.1%', isPositive: true, changeLabel: 'vs last month' },
  { title: 'Engagement Rate', value: '18.6%', change: '+2.4%', isPositive: true, changeLabel: 'vs last month' },
]

const Overview = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {kpiData.map((kpi) => <KPICard key={kpi.title} {...kpi} />)}
    </div>
    <ConversionFunnelChart />
    <PerformanceOverTimeChart />
    <TopCampaignsChart />
    <BestTimeToEngageChart />
  </div>
)

export default Overview
