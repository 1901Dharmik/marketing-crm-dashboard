import { SegmentedControl } from "@/components/custom/SegmentedControl";
import CustomTooltip from "@/components/custom/CustomTooltip";
import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from "recharts";
import { topCampaignsData } from "@/constants/campaignperformace/sampleDashboardData";

const COLORS = ["#3B82F6"];

const TopCampaignsChart = () => {
  const [selectedMetric, setSelectedMetric] = useState("Read Rate");

  const metricOptions = [
    { label: "Read Rate", value: "Read Rate" },
    { label: "Click Count", value: "Click Count" },
  ];

  const chartData = useMemo(() => topCampaignsData.map((campaign) => ({ name: campaign.name, value: selectedMetric === "Read Rate" ? campaign.readRate : campaign.clickCount })), [selectedMetric]);

  return (
    <>
      {/* ---------- HEADER ---------- */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          Top Campaigns by Engagement
        </h3>
        <SegmentedControl
          options={metricOptions}
          value={selectedMetric}
          onChange={setSelectedMetric}
        />
      </div>

      {/* ---------- CHART CARD ---------- */}
      <div className="bg-white rounded-lg border border-[#D2D6DB] p-4">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ left: 40, right: 24 }}
              barCategoryGap="20%"
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis
                type="number"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 12 }}
                width={140}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />

              <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={20}>
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
};

export default TopCampaignsChart;
