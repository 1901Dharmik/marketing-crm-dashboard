import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import {
  ArrowDown,
  ArrowLeft,
  Download,
  MessageSquareText,
  Play,
  Search,
  Smartphone,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import CustomTooltip from "@/components/custom/CustomTooltip"
import { SegmentedControl } from "@/components/custom/SegmentedControl"
import RcsPhonePreview from "../../Campaigns/rcs/shared/components/RcsPhonePreview"
import { RCS_DETAILED_CAMPAIGNS } from "../../Campaigns/rcs/shared/rcsData"
import { buildRecipientsCsv } from "../../Campaigns/rcs/shared/rcsUtils"

const STATUS_FILTER_OPTIONS = [
  { label: "All", value: "All" },
  { label: "Clicked", value: "Clicked" },
  { label: "Read", value: "Read" },
  { label: "Delivered", value: "Delivered" },
]

const SERIES_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Sent", value: "Sent" },
  { label: "Read", value: "Read" },
  { label: "Clicked", value: "Clicked" },
]

export default function RcsCampaignDetailsPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const campaign = useMemo(() => {
    const targetId = location.state?.campaignId
    return (
      RCS_DETAILED_CAMPAIGNS.find((c) => c.id === targetId) ||
      RCS_DETAILED_CAMPAIGNS[0]
    )
  }, [location.state])

  const [seriesFilter, setSeriesFilter] = useState("all")
  const [recipientSearch, setRecipientSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [previewMode, setPreviewMode] = useState("rcs")

  const funnelStages = useMemo(() => {
    const m = campaign.metrics
    const raw = [
      { name: "Sent", value: m.messagesSent, color: "#0563E6" },
      { name: "Delivered", value: m.delivered, color: "#039855" },
      { name: "Read", value: m.read, color: "#3A84EC" },
      { name: "Action Clicked", value: m.clicks, color: "#D9A541" },
    ]
    const base = raw[0]?.value || 1
    return raw.map((stage, idx) => {
      const prev = idx > 0 ? raw[idx - 1].value : null
      const dropOffPct =
        prev && prev > 0 ? (((prev - stage.value) / prev) * 100).toFixed(1) : null
      const shareOfSent = ((stage.value / base) * 100).toFixed(1)
      return { ...stage, dropOffPct, shareOfSent }
    })
  }, [campaign])

  const timelineData = useMemo(
    () =>
      (campaign.sentVsReadData?.dates || []).map((date, idx) => ({
        date,
        Sent: campaign.trendData.messagesSent[idx] || 0,
        Read: campaign.trendData.read[idx] || 0,
        Clicked: campaign.trendData.clicks[idx] || 0,
      })),
    [campaign]
  )

  const filteredRecipients = useMemo(() => {
    const q = recipientSearch.trim().toLowerCase()
    return (campaign.recipients || []).filter((r) => {
      const matchStatus = statusFilter === "All" || r.status === statusFilter
      const matchQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.channel.toLowerCase().includes(q)
      return matchStatus && matchQuery
    })
  }, [campaign, recipientSearch, statusFilter])

  const handleExportCsv = () => {
    const csv = buildRecipientsCsv(filteredRecipients)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${campaign.id}-rcs-delivery.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success("Recipient delivery CSV downloaded.")
  }

  return (
    <div className="flex h-[calc(100vh-52px)] flex-col overflow-hidden bg-white">
      {/* Sticky Header matching WhatsApp CampaignDetailsPage */}
      <div className="sticky top-0 z-10 shrink-0 border-b border-[#D2D6DB] bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-base font-semibold text-[#212121]">
              {campaign.title}
            </h1>
            <span className="text-xs text-[#646464]">
              Sent On: {campaign.sentDate}
            </span>
            <span className="inline-flex items-center rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-xs font-medium text-[#027A48]">
              {campaign.status}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="outline"
              aria-label="Open conversations"
              className="cursor-pointer"
              onClick={() => navigate("/conversations")}
            >
              <MessageSquareText size={17} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 cursor-pointer"
              onClick={() => navigate("/rcs-campaign/performance")}
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </div>
        </div>
      </div>

      {/* Main 12-Col Split matching WhatsApp CampaignDetailsPage */}
      <div className="grid flex-1 grid-cols-1 gap-5 overflow-hidden px-4 py-4 xl:grid-cols-12">
        {/* Left 8 Cols: Conversion Funnel + Performance Over Time + Delivery Table */}
        <div className="space-y-6 overflow-y-auto pr-1 pb-6 xl:col-span-8">
          {/* Conversion Funnel */}
          <section>
            <h2 className="mb-2.5 text-base font-semibold text-[#212121]">
              Conversion Funnel
            </h2>
            <div className="rounded-lg border border-[#D2D6DB] bg-white p-4">
              <div className="mb-4 flex flex-col gap-2.5 md:flex-row md:items-center md:gap-0">
                {funnelStages.map((stage, idx) => (
                  <div key={stage.name} className="flex min-w-0 flex-1 items-center">
                    <div className="min-w-0 flex-1 rounded-lg border border-[#EAECF0] bg-[#FCFCFD] px-2.5 py-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="size-2 rounded-full shrink-0"
                          style={{ backgroundColor: stage.color }}
                        />
                        <span className="text-xs font-medium text-[#646464] truncate">
                          {stage.name}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
                        <span className="text-base font-semibold tabular-nums text-[#212121]">
                          {stage.value.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[11px] tabular-nums text-[#646464]">
                          ({stage.shareOfSent}%)
                        </span>
                      </div>
                    </div>
                    {idx < funnelStages.length - 1 && (
                      <div className="hidden md:flex flex-col items-center justify-center px-1.5 shrink-0">
                        <span className="mb-0.5 inline-flex items-center gap-0.5 whitespace-nowrap rounded-full bg-[#FEF3F2] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#D92D20]">
                          <ArrowDown className="size-2.5 shrink-0" />
                          {funnelStages[idx + 1].dropOffPct}%
                        </span>
                        <div className="flex items-center">
                          <span className="w-3 border-t border-dashed border-[#9DA4AE]" />
                          <Play className="size-2 fill-[#9DA4AE] text-[#9DA4AE]" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="h-[195px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={funnelStages}
                    margin={{ top: 8, right: 12, left: 0, bottom: 2 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#EAECF0"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#475467" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#667085" }}
                      tickFormatter={(v) =>
                        v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v
                      }
                    />
                    <RechartsTooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: "#F9FAFB" }}
                    />
                    <Bar
                      dataKey="value"
                      name="Recipients"
                      barSize={54}
                      radius={[6, 6, 0, 0]}
                      animationDuration={300}
                    >
                      {funnelStages.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Performance Over Time */}
          <section>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2.5">
              <h2 className="text-base font-semibold text-[#212121]">
                Performance Over Time
              </h2>
              <SegmentedControl
                options={SERIES_FILTER_OPTIONS}
                value={seriesFilter}
                onChange={setSeriesFilter}
              />
            </div>
            <div className="rounded-lg border border-[#D2D6DB] bg-white p-4">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={timelineData}
                    margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#EAECF0"
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#667085" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#667085" }}
                    />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
                    {(seriesFilter === "all" || seriesFilter === "Sent") && (
                      <Line
                        type="monotone"
                        dataKey="Sent"
                        stroke="#0563E6"
                        strokeWidth={2.25}
                        dot={{ r: 3, fill: "#0563E6", stroke: "#ffffff", strokeWidth: 1.5 }}
                        animationDuration={300}
                      />
                    )}
                    {(seriesFilter === "all" || seriesFilter === "Read") && (
                      <Line
                        type="monotone"
                        dataKey="Read"
                        stroke="#039855"
                        strokeWidth={2.25}
                        dot={{ r: 3, fill: "#039855", stroke: "#ffffff", strokeWidth: 1.5 }}
                        animationDuration={300}
                      />
                    )}
                    {(seriesFilter === "all" || seriesFilter === "Clicked") && (
                      <Line
                        type="monotone"
                        dataKey="Clicked"
                        stroke="#D9A541"
                        strokeWidth={2.25}
                        dot={{ r: 3, fill: "#D9A541", stroke: "#ffffff", strokeWidth: 1.5 }}
                        animationDuration={300}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Customer Delivery Details Table */}
          <section>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#212121]">
                Customer Delivery Details
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-[195px]">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[#646464]" />
                  <Input
                    value={recipientSearch}
                    onChange={(e) => setRecipientSearch(e.target.value)}
                    placeholder="Search recipient..."
                    className="h-9 pl-8 text-xs border-[#D2D6DB]"
                  />
                </div>
                <SegmentedControl
                  options={STATUS_FILTER_OPTIONS}
                  value={statusFilter}
                  onChange={setStatusFilter}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 border-[#0563E6] text-xs text-[#0563E6] hover:bg-[#F0F6FF] hover:text-[#0563E6] cursor-pointer"
                  onClick={handleExportCsv}
                >
                  <Download className="size-3.5" />
                  Export CSV
                </Button>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#D2D6DB] bg-white">
              <Table>
                <TableHeader className="bg-[#F9FAFB]">
                  <TableRow className="border-b border-[#EAECF0]">
                    <TableHead className="text-xs font-semibold text-[#475467]">
                      Customer
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#475467]">
                      Phone
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#475467]">
                      Channel
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#475467]">
                      Status
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#475467]">
                      Action Clicked
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecipients.length > 0 ? (
                    filteredRecipients.map((r) => (
                      <TableRow key={r.id} className="border-b border-[#EAECF0] last:border-b-0">
                        <TableCell className="font-medium text-[#212121]">
                          {r.name}
                        </TableCell>
                        <TableCell className="tabular-nums text-[#646464]">
                          {r.phone}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              r.channel === "RCS"
                                ? "bg-[#EFF8FF] text-[#0563E6]"
                                : "bg-[#FFFAEB] text-[#B54708]"
                            }`}
                          >
                            {r.channel}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              r.status === "Clicked"
                                ? "bg-[#ECFDF3] text-[#027A48]"
                                : r.status === "Read"
                                  ? "bg-[#EFF8FF] text-[#0563E6]"
                                  : "bg-[#F2F4F7] text-[#344054]"
                            }`}
                          >
                            {r.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-[#475467]">
                          {r.actionClicked}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-8 text-center text-sm text-[#646464]"
                      >
                        No matching recipients found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </section>
        </div>

        {/* Right 4 Cols: Live RCS / SMS Fallback Preview Stage */}
        <div className="hidden xl:flex xl:col-span-4 flex-col items-center justify-start rounded-lg border border-[#E5E7EB] bg-muted/60 p-4">
          <div className="mb-3 flex items-center gap-1 rounded-full border border-[#D2D6DB] bg-white p-1">
            <button
              type="button"
              onClick={() => setPreviewMode("rcs")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                previewMode === "rcs"
                  ? "bg-[#F0F6FF] text-[#0563E6]"
                  : "text-[#646464] hover:text-[#212121]"
              }`}
            >
              <Smartphone className="size-3.5" />
              RCS Card
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("sms")}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                previewMode === "sms"
                  ? "bg-[#F0F6FF] text-[#0563E6]"
                  : "text-[#646464] hover:text-[#212121]"
              }`}
            >
              SMS Fallback
            </button>
          </div>

          <div className="flex h-[515px] w-[260px] items-center justify-center overflow-hidden">
            <div className="scale-[0.7] origin-center">
              <RcsPhonePreview
                format={campaign.format || "rich_card"}
                cardTitle={campaign.cardTitle}
                body={campaign.body}
                media={
                  campaign.thumbnail
                    ? { url: campaign.thumbnail, type: "image", height: "medium" }
                    : null
                }
                actions={campaign.actions || []}
                quickReplies={campaign.quickReplies || []}
                smsFallback={`${campaign.cardTitle}: ${campaign.body}`}
                showSmsFallback={previewMode === "sms"}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
