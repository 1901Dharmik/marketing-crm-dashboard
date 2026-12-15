import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { ArrowLeft, Download, Search, Smartphone } from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import RcsPhonePreview from "../../Campaigns/rcs/shared/components/RcsPhonePreview"
import { RCS_DETAILED_CAMPAIGNS } from "../../Campaigns/rcs/shared/rcsData"
import { buildRecipientsCsv } from "../../Campaigns/rcs/shared/rcsUtils"

const STATUS_FILTERS = ["All", "Clicked", "Read", "Delivered"]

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

  const [recipientSearch, setRecipientSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [previewMode, setPreviewMode] = useState("rcs")

  const funnelStages = useMemo(() => {
    const m = campaign.metrics
    return [
      { label: "Sent", value: m.messagesSent, color: "#0563E6" },
      { label: "Delivered", value: m.delivered, color: "#039855" },
      { label: "Read", value: m.read, color: "#3A84EC" },
      { label: "Action Clicked", value: m.clicks, color: "#D9A541" },
    ]
  }, [campaign])

  const timelineData = useMemo(
    () =>
      (campaign.sentVsReadData?.dates || []).map((date, idx) => ({
        date,
        Sent: campaign.trendData.messagesSent[idx] || 0,
        Read: campaign.trendData.read[idx] || 0,
        Clicks: campaign.trendData.clicks[idx] || 0,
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
    <div className="flex h-[calc(100vh-52px)] flex-col overflow-hidden bg-neutral-background">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 shrink-0 border-b border-border bg-card px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-sm font-semibold text-foreground">{campaign.title}</h1>
            <span className="text-xs text-neutral-content">
              Sent On: {campaign.sentDate}
            </span>
            <Badge className="bg-success-bg text-success-content hover:bg-success-bg">
              {campaign.status}
            </Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => navigate("/rcs-campaign/performance")}
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </div>
      </div>

      {/* Main 12-col Split */}
      <div className="grid flex-1 grid-cols-1 gap-4 overflow-hidden px-4 py-4 xl:grid-cols-12">
        {/* Left 8 cols: Funnel + Chart + Recipients Table */}
        <div className="space-y-4 overflow-y-auto pr-1 xl:col-span-8">
          {/* Conversion Funnel */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-foreground">
                Campaign Conversion Funnel
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {funnelStages.map((stage) => {
                const pct = Math.round(
                  (stage.value / (campaign.metrics.messagesSent || 1)) * 100
                )
                return (
                  <div key={stage.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">{stage.label}</span>
                      <span className="tabular-nums text-neutral-content">
                        <strong className="text-foreground">
                          {stage.value.toLocaleString("en-IN")}
                        </strong>{" "}
                        ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-background">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: stage.color }}
                      />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Performance Over Time */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-foreground">
                Performance Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#646464" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#646464" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #D2D6DB",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Area
                      type="monotone"
                      dataKey="Sent"
                      stroke="#0563E6"
                      fill="#0563E6"
                      fillOpacity={0.12}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="Read"
                      stroke="#039855"
                      fill="#039855"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="Clicks"
                      stroke="#D9A541"
                      fill="#D9A541"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Customer Delivery Details Table */}
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">
                Customer Delivery Details
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-[200px]">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                  <Input
                    value={recipientSearch}
                    onChange={(e) => setRecipientSearch(e.target.value)}
                    placeholder="Search recipient..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <div className="flex items-center gap-1 rounded-lg border border-border bg-neutral-background p-0.5">
                  {STATUS_FILTERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        statusFilter === st
                          ? "bg-card text-primary shadow-2xs"
                          : "text-neutral-content hover:text-foreground"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 text-xs"
                  onClick={handleExportCsv}
                >
                  <Download className="size-3.5" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action Clicked</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecipients.length > 0 ? (
                    filteredRecipients.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium text-foreground">
                          {r.name}
                        </TableCell>
                        <TableCell className="tabular-nums text-neutral-content">
                          {r.phone}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                              r.channel === "RCS"
                                ? "bg-primary-light text-primary"
                                : "bg-warning-bg text-warning-header"
                            }`}
                          >
                            {r.channel}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                              r.status === "Clicked"
                                ? "bg-success-bg text-success-content"
                                : r.status === "Read"
                                  ? "bg-primary-light text-primary"
                                  : "bg-muted text-foreground"
                            }`}
                          >
                            {r.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-neutral-content">
                          {r.actionClicked}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-8 text-center text-sm text-neutral-content"
                      >
                        No matching recipients found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Right 4 cols: Live Sent RCS Message Preview */}
        <div className="hidden xl:flex xl:col-span-4 flex-col items-center justify-start rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-1 rounded-full border border-border bg-neutral-background p-1">
            <button
              type="button"
              onClick={() => setPreviewMode("rcs")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                previewMode === "rcs"
                  ? "bg-primary text-primary-foreground"
                  : "text-neutral-content hover:text-foreground"
              }`}
            >
              <Smartphone className="size-3.5" />
              RCS Card
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("sms")}
              className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                previewMode === "sms"
                  ? "bg-primary text-primary-foreground"
                  : "text-neutral-content hover:text-foreground"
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
