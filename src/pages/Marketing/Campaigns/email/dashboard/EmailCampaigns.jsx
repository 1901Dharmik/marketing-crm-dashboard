import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Clock, FileText, Mail, MoreVertical, Plus, Search, Target,Info,TrendingUp ,ArrowRight  } from "lucide-react";

/* ---------------- DATA ---------------- */
const statusStyle = {
  Running: "bg-[#EEF5FF] text-[#3A84EC]",
  Completed: "bg-[#ECFDF3] text-[#039855]",
  Scheduled: "bg-[#FFEEDB] text-[#F77400]",
  Draft: "bg-[#EEF0F2] text-black",
  Sent: "bg-[#ECFDF3] text-[#039855]",
  Active: "bg-[#EEF5FF] text-[#3A84EC]",
  Paused: "bg-[#FFF6EB] text-[#D97706]",
  Ready: "bg-[#ECFDF3] text-[#039855]",
};

/* Email accent — must live on a wrapper element (see <div className={EMAIL_ACCENT}>). */
const EMAIL_ACCENT = `[--email:#7C3AED] [--email-soft:#F3EEFF] [--email-hover:#6425D0]`;

const recentCampaigns = [
  {
    id: 1,
    name: "The Sajivan Spring Edit",
    type: "One-time",
    typeIcon: Target,
    audience: "8,420",
    schedule: "Dec 10, 2026",
    status: "Completed",
    delivered: "99.2%",
    openRate: "42.8%",
    clickRate: "8.6%",
    results: "42.8%",
    action: "View performance",
  },
  {
    id: 2,
    name: "A little welcome from us",
    type: "Automated",
    typeIcon: Clock,
    audience: "New customers",
    schedule: "Always on",
    status: "Running",
    delivered: "99.5%",
    openRate: "51.1%",
    clickRate: "12.3%",
    results: "51.1%",
    action: "View performance",
  },
  {
    id: 3,
    name: "Herbal rituals for cooler days",
    type: "One-time",
    typeIcon: Target,
    audience: "12,650",
    schedule: "Dec 08, 2026",
    status: "Completed",
    delivered: "98.7%",
    openRate: "38.4%",
    clickRate: "6.2%",
    results: "38.4%",
    action: "View performance",
  },
  {
    id: 4,
    name: "A note on better sleep",
    type: "One-time",
    typeIcon: Target,
    audience: "6,108",
    schedule: "Dec 16, 2026",
    status: "Scheduled",
    delivered: "—",
    openRate: "—",
    clickRate: "—",
    results: "-",
    action: "View",
  },
  {
    id: 5,
    name: "Monsoon wellness edit",
    type: "One-time",
    typeIcon: Target,
    audience: "All subscribers",
    schedule: "Dec 09, 2026",
    status: "Draft",
    delivered: "—",
    openRate: "—",
    clickRate: "—",
    results: "-",
    action: "Continue editing",
  },
  {
    id: 6,
    name: "A thoughtful second order",
    type: "Automated",
    typeIcon: Clock,
    audience: "Returning customers",
    schedule: "Paused",
    status: "Paused",
    delivered: "98.9%",
    openRate: "35.2%",
    clickRate: "7.1%",
    results: "35.2%",
    action: "Review journey",
  },
];

const templates = [
  {
    id: "t_04",
    name: "Warm welcome",
    body: "A little about us, and a thank you",
    category: "Welcome",
    status: "Ready",
    created: "Dec 11, 2026",
  },
  {
    id: "t_06",
    name: "Product spotlight",
    body: "Meet your new everyday ritual",
    category: "Product",
    status: "Ready",
    created: "Dec 09, 2026",
  },
  {
    id: "t_02",
    name: "Wellness notes",
    body: "Five ingredients worth getting to know",
    category: "Newsletter",
    status: "Ready",
    created: "Dec 07, 2026",
  },
  {
    id: "t_05",
    name: "A note for you",
    body: "It's been a while — here's something thoughtful",
    category: "Re-engagement",
    status: "Draft",
    created: "Dec 04, 2026",
  },
  {
    id: "t_03",
    name: "Order follow-up",
    body: "How are you enjoying your order?",
    category: "Customer care",
    status: "Ready",
    created: "Nov 28, 2026",
  },
];

/* Shared table chrome: no outer border, hairline row rules, tinted header.
   border-e-0 kills the divider the header cells carry by default. */
const HEAD = "h-10 bg-neutral-background text-xs font-medium uppercase tracking-wide text-neutral-content border-e-0";
const CELL = "px-3 py-3 text-sm align-middle text-black whitespace-normal";

const CampaignTypeCard = ({ icon: Icon, title, description, onClick }) => (
  <Card
    className="w-full cursor-pointer border-[#D2D6DB] rounded-xl p-4 hover:border-[var(--email)] transition-colors group"
    onClick={onClick}
  >
    <CardContent className="p-0 space-y-2.5">
      <div className="w-11 h-11 rounded-lg bg-[var(--email-soft)] flex items-center justify-center">
        <Icon className="w-6 h-6 text-[var(--email)]" />
      </div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-black">{title}</h3>
        <ArrowRight className="w-5 h-5 text-black group-hover:text-[var(--email)] group-hover:translate-x-1 transition-all" />
      </div>
      <p className="text-sm text-[#646464] leading-[22px]">{description}</p>
    </CardContent>
  </Card>
);

const SegmentedTabs = ({ active, onChange }) => (
  <div className="flex items-center p-1.5 rounded-full border border-[#D2D6DB] bg-white">
    {[
      { key: "campaigns", label: "Campaigns" },
      { key: "templates", label: "Templates" },
    ].map((t) => (
      <button
        key={t.key}
        onClick={() => onChange(t.key)}
        className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${active === t.key
            ? "bg-[var(--email-soft)] text-[var(--email)] font-semibold"
            : "font-medium text-black hover:bg-[#F9FAFB]"
          }`}
      >
        {t.label}
      </button>
    ))}
  </div>
);

/* Banner art — sits where the WhatsApp dashboard's cricket image sits. */
const EmailCampaignArt = () => (
  <div className="pointer-events-none relative mr-[69px] hidden h-[261px] w-[261px] shrink-0 self-center md:block" aria-hidden="true">
    <div className="absolute left-9 top-12 h-[150px] w-[188px] rotate-[6deg] rounded-2xl border border-white/70 bg-white/45" />
    <div className="absolute left-4 top-8 flex h-[164px] w-[196px] -rotate-[5deg] flex-col rounded-2xl border border-[#dcd6f2] bg-white px-5 py-4 shadow-[0_18px_44px_rgba(76,58,150,0.18)]">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--email-soft)] text-[var(--email)]">
          <Mail className="h-4 w-4" />
        </span>
        <span className="h-2 w-16 rounded-full bg-[#e6e2f4]" />
        <span className="ml-auto h-2 w-2 rounded-full bg-[#a5d9b7]" />
      </div>
      <div className="relative mt-4 flex flex-1 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#6d28d9] via-[#7c3aed] to-[#a78bfa]">
        <div className="absolute -right-6 -top-10 h-24 w-24 rounded-full border border-white/25" />
        <div className="absolute -bottom-8 -left-3 h-20 w-20 rounded-full bg-[#f4d9a8]/70" />
        <div className="relative z-10 text-center text-white">
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/80">A little note</p>
          <p className="mt-0.5 text-[15px] font-semibold tracking-tight">Just for you</p>
        </div>
      </div>
    </div>
    <div className="absolute bottom-7 left-0 flex items-center gap-2 rounded-xl border border-[#e7e3f2] bg-white px-3 py-2 shadow-lg">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#e8f5ec] text-[#39845a]">
        <TrendingUp className="h-4 w-4" />
      </span>
      <span>
        <span className="block text-[10px] font-semibold text-[#343744]">Open rates</span>
        <span className="block text-[9px] text-[#858797]">Up 12% this week</span>
      </span>
    </div>
  </div>
);

export default function EmailCampaigns() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("campaigns");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [search, setSearch] = useState("");

  const filteredCampaigns = useMemo(() => recentCampaigns.filter((c) => {
    const matchStatus = status === "all" || c.status.toLowerCase() === status.toLowerCase();
    const matchType = type === "all" || c.type.toLowerCase() === type.toLowerCase();
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchType && matchSearch;
  }), [status, type, search]);

  const filteredTemplates = useMemo(() => templates.filter((t) => {
    const matchStatus = status === "all" || t.status.toLowerCase() === status.toLowerCase();
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.body.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  }), [status, search]);

  const openEditor = () => navigate("/marketing/templates/email/new/edit");
  const openTemplate = (id) => navigate(`/marketing/templates/email/${id}/edit`);
  const viewCampaign = (c) => {
    if (c.status === "Draft") return openEditor();
    toast.info("Campaign reports will be available when email sending is connected.");
  };

  const statusBadge = (value) => (
    <Badge className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[value] || "bg-muted text-muted-foreground"}`}>
      {value}
    </Badge>
  );

  /* Buttons live here so both tables share one source. */
  const campaignActions = (c) => (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-8 border-neutral-stroke text-xs font-medium text-black rounded-lg whitespace-nowrap"
        onClick={() => viewCampaign(c)}
      >
        {c.action}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="h-8 w-8 shrink-0 border-neutral-stroke rounded-lg">
            <MoreVertical className="w-4 h-4 text-black" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => viewCampaign(c)}>View</DropdownMenuItem>
          <DropdownMenuItem onClick={openEditor}>Edit</DropdownMenuItem>
          <DropdownMenuItem onClick={() => toast.info("Campaign duplication is not connected yet.")}>Duplicate</DropdownMenuItem>
          <DropdownMenuItem className="text-red-600" onClick={() => toast.info("Deleting campaigns is not connected yet.")}>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const templateActions = (t) => (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-8 border-neutral-stroke text-xs font-medium text-black rounded-lg whitespace-nowrap"
        onClick={() => openTemplate(t.id)}
      >
        <FileText className="w-3.5 h-3.5 mr-1.5 shrink-0 text-neutral-content" />
        View
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="h-8 w-8 shrink-0 border-neutral-stroke rounded-lg">
            <MoreVertical className="w-4 h-4 text-black" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => openTemplate(t.id)}>Edit</DropdownMenuItem>
          <DropdownMenuItem onClick={openEditor}>Duplicate</DropdownMenuItem>
          <DropdownMenuItem className="text-red-600" onClick={() => toast.info("Deleting templates is not connected yet.")}>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const sectionTitle =
    activeTab === "campaigns"
      ? { title: "Recent Campaigns", sub: "Access your recent campaigns and continue managing them easily." }
      : { title: "Email Templates", sub: "Reusable email designs for your newsletters and customer messages." };

  return (
    <div className={`h-full overflow-y-auto bg-background ${EMAIL_ACCENT}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-stroke bg-white">
        <h1 className="text-[20px] font-semibold text-black leading-[28px]">Campaigns</h1>
        <div className="flex items-center gap-1.5 bg-[#F9FAFB] rounded-lg px-3.5 py-1.5 min-w-[90px]">
          <Info className="w-4 h-4 text-black" />
          <span className="text-sm font-normal text-black">Available Email Credits:</span>
          <span className="text-base font-semibold text-black">5,420</span>
          <Mail className="w-5 h-5 text-[var(--email)]" />
        </div>
      </div>

      <div className="p-4 space-y-12">
        {/* Banner + campaign type cards */}
        <div className="space-y-3">
          <div className="relative flex items-start justify-between gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-[#E6F0FF] via-[#E6F0FF] to-[#B8E6FF] min-h-[264px]">
            <div className="relative z-10 flex flex-col gap-[3px] p-6 max-w-[701px]">
              <h2 className="text-[20px] font-semibold leading-[28px] text-black">
                <span className="text-[#1361CE]">A thoughtful note</span> can turn every email into a lasting connection.
              </h2>
              <p className="text-base text-[#646464] leading-6">
                Bring your next newsletter, product story, or customer update together in one thoughtful email workspace.
              </p>
              <div className="mt-6">
                <Button
                  size="sm"
                  className="bg-[#3A84EC] hover:bg-[#2f6fc9] text-white"
                  onClick={openEditor}
                >
                  Create Campaign
                </Button>
              </div>
            </div>
            <EmailCampaignArt />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4">
            <CampaignTypeCard
              icon={Target}
              title="One-time Email Campaign"
              description="Create a focused email for new launches, seasonal offers, newsletters, and announcements."
              onClick={() => navigate("/marketing/templates/email")}
            />
            <CampaignTypeCard
              icon={TrendingUp}
              title="Automated Email Journey"
              description="Plan timely messages for welcomes, customer milestones, and thoughtful follow-ups."
              onClick={() => toast.info("Email journeys are not connected yet.")}
            />
          </div>
        </div>

        {/* Recent Campaigns / Templates */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-black leading-6">{sectionTitle.title}</h3>
              <p className="text-sm text-[#646464] leading-5">{sectionTitle.sub}</p>
            </div>
            <SegmentedTabs
              active={activeTab}
              onChange={(tab) => { setActiveTab(tab); setStatus("all"); setType("all"); setSearch(""); }}
            />
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-[377px] max-w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#979797]" />
                <Input
                  placeholder="Search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 pl-9 rounded-[7px] border-[#D2D6DB]"
                />
              </div>
              {activeTab === "campaigns" ? (
                <>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger className="w-[120px] h-9 rounded-lg border-[#D2D6DB] text-sm text-[#646464]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="running">Running</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger className="w-[120px] h-9 rounded-lg border-[#D2D6DB] text-sm text-[#646464]">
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
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-[140px] h-9 rounded-lg border-[#D2D6DB] text-sm text-[#646464]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            {activeTab === "templates" && (
              <Button
                className="bg-[var(--email)] hover:bg-[var(--email-hover)] text-white h-9"
                onClick={openEditor}
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Create Template
              </Button>
            )}
          </div>

          {activeTab === "campaigns" ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {["Campaign", "Audience", "Status", "Results", ""].map((h) => (
                    <TableHead key={h} className={HEAD}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCampaigns.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className={CELL}>
                      <div className="font-semibold text-black">{c.name}</div>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-neutral-content">
                        <c.typeIcon className="h-3.5 w-3.5 shrink-0" />
                        {c.type}
                      </div>
                    </TableCell>
                    <TableCell className={CELL}>{c.audience}</TableCell>
                    <TableCell className={CELL}>
                      {statusBadge(c.status)}
                      <div className="mt-1 text-xs text-neutral-content">{c.schedule}</div>
                    </TableCell>
                    <TableCell className={`${CELL} font-semibold`}>{c.results}</TableCell>
                    <TableCell className={`${CELL} text-right`}>
                      <div className="flex justify-end gap-2">{campaignActions(c)}</div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {["Template", "Preview", "Category", "Status", "Created", ""].map((h) => (
                    <TableHead key={h} className={HEAD}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTemplates.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className={`${CELL} font-semibold`}>{t.name}</TableCell>
                    <TableCell className={`${CELL} max-w-[320px] text-neutral-content`}>{t.body}</TableCell>
                    <TableCell className={CELL}>{t.category}</TableCell>
                    <TableCell className={CELL}>{statusBadge(t.status)}</TableCell>
                    <TableCell className={`${CELL} text-xs text-neutral-content`}>{t.created}</TableCell>
                    <TableCell className={`${CELL} text-right`}>
                      <div className="flex justify-end gap-2">{templateActions(t)}</div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}
