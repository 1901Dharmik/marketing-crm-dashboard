import { Fragment, useMemo, useState } from "react"
import { ArrowDown, Play } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"
import KPICard from "@/components/custom/KPICard"
import CustomTooltip from "@/components/custom/CustomTooltip"
import { SegmentedControl } from "@/components/custom/SegmentedControl"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  RCS_FUNNEL_DATA,
  RCS_PERFORMANCE_KPIS,
  RCS_TIMELINE_DATA,
  RCS_TOP_CAMPAIGNS,
} from "../../../Campaigns/rcs/shared/rcsData"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const HOURS = Array.from({ length: 24 }, (_, h) => h)

const TIMELINE_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Sent", value: "Sent" },
  { label: "Read", value: "Read" },
  { label: "Clicked", value: "Clicked" },
]

const TOP_CAMPAIGN_OPTIONS = [
  { label: "Read Rate", value: "readRate" },
  { label: "Click Count", value: "clickCount" },
]

const HEATMAP_OPTIONS = [
  { label: "Overall", value: "overall" },
  { label: "Read", value: "read" },
  { label: "Clicked", value: "clicked" },
]

function buildEngagementHeatmap(mode) {
  const modeOffset = mode === "read" ? 8 : mode === "clicked" ? -6 : 0
  return DAYS.map((day, dayIdx) => {
    const isWeekend = dayIdx === 0 || dayIdx === 5 || dayIdx === 6
    const cells = HOURS.map((hour) => {
      const lunchPeak = hour >= 11 && hour <= 14 ? 32 : 0
      const eveningPeak = hour >= 18 && hour <= 21 ? 46 : 0
      const morningWarm = hour >= 9 && hour <= 10 ? 18 : 0
      const lateNight = hour < 7 || hour > 22 ? -24 : 0
      const weekendBoost = isWeekend && hour >= 12 && hour <= 21 ? 16 : 0
      const wave = ((dayIdx * 7 + hour * 11) % 15) - 4
      const raw = 34 + lunchPeak + eveningPeak + morningWarm + lateNight + weekendBoost + wave + modeOffset
      const score = Math.max(4, Math.min(98, Math.round(raw)))
      return { day, hour, score }
    })
    return { day, cells }
  })
}

function getHeatmapCellColor(score) {
  if (score >= 82) return "bg-[#0563E6]"
  if (score >= 66) return "bg-[#3A84EC]"
  if (score >= 48) return "bg-[#7BB1F7]"
  if (score >= 28) return "bg-[#C7DFFE]"
  return "bg-[#EEF4FF]"
}

function formatHourRange(hour) {
  const formatSingle = (h) => {
    const normalized = h % 24
    const suffix = normalized >= 12 ? "PM" : "AM"
    const hr12 = normalized % 12 === 0 ? 12 : normalized % 12
    return `${hr12} ${suffix}`
  }
  return `${formatSingle(hour)} – ${formatSingle(hour + 1)}`
}

export default function RcsOverview() {
  const [timelineFilter, setTimelineFilter] = useState("all")
  const [topMetric, setTopMetric] = useState("readRate")
  const [heatmapMode, setHeatmapMode] = useState("overall")

  const funnelStages = useMemo(() => {
    const base = RCS_FUNNEL_DATA[0]?.value || 1
    return RCS_FUNNEL_DATA.map((stage, idx) => {
      const prev = idx > 0 ? RCS_FUNNEL_DATA[idx - 1].value : null
      const dropOffPct =
        prev && prev > 0 ? (((prev - stage.value) / prev) * 100).toFixed(1) : null
      const shareOfSent = ((stage.value / base) * 100).toFixed(1)
      return {
        ...stage,
        dropOffPct,
        shareOfSent,
      }
    })
  }, [])

  const topCampaignsSorted = useMemo(() => {
    return [...RCS_TOP_CAMPAIGNS].sort((a, b) => b[topMetric] - a[topMetric])
  }, [topMetric])

  const heatmapRows = useMemo(
    () => buildEngagementHeatmap(heatmapMode),
    [heatmapMode]
  )

  return (
    <div className="space-y-7 pb-6">
      {/* Row 1: 5 Shared KPI Cards matching WhatsApp Overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {RCS_PERFORMANCE_KPIS.map((kpi) => (
          <KPICard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            change={kpi.change}
            isPositive={kpi.isPositive}
            changeLabel={kpi.changeLabel}
          />
        ))}
      </div>

      {/* Row 2: Conversion Funnel (Full-Width, WhatsApp Pattern) */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-[#212121]">
          Conversion Funnel
        </h2>
        <div className="rounded-lg border border-[#D2D6DB] bg-white p-5">
          {/* Funnel Stage Header Strip with Dashed Connectors & Red Drop-off Pills */}
          <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {funnelStages.map((stage, idx) => (
              <div key={stage.name} className="relative flex items-center">
                <div className="flex-1 rounded-lg border border-[#EAECF0] bg-[#FCFCFD] px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="text-xs font-medium text-[#646464]">
                      {stage.name}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-xl font-semibold tabular-nums text-[#212121]">
                      {stage.value.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs tabular-nums text-[#646464]">
                      ({stage.shareOfSent}%)
                    </span>
                  </div>
                </div>

                {idx < funnelStages.length - 1 && (
                  <div className="hidden md:flex flex-col items-center justify-center px-1.5 shrink-0">
                    <span className="mb-1 inline-flex items-center gap-0.5 rounded-full bg-[#FEF3F2] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#D92D20]">
                      <ArrowDown className="size-2.5" />
                      {funnelStages[idx + 1].dropOffPct}%
                    </span>
                    <div className="flex items-center">
                      <span className="w-4 border-t border-dashed border-[#9DA4AE]" />
                      <Play className="size-2.5 fill-[#9DA4AE] text-[#9DA4AE]" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Vertical Funnel BarChart */}
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funnelStages}
                margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EAECF0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#475467" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#667085" }}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                />
                <RechartsTooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "#F9FAFB" }}
                />
                <Bar
                  dataKey="value"
                  name="Messages"
                  barSize={64}
                  radius={[6, 6, 0, 0]}
                  animationDuration={300}
                >
                  {funnelStages.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 3: Performance Over Time (Full-Width, WhatsApp Pattern) */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#212121]">
            Performance Over Time
          </h2>
          <SegmentedControl
            options={TIMELINE_OPTIONS}
            value={timelineFilter}
            onChange={setTimelineFilter}
          />
        </div>
        <div className="rounded-lg border border-[#D2D6DB] bg-white p-5">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={RCS_TIMELINE_DATA}
                margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EAECF0"
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#667085" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#667085" }}
                />
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                {(timelineFilter === "all" || timelineFilter === "Sent") && (
                  <Line
                    type="monotone"
                    dataKey="Sent"
                    stroke="#0563E6"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#0563E6", stroke: "#ffffff", strokeWidth: 1.5 }}
                    activeDot={{ r: 5 }}
                    animationDuration={300}
                  />
                )}
                {(timelineFilter === "all" || timelineFilter === "Read") && (
                  <Line
                    type="monotone"
                    dataKey="Read"
                    stroke="#039855"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#039855", stroke: "#ffffff", strokeWidth: 1.5 }}
                    activeDot={{ r: 5 }}
                    animationDuration={300}
                  />
                )}
                {(timelineFilter === "all" || timelineFilter === "Clicked") && (
                  <Line
                    type="monotone"
                    dataKey="Clicked"
                    stroke="#D9A541"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#D9A541", stroke: "#ffffff", strokeWidth: 1.5 }}
                    activeDot={{ r: 5 }}
                    animationDuration={300}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 4: Top Campaigns by Engagement (Full-Width, WhatsApp Pattern) */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#212121]">
            Top Campaigns by Engagement
          </h2>
          <SegmentedControl
            options={TOP_CAMPAIGN_OPTIONS}
            value={topMetric}
            onChange={setTopMetric}
          />
        </div>
        <div className="rounded-lg border border-[#D2D6DB] bg-white p-5">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topCampaignsSorted}
                layout="vertical"
                margin={{ top: 4, right: 28, left: 16, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#EAECF0"
                />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#667085" }}
                  unit={topMetric === "readRate" ? "%" : ""}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={185}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#344054" }}
                />
                <RechartsTooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "#F9FAFB" }}
                />
                <Bar
                  dataKey={topMetric}
                  name={topMetric === "readRate" ? "Read Rate (%)" : "Action Clicks"}
                  fill="#0563E6"
                  maxBarSize={20}
                  radius={[0, 6, 6, 0]}
                  animationDuration={300}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 5: Best Time to Engage Customers (7x24 Heatmap, WhatsApp Pattern) */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#212121]">
            Best Time to Engage Customers
          </h2>
          <SegmentedControl
            options={HEATMAP_OPTIONS}
            value={heatmapMode}
            onChange={setHeatmapMode}
          />
        </div>
        <div className="rounded-lg border border-[#D2D6DB] bg-white p-5">
          <TooltipProvider delayDuration={80}>
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                {/* Hour Column Headers */}
                <div className="mb-1.5 grid grid-cols-[48px_repeat(24,minmax(0,1fr))] gap-1">
                  <div />
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="text-center text-[11px] tabular-nums text-[#667085]"
                    >
                      {hour % 2 === 0 ? hour : ""}
                    </div>
                  ))}
                </div>

                {/* 7 Day Rows */}
                <div className="space-y-1">
                  {heatmapRows.map((row) => (
                    <div
                      key={row.day}
                      className="grid grid-cols-[48px_repeat(24,minmax(0,1fr))] items-center gap-1"
                    >
                      <span className="pr-2 text-right text-xs font-medium text-[#475467]">
                        {row.day}
                      </span>
                      {row.cells.map((cell) => (
                        <Fragment key={`${row.day}-${cell.hour}`}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                aria-label={`${cell.day} ${formatHourRange(cell.hour)}: ${cell.score}% engagement`}
                                className={`aspect-square w-full rounded-[4px] transition-transform hover:scale-110 hover:ring-2 hover:ring-[#0563E6]/40 cursor-pointer ${getHeatmapCellColor(cell.score)}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent className="text-xs">
                              <p className="font-semibold">
                                {cell.day}, {formatHourRange(cell.hour)}
                              </p>
                              <p className="text-muted-foreground">
                                {heatmapMode === "clicked"
                                  ? "Click propensity"
                                  : heatmapMode === "read"
                                    ? "Read velocity"
                                    : "Engagement score"}
                                : <span className="font-semibold text-foreground">{cell.score}%</span>
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </Fragment>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TooltipProvider>

          {/* Centered 5-Bucket Legend */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#646464]">
            <span>Low engagement</span>
            <div className="flex items-center gap-1.5">
              <span className="size-3.5 rounded-[3px] bg-[#EEF4FF] border border-[#D2D6DB]" />
              <span className="size-3.5 rounded-[3px] bg-[#C7DFFE]" />
              <span className="size-3.5 rounded-[3px] bg-[#7BB1F7]" />
              <span className="size-3.5 rounded-[3px] bg-[#3A84EC]" />
              <span className="size-3.5 rounded-[3px] bg-[#0563E6]" />
            </div>
            <span>High engagement</span>
          </div>
        </div>
      </section>
    </div>
  )
}
