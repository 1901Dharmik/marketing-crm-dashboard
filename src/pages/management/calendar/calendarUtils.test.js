import test from "node:test"
import assert from "node:assert/strict"
import {
  buildMonthGridDays,
  buildWeekGridDays,
  calculateVisibleBudget,
  filterCalendarEvents,
  formatPeriodLabel,
  stepCalendarDate,
  summarizeDateEvents,
} from "./calendarUtils.js"

test("buildMonthGridDays produces full Sunday-to-Saturday weeks covering the month", () => {
  const anchor = new Date(2026, 11, 14) // Dec 14, 2026
  const days = buildMonthGridDays(anchor, anchor)
  assert.equal(days.length % 7, 0)
  assert.equal(days[0].date.getDay(), 0) // Sunday
  assert.equal(days[days.length - 1].date.getDay(), 6) // Saturday
  const todayCell = days.find((d) => d.dateStr === "2026-12-14")
  assert.equal(todayCell?.isToday, true)
  assert.equal(todayCell?.isCurrentMonth, true)
})

test("buildWeekGridDays returns exactly 7 consecutive days starting Sunday", () => {
  const anchor = new Date(2026, 11, 16) // Wed Dec 16, 2026
  const days = buildWeekGridDays(anchor, anchor)
  assert.equal(days.length, 7)
  assert.equal(days[0].dateStr, "2026-12-13")
  assert.equal(days[6].dateStr, "2026-12-19")
})

test("stepCalendarDate advances and rewinds months and weeks accurately", () => {
  const anchor = new Date(2026, 11, 14)
  assert.equal(formatPeriodLabel(stepCalendarDate(anchor, "Month-wise", 1), "Month-wise"), "January, 2027")
  assert.equal(formatPeriodLabel(stepCalendarDate(anchor, "Month-wise", -1), "Month-wise"), "November, 2026")
  const nextWeek = stepCalendarDate(anchor, "Week-wise", 1)
  assert.equal(nextWeek.getDate(), 21)
})

test("filterCalendarEvents filters across RCS, WhatsApp, and Meta aliases", () => {
  const sample = [
    { id: "1", channels: ["RCS"], eventType: "campaign" },
    { id: "2", channels: ["WhatsApp"], eventType: "campaign" },
    { id: "3", channels: ["Meta (Facebook & Instagram)"], eventType: "ads" },
  ]
  assert.equal(filterCalendarEvents(sample, "All Channels").length, 3)
  assert.equal(filterCalendarEvents(sample, "RCS").length, 1)
  assert.equal(filterCalendarEvents(sample, "WhatsApp").length, 1)
  assert.equal(filterCalendarEvents(sample, "Meta").length, 1)
})

test("summarizeDateEvents and calculateVisibleBudget aggregate statuses and budgets", () => {
  const events = [
    { id: "a", date: "2026-12-14", eventType: "ads", type: "running", channels: ["Meta"], amount: 4500 },
    { id: "b", date: "2026-12-14", eventType: "campaign", type: "scheduled", channels: ["RCS"], amount: 1200 },
    { id: "c", date: "2026-12-10", eventType: "campaign", type: "completed", channels: ["WhatsApp"], amount: 800 },
    { id: "d", date: "2026-11-28", eventType: "ads", type: "completed", channels: ["Google Ads"], amount: 5000 },
  ]
  const summary = summarizeDateEvents(events, "2026-12-14", "2026-12-14")
  assert.equal(summary.running, 1)
  assert.equal(summary.scheduled, 1)
  assert.equal(summary.completed, 0)
  assert.equal(summary.totalBudget, 5700)
  assert.deepEqual(summary.channels, ["Meta", "RCS"])

  const decBudget = calculateVisibleBudget(events, new Date(2026, 11, 14), "Month-wise")
  assert.equal(decBudget, 6500)
})
