import test from "node:test"
import assert from "node:assert/strict"
import {
  buildRecipientsCsv,
  calculateRcsCost,
  extractVariableIndices,
  filterRcsCampaigns,
  filterRcsTemplates,
  formatClockTime,
  formatRcsTextToHtml,
  RCS_LIMITS,
  renderRcsMessage,
  validateRcsTemplateBody,
  validateRcsTemplateSpec,
} from "./rcsUtils.js"

test("extractVariableIndices returns sorted unique variable numbers", () => {
  assert.deepEqual(extractVariableIndices("Hi {{2}}, get {{1}}% off at {{2}}!"), [1, 2])
  assert.deepEqual(extractVariableIndices("No vars here"), [])
})

test("renderRcsMessage substitutes both positional and named tokens", () => {
  const body = "Hi {{1}}, enjoy {{offer_value}} OFF at {{2}}!"
  const vars = [{ value: "Aarav" }, { value: "Sajivan Cafe" }]
  const rendered = renderRcsMessage(body, vars, { offer_value: "₹200" })
  assert.equal(rendered, "Hi Aarav, enjoy ₹200 OFF at Sajivan Cafe!")
})

test("validateRcsTemplateBody enforces non-empty and boundary variable rules", () => {
  assert.equal(validateRcsTemplateBody("").valid, false)
  assert.equal(validateRcsTemplateBody("{{1}} welcome to our store").valid, false)
  assert.equal(validateRcsTemplateBody("Welcome to our store {{1}}").valid, false)
  assert.equal(validateRcsTemplateBody("Hi {{1}}, enjoy 20% off this weekend!").valid, true)
})

test("validateRcsTemplateSpec checks Google RBM limits for carousels, labels, and chips", () => {
  const validSpec = validateRcsTemplateSpec({
    name: "Weekend Promo",
    format: "rich_card",
    cardTitle: "Flat 20% Off",
    body: "Hi {{1}}, enjoy 20% off this weekend!",
    actions: [{ type: "copy", label: "Copy SAVE20", value: "SAVE20" }],
    quickReplies: ["Book Now", "See Menu"],
  })
  assert.equal(validSpec.valid, true)

  const invalidCarousel = validateRcsTemplateSpec({
    name: "Bad Carousel",
    format: "carousel",
    cardTitle: "Title",
    body: "Swipe through offers!",
    carouselCards: [{ id: "1", title: "Only 1 card" }],
    actions: [{ type: "url", label: "This label is way longer than 25 chars" }],
    quickReplies: Array.from({ length: 12 }, (_, i) => `Chip ${i}`),
  })
  assert.equal(invalidCarousel.valid, false)
  assert.ok(invalidCarousel.issues.length >= 3)
  assert.equal(RCS_LIMITS.maxCarouselCards, 10)
  assert.equal(RCS_LIMITS.maxChips, 11)
})

test("calculateRcsCost computes exact pricing per RCS message format with 18% GST", () => {
  const richCard = calculateRcsCost({ audienceCount: 200, format: "rich_card" })
  assert.equal(richCard.unitCost, 0.28)
  assert.equal(richCard.subtotal, 56)
  assert.equal(richCard.totalGst, 10.08)
  assert.equal(richCard.total, 66.08)

  const carousel = calculateRcsCost({ audienceCount: 100, format: "carousel" })
  assert.equal(carousel.unitCost, 0.35)
  assert.equal(carousel.total, 41.3)
})

test("formatClockTime converts 24h strings into 12h AM/PM display", () => {
  assert.equal(formatClockTime("00:00"), "12:00 A.M.")
  assert.equal(formatClockTime("09:30"), "9:30 A.M.")
  assert.equal(formatClockTime("18:45"), "6:45 P.M.")
})

test("filterRcsCampaigns and filterRcsTemplates filter accurately", () => {
  const campaigns = [
    { name: "Diwali Rich Card", status: "Running", type: "One-time", formatLabel: "Rich Card" },
    { name: "Birthday Carousel", status: "Completed", type: "Automated", formatLabel: "Carousel" },
  ]
  assert.equal(filterRcsCampaigns(campaigns, { status: "running" }).length, 1)
  assert.equal(filterRcsCampaigns(campaigns, { type: "automated" }).length, 1)
  assert.equal(filterRcsCampaigns(campaigns, { search: "carousel" }).length, 1)

  const templates = [
    { name: "Festive Carousel", body: "Celebrate", status: "Approved", format: "carousel" },
    { name: "OTP Alert", body: "Code 1234", status: "Pending", format: "text" },
  ]
  assert.equal(filterRcsTemplates(templates, { format: "carousel" }).length, 1)
  assert.equal(filterRcsTemplates(templates, { status: "pending" }).length, 1)
})

test("formatRcsTextToHtml escapes raw HTML while formatting markdown safely", () => {
  const html = formatRcsTextToHtml("Hi <script>alert(1)</script> *VIP* guest")
  assert.equal(html.includes("<script>"), false)
  assert.equal(html.includes("<strong>VIP</strong>"), true)
})

test("buildRecipientsCsv escapes commas and quotes properly", () => {
  const csv = buildRecipientsCsv([
    { name: 'Shah, "Karan"', phone: "+91 98734 21265", channel: "RCS", status: "Clicked", actionClicked: "Book Table" },
  ])
  const lines = csv.split("\n")
  assert.equal(lines.length, 2)
  assert.ok(lines[1].includes('"Shah, ""Karan"""'))
})
