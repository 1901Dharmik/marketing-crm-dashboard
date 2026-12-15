import { sesEventStatuses } from "../../shared/emailDashboardData";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import CustomTooltip from "@/components/custom/CustomTooltip";

// Covers every event type SESv2 can publish through SNS configuration sets.
const SesEventBreakdown = () => (
  <>
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold">Events by Type</h3>
      <span className="text-xs text-[#646464]">
        All SES event types, last 30 days
      </span>
    </div>

    <div className="bg-white rounded-lg border border-[#D2D6DB] p-4">
      <div className="grid grid-cols-2 gap-x-8 gap-y-3 md:grid-cols-3 lg:grid-cols-4">
        {sesEventStatuses.map((event) => (
          <div key={event.label} className="flex items-center gap-3">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: event.color }}
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs text-[#646464] truncate">{event.label}</div>
              <div className="text-sm font-semibold text-black">
                {event.value.toLocaleString("en-IN")}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="h-56 mt-6 pt-4 border-t border-gray-100">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sesEventStatuses} margin={{ left: 8, right: 8 }}>
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10 }}
              interval={0}
              angle={-35}
              textAnchor="end"
              height={60}
              axisLine={false}
              tickLine={false}
            />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={40}>
              {sesEventStatuses.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </>
);

export default SesEventBreakdown;
