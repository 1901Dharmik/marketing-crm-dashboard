import test from "node:test"
import assert from "node:assert/strict"
import {
  createElement,
  createSection,
  deleteElementInSections,
  duplicateElementInSections,
  extractVariablesWithCounts,
  generateReactEmailJsx,
  insertElementIntoColumn,
  reorderSectionList,
  runPreSendChecks,
  setSectionColumnRatios,
  substituteVariables,
  updateElementInSections,
} from "./emailModel.js"

test("extractVariablesWithCounts detects variables across subject, preview, and elements", () => {
  const sec = createSection("one-col")
  sec.columns[0].elements = [
    createElement("text", { content: "Hi {{first_name}} from {{city}} at {{company}}" }),
    createElement("link", { label: "Unsubscribe", href: "{{unsubscribe_url}}" }),
  ]
  const doc = {
    subject: "Hi {{first_name}}, welcome!",
    previewText: "Sent to {{email}}",
    sections: [sec],
  }

  const vars = extractVariablesWithCounts(doc)
  const map = Object.fromEntries(vars.map((v) => [v.key, v.count]))
  assert.equal(map.first_name, 2)
  assert.equal(map.city, 1)
  assert.equal(map.company, 1)
  assert.equal(map.email, 1)
  assert.equal(map.unsubscribe_url, 1)
})

test("substituteVariables replaces known tokens and preserves unknown ones", () => {
  const out = substituteVariables("Hello {{first_name}} in {{city}} ({{unknown}})", {
    first_name: "Aarav",
    city: "Mumbai",
  })
  assert.equal(out, "Hello Aarav in Mumbai ({{unknown}})")
})

test("tree mutations insert, update, duplicate, delete, and reorder cleanly", () => {
  const s1 = createSection("one-col")
  const s2 = createSection("two-col")
  const colId = s1.columns[0].id
  const btn = createElement("button", { label: "Claim Now" })

  let sections = insertElementIntoColumn([s1, s2], s1.id, colId, btn, 0)
  assert.equal(sections[0].columns[0].elements[0].label, "Claim Now")

  sections = updateElementInSections(sections, btn.id, { label: "Shop Sale" })
  assert.equal(sections[0].columns[0].elements[0].label, "Shop Sale")

  const dup = duplicateElementInSections(sections, btn.id)
  assert.ok(dup.newElementId)
  assert.equal(dup.sections[0].columns[0].elements.length, s1.columns[0].elements.length + 2)

  sections = deleteElementInSections(dup.sections, dup.newElementId)
  assert.equal(sections[0].columns[0].elements.length, s1.columns[0].elements.length + 1)

  const reordered = reorderSectionList(sections, 0, 1)
  assert.equal(reordered[0].id, s2.id)
  assert.equal(reordered[1].id, s1.id)
})

test("setSectionColumnRatios adjusts column count and preserves overflow elements", () => {
  const s = createSection("three-col")
  const totalBefore = s.columns.reduce((sum, c) => sum + c.elements.length, 0)
  const resized = setSectionColumnRatios([s], s.id, [50, 50])
  assert.equal(resized[0].columns.length, 2)
  const totalAfter = resized[0].columns.reduce((sum, c) => sum + c.elements.length, 0)
  assert.equal(totalAfter, totalBefore)
})

test("runPreSendChecks flags missing alt text, missing preview text, and long subjects", () => {
  const sec = createSection("one-col")
  sec.columns[0].elements = [createElement("img", { src: "/x.png", alt: "" })]
  const issues = runPreSendChecks(
    {
      type: "Marketing",
      subject: "A".repeat(65),
      previewText: "",
      sections: [sec],
    },
    5000
  )
  const ids = issues.map((i) => i.id)
  assert.ok(ids.includes("subject-long"))
  assert.ok(ids.includes("preview-empty"))
  assert.ok(ids.includes("img-alt"))
  assert.ok(ids.includes("unsubscribe"))
})

test("generateReactEmailJsx outputs valid @react-email/components JSX", () => {
  const sec = createSection("one-col")
  sec.columns[0].elements = [
    createElement("heading", { content: "Bold Promo Hero" }),
    createElement("button", { label: "Shop the sale", href: "https://sajivan.in" }),
    createElement("codeBlock", { code: "const x = 1;", language: "javascript", codeTheme: "dracula" }),
  ]
  const jsx = generateReactEmailJsx({
    name: "Bold Promo Hero",
    previewText: "Hand-picked for you",
    sections: [sec],
  })
  assert.ok(jsx.includes('from "@react-email/components"'))
  assert.ok(jsx.includes("<Html>"))
  assert.ok(jsx.includes("<Heading"))
  assert.ok(jsx.includes("<Button"))
  assert.ok(jsx.includes("<CodeBlock"))
  assert.ok(jsx.includes("Bold Promo Hero"))
})
