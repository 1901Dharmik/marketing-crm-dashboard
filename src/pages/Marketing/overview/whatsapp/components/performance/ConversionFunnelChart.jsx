import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ArrowDown, Play } from "lucide-react";

/* ---------- STATIC DATA ---------- */
const funnelData = [
  { name: "Impressions", value: 120000, color: "#3B82F6" },
  { name: "Clicks", value: 42000, color: "#22C55E" },
  { name: "Leads", value: 13500, color: "#F59E0B" },
  { name: "Sales", value: 4200, color: "#EF4444" },
];

const ConversionFunnelChartSmall = () => {
  const drops = useMemo(() => {
    return funnelData.slice(0, -1).map((_, i) => {
      const current = funnelData[i].value;
      const next = funnelData[i + 1].value;
      return current > 0
        ? Math.max(0, Math.round(((current - next) / current) * 100))
        : 0;
    });
  }, []);

  return (
    <>
       <h3 className="text-lg font-semibold text-[#212121] mb-3">
        Conversion Funnel
      </h3>
    <div className="bg-white rounded-lg border border-[#D2D6DB] p-4">

      {/* ---------- MINI FUNNEL HEADER ---------- */}
      <div className="flex items-center justify-between mb-4">
        {funnelData.map((stage, index) => (
          <React.Fragment key={stage.name}>
            <div className="flex flex-col items-center flex-1">
              <span className="text-[11px] text-gray-500">
                {stage.name}
              </span>
              <span className="text-sm font-semibold">
                {stage.value.toLocaleString("en-IN")}
              </span>
            </div>

            {index < funnelData.length - 1 && (
              <div className="flex flex-col items-center mx-1">
                <div className="flex items-center">
                  <div className="w-12 border-t border-dashed border-gray-400" />
                  <Play className="w-3 h-3 fill-gray-400 text-gray-400" />
                </div>
                <div className="flex items-center mt-1 px-2 py-0.5 rounded-full text-[10px] bg-red-50 text-red-600">
                  <ArrowDown size={10} className="mr-0.5" />
                  {drops[index]}%
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* ---------- CORRECT SINGLE-COLUMN BAR CHART ---------- */}
      <div className="h-50">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={funnelData}>
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8 }}
            />

            {/* ONE BAR ONLY */}
            <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={60}>
              {funnelData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
    </>
  );
};

export default ConversionFunnelChartSmall;
