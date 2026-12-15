import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { SegmentedControl } from "@/components/custom/SegmentedControl";
import CustomTooltip from "@/components/custom/CustomTooltip";
import { performanceOverTimeData } from "../../shared/emailDashboardData";

const COLORS = {
  Sent: "#3B82F6",
  Delivered: "#22C55E",
  Opened: "#F59E0B",
  Clicked: "#8B5CF6",
};

const dates = ["1 Jan", "2 Jan", "3 Jan", "4 Jan", "5 Jan", "6 Jan", "7 Jan", "8 Jan", "9 Jan", "10 Jan", "11 Jan", "12 Jan", "13 Jan", "14 Jan", "15 Jan"];

const PerformanceOverTimeChart = () => {
  const [selectedFilter, setSelectedFilter] = useState("All");

  const filterOptions = [
    { label: "All", value: "All" },
    { label: "Sent", value: "Sent" },
    { label: "Delivered", value: "Delivered" },
    { label: "Opened", value: "Opened" },
    { label: "Clicked", value: "Clicked" },
  ];

  const chartData = useMemo(
    () =>
      dates.map((date, i) => ({
        month: date,
        Sent: performanceOverTimeData[0].data[i],
        Delivered: performanceOverTimeData[1].data[i],
        Opened: performanceOverTimeData[2].data[i],
        Clicked: performanceOverTimeData[3].data[i],
      })),
    []
  );

  const visibleLines = useMemo(() => {
    if (selectedFilter === "All") return ["Sent", "Delivered", "Opened", "Clicked"];
    return [selectedFilter];
  }, [selectedFilter]);

  return (
    <>
      {/* ---------- HEADER ---------- */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Performance Over Time</h3>
        <SegmentedControl
          options={filterOptions}
          value={selectedFilter}
          onChange={setSelectedFilter}
        />
      </div>

      {/* ---------- CHART CARD ---------- */}
      <div className="bg-white rounded-lg border border-[#D2D6DB] p-4">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />

              {visibleLines.map((key) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={COLORS[key]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
};

export default PerformanceOverTimeChart;
