import React, { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from "recharts";
import { ArrowDown, Play } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CustomTooltip from "@/components/custom/CustomTooltip";
import { campaignDetailsFunnelData } from "@/constants/campaignperformace/sampleDashboardData";

const CampaignDetailsConversionFunnel = () => {
  const funnelChartData = useMemo(() => campaignDetailsFunnelData.map((item, i) => ({
    ...item,
    color: ["#3B82F6", "#22C55E", "#F59E0B", "#EF4444"][i],
  })), []);

  const drops = useMemo(() => {
    return funnelChartData.slice(0, -1).map((_, i) => {
      const current = funnelChartData[i].value;
      const next = funnelChartData[i + 1].value;
      return current > 0 ? Math.max(0, Math.round(((current - next) / current) * 100)) : 0;
    });
  }, [funnelChartData]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Conversion Funnel</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          {funnelChartData.map((stage, index) => (
            <React.Fragment key={stage.name}>
              <div className="flex flex-col items-center flex-1">
                <span className="text-[11px] text-gray-500">{stage.name}</span>
                <span className="text-sm font-semibold">{stage.value.toLocaleString("en-IN")}</span>
              </div>
              {index < funnelChartData.length - 1 && (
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
        <div className="h-50">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnelChartData}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={60}>
                {funnelChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampaignDetailsConversionFunnel;
