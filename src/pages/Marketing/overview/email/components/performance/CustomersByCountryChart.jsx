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
import { SegmentedControl } from "@/components/custom/SegmentedControl";
import CustomTooltip from "@/components/custom/CustomTooltip";
import { customersByCountryData } from "../../shared/emailDashboardData";

// Gradient by volume so the ranking reads before the numbers do.
const COLORS = ["#1D4ED8", "#2563EB", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE"];

const CustomersByCountryChart = () => {
  const [selectedMetric, setSelectedMetric] = useState("Opens");

  const metricOptions = [
    { label: "Opens", value: "Opens" },
    { label: "Share", value: "Share" },
  ];

  const chartData = useMemo(
    () =>
      customersByCountryData.map((row) => ({
        name: row.country,
        value: selectedMetric === "Opens" ? row.opens : row.share,
      })),
    [selectedMetric]
  );

  return (
    <>
      {/* ---------- HEADER ---------- */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Email Customers by Country</h3>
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
              <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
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
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
};

export default CustomersByCountryChart;
