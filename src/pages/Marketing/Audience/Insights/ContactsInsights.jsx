import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import { barX, defineChart, dot, lineY } from "@tanstack/charts"
import { Chart as TanStackChart } from "@tanstack/charts/react"
import { scaleBand } from "@tanstack/charts/scales/band"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { scaleOrdinal } from "@tanstack/charts/scales/ordinal"
import { scalePoint } from "@tanstack/charts/scales/point"
import { tooltip as tanstackTooltip } from "@tanstack/charts/tooltip"
import { ArrowUpRight, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import KPICard from "@/components/custom/KPICard"
import { SegmentedControl } from "@/components/custom/SegmentedControl"
import {
  INSIGHTS_CHANNELS,
  INSIGHTS_TIMEFRAMES,
  SEGMENT_LTV_RANKING,
} from "./insightsData"
import {
  buildInsightsCsv,
  computeInsightsKpis,
  getFilteredChannelEngagement,
  getFilteredGrowthSeries,
  getScaledAcquisitionSources,
  getScaledLifecycleStages,
} from "./insightsUtils"

const GROWTH_CHART_CONFIG = {
  total: { label: "Total Contacts", color: "#0563E6" },
  reachable: { label: "Channel Reachable", color: "#039855" },
}

const ACQUISITION_CHART_CONFIG = {
  contacts: { label: "Contacts Acquired", color: "#0563E6" },
}

const LIFECYCLE_CHART_CONFIG = {
  champions: { label: "Champions", color: "#0563E6" },
  loyal: { label: "Loyal Repeat", color: "#039855" },
  potential: { label: "Potential Loyalists", color: "#3A84EC" },
  new: { label: "New Contacts", color: "#D9A541" },
  at_risk: { label: "At Risk", color: "#F79009" },
  dormant: { label: "Dormant", color: "#9DA4AE" },
}

const CHANNEL_LEGEND_ITEMS = [
  { label: "RCS", color: "#0563E6" },
  { label: "WhatsApp", color: "#22C55E" },
  { label: "Email", color: "#7C3AED" },
]

const TIMEFRAME_OPTIONS = INSIGHTS_TIMEFRAMES.map((tf) => ({
  label: tf.label,
  value: tf.id,
}))

export default function ContactsInsights() {
  const navigate = useNavigate()
  const [timeframe, setTimeframe] = useState("90d")
  const [channel, setChannel] = useState("All Channels")

  const kpis = useMemo(
    () => computeInsightsKpis(timeframe, channel),
    [timeframe, channel]
  )
  const growthSeries = useMemo(
    () => getFilteredGrowthSeries(timeframe, channel),
    [timeframe, channel]
  )
  const lifecycleData = useMemo(
    () => getScaledLifecycleStages(channel),
    [channel]
  )
  const acquisitionData = useMemo(
    () => getScaledAcquisitionSources(channel),
    [channel]
  )
  const engagementRows = useMemo(
    () => getFilteredChannelEngagement(timeframe, channel),
    [timeframe, channel]
  )

  const totalLifecycleCount = useMemo(
    () => lifecycleData.reduce((sum, item) => sum + item.count, 0),
    [lifecycleData]
  )

  // TanStack Charts Definition 1: Multi-Series Channel Read & Engagement Rate
  const tanstackEngagementDef = useMemo(
    () =>
      defineChart({
        margin: { top: 16, right: 20, bottom: 44, left: 48 },
        marks: [
          lineY(engagementRows, {
            x: "period",
            y: "rate",
            z: "channel",
            strokeWidth: 2.5,
          }),
          dot(engagementRows, {
            x: "period",
            y: "rate",
            z: "channel",
            color: "channel",
            stroke: "#ffffff",
            strokeWidth: 1.5,
            r: 4.5,
          }),
        ],
        scales: {
          x: { scale: () => scalePoint().padding(0.35) },
          y: {
            scale: () => scaleLinear().domain([0, 100]),
            nice: true,
            grid: true,
            axis: { label: "Read / Engagement (%)" },
          },
        },
        color: {
          scale: () =>
            scaleOrdinal()
              .domain(["RCS", "WhatsApp", "Email"])
              .range(["#0563E6", "#22C55E", "#7C3AED"]),
        },
        svgAnimation: true,
        tooltip: tanstackTooltip,
      }),
    [engagementRows]
  )

  // TanStack Charts Definition 2: Segment Average LTV Horizontal Bar Ranking
  const tanstackLtvDef = useMemo(
    () =>
      defineChart({
        margin: { top: 12, right: 24, bottom: 46, left: 116 },
        marks: [
          barX(SEGMENT_LTV_RANKING, {
            x: "ltv",
            y: "segment",
            fill: "#0563E6",
            rx: 5,
          }),
        ],
        scales: {
          x: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: { label: "Avg. LTV (₹)" },
          },
          y: {
            scale: () => scaleBand().padding(0.3),
          },
        },
        svgAnimation: true,
        tooltip: tanstackTooltip,
      }),
    []
  )

  const handleExportCsv = () => {
    const csv = buildInsightsCsv(SEGMENT_LTV_RANKING)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `contacts-insights-${timeframe}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success("Downloaded Contacts Insights CSV report.")
  }

  return (
    <div className="flex h-[calc(100vh-52px)] flex-col overflow-hidden bg-white">
      {/* Sticky Clean Header matching WhatsApp Analytics */}
      <div className="sticky top-0 z-10 shrink-0 border-b border-[#D2D6DB] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold text-[#212121]">
              Contacts Insights
            </h1>
            <p className="text-xs text-[#646464]">
              Audience growth, lifecycle health, and cross-channel engagement
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SegmentedControl
              options={TIMEFRAME_OPTIONS}
              value={timeframe}
              onChange={setTimeframe}
            />

            <Select value={channel} onValueChange={setChannel}>
              <SelectTrigger className="h-9 w-[150px] border-[#D2D6DB] bg-white text-xs font-medium text-[#212121]">
                <SelectValue placeholder="Channel" />
              </SelectTrigger>
              <SelectContent>
                {INSIGHTS_CHANNELS.map((ch) => (
                  <SelectItem key={ch} value={ch} className="text-xs">
                    {ch}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 border-[#0563E6] text-xs font-medium text-[#0563E6] hover:bg-[#F0F6FF] hover:text-[#0563E6] cursor-pointer"
              onClick={handleExportCsv}
            >
              <Download className="size-3.5" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Spacious White Analytics Body */}
      <div className="flex-1 overflow-y-auto bg-white px-4 py-5">
        <div className="space-y-7 pb-6">
          {/* Row 1: 4 Shared KPICards (matching WhatsApp calm visual rhythm) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KPICard
              title="Total Contacts"
              value={kpis.totalContacts.toLocaleString("en-IN")}
              change={kpis.growthPct}
              isPositive={true}
              changeLabel="vs start of period"
            />
            <KPICard
              title="RCS Reachable"
              value={kpis.rcsReachable.toLocaleString("en-IN")}
              change={kpis.rcsReachPct}
              isPositive={true}
              changeLabel="of total audience"
            />
            <KPICard
              title="Avg. Engagement Rate"
              value={kpis.avgEngagement}
              change="+6.4%"
              isPositive={true}
              changeLabel={channel === "All Channels" ? "across channels" : `on ${channel}`}
            />
            <KPICard
              title="Avg. Customer LTV"
              value={`₹${kpis.avgLtv.toLocaleString("en-IN")}`}
              change="+11.8%"
              isPositive={true}
              changeLabel="weighted repeat value"
            />
          </div>

          {/* Row 2: Full-Width Audience Growth & Channel Reachability (shadcn UI Recharts) */}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#212121]">
                Audience Growth &amp; Channel Reachability
              </h2>
              <div className="flex items-center gap-4 text-xs text-[#646464]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#0563E6]" />
                  Total Contacts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#039855]" />
                  {channel === "All Channels" ? "Channel Reachable" : `${channel} Reachable`}
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-[#D2D6DB] bg-white p-5">
              <ChartContainer config={GROWTH_CHART_CONFIG} className="h-[290px] w-full">
                <AreaChart
                  data={growthSeries}
                  margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="contactsTotalFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0563E6" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0563E6" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="contactsReachableFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#039855" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#039855" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAECF0" />
                  <XAxis
                    dataKey="period"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#667085" }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#667085" }}
                    tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                  />
                  <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#0563E6"
                    strokeWidth={2.25}
                    fill="url(#contactsTotalFill)"
                    animationDuration={300}
                  />
                  <Area
                    type="monotone"
                    dataKey="reachable"
                    stroke="#039855"
                    strokeWidth={2.25}
                    fill="url(#contactsReachableFill)"
                    animationDuration={300}
                  />
                </AreaChart>
              </ChartContainer>
            </div>
          </section>

          {/* Row 3: Lifecycle Stage Mix (5 cols) + Acquisition Sources (7 cols) — shadcn UI Recharts */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="lg:col-span-5 flex flex-col">
              <h2 className="mb-3 text-lg font-semibold text-[#212121]">
                Lifecycle Stage Mix
              </h2>
              <div className="flex flex-1 flex-col justify-between rounded-lg border border-[#D2D6DB] bg-white p-5">
                <div className="relative">
                  <ChartContainer config={LIFECYCLE_CHART_CONFIG} className="h-[220px] w-full">
                    <PieChart>
                      <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                      <Pie
                        data={lifecycleData}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={90}
                        paddingAngle={2}
                        strokeWidth={0}
                        animationDuration={300}
                      >
                        {lifecycleData.map((entry) => (
                          <Cell key={entry.id} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-semibold tabular-nums text-[#212121]">
                      {totalLifecycleCount.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[11px] text-[#646464]">Profiles</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#EAECF0] pt-3.5">
                  {lifecycleData.map((stage) => {
                    const share =
                      totalLifecycleCount > 0
                        ? ((stage.count / totalLifecycleCount) * 100).toFixed(1)
                        : "0.0"
                    return (
                      <div
                        key={stage.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-1.5 truncate text-[#475467]">
                          <span
                            className="size-2 rounded-full shrink-0"
                            style={{ backgroundColor: stage.color }}
                          />
                          <span className="truncate">{stage.name}</span>
                        </span>
                        <span className="font-medium tabular-nums text-[#212121]">
                          {share}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 flex flex-col">
              <h2 className="mb-3 text-lg font-semibold text-[#212121]">
                Contact Acquisition Sources
              </h2>
              <div className="flex-1 rounded-lg border border-[#D2D6DB] bg-white p-5">
                <ChartContainer config={ACQUISITION_CHART_CONFIG} className="h-[310px] w-full">
                  <BarChart
                    data={acquisitionData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAECF0" />
                    <XAxis
                      dataKey="source"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#475467" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#667085" }}
                      tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      cursor={{ fill: "#F9FAFB" }}
                    />
                    <Bar
                      dataKey="contacts"
                      fill="#0563E6"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                      animationDuration={300}
                    />
                  </BarChart>
                </ChartContainer>
              </div>
            </section>
          </div>

          {/* Row 4: @tanstack/charts — Channel Engagement Comparison (7 cols) + Segment LTV (5 cols) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="lg:col-span-7 flex flex-col">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#212121]">
                  Channel Read &amp; Engagement Comparison
                </h2>
                <div className="flex items-center gap-3.5 text-xs text-[#646464]">
                  {CHANNEL_LEGEND_ITEMS.filter(
                    (item) => channel === "All Channels" || item.label === channel
                  ).map((item) => (
                    <span key={item.label} className="inline-flex items-center gap-1.5">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex-1 rounded-lg border border-[#D2D6DB] bg-white p-5">
                <div className="w-full overflow-hidden">
                  <TanStackChart
                    definition={tanstackEngagementDef}
                    height={280}
                    ariaLabel="Channel read and engagement comparison across RCS, WhatsApp, and Email"
                  />
                </div>
              </div>
            </section>

            <section className="lg:col-span-5 flex flex-col">
              <h2 className="mb-3 text-lg font-semibold text-[#212121]">
                Segment Lifetime Value (LTV)
              </h2>
              <div className="flex-1 rounded-lg border border-[#D2D6DB] bg-white p-5">
                <div className="w-full overflow-hidden">
                  <TanStackChart
                    definition={tanstackLtvDef}
                    height={280}
                    ariaLabel="Average customer lifetime value by segment"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Row 5: Full-Width High-Impact Audience Segments Table */}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#212121]">
                High-Impact Audience Segments
              </h2>
              <span className="text-xs text-[#646464]">
                Ranked by average lifetime spend and RCS reachability
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border border-[#D2D6DB] bg-white">
              <Table>
                <TableHeader className="bg-[#F9FAFB]">
                  <TableRow className="border-b border-[#EAECF0]">
                    <TableHead className="text-xs font-semibold text-[#475467]">
                      Segment
                    </TableHead>
                    <TableHead className="text-right text-xs font-semibold text-[#475467]">
                      Contacts
                    </TableHead>
                    <TableHead className="text-right text-xs font-semibold text-[#475467]">
                      Avg. LTV
                    </TableHead>
                    <TableHead className="text-right text-xs font-semibold text-[#475467]">
                      Repeat Rate
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#475467]">
                      RCS Opt-In
                    </TableHead>
                    <TableHead className="text-right text-xs font-semibold text-[#475467]">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SEGMENT_LTV_RANKING.map((row) => (
                    <TableRow
                      key={row.segment}
                      className="border-b border-[#EAECF0] last:border-b-0"
                    >
                      <TableCell className="font-medium text-[#212121]">
                        {row.segment}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-[#475467]">
                        {row.contacts.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums text-[#212121]">
                        ₹{row.ltv.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-[#039855] font-medium">
                        {row.repeatRate}%
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-[#EAECF0]">
                            <div
                              className="h-full rounded-full bg-[#0563E6]"
                              style={{ width: `${row.rcsOptIn}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium tabular-nums text-[#344054]">
                            {row.rcsOptIn}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 border-[#0563E6] text-xs font-medium text-[#0563E6] hover:bg-[#F0F6FF] hover:text-[#0563E6] cursor-pointer"
                          onClick={() => navigate("/rcs-campaign/create-one-time")}
                        >
                          Launch RCS
                          <ArrowUpRight className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
