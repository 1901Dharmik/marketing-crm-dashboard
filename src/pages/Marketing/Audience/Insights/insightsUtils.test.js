import test from "node:test"
import assert from "node:assert/strict"
import {
  buildInsightsCsv,
  computeInsightsKpis,
  getFilteredChannelEngagement,
  getFilteredGrowthSeries,
  getScaledLifecycleStages,
} from "./insightsUtils.js"

test("getFilteredGrowthSeries maps reachable counts according to channel selection", () => {
  const rcsRows = getFilteredGrowthSeries("30d", "RCS")
  assert.equal(rcsRows.length, 4)
  assert.equal(rcsRows[0].reachable, rcsRows[0].rcs)

  const emailRows = getFilteredGrowthSeries("1y", "Email")
  assert.equal(emailRows.length, 6)
  assert.equal(emailRows[5].reachable, emailRows[5].email)
})

test("getFilteredChannelEngagement filters series to selected channel", () => {
  const all = getFilteredChannelEngagement("30d", "All Channels")
  const rcsOnly = getFilteredChannelEngagement("30d", "RCS")
  assert.equal(all.length, 12)
  assert.equal(rcsOnly.length, 4)
  assert.ok(rcsOnly.every((r) => r.channel === "RCS"))
})

test("computeInsightsKpis returns deterministic positive growth and LTV metrics", () => {
  const kpis = computeInsightsKpis("90d", "All Channels")
  assert.equal(kpis.totalContacts, 12640)
  assert.ok(kpis.growthPct.startsWith("+"))
  assert.ok(kpis.avgLtv > 3000)
  assert.ok(kpis.rcsReachPct.endsWith("%"))
})

test("getScaledLifecycleStages scales counts proportionally by channel", () => {
  const all = getScaledLifecycleStages("All Channels")
  const rcs = getScaledLifecycleStages("RCS")
  assert.ok(rcs[0].count < all[0].count)
  assert.ok(rcs[0].count > 0)
})

test("buildInsightsCsv emits header and segment rows", () => {
  const csv = buildInsightsCsv()
  const lines = csv.split("\n")
  assert.equal(lines.length, 7)
  assert.ok(lines[0].includes("Average LTV (INR)"))
})
