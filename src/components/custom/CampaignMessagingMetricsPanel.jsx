import { useMemo } from "react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const MetricItem = ({ label, value, showChart = true, formatValue = (val) => val, trendData = [] }) => {
  const chartData = useMemo(() => trendData.map((val, i) => ({ index: i, value: val })), [trendData]);

  const chartConfig = {
    value: { label, color: "#3B82F6" }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className="text-sm text-[#646464] mb-1">{label}</div>
        <div className="text-lg font-semibold text-black">{formatValue(value)}</div>
      </div>
      {showChart && trendData.length > 0 && (
        <div className="w-20 h-8">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <AreaChart data={chartData}>
              <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={1.5} />
            </AreaChart>
          </ChartContainer>
        </div>
      )}
    </div>
  );
};

const CampaignMessagingMetricsPanel = ({
  metrics,
  sentVsReadData,
  chartReady = false,
  trendData,
}) => {
  const sentReadChartData = useMemo(() => {
    if (!sentVsReadData?.dates) return [];
    return sentVsReadData.dates.map((date, i) => ({
      date,
      Sent: sentVsReadData.sent[i],
      Read: sentVsReadData.read[i],
    }));
  }, [sentVsReadData]);

  const sentReadChartConfig = {
    Sent: { label: "Sent", color: "#3B82F6" },
    Read: { label: "Read", color: "#22C55E" },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Metrics Panel */}
      <div className="space-y-4 col-span-1 shadow-[0px_1.5px_3px_0.2px_#00000014] bg-white rounded-lg p-4">
        <MetricItem
          label="Messages Sent"
          value={metrics?.messagesSent}
          formatValue={(val) => val?.toLocaleString() || "0"}
          trendData={trendData?.messagesSent || []}
        />
        <MetricItem
          label="Delivered"
          value={metrics?.delivered}
          formatValue={(val) => val?.toLocaleString() || "0"}
          trendData={trendData?.delivered || []}
        />
        <MetricItem
          label="Read"
          value={metrics?.read}
          formatValue={(val) => val?.toLocaleString() || "0"}
          trendData={trendData?.read || []}
        />
        <MetricItem
          label="Clicks"
          value={metrics?.clicks}
          formatValue={(val) => val?.toLocaleString() || "0"}
          trendData={trendData?.clicks || []}
        />
      </div>

      {/* Sent vs Read Statistics Chart */}
      {sentVsReadData && (
        <div className="col-span-2 shadow-[0px_1.5px_3px_0.2px_#00000014] bg-white rounded-lg p-4">
          {chartReady && sentReadChartData.length > 0 ? (
            <ChartContainer config={sentReadChartConfig} className="h-[250px] w-full">
              <LineChart data={sentReadChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="Sent" stroke="var(--color-Sent)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Read" stroke="var(--color-Read)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ChartContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px]">
              <div className="text-sm text-[#646464]">
                {!chartReady ? "Loading chart..." : "No chart data available"}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CampaignMessagingMetricsPanel;
