import { SegmentedControl } from "@/components/custom/SegmentedControl";
import { useState, useMemo } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { bestTimeToEngageData } from "../../shared/emailDashboardData";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const HEATMAP_COLORS = ["#E5F0FF", "#BFDBFE", "#93C5FD", "#60A5FA", "#3B82F6"];

const BUCKETS = [
  { from: 0, to: 5000 },
  { from: 5001, to: 10000 },
  { from: 10001, to: 15000 },
  { from: 15001, to: 20000 },
  { from: 20001 },
];

const getColor = (value) => {
  const index = BUCKETS.findIndex(
    (b) => value >= b.from && (b.to ? value <= b.to : true)
  );
  return HEATMAP_COLORS[index] || HEATMAP_COLORS[0];
};

const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-2">
    <span className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
    <span className="text-xs text-gray-600">{label}</span>
  </div>
);

const BestTimeToEngageChart = () => {
  const [selectedMetric, setSelectedMetric] = useState("Overall");

  const metricOptions = [
    { label: "Overall", value: "Overall" },
    { label: "Opened", value: "Opened" },
    { label: "Clicked", value: "Clicked" },
  ];

  const heatmapGrid = useMemo(() => {
    const data = bestTimeToEngageData[selectedMetric.toLowerCase()];
    const grid = {};

    data.forEach((d) => {
      if (!grid[d.day]) grid[d.day] = {};
      grid[d.day][d.hour] = d.value;
    });

    return grid;
  }, [selectedMetric]);

  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Best Time to Engage Customers</h3>
        <SegmentedControl
          options={metricOptions}
          value={selectedMetric}
          onChange={setSelectedMetric}
        />
      </div>

      <div className="bg-white rounded-lg border border-[#D2D6DB] p-4">
        <div className="w-full">
          <div className="grid gap-1 w-full" style={{ gridTemplateColumns: "60px repeat(24, 1fr)" }}>
            {/* Header row */}
            <div></div>
            {HOURS.map((hour) => (
              <div key={hour} className="text-xs text-center text-gray-500 p-1">
                {hour}
              </div>
            ))}

            {/* Data rows */}
            <TooltipProvider>
              {DAYS.map((day, dayIndex) => (
                <>
                  <div
                    key={`${day}-label`}
                    className="text-xs text-gray-500 p-1 text-right pr-2 flex items-center justify-end"
                  >
                    {day}
                  </div>
                  {HOURS.map((hour) => {
                    const value = heatmapGrid[dayIndex]?.[hour] || 0;
                    return (
                      <Tooltip key={`${dayIndex}-${hour}`}>
                        <TooltipTrigger asChild>
                          <div
                            className="aspect-square rounded cursor-pointer hover:opacity-80 transition-opacity"
                            style={{ backgroundColor: getColor(value) }}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-xs">
                            <div>
                              {day} {hour}:00
                            </div>
                            <div className="text-muted-foreground">{value} recipients</div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </>
              ))}
            </TooltipProvider>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 px-4 pt-4 border-t border-gray-100 mt-4">
          <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
            Recipient counts:
          </span>
          {BUCKETS.map((b, i) => (
            <LegendItem
              key={i}
              color={HEATMAP_COLORS[i]}
              label={b.to ? `${b.from}–${b.to}` : `${b.from}+`}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default BestTimeToEngageChart;
