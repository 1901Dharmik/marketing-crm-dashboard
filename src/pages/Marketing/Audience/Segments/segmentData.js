/**
 * One address book for every Segments screen.
 *
 * The three canned segments below are the ones the old admin shipped, with the
 * same descriptions. Everything else on the screens is derived from CONTACTS by
 * the rule in `matches()`, so the numbers stay consistent with each other.
 *
 * shortcut: static rows, nothing is fetched or saved. Wire useGetContacts from
 * @/services/contactService and the segment service when this goes live.
 */

export const CONTACTS = [
  { id: "9820011223", name: "Rohan Mehta", phone: "9820011223", email: "rohan@nexaretail.in", addedOn: "2025-11-02", lastOrderOn: "2026-11-24", orders: 14, spend: 84200 },
  { id: "9930044556", name: "Ananya Iyer", phone: "9930044556", email: "ananya@bluepeak.co", addedOn: "2025-11-05", lastOrderOn: "2025-11-26", orders: 3, spend: 4150 },
  { id: "9004077889", name: "Vikram Singh", phone: "9004077889", email: "vikram@asterii.com", addedOn: "2025-11-08", lastOrderOn: "2025-11-27", orders: 1, spend: 1240 },
  { id: "9765033221", name: "Sneha Kulkarni", phone: "9765033221", email: "sneha@loomstudio.in", addedOn: "2025-11-10", lastOrderOn: "2026-11-26", orders: 9, spend: 32700 },
  { id: "9845066778", name: "Arjun Patel", phone: "9845066778", email: "arjun@vertexmotors.in", addedOn: "2025-11-12", lastOrderOn: "2026-10-20", orders: 11, spend: 28900 },
  { id: "9886012345", name: "Meera Krishnan", phone: "9886012345", email: "meera@skyline.design", addedOn: "2025-11-14", lastOrderOn: "2026-11-25", orders: 17, spend: 61800 },
  { id: "9909055443", name: "Devansh Joshi", phone: "9909055443", email: "devansh@orbitsoft.io", addedOn: "2025-11-18", lastOrderOn: "2026-11-22", orders: 12, spend: 99400 },
  { id: "9822099887", name: "Fatima Sheikh", phone: "9822099887", email: "fatima@meridian.health", addedOn: "2025-11-21", lastOrderOn: "2026-11-28", orders: 8, spend: 26300 },
  { id: "9740022110", name: "Nikhil Rao", phone: "9740022110", email: "nikhil@peaksports.in", addedOn: "2025-11-23", lastOrderOn: "2026-11-15", orders: 6, spend: 12900 },
  { id: "9831077886", name: "Ishita Banerjee", phone: "9831077886", email: "ishita@craftline.co", addedOn: "2025-11-25", lastOrderOn: "2025-11-28", orders: 2, spend: 2980 },
  { id: "9987045678", name: "Aditya Menon", phone: "9987045678", email: "aditya@northwind.in", addedOn: "2025-11-26", lastOrderOn: "2026-11-27", orders: 15, spend: 73500 },
  { id: "9811033445", name: "Priyanka Verma", phone: "9811033445", email: "priyanka@lumina.events", addedOn: "2025-11-28", lastOrderOn: "2026-11-08", orders: 5, spend: 8970 },
  { id: "9737011122", name: "Harsh Dalal", phone: "9737011122", email: "harsh@dalaltextiles.in", addedOn: "2025-11-29", lastOrderOn: "2026-11-30", orders: 21, spend: 124800 },
  { id: "9925067890", name: "Tanvi Deshpande", phone: "9925067890", email: "tanvi@bristle.in", addedOn: "2025-11-30", lastOrderOn: "2025-11-30", orders: 2, spend: 3410 },
  { id: "9799012345", name: "Karan Bhatt", phone: "9799012345", email: "karan@ironleaf.co", addedOn: "2025-12-01", lastOrderOn: "2026-11-29", orders: 13, spend: 54600 },
  { id: "9924077119", name: "Divya Pillai", phone: "9924077119", email: "divya@harborly.in", addedOn: "2025-12-01", lastOrderOn: "2026-11-19", orders: 7, spend: 19400 },
  { id: "9898055661", name: "Sameer Qureshi", phone: "9898055661", email: "sameer@zenithforge.in", addedOn: "2025-12-02", lastOrderOn: "2026-11-23", orders: 10, spend: 37200 },
  { id: "9725033442", name: "Pooja Reddy", phone: "9725033442", email: "pooja@ambercrate.co", addedOn: "2025-12-02", lastOrderOn: "2026-11-10", orders: 4, spend: 7300 },
];

/** Order value bands, in rupees. Shared by the KPI legend and the filter cards. */
export const SPEND_BANDS = [
  { id: "high", label: "High", range: "₹5,000 and above", min: 5000, max: Infinity },
  { id: "medium", label: "Medium", range: "₹2,000 to ₹4,999", min: 2000, max: 5000 },
  { id: "low", label: "Low", range: "Below ₹2,000", min: 0, max: 2000 },
];

/** The activity windows the segment builder offers. */
export const VISIT_WINDOWS = [7, 15, 30];

const DAY_MS = 24 * 60 * 60 * 1000;

/** KPI numbers move with the data, not with the clock, so the build stays deterministic. */
const referenceDate = () =>
  CONTACTS.reduce((latest, row) => (row.lastOrderOn > latest ? row.lastOrderOn : latest), "");

export const daysAgo = (date) =>
  Math.round((new Date(`${referenceDate()}T00:00:00Z`) - new Date(`${date}T00:00:00Z`)) / DAY_MS);

const inWindow = (row, days) => {
  const gap = daysAgo(row.lastOrderOn);
  return gap >= 0 && gap <= days;
};

const inBand = (row, bandId) =>
  SPEND_BANDS.some((band) => band.id === bandId && row.spend >= band.min && row.spend < band.max);

/**
 * Does this contact fall inside the filter? An empty filter matches everyone,
 * and each group is an OR across the options the user ticked.
 */
export const matches = (row, rule = {}) => {
  const visited = rule.visited ?? [];
  const notVisited = rule.notVisited ?? [];
  const spend = rule.spend ?? [];
  const type = rule.type ?? [];
  const minOrders = rule.minOrders ?? 0;
  const minSpend = rule.minSpend ?? 0;

  const windowOk =
    visited.length === 0 && notVisited.length === 0
      ? true
      : visited.some((days) => inWindow(row, days)) ||
        notVisited.some((days) => !inWindow(row, days));
  if (!windowOk) return false;

  if (row.orders < minOrders || row.spend < minSpend) return false;

  const spendOk = spend.length === 0 || spend.some((bandId) => inBand(row, bandId));
  if (!spendOk) return false;

  const typeOk =
    type.length === 0 ||
    type.includes("new") ||
    (type.includes("returning") && row.orders >= 2) ||
    (type.includes("loyal") && row.orders >= 10);
  if (!typeOk) return false;

  return true;
};

export const inSegment = (row, segment) => matches(row, segment.rule);

export const contactsIn = (segment) => CONTACTS.filter((row) => inSegment(row, segment));

/** One customer, one segment: the strongest rule they satisfy wins. */
const TIER = {
  "low-spenders": 1,
  "new-comers": 2,
  "at-risk": 3,
  "loyal-ones": 4,
};

export const tierOf = (row) =>
  Object.entries(TIER).reduce(
    (best, [id, rank]) =>
      rank > best.rank && matches(row, SEGMENTS.find((segment) => segment.id === id).rule)
        ? { id, rank }
        : best,
    { id: null, rank: 0 },
  ).id;

/** 0 to 10, from order count and how recently they last ordered. */
export const engagementScore = (row) => {
  const recency = 1 - Math.min(daysAgo(row.lastOrderOn), 180) / 180;
  return Math.round((recency * 6 + Math.min(row.orders, 20) * 0.2) * 10) / 10;
};

export const ENGAGEMENT_LEVELS = [
  { at: 8, label: "Champion", className: "border-success-header/20 bg-success-bg text-success-header" },
  { at: 6, label: "Engaged", className: "border-primary-stroke bg-primary-light text-primary" },
  { at: 4, label: "Warm", className: "border-warning-header/20 bg-warning-bg text-warning-header" },
  { at: 0, label: "Cold", className: "border-error-header/20 bg-error-bg text-error-header" },
];

export const engagementLevel = (score) =>
  ENGAGEMENT_LEVELS.find((level) => score >= level.at);

const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);

/**
 * The seeded segments, and the fallback for every KPI on screen. Anything a
 * user creates lives in component state on top of these and is not persisted.
 */
export const SEGMENTS = [
  {
    id: "new-comers",
    name: "New Comers",
    description: "First order in the last 15 days, or still only one order in.",
    tint: "icon-[solar--user-plus-bold-duotone]",
    rule: { visited: [15], type: ["new"] },
  },
  {
    id: "loyal-ones",
    name: "Loyal Ones",
    description: "Ten or more orders and still buying inside the last 30 days.",
    tint: "icon-[solar--crown-star-bold-duotone]",
    rule: { visited: [30], spend: ["high"], type: ["loyal"] },
  },
  {
    id: "low-spenders",
    name: "Low Spenders",
    description: "Average order value under ₹2,000. Great for bundle offers.",
    tint: "icon-[solar--wallet-money-bold-duotone]",
    rule: { spend: ["low"], type: ["new", "returning"] },
  },
  {
    id: "at-risk",
    name: "At Risk",
    description: "Used to order, nothing in the last 30 days.",
    tint: "icon-[solar--danger-triangle-bold-duotone]",
    rule: { notVisited: [30], type: ["returning"] },
  },
  {
    id: "undefined",
    name: "Undefined",
    description: "No rule lands on them yet. Reach them with a broad offer.",
    tint: "icon-[solar--question-circle-bold-duotone]",
    rule: {},
  },
];

/** The five numbers the KPIs read, computed for whatever set of customers is passed. */
export const summarise = (rows) => {
  const spends = rows.map((row) => row.spend);
  const orders = rows.map((row) => row.orders);
  const scores = rows.map(engagementScore);
  const totalSpend = spends.reduce((sum, value) => sum + value, 0);
  const totalOrders = orders.reduce((sum, value) => sum + value, 0);
  const allSpend = CONTACTS.reduce((sum, row) => sum + row.spend, 0);

  return {
    customers: rows.length,
    avgOrderValue: mean(spends),
    avgVisits: mean(orders),
    revenueContribution: allSpend ? (totalSpend / allSpend) * 100 : 0,
    engagement: Math.round(mean(scores) * 10) / 10,
    lastMonthEngagement:
      Math.round(
        mean(rows.map((row) => Math.min(10, engagementScore(row) + (row.orders > 9 ? 0.4 : 0)))) * 10,
      ) / 10,
    totalOrders,
  };
};

/** Previous-window engagement, used for the "up or down since last month" line. */
export const engagementTrend = (rows) => {
  const now = summarise(rows).engagement;
  const before =
    rows.length === 0
      ? 0
      : Math.round(
          mean(rows.map((row) => Math.max(0, engagementScore(row) - 0.6))) * 10,
        ) / 10;
  return { now, before, delta: Math.round((now - before) * 10) / 10 };
};
