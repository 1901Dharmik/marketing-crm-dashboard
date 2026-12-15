import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  ArrowRight,
  Search,
  Info,
  Clock,
  AlertTriangle,
  Target,
  MoreVertical,
  TrendingUp,
  FileText,
  MessageSquare,
  Plus,
} from "lucide-react";


/* Shared table chrome: no outer border, hairline row rules, tinted header.
   border-e-0 kills the divider the header cells carry by default. */
const HEAD = "h-10 bg-neutral-background text-xs font-medium uppercase tracking-wide text-neutral-content border-e-0";
const CELL = "px-3 py-3 text-sm align-middle text-black whitespace-normal";

/* ---------------- DATA ---------------- */
const statusStyle = {
  Running: "bg-[#EEF5FF] text-[#3A84EC]",
  Completed: "bg-[#ECFDF3] text-[#039855]",
  Scheduled: "bg-[#FFEEDB] text-[#F77400]",
  Draft: "bg-[#EEF0F2] text-black",
  Approved: "bg-[#ECFDF3] text-[#039855]",
  Pending: "bg-[#FFF6EB] text-[#D97706]",
  Rejected: "bg-[#FEF2F2] text-[#D92D20]",
};

const recentCampaigns = [
  {
    id: 1,
    name: "Tropical Breeze",
    type: "Automated",
    typeIcon: Clock,
    audience: "-",
    schedule: "15 Nov, 2025",
    status: "Running",
    results: "23",
    action: "Top Up",
    creditsNote: "20 credits remaining",
    creditsWarning: true,
  },
  {
    id: 2,
    name: "Tropical Breeze",
    type: "One-time",
    typeIcon: Target,
    audience: "234",
    schedule: "15 Nov, 2025",
    status: "Completed",
    results: "23",
    action: "View performance",
  },
  {
    id: 3,
    name: "Birthday Wishes",
    type: "Automated",
    typeIcon: Clock,
    audience: "-",
    schedule: "15 Nov, 2025",
    status: "Running",
    results: "23",
    action: "View Performance",
    creditsNote: "1231 credits remaining",
  },
  {
    id: 4,
    name: "Tropical Breeze",
    type: "One-time",
    typeIcon: Target,
    audience: "234",
    schedule: "15 Nov, 2025",
    status: "Scheduled",
    results: "-",
    action: "View",
  },
  {
    id: 5,
    name: "Tropical Breeze",
    type: "One-time",
    typeIcon: Target,
    audience: "234",
    schedule: "15 Nov, 2025",
    status: "Completed",
    results: "23",
    action: "View Performance",
  },
  {
    id: 6,
    name: "Tropical Breeze",
    type: "One-time",
    typeIcon: Target,
    audience: "234",
    schedule: "15 Nov, 2025",
    status: "Draft",
    results: "23",
    action: "Make Payment",
  },
];

const templates = [
  {
    id: 1,
    name: "Order Confirmation",
    body: "Hi {{1}}, your order #{{2}} is confirmed! Track it here: {{3}}",
    category: "Utility",
    status: "Approved",
    created: "12 Nov, 2025",
  },
  {
    id: 2,
    name: "Festive Offer",
    body: "🎉 Diwali Special! Get 20% off on your next order this week only.",
    category: "Marketing",
    status: "Pending",
    created: "10 Nov, 2025",
  },
  {
    id: 3,
    name: "Order Update",
    body: "Hi {{1}}, your order has been shipped. Expected delivery: {{2}}",
    category: "Utility",
    status: "Approved",
    created: "08 Nov, 2025",
  },
  {
    id: 4,
    name: "Birthday Wish",
    body: "Happy Birthday {{1}}! 🎂 Enjoy a special treat on us — show this message in store.",
    category: "Marketing",
    status: "Approved",
    created: "05 Nov, 2025",
  },
  {
    id: 5,
    name: "Feedback Request",
    body: "How was your experience today? Rate us here: {{1}}",
    category: "Utility",
    status: "Rejected",
    created: "02 Nov, 2025",
  },
];

const CampaignTypeCard = ({ icon: Icon, title, description, onClick }) => (
  <Card
    className="w-full cursor-pointer border-[#D2D6DB] rounded-xl p-4 hover:border-primary transition-colors group"
    onClick={onClick}
  >
    <CardContent className="p-0 space-y-2.5">
      <div className="w-11 h-11 rounded-lg bg-primary-light flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-black">{title}</h3>
        <ArrowRight className="w-5 h-5 text-black group-hover:text-primary group-hover:translate-x-1 transition-all" />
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
            ? "bg-[#EEF5FF] text-[#1361CE] font-semibold"
            : "font-medium text-black hover:bg-[#F9FAFB]"
          }`}
      >
        {t.label}
      </button>
    ))}
  </div>
);

export default function CampaignDashboard({ initialTab = "campaigns" }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const filteredCampaigns = recentCampaigns.filter((c) => {
    const matchStatus = status === "all" || c.status.toLowerCase() === status.toLowerCase();
    const matchType = type === "all" || c.type.toLowerCase() === type.toLowerCase();
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchType && matchSearch;
  });

  const filteredTemplates = templates.filter((t) => {
    const matchStatus = status === "all" || t.status.toLowerCase() === status.toLowerCase();
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statusBadge = (value) => (
    <Badge className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[value] || "bg-muted text-muted-foreground"}`}>
      {value}
    </Badge>
  );

  const campaignActions = (c) => (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-8 border-neutral-stroke text-xs font-medium text-black rounded-lg whitespace-nowrap"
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
          <DropdownMenuItem>View</DropdownMenuItem>
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const templateActions = () => (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-8 border-neutral-stroke text-xs font-medium text-black rounded-lg whitespace-nowrap"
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
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const sectionTitle =
    activeTab === "campaigns"
      ? { title: "Recent Campaigns", sub: "Access your recent campaigns and continue managing them easily." }
      : { title: "Message Templates", sub: "Reusable WhatsApp message templates approved for your account." };

  return (
    <div className="h-full overflow-y-auto bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-stroke bg-white">
        <h1 className="text-[20px] font-semibold text-black leading-[28px]">Campaigns</h1>
        <div className="flex items-center gap-1.5 bg-[#F9FAFB] rounded-lg px-3.5 py-1.5 min-w-[90px]">
          <Info className="w-4 h-4 text-black" />
          <span className="text-sm font-normal text-black">Available Credits:</span>
          <span className="text-base font-semibold text-black">54.2</span>
          <span className="icon-[logos--whatsapp-icon] w-5 h-5" />
        </div>
      </div>

      <div className="p-4 space-y-12">
        {/* Banner + campaign type cards */}
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#E6F0FF] via-[#E6F0FF] to-[#B8E6FF] min-h-[264px]">
            <div className="relative z-10 flex flex-col gap-[3px] p-6 max-w-[701px]">
              <h2 className="text-[20px] font-semibold leading-[28px] text-black">
                🏏 <span className="text-[#1361CE]">Cricket Fever</span> Is On — Turn Match Nights Into Packed Tables!
              </h2>
              <p className="text-base text-[#646464] leading-6">
                Launch match-day WhatsApp campaigns with special offers, BOGO deals, and live screening promos to bring customers in during every big game.
              </p>
              <div className="mt-6">
                <Button
                  size="sm"
                  className="bg-[#3A84EC] hover:bg-[#2f6fc9] text-white"
                  onClick={() => navigate("/whatsapp-campaign/create")}
                >
                  Create Campaign
                </Button>
              </div>
            </div>
            <img
              src="/whatsapp/cricket.png"
              alt="Cricket Fever"
              className="absolute right-[69px] top-1/2 -translate-y-1/2 w-[261px] h-[261px] object-cover pointer-events-none hidden md:block"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4">
            <CampaignTypeCard
              icon={Target}
              title="One-Time Shoot Campaigns"
              description="Create and send campaigns for festivals, launches, offers, & announcements whenever you need."
              onClick={() => navigate("/whatsapp-campaign/one-time")}
            />
            <CampaignTypeCard
              icon={TrendingUp}
              title="Automated Campaigns"
              description="Set up campaigns that run automatically based on customer actions like birthdays, inactivity, or purchases."
              onClick={() => navigate("/whatsapp-campaign/automated")}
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
            <SegmentedTabs active={activeTab} onChange={setActiveTab} />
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
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            {activeTab === "templates" && (
              <Button
                className="bg-[#3A84EC] hover:bg-[#2f6fc9] text-white h-9"
                onClick={() => navigate("/whatsapp-campaign/templates/create")}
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
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-1 text-xs text-neutral-content">
                          <c.typeIcon className="w-3.5 h-3.5 shrink-0" />
                          {c.type}
                        </span>
                        {c.creditsWarning ? (
                          <span className="flex items-center gap-1 text-xs text-error-content">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            {c.creditsNote}
                          </span>
                        ) : (
                          c.creditsNote && <span className="text-xs text-neutral-content">{c.creditsNote}</span>
                        )}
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
                  {["Template", "Message Preview", "Category", "Status", "Created", ""].map((h) => (
                    <TableHead key={h} className={HEAD}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTemplates.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className={CELL}>
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#E8F5E9]">
                          <MessageSquare className="h-4 w-4 text-[#25D366]" />
                        </span>
                        <span className="font-semibold text-black">{t.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className={`${CELL} max-w-75 text-neutral-content`}>{t.body}</TableCell>
                    <TableCell className={CELL}>
                      <Badge variant="secondary" className="rounded-md text-xs font-medium text-neutral-content">
                        {t.category}
                      </Badge>
                    </TableCell>
                    <TableCell className={CELL}>{statusBadge(t.status)}</TableCell>
                    <TableCell className={`${CELL} text-xs text-neutral-content`}>{t.created}</TableCell>
                    <TableCell className={`${CELL} text-right`}>
                      <div className="flex justify-end gap-2">{templateActions()}</div>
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
