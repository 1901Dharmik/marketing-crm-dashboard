import KPICard from '@/components/custom/KPICard'
import ConversionFunnelChart from '../components/performance/ConversionFunnelChart'
import PerformanceOverTimeChart from '../components/performance/PerformanceOverTimeChart'
import TopCampaignsChart from '../components/performance/TopCampaignChart'
import BestTimeToEngageChart from '../components/performance/BestTimeToEngageChart'
import CustomersByCountryChart from '../components/performance/CustomersByCountryChart'
import DevicesClientsChart from '../components/performance/DevicesClientsChart'
import SesEventBreakdown from '../components/performance/SesEventBreakdown'
import { kpiData } from './emailDashboardData'

const Overview = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {kpiData.map((kpi) => <KPICard key={kpi.title} {...kpi} />)}
    </div>
    <ConversionFunnelChart />
    <PerformanceOverTimeChart />
    <TopCampaignsChart />
    <CustomersByCountryChart />
    <DevicesClientsChart />
    <BestTimeToEngageChart />
    <SesEventBreakdown />
  </div>
)

export default Overview
