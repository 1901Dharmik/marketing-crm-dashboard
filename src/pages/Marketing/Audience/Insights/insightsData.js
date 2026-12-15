export const INSIGHTS_TIMEFRAMES = [
  { id: "30d", label: "30 Days" },
  { id: "90d", label: "90 Days" },
  { id: "1y", label: "12 Months" },
]

export const INSIGHTS_CHANNELS = ["All Channels", "RCS", "WhatsApp", "Email"]

export const GROWTH_SERIES_BY_TIMEFRAME = {
  "30d": [
    { period: "W1", total: 11240, rcs: 7820, whatsapp: 9120, email: 8450 },
    { period: "W2", total: 11680, rcs: 8290, whatsapp: 9440, email: 8710 },
    { period: "W3", total: 12150, rcs: 8790, whatsapp: 9780, email: 8960 },
    { period: "W4", total: 12640, rcs: 9380, whatsapp: 10190, email: 9240 },
  ],
  "90d": [
    { period: "Oct W1", total: 9820, rcs: 6410, whatsapp: 7980, email: 7520 },
    { period: "Oct W3", total: 10340, rcs: 6920, whatsapp: 8410, email: 7840 },
    { period: "Nov W1", total: 10890, rcs: 7450, whatsapp: 8820, email: 8160 },
    { period: "Nov W3", total: 11420, rcs: 8010, whatsapp: 9240, email: 8510 },
    { period: "Dec W1", total: 12010, rcs: 8690, whatsapp: 9690, email: 8880 },
    { period: "Dec W2", total: 12640, rcs: 9380, whatsapp: 10190, email: 9240 },
  ],
  "1y": [
    { period: "Feb", total: 6420, rcs: 3420, whatsapp: 5110, email: 4980 },
    { period: "Apr", total: 7380, rcs: 4290, whatsapp: 5940, email: 5620 },
    { period: "Jun", total: 8460, rcs: 5280, whatsapp: 6820, email: 6390 },
    { period: "Aug", total: 9620, rcs: 6380, whatsapp: 7810, email: 7240 },
    { period: "Oct", total: 10940, rcs: 7610, whatsapp: 8890, email: 8210 },
    { period: "Dec", total: 12640, rcs: 9380, whatsapp: 10190, email: 9240 },
  ],
}

export const LIFECYCLE_STAGES = [
  { id: "champions", name: "Champions", count: 2480, color: "#0563E6", avgLtv: 8450, growth: "+14.2%" },
  { id: "loyal", name: "Loyal Repeat", count: 3620, color: "#039855", avgLtv: 5280, growth: "+9.8%" },
  { id: "potential", name: "Potential Loyalists", count: 2340, color: "#3A84EC", avgLtv: 2940, growth: "+11.4%" },
  { id: "new", name: "New Contacts", count: 1890, color: "#D9A541", avgLtv: 1420, growth: "+18.6%" },
  { id: "at_risk", name: "At Risk", count: 1420, color: "#F79009", avgLtv: 3180, growth: "-4.1%" },
  { id: "dormant", name: "Dormant", count: 890, color: "#9DA4AE", avgLtv: 1120, growth: "-6.3%" },
]

export const ACQUISITION_SOURCES = [
  { source: "POS / E-Bill", contacts: 4320, conversion: 42 },
  { source: "QR / In-Store", contacts: 3180, conversion: 38 },
  { source: "Website Forms", contacts: 2290, conversion: 31 },
  { source: "Meta Lead Ads", contacts: 1680, conversion: 27 },
  { source: "Referrals", contacts: 1170, conversion: 51 },
]

export const CHANNEL_ENGAGEMENT_BY_TIMEFRAME = {
  "30d": [
    { id: "rcs-w1", period: "W1", rate: 79.4, channel: "RCS" },
    { id: "rcs-w2", period: "W2", rate: 81.2, channel: "RCS" },
    { id: "rcs-w3", period: "W3", rate: 83.8, channel: "RCS" },
    { id: "rcs-w4", period: "W4", rate: 85.6, channel: "RCS" },
    { id: "wa-w1", period: "W1", rate: 74.1, channel: "WhatsApp" },
    { id: "wa-w2", period: "W2", rate: 75.8, channel: "WhatsApp" },
    { id: "wa-w3", period: "W3", rate: 76.5, channel: "WhatsApp" },
    { id: "wa-w4", period: "W4", rate: 78.2, channel: "WhatsApp" },
    { id: "em-w1", period: "W1", rate: 31.4, channel: "Email" },
    { id: "em-w2", period: "W2", rate: 33.1, channel: "Email" },
    { id: "em-w3", period: "W3", rate: 34.8, channel: "Email" },
    { id: "em-w4", period: "W4", rate: 36.2, channel: "Email" },
  ],
  "90d": [
    { id: "rcs-m1", period: "Oct W1", rate: 74.2, channel: "RCS" },
    { id: "rcs-m2", period: "Oct W3", rate: 76.8, channel: "RCS" },
    { id: "rcs-m3", period: "Nov W1", rate: 79.1, channel: "RCS" },
    { id: "rcs-m4", period: "Nov W3", rate: 81.5, channel: "RCS" },
    { id: "rcs-m5", period: "Dec W1", rate: 83.9, channel: "RCS" },
    { id: "rcs-m6", period: "Dec W2", rate: 85.6, channel: "RCS" },
    { id: "wa-m1", period: "Oct W1", rate: 71.0, channel: "WhatsApp" },
    { id: "wa-m2", period: "Oct W3", rate: 72.4, channel: "WhatsApp" },
    { id: "wa-m3", period: "Nov W1", rate: 73.9, channel: "WhatsApp" },
    { id: "wa-m4", period: "Nov W3", rate: 75.2, channel: "WhatsApp" },
    { id: "wa-m5", period: "Dec W1", rate: 76.8, channel: "WhatsApp" },
    { id: "wa-m6", period: "Dec W2", rate: 78.2, channel: "WhatsApp" },
    { id: "em-m1", period: "Oct W1", rate: 28.6, channel: "Email" },
    { id: "em-m2", period: "Oct W3", rate: 30.1, channel: "Email" },
    { id: "em-m3", period: "Nov W1", rate: 31.8, channel: "Email" },
    { id: "em-m4", period: "Nov W3", rate: 33.4, channel: "Email" },
    { id: "em-m5", period: "Dec W1", rate: 34.9, channel: "Email" },
    { id: "em-m6", period: "Dec W2", rate: 36.2, channel: "Email" },
  ],
  "1y": [
    { id: "rcs-y1", period: "Feb", rate: 68.4, channel: "RCS" },
    { id: "rcs-y2", period: "Apr", rate: 71.9, channel: "RCS" },
    { id: "rcs-y3", period: "Jun", rate: 75.2, channel: "RCS" },
    { id: "rcs-y4", period: "Aug", rate: 78.8, channel: "RCS" },
    { id: "rcs-y5", period: "Oct", rate: 82.4, channel: "RCS" },
    { id: "rcs-y6", period: "Dec", rate: 85.6, channel: "RCS" },
    { id: "wa-y1", period: "Feb", rate: 67.2, channel: "WhatsApp" },
    { id: "wa-y2", period: "Apr", rate: 69.5, channel: "WhatsApp" },
    { id: "wa-y3", period: "Jun", rate: 71.8, channel: "WhatsApp" },
    { id: "wa-y4", period: "Aug", rate: 74.1, channel: "WhatsApp" },
    { id: "wa-y5", period: "Oct", rate: 76.4, channel: "WhatsApp" },
    { id: "wa-y6", period: "Dec", rate: 78.2, channel: "WhatsApp" },
    { id: "em-y1", period: "Feb", rate: 24.8, channel: "Email" },
    { id: "em-y2", period: "Apr", rate: 27.1, channel: "Email" },
    { id: "em-y3", period: "Jun", rate: 29.4, channel: "Email" },
    { id: "em-y4", period: "Aug", rate: 31.6, channel: "Email" },
    { id: "em-y5", period: "Oct", rate: 33.9, channel: "Email" },
    { id: "em-y6", period: "Dec", rate: 36.2, channel: "Email" },
  ],
}

export const SEGMENT_LTV_RANKING = [
  { segment: "VIP High Value", ltv: 8450, contacts: 1420, rcsOptIn: 88, repeatRate: 74 },
  { segment: "Loyal Repeat", ltv: 5280, contacts: 3620, rcsOptIn: 81, repeatRate: 62 },
  { segment: "Weekend Diners", ltv: 4120, contacts: 2490, rcsOptIn: 79, repeatRate: 53 },
  { segment: "Birthday Club", ltv: 3640, contacts: 1840, rcsOptIn: 84, repeatRate: 48 },
  { segment: "At Risk Diners", ltv: 3180, contacts: 1420, rcsOptIn: 68, repeatRate: 19 },
  { segment: "New Comers", ltv: 1420, contacts: 1890, rcsOptIn: 76, repeatRate: 28 },
]
