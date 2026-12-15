// Sample data for the Email (AWS SESv2) overview. Mirrors the shape of
// `@/constants/campaignperformace/sampleDashboardData` so the email charts can be
// a like-for-like copy of the WhatsApp ones, with SES metric names.

export const kpiData = [
  { title: "Campaigns", value: 24, change: "+12.5%", isPositive: true, changeLabel: "vs last month" },
  { title: "Emails Sent", value: "18.2K", change: "+5.2%", isPositive: true, changeLabel: "vs last month" },
  { title: "Open Rate", value: "72.4%", change: "+8.3%", isPositive: true, changeLabel: "vs last month" },
  { title: "Click Rate", value: "3.2%", change: "-10%", isPositive: false, changeLabel: "vs last month" },
  {
    title: "Bounce Rate",
    value: "1.8%",
    change: "+0.4%",
    isPositive: false,
    changeLabel: "vs last month",
    showTooltip: true,
    tooltipContent: "Share of sent emails that SES could not deliver (hard + soft bounces).",
  },
];

// SES delivery funnel for the overview.
export const conversionFunnelData = [
  { name: "Sent", value: 24860, color: "#3B82F6" },
  { name: "Delivered", value: 24102, color: "#22C55E" },
  { name: "Opened", value: 16842, color: "#F59E0B" },
  { name: "Clicked", value: 5264, color: "#EF4444" },
];

export const performanceOverTimeData = [
  { name: "Sent", data: [85, 90, 95, 88, 82, 78, 85, 90, 88, 82, 45, 35, 28, 25, 30] },
  { name: "Delivered", data: [80, 86, 91, 84, 79, 74, 81, 86, 84, 78, 42, 33, 26, 23, 28] },
  { name: "Opened", data: [25, 30, 35, 45, 55, 60, 65, 68, 70, 65, 58, 52, 48, 42, 55] },
  { name: "Clicked", data: [45, 50, 55, 60, 65, 70, 75, 78, 82, 95, 88, 75, 68, 70, 75] },
];

export const topCampaignsData = [
  { name: "Navratri Dhamaka", openRate: 15, clickCount: 15 },
  { name: "Diwali Days", openRate: 110, clickCount: 110 },
  { name: "Midnight Cravings", openRate: 92, clickCount: 92 },
  { name: "Sunday Brunch", openRate: 40, clickCount: 40 },
  { name: "Coffee Club", openRate: 85, clickCount: 85 },
];

// Heatmap: day (0=Sun … 6=Sat), hour (0-23), value = unique recipients that engaged.
const buildHours = (buckets) =>
  buckets.flatMap(([day, values]) => values.map((value, hour) => ({ day, hour, value })));

export const bestTimeToEngageData = {
  overall: buildHours([
    [0, [2000, 2200, 2400, 2600, 2800, 3000, 18000, 20000, 22000, 20000, 6000, 6500, 7000, 7500, 8000, 7000, 8000, 9000, 19000, 21000, 22000, 20000, 5000, 6000]],
    [1, [2000, 2200, 2400, 2600, 2800, 3000, 19000, 21000, 22000, 20000, 6000, 6500, 7000, 7500, 8000, 7000, 8000, 9000, 10000, 12000, 14000, 16000, 5000, 6000]],
    [2, [18000, 19000, 20000, 19000, 2800, 3000, 20000, 22000, 21000, 20000, 6000, 6500, 19000, 20000, 21000, 20000, 8000, 9000, 20000, 22000, 21000, 20000, 5000, 6000]],
    [3, [2000, 2200, 2400, 2600, 2800, 3000, 8000, 9000, 10000, 11000, 6000, 6500, 7000, 7500, 8000, 19000, 20000, 21000, 20000, 12000, 14000, 16000, 5000, 6000]],
    [4, [2000, 2200, 2400, 2600, 2800, 3000, 20000, 22000, 21000, 20000, 6000, 6500, 7000, 7500, 8000, 7000, 8000, 9000, 20000, 22000, 21000, 20000, 5000, 6000]],
    [5, [18000, 19000, 20000, 19000, 2800, 3000, 19000, 21000, 20000, 19000, 6000, 6500, 7000, 7500, 8000, 7000, 8000, 9000, 20000, 22000, 21000, 20000, 5000, 6000]],
    [6, [18000, 19000, 20000, 19000, 2800, 3000, 19000, 21000, 20000, 19000, 6000, 6500, 7000, 7500, 8000, 7000, 8000, 9000, 20000, 22000, 21000, 20000, 5000, 6000]],
  ]),
  opened: buildHours([
    [0, [1400, 1540, 1680, 1820, 1960, 2100, 12600, 14000, 15400, 14000, 4200, 4550, 4900, 5250, 5600, 4900, 5600, 6300, 13300, 14700, 15400, 14000, 3500, 4200]],
    [1, [1400, 1540, 1680, 1820, 1960, 2100, 13300, 14700, 15400, 14000, 4200, 4550, 4900, 5250, 5600, 4900, 5600, 6300, 7000, 8400, 9800, 11200, 3500, 4200]],
    [2, [12600, 13300, 14000, 13300, 1960, 2100, 14000, 15400, 14700, 14000, 4200, 4550, 13300, 14000, 14700, 14000, 5600, 6300, 14000, 15400, 14700, 14000, 3500, 4200]],
    [3, [1400, 1540, 1680, 1820, 1960, 2100, 5600, 6300, 7000, 7700, 4200, 4550, 4900, 5250, 5600, 13300, 14000, 14700, 14000, 8400, 9800, 11200, 3500, 4200]],
    [4, [1400, 1540, 1680, 1820, 1960, 2100, 14000, 15400, 14700, 14000, 4200, 4550, 4900, 5250, 5600, 4900, 5600, 6300, 14000, 15400, 14700, 14000, 3500, 4200]],
    [5, [12600, 13300, 14000, 13300, 1960, 2100, 13300, 14700, 14000, 13300, 4200, 4550, 4900, 5250, 5600, 4900, 5600, 6300, 14000, 15400, 14700, 14000, 3500, 4200]],
    [6, [12600, 13300, 14000, 13300, 1960, 2100, 13300, 14700, 14000, 13300, 4200, 4550, 4900, 5250, 5600, 4900, 5600, 6300, 14000, 15400, 14700, 14000, 3500, 4200]],
  ]),
  clicked: buildHours([
    [0, [1000, 1100, 1200, 1300, 1400, 1500, 9000, 10000, 11000, 10000, 3000, 3250, 3500, 3750, 4000, 3500, 4000, 4500, 9500, 10500, 11000, 10000, 2500, 3000]],
    [1, [1000, 1100, 1200, 1300, 1400, 1500, 9500, 10500, 11000, 10000, 3000, 3250, 3500, 3750, 4000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 2500, 3000]],
    [2, [9000, 9500, 10000, 9500, 1400, 1500, 10000, 11000, 10500, 10000, 3000, 3250, 9500, 10000, 10500, 10000, 4000, 4500, 10000, 11000, 10500, 10000, 2500, 3000]],
    [3, [1000, 1100, 1200, 1300, 1400, 1500, 4000, 4500, 5000, 5500, 3000, 3250, 3500, 3750, 4000, 9500, 10000, 10500, 10000, 6000, 7000, 8000, 2500, 3000]],
    [4, [1000, 1100, 1200, 1300, 1400, 1500, 10000, 11000, 10500, 10000, 3000, 3250, 3500, 3750, 4000, 3500, 4000, 4500, 10000, 11000, 10500, 10000, 2500, 3000]],
    [5, [9000, 9500, 10000, 9500, 1400, 1500, 9500, 10500, 10000, 9500, 3000, 3250, 3500, 3750, 4000, 3500, 4000, 4500, 10000, 11000, 10500, 10000, 2500, 3000]],
    [6, [9000, 9500, 10000, 9500, 1400, 1500, 9500, 10500, 10000, 9500, 3000, 3250, 3500, 3750, 4000, 3500, 4000, 4500, 10000, 11000, 10500, 10000, 2500, 3000]],
  ]),
};

// SES event-type breakdown. Every event type SESv2 can publish via SNS.
export const sesEventStatuses = [
  { label: "Send", value: 24860, color: "#2563EB" },
  { label: "Delivery", value: 24102, color: "#0F9F87" },
  { label: "Open", value: 16842, color: "#8B5CF6" },
  { label: "Click", value: 5264, color: "#F59E0B" },
  { label: "Bounce", value: 758, color: "#EF4444" },
  { label: "Complaint", value: 19, color: "#64748B" },
  { label: "DeliveryDelay", value: 134, color: "#EA580C" },
  { label: "Reject", value: 21, color: "#BE123C" },
  { label: "Subscription", value: 214, color: "#0891B2" },
  { label: "Unsubscribe", value: 86, color: "#475569" },
  { label: "Rendering Failure", value: 7, color: "#7C2D12" },
  { label: "Suppression", value: 63, color: "#6B7280" },
];

const campaignMetrics = (overrides) => ({
  emailsSent: 12121,
  delivered: 12121,
  opened: 10012,
  clicks: 4521,
  bounces: 121,
  complaints: 3,
  rejected: 0,
  delayed: 42,
  unsubscribed: 17,
  openRate: 82.6,
  clickRate: 37.3,
  bounceRate: 1.0,
  complaintRate: 0.02,
  ctor: 45.2,
  ...overrides,
});

const trend = (seed) => ({
  sent: seed,
  read: seed.map((v) => Math.round(v * 0.62)),
  clicks: seed.map((v) => Math.round(v * 0.21)),
  delivered: seed.map((v) => Math.round(v * 0.98)),
});

const WEEK = [60, 80, 50, 100, 30, 60, 70];
const WEEK_DATES = ["3 Jun", "4 Jun", "5 Jun", "6 Jun", "7 Jun", "8 Jun", "9 Jun"];

const sentVsClick = (seed) => ({
  dates: WEEK_DATES,
  sent: seed,
  delivered: seed.map((v) => Math.round(v * 0.98)),
  opened: seed.map((v) => Math.round(v * 0.62)),
  clicks: seed.map((v) => Math.round(v * 0.21)),
});

export const sampleCampaigns = [
  {
    id: "email-cmp-01",
    title: "Chilling Winters",
    sentDate: "2025-06-03",
    status: "Completed",
    campaignTypes: ["Newsletter"],
    thumbnail: null,
    metrics: campaignMetrics({ clicks: 4521 }),
    sentVsClickData: sentVsClick(WEEK),
    trendData: trend(WEEK),
  },
  {
    id: "email-cmp-02",
    title: "November Product Update",
    sentDate: "2025-11-01",
    status: "Completed",
    campaignTypes: ["Promotional"],
    thumbnail: null,
    metrics: campaignMetrics({ emailsSent: 8450, delivered: 8291, opened: 6220, clicks: 1985, bounces: 159, complaints: 5, unsubscribed: 24, openRate: 75.0, clickRate: 23.9, bounceRate: 1.9, complaintRate: 0.06, ctor: 31.9 }),
    sentVsClickData: sentVsClick(WEEK),
    trendData: trend(WEEK),
  },
  {
    id: "email-cmp-03",
    title: "Welcome Series — Week 1",
    sentDate: "2025-11-14",
    status: "Automated Campaign",
    campaignTypes: ["Automated"],
    thumbnail: null,
    metrics: campaignMetrics({ emailsSent: 6190, delivered: 6042, opened: 4420, clicks: 1424, bounces: 148, complaints: 2, unsubscribed: 11, openRate: 73.2, clickRate: 23.6, bounceRate: 2.4, complaintRate: 0.03, ctor: 32.2 }),
    sentVsClickData: sentVsClick(WEEK),
    trendData: trend(WEEK),
  },
  {
    id: "email-cmp-04",
    title: "Winter Flash Sale — Live",
    sentDate: "2026-12-12",
    status: "Running",
    campaignTypes: ["Promotional"],
    thumbnail: null,
    // Send is still in flight: counts trail the audience, so rates read low for now.
    metrics: campaignMetrics({
      emailsSent: 7420,
      delivered: 7284,
      opened: 3105,
      clicks: 892,
      bounces: 96,
      complaints: 1,
      delayed: 210,
      unsubscribed: 8,
      openRate: 42.6,
      clickRate: 12.2,
      bounceRate: 1.3,
      complaintRate: 0.01,
      ctor: 28.7,
    }),
    sentVsClickData: sentVsClick([280, 640, 910, 1180, 1420, 1650, 1340]),
    trendData: trend([280, 640, 910, 1180, 1420, 1650, 1340]),
  },
  {
    id: "email-cmp-05",
    title: "New Year Eve Blast",
    sentDate: "2026-12-31",
    status: "Scheduled",
    campaignTypes: ["Festival"],
    thumbnail: null,
    metrics: campaignMetrics({ emailsSent: 0, delivered: 0, opened: 0, clicks: 0, bounces: 0, complaints: 0, rejected: 0, delayed: 0, unsubscribed: 0, openRate: 0, clickRate: 0, bounceRate: 0, complaintRate: 0, ctor: 0 }),
    sentVsClickData: { dates: [], sent: [], delivered: [], opened: [], clicks: [] },
    trendData: trend([]),
  },
];

// Opens by country. SAMPLE ONLY: SES puts the opener's IP in
// raw_event.open.ipAddress, which the sesEvent model keeps unindexed, so no
// country is derivable until that is surfaced and geolocated.
export const customersByCountryData = [
  { country: "United States", code: "US", opens: 6280, share: 37.3 },
  { country: "India", code: "IN", opens: 4210, share: 25.0 },
  { country: "United Kingdom", code: "GB", opens: 2240, share: 13.3 },
  { country: "Canada", code: "CA", opens: 1680, share: 10.0 },
  { country: "Australia", code: "AU", opens: 1270, share: 7.5 },
  { country: "Other", code: "OT", opens: 1162, share: 6.9 },
];

// Devices and clients that opened. SAMPLE ONLY: both need
// raw_event.open.userAgent parsed (device class + mail client), which the
// sesEvent model stores raw and never surfaces.
export const opensByDeviceData = [
  { name: "Mobile", opens: 9840, share: 58.4 },
  { name: "Desktop", opens: 5210, share: 30.9 },
  { name: "Tablet", opens: 1180, share: 7.0 },
  { name: "Other", opens: 612, share: 3.7 },
];

export const opensByClientData = [
  { name: "Gmail", opens: 7120, share: 42.3 },
  { name: "Apple Mail", opens: 3940, share: 23.4 },
  { name: "Outlook", opens: 2860, share: 17.0 },
  { name: "Yahoo Mail", opens: 1410, share: 8.4 },
  { name: "Other", opens: 1512, share: 8.9 },
];

// ---- Campaign Details page ----
export const campaignDetailsFunnelData = [
  { name: "Sent", value: 12121 },
  { name: "Delivered", value: 12000 },
  { name: "Opened", value: 10012 },
  { name: "Clicked", value: 4521 },
];

export const campaignDetailsPerformanceData = {
  sent: [620, 810, 780, 505, 550, 660, 990, 760, 820, 770, 150, 420, 450, 620, 250],
  opened: [400, 520, 500, 325, 355, 425, 640, 490, 530, 495, 95, 270, 290, 400, 160],
  clicked: [180, 235, 225, 145, 160, 190, 290, 220, 240, 225, 42, 120, 130, 180, 72],
};

export const campaignDetailsDates = Array.from({ length: 15 }, (_, i) => {
  const date = new Date(2026, 5, i + 1); // June 2026
  return `${date.getDate()} Jun`;
});

// Recipients still awaiting an SES event, so no device or open time yet.
export const emailCampaignRecipients = [
  { id: 1, name: "Karan Shah", email: "karan.s@petpooja.com", status: "Clicked" },
  { id: 2, name: "Suresh Kumar", email: "suresh.k@petpooja.com", status: "Opened" },
  { id: 3, name: "Priya Verma", email: "priya.v@petpooja.com", status: "Clicked" },
  { id: 4, name: "Vikram Singh", email: "vikram.s@petpooja.com", status: "Delivered" },
  { id: 5, name: "Anita Desai", email: "anita.d@petpooja.com", status: "Opened" },
  { id: 6, name: "Nisha Patel", email: "nisha.p@petpooja.com", status: "Bounced" },
  { id: 7, name: "Rahul Mehta", email: "rahul.m@petpooja.com", status: "Delivered" },
  { id: 8, name: "Sneha Iyer", email: "sneha.i@petpooja.com", status: "Unsubscribed" },
];
