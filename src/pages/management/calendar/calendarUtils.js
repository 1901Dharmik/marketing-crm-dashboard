import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from "date-fns"

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

export const CALENDAR_CHANNELS = [
  "All Channels",
  "RCS",
  "WhatsApp",
  "Email",
  "Meta",
  "Google Ads",
  "Swiggy Dineout",
  "Zomato",
]

export function toDateKey(date) {
  return format(date, "yyyy-MM-dd")
}

/**
 * Builds all calendar cells for a Month-wise grid (Sunday-Saturday weeks).
 */
export function buildMonthGridDays(anchorDate, referenceToday = new Date()) {
  const monthStart = startOfMonth(anchorDate)
  const monthEnd = endOfMonth(anchorDate)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
  const todayStr = toDateKey(referenceToday)

  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((date) => {
    const dateStr = toDateKey(date)
    return {
      date,
      dateStr,
      dayNumber: format(date, "d"),
      isCurrentMonth: isSameMonth(date, anchorDate),
      isToday: dateStr === todayStr,
      isPast: dateStr < todayStr,
      isFuture: dateStr > todayStr,
    }
  })
}

/**
 * Builds 7 calendar cells for a Week-wise grid (Sunday-Saturday).
 */
export function buildWeekGridDays(anchorDate, referenceToday = new Date()) {
  const weekStart = startOfWeek(anchorDate, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(anchorDate, { weekStartsOn: 0 })
  const todayStr = toDateKey(referenceToday)

  return eachDayOfInterval({ start: weekStart, end: weekEnd }).map((date) => {
    const dateStr = toDateKey(date)
    return {
      date,
      dateStr,
      dayNumber: format(date, "d"),
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      isPast: dateStr < todayStr,
      isFuture: dateStr > todayStr,
    }
  })
}

export function stepCalendarDate(anchorDate, viewMode, direction) {
  const delta = direction >= 0 ? 1 : -1
  if (viewMode === "Week-wise") {
    return delta > 0 ? addWeeks(anchorDate, 1) : subWeeks(anchorDate, 1)
  }
  return delta > 0 ? addMonths(anchorDate, 1) : subMonths(anchorDate, 1)
}

export function formatPeriodLabel(anchorDate, viewMode) {
  if (viewMode === "Week-wise") {
    const start = startOfWeek(anchorDate, { weekStartsOn: 0 })
    const end = endOfWeek(anchorDate, { weekStartsOn: 0 })
    return `${format(start, "d MMM")} – ${format(end, "d MMM, yyyy")}`
  }
  return format(anchorDate, "MMMM, yyyy")
}

export function filterCalendarEvents(events = [], selectedChannel = "All Channels") {
  if (!selectedChannel || selectedChannel === "All Channels") {
    return events
  }
  const needle = selectedChannel.toLowerCase()
  return events.filter((event) => {
    const list = [
      ...(Array.isArray(event.channels) ? event.channels : []),
      ...(event.channel ? [event.channel] : []),
    ]
    return list.some((ch) => {
      const norm = String(ch || "").toLowerCase()
      if (needle === "meta") {
        return norm.includes("meta") || norm.includes("facebook") || norm.includes("instagram")
      }
      return norm === needle || norm.includes(needle)
    })
  })
}

export function summarizeDateEvents(events = [], dateStr, todayStr) {
  const dateEvents = events.filter((e) => e.date === dateStr)
  const adsEvents = dateEvents.filter((e) => e.eventType === "ads" || !e.eventType)
  const campaignEvents = dateEvents.filter((e) => e.eventType === "campaign")

  const statusOf = (item) => String(item.type || item.status || "").toLowerCase()

  const completed = dateEvents.filter((e) => statusOf(e) === "completed").length
  const running = dateEvents.filter(
    (e) => statusOf(e) === "running" || statusOf(e) === "automated campaign"
  ).length
  const scheduled = dateEvents.filter((e) => statusOf(e) === "scheduled").length

  const channelSet = new Set()
  dateEvents.forEach((e) => {
    if (Array.isArray(e.channels) && e.channels.length > 0) {
      e.channels.forEach((ch) => channelSet.add(ch))
    } else if (e.channel) {
      channelSet.add(e.channel)
    }
  })

  const totalBudget = dateEvents.reduce(
    (sum, e) => sum + (Number(e.amount ?? e.budget) || 0),
    0
  )

  return {
    isPast: dateStr < todayStr,
    isToday: dateStr === todayStr,
    isFuture: dateStr > todayStr,
    completed,
    running,
    scheduled,
    channels: Array.from(channelSet),
    hasEvents: dateEvents.length > 0,
    adsCount: adsEvents.length,
    campaignsCount: campaignEvents.length,
    totalBudget,
    items: dateEvents,
  }
}

export function calculateVisibleBudget(events = [], anchorDate, viewMode = "Month-wise") {
  if (viewMode === "Week-wise") {
    const startStr = toDateKey(startOfWeek(anchorDate, { weekStartsOn: 0 }))
    const endStr = toDateKey(endOfWeek(anchorDate, { weekStartsOn: 0 }))
    return events
      .filter((e) => e.date >= startStr && e.date <= endStr)
      .reduce((sum, e) => sum + (Number(e.amount ?? e.budget) || 0), 0)
  }
  const monthPrefix = format(anchorDate, "yyyy-MM")
  return events
    .filter((e) => String(e.date || "").startsWith(monthPrefix))
    .reduce((sum, e) => sum + (Number(e.amount ?? e.budget) || 0), 0)
}
