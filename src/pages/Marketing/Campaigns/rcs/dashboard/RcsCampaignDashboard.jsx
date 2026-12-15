import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Layers,
  MessageSquare,
  MoreVertical,
  Plus,
  Search,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useRcsStore } from "../shared/useRcsStore"
import { RCS_FORMAT_LABELS, RCS_STATUS_STYLES } from "../shared/rcsData"
import { filterRcsCampaigns, filterRcsTemplates } from "../shared/rcsUtils"
import RcsPhonePreview from "../shared/components/RcsPhonePreview"

const HEAD =
  "h-10 bg-neutral-background text-xs font-medium uppercase tracking-wide text-neutral-content border-e-0"
const CELL = "px-3 py-3 text-sm align-middle text-foreground whitespace-normal"

function CampaignTypeCard({ icon: Icon, title, description, onClick }) {
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      className="w-full cursor-pointer border-border rounded-xl p-4 hover:border-primary transition-colors group focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 outline-none"
    >
      <CardContent className="p-0 space-y-2.5">
        <div className="w-11 h-11 rounded-lg bg-primary-light flex items-center justify-center">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <ArrowRight className="w-5 h-5 text-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </div>
        <p className="text-sm text-neutral-content leading-[22px]">{description}</p>
      </CardContent>
    </Card>
  )
}

function SegmentedTabs({ active, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="RCS dashboard sections"
      className="flex items-center p-1.5 rounded-full border border-[#D2D6DB] bg-white"
    >
      {[
        { key: "campaigns", label: "Campaigns" },
        { key: "templates", label: "Templates" },
      ].map((t) => (
        <button
          key={t.key}
          role="tab"
          type="button"
          aria-selected={active === t.key}
          onClick={() => onChange(t.key)}
          className={`px-3.5 py-1.5 rounded-full text-xs transition-colors cursor-pointer whitespace-nowrap ${
            active === t.key
              ? "bg-primary-light text-primary font-semibold"
              : "font-medium text-foreground hover:bg-neutral-background"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

/* Bespoke layered RCS Rich Card visual art for the hero banner */
function RcsHeroArt() {
  return (
    <div
      className="pointer-events-none relative mr-[56px] hidden h-[244px] w-[280px] shrink-0 self-center md:block"
      aria-hidden="true"
    >
      {/* Back carousel card peek */}
      <div className="absolute right-1 top-8 h-[168px] w-[176px] rotate-[7deg] rounded-2xl border border-white/80 bg-white/60 shadow-sm" />

      {/* Main Verified RCS Rich Card */}
      <div className="absolute left-3 top-4 flex w-[210px] -rotate-[3deg] flex-col overflow-hidden rounded-2xl border border-primary-stroke bg-white shadow-[0_18px_40px_rgba(5,99,230,0.16)]">
        <div className="flex items-center gap-1.5 border-b border-border/70 px-3 py-2">
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
            SK
          </span>
          <span className="text-[10px] font-semibold text-foreground">Sajivan Kitchen</span>
          <BadgeCheck className="size-3.5 fill-primary text-white" />
        </div>
        <div className="relative h-[78px] bg-gradient-to-br from-primary via-[#2563EB] to-[#38BDF8] px-3 py-2.5 text-white">
          <p className="text-[9px] font-medium text-white/85">Verified Rich Card</p>
          <p className="mt-0.5 text-sm font-semibold leading-tight">Weekend 25% Pass</p>
          <p className="mt-1 text-[9px] text-white/80">Tap to book or explore menu</p>
        </div>
        <div className="flex items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-semibold text-primary">
          <ExternalLink className="size-3" />
          <span>Book Table Now</span>
        </div>
      </div>

      {/* Floating Engagement Callout */}
      <div className="absolute bottom-3 left-0 flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 shadow-md">
        <span className="grid size-7 place-items-center rounded-lg bg-success-bg text-success-content">
          <TrendingUp className="size-4" />
        </span>
        <div>
          <span className="block text-[10px] font-semibold text-foreground">81.6% Read Rate</span>
          <span className="block text-[9px] text-neutral-content">3x higher than standard SMS</span>
        </div>
      </div>
    </div>
  )
}

export default function RcsCampaignDashboard({ initialTab = "campaigns" }) {
  const navigate = useNavigate()
  const {
    credits,
    campaigns,
    templates,
    duplicateCampaign,
    deleteCampaign,
    topUpCredits,
    duplicateTemplate,
    deleteTemplate,
  } = useRcsStore()

  const activeTab = initialTab
  const [status, setStatus] = useState("all")
  const [type, setType] = useState("all")
  const [formatFilter, setFormatFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [previewTemplate, setPreviewTemplate] = useState(null)

  const filteredCampaigns = useMemo(
    () => filterRcsCampaigns(campaigns, { search, status, type }),
    [campaigns, search, status, type]
  )

  const filteredTemplates = useMemo(
    () => filterRcsTemplates(templates, { search, status, format: formatFilter }),
    [templates, search, status, formatFilter]
  )

  const handleTabChange = (tab) => {
    setStatus("all")
    setType("all")
    setFormatFilter("all")
    setSearch("")
    navigate(tab === "templates" ? "/rcs-campaign/templates" : "/rcs-campaign")
  }

  const resolveDetailId = (campaign) => {
    const n = String(campaign?.name || "").toLowerCase()
    if (n.includes("carousel") || n.includes("weekend")) return "rcs-perf-2"
    if (n.includes("birthday")) return "rcs-perf-3"
    return "rcs-perf-1"
  }

  const handleCampaignPrimaryAction = (campaign) => {
    if (campaign.action === "Top Up") {
      topUpCredits(1000)
      toast.success("Added 1,000 RCS credits to your workspace balance.")
      return
    }
    if (campaign.status === "Draft") {
      navigate("/rcs-campaign/one-time/create", {
        state: {
          rcsTemplate: {
            title: campaign.name,
            format: campaign.format,
            cardTitle: campaign.name,
            body: "Hi {{customer_name}},\n\nEnjoy ₹{{offer value}} OFF on your next order at {{restaurant name}}.\n\nT&C Apply",
            image: campaign.format !== "text",
            img: "/whatsapp/postformat.png",
          },
        },
      })
      return
    }
    if (campaign.action === "View") {
      navigate("/rcs-campaign/details", { state: { campaignId: resolveDetailId(campaign) } })
      return
    }
    navigate("/rcs-campaign/performance")
  }

  const handleUseTemplateInCampaign = (tpl) => {
    setPreviewTemplate(null)
    navigate("/rcs-campaign/one-time/create", {
      state: {
        rcsTemplate: {
          title: tpl.name,
          format: tpl.format,
          cardTitle: tpl.cardTitle,
          body: tpl.body,
          image: Boolean(tpl.media?.url),
          img: tpl.media?.url,
          carouselCards: tpl.carouselCards,
          actions: tpl.actions,
          quickReplies: tpl.quickReplies,
        },
      },
    })
  }

  const statusBadge = (value) => (
    <Badge
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        RCS_STATUS_STYLES[value] || "bg-muted text-muted-foreground"
      }`}
    >
      {value}
    </Badge>
  )

  const sectionTitle =
    activeTab === "campaigns"
      ? {
          title: "Recent Campaigns",
          sub: "Access your recent RCS campaigns and continue managing them easily.",
        }
      : {
          title: "RCS Message Templates",
          sub: "Verified RCS rich cards, carousels, and text templates ready for your campaigns.",
        }

  return (
    <div className="h-full overflow-y-auto bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-white">
        <div className="flex items-center gap-2">
          <h1 className="text-[20px] font-semibold text-foreground leading-[28px]">
            RCS Campaigns
          </h1>
        </div>
        <div className="flex items-center gap-2 bg-neutral-background border border-border rounded-lg px-3.5 py-1.5">
          <Info className="w-4 h-4 text-neutral-content" />
          <span className="text-sm font-normal text-foreground">Available RCS Credits:</span>
          <span className="text-base font-semibold tabular-nums text-foreground">
            {credits.toLocaleString("en-IN")}
          </span>
          <BadgeCheck className="w-4 h-4 fill-primary text-white shrink-0" />
        </div>
      </div>

      <div className="p-4 space-y-12">
        {/* Hero Banner + Campaign Type Cards */}
        <div className="space-y-4">
          <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-xl bg-gradient-to-r from-[#E6F0FF] via-[#EBF4FF] to-[#CBE6FF] min-h-[256px]">
            <div className="relative z-10 flex flex-col gap-1 p-6 max-w-[680px]">
              <h2 className="text-[20px] font-semibold leading-[28px] text-foreground">
                <span className="text-prediction-header">Interactive RCS Rich Cards</span> — Turn Every Message Into a Verified Brand Experience
              </h2>
              <p className="mt-1 text-base text-neutral-content leading-6">
                Send verified business messages with rich carousels, one-tap action buttons, quick reply chips, and automatic SMS fallback right inside Google Messages.
              </p>
              <div className="mt-5">
                <Button
                  size="sm"
                  onClick={() => navigate("/rcs-campaign/create")}
                >
                  Create Campaign
                </Button>
              </div>
            </div>
            <RcsHeroArt />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-2">
            <CampaignTypeCard
              icon={Target}
              title="One-Time Shoot Campaigns"
              description="Create and broadcast RCS rich cards and carousels for festivals, launches, flash sales, & announcements."
              onClick={() => navigate("/rcs-campaign/one-time")}
            />
            <CampaignTypeCard
              icon={TrendingUp}
              title="Automated Campaigns"
              description="Trigger verified RCS messages automatically for birthdays, loyalty milestones, e-bills, or win-back flows."
              onClick={() => navigate("/rcs-campaign/automated")}
            />
          </div>
        </div>

        {/* Recent Campaigns / Templates Section */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-foreground leading-6">
                {sectionTitle.title}
              </h3>
              <p className="text-sm text-neutral-content leading-5">{sectionTitle.sub}</p>
            </div>
            <SegmentedTabs active={activeTab} onChange={handleTabChange} />
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-[340px] max-w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={activeTab === "campaigns" ? "Search campaigns" : "Search templates"}
                  aria-label={activeTab === "campaigns" ? "Search campaigns" : "Search templates"}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 pl-9 rounded-lg border-border"
                />
              </div>

              {activeTab === "campaigns" ? (
                <>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger className="w-[130px] h-9 rounded-lg border-border text-sm text-neutral-content">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="running">Running</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger className="w-[130px] h-9 rounded-lg border-border text-sm text-neutral-content">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Type</SelectItem>
                      <SelectItem value="one-time">One-time</SelectItem>
                      <SelectItem value="automated">Automated</SelectItem>
                    </SelectContent>
                  </Select>
                </>
              ) : (
                <>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger className="w-[136px] h-9 rounded-lg border-border text-sm text-neutral-content">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={formatFilter} onValueChange={setFormatFilter}>
                    <SelectTrigger className="w-[144px] h-9 rounded-lg border-border text-sm text-neutral-content">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Formats</SelectItem>
                      <SelectItem value="rich_card">Rich Card</SelectItem>
                      <SelectItem value="carousel">Rich Carousel</SelectItem>
                      <SelectItem value="text">Text Message</SelectItem>
                    </SelectContent>
                  </Select>
                </>
              )}
            </div>

            {activeTab === "templates" && (
              <Button
                size="sm"
                className="h-9 whitespace-nowrap"
                onClick={() => navigate("/rcs-campaign/templates/create")}
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Create Template
              </Button>
            )}
          </div>

          {/* Data Table */}
          {activeTab === "campaigns" ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {["Campaign", "Audience", "Status", "Click Rate", ""].map((h) => (
                    <TableHead key={h} className={HEAD}>
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCampaigns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-sm text-neutral-content">
                      No RCS campaigns match your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCampaigns.map((c) => {
                    const TypeIcon = c.type === "Automated" ? Clock : Target
                    return (
                      <TableRow key={c.id}>
                        <TableCell className={CELL}>
                          <div className="font-semibold text-foreground">{c.name}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-content">
                            <span className="inline-flex items-center gap-1">
                              <TypeIcon className="w-3.5 h-3.5 shrink-0" />
                              {c.type}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{c.formatLabel || RCS_FORMAT_LABELS[c.format] || "Rich Card"}</span>
                            {c.creditsWarning ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-error-content font-medium">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  {c.creditsNote}
                                </span>
                              </>
                            ) : (
                              c.creditsNote && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{c.creditsNote}</span>
                                </>
                              )
                            )}
                          </div>
                        </TableCell>
                        <TableCell className={`${CELL} tabular-nums`}>{c.audience}</TableCell>
                        <TableCell className={CELL}>
                          {statusBadge(c.status)}
                          <div className="mt-1 text-xs text-neutral-content">{c.schedule}</div>
                        </TableCell>
                        <TableCell className={`${CELL} font-semibold tabular-nums`}>
                          {c.results}
                        </TableCell>
                        <TableCell className={`${CELL} text-right`}>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 border-border text-xs font-medium text-foreground rounded-lg whitespace-nowrap"
                              onClick={() => handleCampaignPrimaryAction(c)}
                            >
                              {c.action}
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  aria-label={`More actions for ${c.name}`}
                                  className="h-8 w-8 shrink-0 border-border rounded-lg"
                                >
                                  <MoreVertical className="w-4 h-4 text-foreground" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() =>
                                    navigate("/rcs-campaign/details", {
                                      state: { campaignId: resolveDetailId(c) },
                                    })
                                  }
                                >
                                  View details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    duplicateCampaign(c.id)
                                    toast.success(`Duplicated "${c.name}" as Draft.`)
                                  }}
                                >
                                  Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-error-content"
                                  onClick={() => {
                                    deleteCampaign(c.id)
                                    toast.success(`Deleted "${c.name}".`)
                                  }}
                                >
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {["Template", "Message Preview", "Category", "Status", "Created", ""].map(
                    (h) => (
                      <TableHead key={h} className={HEAD}>
                        {h}
                      </TableHead>
                    )
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTemplates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-sm text-neutral-content">
                      No RCS templates match your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTemplates.map((t) => {
                    const FormatIcon =
                      t.format === "carousel"
                        ? Layers
                        : t.format === "rich_card"
                          ? Sparkles
                          : MessageSquare
                    return (
                      <TableRow key={t.id}>
                        <TableCell className={CELL}>
                          <div className="flex items-center gap-2.5">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-light text-primary">
                              <FormatIcon className="h-4 w-4" />
                            </span>
                            <div>
                              <div className="font-semibold text-foreground">{t.name}</div>
                              <div className="text-xs text-neutral-content">
                                {RCS_FORMAT_LABELS[t.format] || "Rich Card"}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className={`${CELL} max-w-[320px] text-neutral-content`}>
                          <div className="line-clamp-2">{t.body}</div>
                        </TableCell>
                        <TableCell className={CELL}>
                          <Badge
                            variant="secondary"
                            className="rounded-md text-xs font-medium text-neutral-content"
                          >
                            {t.category}
                          </Badge>
                        </TableCell>
                        <TableCell className={CELL}>{statusBadge(t.status)}</TableCell>
                        <TableCell className={`${CELL} text-xs text-neutral-content tabular-nums`}>
                          {t.created}
                        </TableCell>
                        <TableCell className={`${CELL} text-right`}>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 border-border text-xs font-medium text-foreground rounded-lg whitespace-nowrap"
                              onClick={() => setPreviewTemplate(t)}
                            >
                              <FileText className="w-3.5 h-3.5 mr-1.5 shrink-0 text-neutral-content" />
                              View
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  aria-label={`More actions for ${t.name}`}
                                  className="h-8 w-8 shrink-0 border-border rounded-lg"
                                >
                                  <MoreVertical className="w-4 h-4 text-foreground" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleUseTemplateInCampaign(t)}
                                >
                                  Use in campaign
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    duplicateTemplate(t.id)
                                    toast.success(`Duplicated "${t.name}".`)
                                  }}
                                >
                                  Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-error-content"
                                  onClick={() => {
                                    deleteTemplate(t.id)
                                    toast.success(`Deleted "${t.name}".`)
                                  }}
                                >
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Template Live Preview Dialog */}
      <Dialog
        open={Boolean(previewTemplate)}
        onOpenChange={(open) => !open && setPreviewTemplate(null)}
      >
        <DialogContent className="sm:max-w-[540px]">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.name}</DialogTitle>
            <DialogDescription>
              {RCS_FORMAT_LABELS[previewTemplate?.format] || "Rich Card"} ·{" "}
              {previewTemplate?.category} · {previewTemplate?.status}
            </DialogDescription>
          </DialogHeader>

          {previewTemplate && (
            <div className="flex flex-col items-center py-2">
              <div className="h-[440px] w-[240px] flex items-center justify-center overflow-hidden">
                <div className="scale-[0.58] origin-center">
                  <RcsPhonePreview
                    format={previewTemplate.format}
                    orientation={previewTemplate.orientation || "vertical"}
                    thumbnailAlignment={previewTemplate.thumbnailAlignment || "left"}
                    carouselCardWidth={previewTemplate.carouselCardWidth || "medium"}
                    cardTitle={previewTemplate.cardTitle}
                    body={previewTemplate.body}
                    variables={previewTemplate.variables || []}
                    media={previewTemplate.media}
                    carouselCards={previewTemplate.carouselCards || []}
                    actions={previewTemplate.actions || []}
                    quickReplies={previewTemplate.quickReplies || []}
                  />
                </div>
              </div>
              {previewTemplate.smsFallback && (
                <div className="mt-2 w-full rounded-lg border border-border bg-neutral-background px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-foreground">SMS Fallback: </span>
                  <span className="text-neutral-content">{previewTemplate.smsFallback}</span>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewTemplate(null)}>
              Close
            </Button>
            {previewTemplate && (
              <Button onClick={() => handleUseTemplateInCampaign(previewTemplate)}>
                Use in Campaign
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
