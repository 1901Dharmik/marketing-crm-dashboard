import { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentedControl } from "@/components/custom/SegmentedControl";
import CustomTooltip from "@/components/custom/CustomTooltip";
import { campaignDetailsPerformanceData, campaignDetailsDates } from "@/constants/campaignperformace/sampleDashboardData";

const COLORS = {
  Sent: "#3B82F6",
  Read: "#22C55E",
  Clicked: "#F59E0B",
};

const CampaignDetailsPerformanceChart = () => {
  const [selectedFilter, setSelectedFilter] = useState("All");

  const filterOptions = [
    { label: "All", value: "All" },
    { label: "Sent", value: "Sent" },
    { label: "Read", value: "Read" },
    { label: "Clicked", value: "Clicked" },
  ];

  const chartData = useMemo(() => campaignDetailsDates.map((date, i) => ({
    date,
    Sent: campaignDetailsPerformanceData.sent[i],
    Read: campaignDetailsPerformanceData.read[i],
    Clicked: campaignDetailsPerformanceData.clicked[i],
  })), []);

  const visibleLines = useMemo(() => {
    if (selectedFilter === "All") return ["Sent", "Read", "Clicked"];
    return [selectedFilter];
  }, [selectedFilter]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Performance Over Time</CardTitle>
          <SegmentedControl
            options={filterOptions}
            value={selectedFilter}
            onChange={setSelectedFilter}
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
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
      </CardContent>
    </Card>
  );
};

export default CampaignDetailsPerformanceChart;
