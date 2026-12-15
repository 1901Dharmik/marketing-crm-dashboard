import { useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import KPICard from "@/components/custom/KPICard"
import { SegmentedControl } from "@/components/custom/SegmentedControl"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  RCS_FUNNEL_DATA,
  RCS_PERFORMANCE_KPIS,
  RCS_TIMELINE_DATA,
  RCS_TOP_CAMPAIGNS,
} from "../../../Campaigns/rcs/shared/rcsData"

const TIMELINE_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Sent", value: "Sent" },
  { label: "Read", value: "Read" },
  { label: "Clicked", value: "Clicked" },
]

const TOP_METRIC_OPTIONS = [
  { label: "Read Rate (%)", value: "readRate" },
  { label: "Action Clicks", value: "clickCount" },
]

const ENGAGEMENT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const ENGAGEMENT_SLOTS = ["9 AM", "12 PM", "3 PM", "6 PM", "9 PM"]
const ENGAGEMENT_MATRIX = [
  [42, 65, 58, 72, 61],
  [48, 70, 60, 79, 64],
  [52, 74, 62, 83, 68],
  [56, 78, 66, 86, 74],
  [64, 84, 72, 92, 82],
  [70, 88, 78, 95, 86],
  [66, 82, 74, 89, 78],
]

const getHeatCellClass = (val) => {
  if (val >= 85) return "bg-primary text-primary-foreground"
  if (val >= 72) return "bg-primary/75 text-white"
  if (val >= 60) return "bg-primary/40 text-foreground"
  return "bg-primary-light text-foreground"
}

export default function RcsOverview() {
  const [timelineMetric, setTimelineMetric] = useState("all")
  const [topMetric, setTopMetric] = useState("readRate")

  const maxFunnel = RCS_FUNNEL_DATA[0]?.value || 1

  return (
    <div className="space-y-4">
      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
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

      {/* Funnel + Performance Over Time */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* RCS Conversion Funnel */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">
              RCS Conversion Funnel
            </CardTitle>
            <p className="text-xs text-neutral-content">
              End-to-end delivery, rich card read rate, and suggested action taps
            </p>
          </CardHeader>
          <CardContent className="space-y-3.5 pt-2">
            {RCS_FUNNEL_DATA.map((stage, idx) => {
              const pctOfTop = Math.round((stage.value / maxFunnel) * 100)
              const prev = idx > 0 ? RCS_FUNNEL_DATA[idx - 1].value : null
              const stepConversion = prev ? ((stage.value / prev) * 100).toFixed(1) : "100.0"

              return (
                <div key={stage.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">{stage.name}</span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-semibold text-foreground">
                        {stage.value.toLocaleString("en-IN")}
                      </span>
                      <span className="text-neutral-content">({stepConversion}%)</span>
                    </div>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-neutral-background">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pctOfTop}%`,
                        backgroundColor: stage.color,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Performance Over Time */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-sm font-semibold text-foreground">
                Performance Over Time
              </CardTitle>
              <p className="text-xs text-neutral-content">
                Daily RCS sends, reads, and action button clicks
              </p>
            </div>
            <SegmentedControl
              options={TIMELINE_OPTIONS}
              value={timelineMetric}
              onChange={setTimelineMetric}
            />
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={RCS_TIMELINE_DATA}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#646464" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#646464" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #D2D6DB",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  {(timelineMetric === "all" || timelineMetric === "Sent") && (
                    <Line
                      type="monotone"
                      dataKey="Sent"
                      stroke="#0563E6"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  )}
                  {(timelineMetric === "all" || timelineMetric === "Read") && (
                    <Line
                      type="monotone"
                      dataKey="Read"
                      stroke="#039855"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  )}
                  {(timelineMetric === "all" || timelineMetric === "Clicked") && (
                    <Line
                      type="monotone"
                      dataKey="Clicked"
                      stroke="#D9A541"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top RCS Campaigns + Best Time to Engage */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-sm font-semibold text-foreground">
                Top RCS Campaigns
              </CardTitle>
              <p className="text-xs text-neutral-content">
                Highest-performing verified rich cards &amp; carousels
              </p>
            </div>
            <SegmentedControl
              options={TOP_METRIC_OPTIONS}
              value={topMetric}
              onChange={setTopMetric}
            />
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={RCS_TOP_CAMPAIGNS}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#646464" }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={160}
                    tick={{ fontSize: 11, fill: "#181D27" }}
                  />
                  <Tooltip
                    formatter={(value) =>
                      topMetric === "readRate"
                        ? [`${value}%`, "Read Rate"]
                        : [Number(value).toLocaleString("en-IN"), "Action Clicks"]
                    }
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #D2D6DB",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey={topMetric}
                    radius={[0, 6, 6, 0]}
                    barSize={20}
                  >
                    {RCS_TOP_CAMPAIGNS.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={idx === 0 ? "#0563E6" : idx === 1 ? "#3A84EC" : "#6FA5F2"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Best Time to Engage Heatmap */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">
              Best Time to Engage (RCS)
            </CardTitle>
            <p className="text-xs text-neutral-content">
              Peak rich-card read rates by day and hour window
            </p>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="overflow-x-auto">
              <div className="min-w-[300px] space-y-1.5">
                <div className="grid grid-cols-[44px_repeat(5,1fr)] gap-1.5 text-center text-[11px] font-medium text-neutral-content">
                  <span />
                  {ENGAGEMENT_SLOTS.map((slot) => (
                    <span key={slot}>{slot}</span>
                  ))}
                </div>
                {ENGAGEMENT_DAYS.map((day, dIdx) => (
                  <div
                    key={day}
                    className="grid grid-cols-[44px_repeat(5,1fr)] items-center gap-1.5"
                  >
                    <span className="text-xs font-medium text-neutral-content">{day}</span>
                    {ENGAGEMENT_MATRIX[dIdx].map((score, sIdx) => (
                      <div
                        key={`${day}-${sIdx}`}
                        title={`${day} ${ENGAGEMENT_SLOTS[sIdx]}: ${score}% read rate`}
                        className={`flex h-8 items-center justify-center rounded-md text-[11px] font-semibold tabular-nums ${getHeatCellClass(
                          score
                        )}`}
                      >
                        {score}%
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
