import {
  ACQUISITION_SOURCES,
  CHANNEL_ENGAGEMENT_BY_TIMEFRAME,
  GROWTH_SERIES_BY_TIMEFRAME,
  LIFECYCLE_STAGES,
  SEGMENT_LTV_RANKING,
} from "./insightsData.js"

const CHANNEL_SCALE = {
  "All Channels": 1,
  RCS: 0.74,
  WhatsApp: 0.81,
  Email: 0.73,
}

export function getFilteredGrowthSeries(timeframe = "90d", channel = "All Channels") {
  const base = GROWTH_SERIES_BY_TIMEFRAME[timeframe] || GROWTH_SERIES_BY_TIMEFRAME["90d"]
  return base.map((row) => {
    const reachable =
      channel === "RCS"
        ? row.rcs
        : channel === "WhatsApp"
          ? row.whatsapp
          : channel === "Email"
            ? row.email
            : Math.max(row.rcs, row.whatsapp)
    return {
      ...row,
      reachable,
    }
  })
}

export function getFilteredChannelEngagement(timeframe = "90d", channel = "All Channels") {
  const rows =
    CHANNEL_ENGAGEMENT_BY_TIMEFRAME[timeframe] || CHANNEL_ENGAGEMENT_BY_TIMEFRAME["90d"]
  if (channel === "All Channels") return rows
  return rows.filter((r) => r.channel === channel)
}

export function getScaledLifecycleStages(channel = "All Channels") {
  const factor = CHANNEL_SCALE[channel] ?? 1
  return LIFECYCLE_STAGES.map((stage) => ({
    ...stage,
    count: Math.round(stage.count * factor),
  }))
}

export function getScaledAcquisitionSources(channel = "All Channels") {
  const factor = CHANNEL_SCALE[channel] ?? 1
  return ACQUISITION_SOURCES.map((row) => ({
    ...row,
    contacts: Math.round(row.contacts * factor),
  }))
}

export function computeInsightsKpis(timeframe = "90d", channel = "All Channels") {
  const growth = getFilteredGrowthSeries(timeframe, channel)
  const latest = growth[growth.length - 1]
  const first = growth[0]

  const growthPct =
    first && first.total > 0
      ? (((latest.total - first.total) / first.total) * 100).toFixed(1)
      : "0.0"

  const rcsReachPct = latest.total > 0 ? ((latest.rcs / latest.total) * 100).toFixed(1) : "0.0"

  const engRows = getFilteredChannelEngagement(timeframe, channel)
  const avgEngagement =
    engRows.length > 0
      ? (engRows.reduce((sum, r) => sum + r.rate, 0) / engRows.length).toFixed(1)
      : "0.0"

  const totalStageContacts = LIFECYCLE_STAGES.reduce((s, x) => s + x.count, 0)
  const weightedLtv =
    totalStageContacts > 0
      ? Math.round(
          LIFECYCLE_STAGES.reduce((s, x) => s + x.count * x.avgLtv, 0) / totalStageContacts
        )
      : 0

  const activeContacts = Math.round(latest.reachable * 0.78)

  return {
    totalContacts: latest.total,
    growthPct: `+${growthPct}%`,
    activeContacts,
    rcsReachable: latest.rcs,
    rcsReachPct: `${rcsReachPct}%`,
    avgEngagement: `${avgEngagement}%`,
    avgLtv: weightedLtv,
  }
}

export function buildInsightsCsv(segments = SEGMENT_LTV_RANKING) {
  const header = ["Segment", "Contacts", "Average LTV (INR)", "RCS Opt-In %", "Repeat Rate %"].join(",")
  const rows = segments.map((s) =>
    [s.segment, s.contacts, s.ltv, `${s.rcsOptIn}%`, `${s.repeatRate}%`].join(",")
  )
  return [header, ...rows].join("\n")
}
