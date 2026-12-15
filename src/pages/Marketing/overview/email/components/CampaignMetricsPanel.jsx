import { useMemo } from "react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const MetricItem = ({ label, value, suffix, trendData = [] }) => {
  const chartData = useMemo(() => trendData.map((val, i) => ({ index: i, value: val })), [trendData]);

  return (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className="text-sm text-[#646464] mb-1">{label}</div>
        <div className="text-lg font-semibold text-black">
          {value?.toLocaleString() || "0"}
          {suffix && <span className="ml-1.5 text-xs font-medium text-[#646464]">({suffix})</span>}
        </div>
      </div>
      {trendData.length > 0 && (
        <div className="w-20 h-8">
          <ChartContainer config={{ value: { label, color: "#3B82F6" } }} className="h-full w-full">
            <AreaChart data={chartData}>
              <Area
                type="monotone"
                dataKey="value"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.2}
                strokeWidth={1.5}
              />
            </AreaChart>
          </ChartContainer>
        </div>
      )}
    </div>
  );
};

// Derived on the fly so SES campaigns feeding real counts still render rates.
const pct = (part, whole) => (whole > 0 ? `${((part / whole) * 100).toFixed(1)}%` : "—");

// Health rates worth watching on any send, in escalation order.
const HEALTH = [
  { key: "bounceRate", label: "Bounce Rate", color: "#EF4444" },
  { key: "complaintRate", label: "Complaint Rate", color: "#DC2626" },
  { key: "unsubscribeRate", label: "Unsubscribe Rate", color: "#F59E0B" },
  { key: "deliveryRate", label: "Delivery Rate", color: "#22C55E" },
];

// All four funnel stages plotted as lines so drop-off is visible per day.
const CampaignMetricsPanel = ({ metrics, sentVsClickData, chartReady = false, trendData }) => {
  const chartData = useMemo(() => {
    if (!sentVsClickData?.dates) return [];
    return sentVsClickData.dates.map((date, i) => ({
      date,
      Sent: sentVsClickData.sent[i],
      Delivered: sentVsClickData.delivered?.[i] ?? trendData?.delivered?.[i],
      Opened: sentVsClickData.opened?.[i] ?? trendData?.read?.[i],
      Click: sentVsClickData.clicks[i],
    }));
  }, [sentVsClickData, trendData]);

  const healthRates = useMemo(
    () => ({
      deliveryRate: pct(metrics?.delivered, metrics?.emailsSent),
      bounceRate: pct(metrics?.bounces, metrics?.delivered),
      complaintRate: pct(metrics?.complaints, metrics?.delivered),
      unsubscribeRate: pct(metrics?.unsubscribed, metrics?.delivered),
    }),
    [metrics]
  );

  const chartConfig = {
    Sent: { label: "Sent", color: "#3B82F6" },
    Delivered: { label: "Delivered", color: "#22C55E" },
    Opened: { label: "Opened", color: "#8B5CF6" },
    Click: { label: "Click", color: "#F59E0B" },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Engagement funnel */}
      <div className="space-y-4 col-span-1 shadow-[0px_1.5px_3px_0.2px_#00000014] bg-white rounded-lg p-4">
        <MetricItem
          label="Emails Sent"
          value={metrics?.emailsSent}
          trendData={trendData?.sent || []}
        />
        <MetricItem
          label="Delivered"
          value={metrics?.delivered}
          suffix={healthRates.deliveryRate}
          trendData={trendData?.delivered || []}
        />
        <MetricItem
          label="Opened"
          value={metrics?.opened}
          suffix={pct(metrics?.opened, metrics?.delivered)}
          trendData={trendData?.read || []}
        />
        <MetricItem
          label="Clicked"
          value={metrics?.clicks}
          suffix={pct(metrics?.clicks, metrics?.delivered)}
          trendData={trendData?.clicks || []}
        />
      </div>

      {/* Sent vs Click trend + deliverability health */}
      <div className="col-span-2 shadow-[0px_1.5px_3px_0.2px_#00000014] bg-white rounded-lg p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {HEALTH.map(({ key, label, color }) => (
            <div key={key} className="rounded-md border p-3">
              <div className="text-xs text-[#646464] mb-1">{label}</div>
              <div className="text-base font-semibold" style={{ color }}>
                {healthRates[key]}
              </div>
            </div>
          ))}
        </div>

        {chartReady && chartData.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[220px] w-full">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="Sent" stroke="var(--color-Sent)" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Delivered" stroke="var(--color-Delivered)" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Opened" stroke="var(--color-Opened)" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Click" stroke="var(--color-Click)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-[220px]">
            <div className="text-sm text-[#646464]">
              {!chartReady ? "Loading chart..." : "No chart data available"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignMetricsPanel;
