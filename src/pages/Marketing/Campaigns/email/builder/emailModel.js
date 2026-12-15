/**
 * Pure React Email document model, tree mutations, variable detection,
 * pre-send checks, and clean JSX code generation.
 * Decoupled from React UI for deterministic unit testing.
 */

let idCounter = 0
export const uid = (prefix = "re") => {
  idCounter += 1
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`
}

export const DEFAULT_SAMPLE_VARS = {
  first_name: "Aarav",
  company: "Sajivan",
  city: "Bengaluru",
  email: "aarav@sajivan.in",
  unsubscribe_url: "https://sajivan.in/unsubscribe",
  order_id: "#SJ-4821",
  code: "482-910",
  cta_url: "https://sajivan.in/shop",
}

export const KNOWN_VARIABLES = [
  { key: "first_name", label: "First name", sample: "Aarav" },
  { key: "company", label: "Company", sample: "Sajivan" },
  { key: "city", label: "City", sample: "Bengaluru" },
  { key: "email", label: "Email address", sample: "aarav@sajivan.in" },
  { key: "unsubscribe_url", label: "Unsubscribe URL", sample: "https://sajivan.in/unsubscribe" },
  { key: "order_id", label: "Order ID", sample: "#SJ-4821" },
  { key: "code", label: "Verification code", sample: "482-910" },
]

export const DEFAULT_THEME = {
  fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  primaryColor: "#0563E6",
  textColor: "#111827",
  mutedColor: "#4B5563",
  bodyBg: "#F3F4F6",
  contentBg: "#FFFFFF",
  linkColor: "#0563E6",
  buttonRadius: 8,
}

export const DEFAULT_LAYOUT = {
  containerWidth: 600,
  contentPaddingX: 0,
  bodyPaddingY: 24,
}

export const ELEMENT_CATALOG = [
  { type: "heading", label: "Heading", component: "<Heading>", group: "basic" },
  { type: "text", label: "Text", component: "<Text>", group: "basic" },
  { type: "img", label: "Image", component: "<Img>", group: "media" },
  { type: "button", label: "Button", component: "<Button>", group: "action" },
  { type: "buttonRow", label: "Button row", component: "<Row><Button>", group: "action" },
  { type: "link", label: "Link", component: "<Link>", group: "action" },
  { type: "hr", label: "Divider", component: "<Hr>", group: "layout" },
  { type: "navLinks", label: "Menu", component: "<Row><Link>", group: "layout" },
  { type: "markdown", label: "Markdown", component: "<Markdown>", group: "content" },
  { type: "codeBlock", label: "Code", component: "<CodeBlock>", group: "code" },
  { type: "codeInline", label: "Inline code", component: "<CodeInline>", group: "code" },
  { type: "footerLinks", label: "Footer", component: "<Row><Link>", group: "layout" },
]

export function createElement(type, overrides = {}) {
  const base = {
    id: uid("el"),
    type,
    align: "left",
    paddingTop: 4,
    paddingBottom: 8,
    paddingX: 0,
  }

  switch (type) {
    case "heading":
      return {
        ...base,
        as: "h2",
        content: "Bold Promo Hero",
        align: "center",
        fontSize: 32,
        fontWeight: "700",
        color: "#111827",
        lineHeight: 1.25,
        paddingTop: 8,
        paddingBottom: 12,
        ...overrides,
      }
    case "text":
      return {
        ...base,
        content:
          "Hi {{first_name}}, we picked something special for you in {{city}}. Enjoy 20% off your next order this week only.",
        align: "center",
        fontSize: 16,
        fontWeight: "400",
        color: "#374151",
        lineHeight: 1.6,
        paddingTop: 4,
        paddingBottom: 12,
        ...overrides,
      }
    case "button":
      return {
        ...base,
        label: "Shop the sale",
        href: "https://sajivan.in/shop",
        align: "center",
        backgroundColor: "#0563E6",
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
        borderRadius: 8,
        paddingY: 13,
        paddingXBtn: 28,
        paddingTop: 10,
        paddingBottom: 14,
        ...overrides,
      }
    case "buttonRow":
      return {
        ...base,
        align: "center",
        paddingTop: 10,
        paddingBottom: 12,
        buttons: [
          {
            id: uid("btn"),
            label: "Shop now",
            href: "https://sajivan.in/shop",
            backgroundColor: "#0563E6",
            color: "#FFFFFF",
            borderRadius: 8,
          },
          {
            id: uid("btn"),
            label: "Learn more",
            href: "https://sajivan.in/about",
            backgroundColor: "#EEF4FF",
            color: "#0563E6",
            borderRadius: 8,
          },
        ],
        ...overrides,
      }
    case "img":
      return {
        ...base,
        src: "/whatsapp/postformat.png",
        alt: "Featured email showcase",
        width: 520,
        height: 240,
        borderRadius: 10,
        align: "center",
        href: "",
        paddingTop: 8,
        paddingBottom: 12,
        ...overrides,
      }
    case "link":
      return {
        ...base,
        label: "View in browser →",
        href: "https://sajivan.in",
        align: "center",
        fontSize: 14,
        fontWeight: "500",
        color: "#0563E6",
        underline: true,
        paddingTop: 6,
        paddingBottom: 6,
        ...overrides,
      }
    case "hr":
      return {
        ...base,
        borderColor: "#E5E7EB",
        borderWidth: 1,
        paddingTop: 14,
        paddingBottom: 14,
        ...overrides,
      }
    case "navLinks":
      return {
        ...base,
        align: "center",
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "600",
        paddingTop: 10,
        paddingBottom: 4,
        links: [
          { id: uid("lnk"), label: "Shop", href: "https://sajivan.in/shop" },
          { id: uid("lnk"), label: "New in", href: "https://sajivan.in/new" },
          { id: uid("lnk"), label: "Offers", href: "https://sajivan.in/offers" },
          { id: uid("lnk"), label: "Contact", href: "https://sajivan.in/contact" },
        ],
        ...overrides,
      }
    case "footerLinks":
      return {
        ...base,
        align: "center",
        color: "#6B7280",
        fontSize: 12,
        fontWeight: "500",
        paddingTop: 8,
        paddingBottom: 8,
        links: [
          { id: uid("lnk"), label: "Website", href: "https://sajivan.in" },
          { id: uid("lnk"), label: "Support", href: "https://sajivan.in/support" },
          { id: uid("lnk"), label: "Unsubscribe", href: "{{unsubscribe_url}}" },
        ],
        ...overrides,
      }
    case "markdown":
      return {
        ...base,
        content:
          "### Weekly Highlights\n\n- **Pure ingredients** sourced directly from growers\n- **Free delivery** on every order above ₹999\n- Built cleanly with [React Email](https://react.email)",
        fontSize: 15,
        color: "#374151",
        paddingTop: 8,
        paddingBottom: 10,
        ...overrides,
      }
    case "codeBlock":
      return {
        ...base,
        code: `const promoCode = "{{code}}";\n// Apply at checkout for 20% off`,
        language: "javascript",
        codeTheme: "dracula",
        lineNumbers: false,
        fontSize: 13,
        paddingTop: 8,
        paddingBottom: 12,
        ...overrides,
      }
    case "codeInline":
      return {
        ...base,
        prefixText: "Your verification code: ",
        code: "{{code}}",
        suffixText: "",
        align: "center",
        backgroundColor: "#F3F4F6",
        color: "#0563E6",
        fontSize: 16,
        paddingTop: 8,
        paddingBottom: 10,
        ...overrides,
      }
    default:
      return {
        ...base,
        type: "text",
        content: "Edit this React Email text block.",
        fontSize: 15,
        color: "#374151",
        lineHeight: 1.6,
        ...overrides,
      }
  }
}

export function createColumn(widthPct = 100, elements = [], overrides = {}) {
  return {
    id: uid("col"),
    widthPct,
    verticalAlign: "top",
    paddingX: 8,
    elements,
    ...overrides,
  }
}

export function createSection(preset = "one-col", overrides = {}) {
  const base = {
    id: uid("sec"),
    name: "Section",
    backgroundColor: "#FFFFFF",
    paddingTop: 28,
    paddingBottom: 28,
    paddingX: 32,
    borderRadius: 0,
  }

  switch (preset) {
    case "two-col":
      return {
        ...base,
        name: "2 Columns (50 / 50)",
        columns: [
          createColumn(50, [
            createElement("heading", {
              as: "h3",
              content: "Column one",
              align: "left",
              fontSize: 18,
              paddingBottom: 6,
            }),
            createElement("text", {
              content: "Highlight a key benefit or product detail here.",
              align: "left",
              fontSize: 14,
              color: "#4B5563",
            }),
          ]),
          createColumn(50, [
            createElement("heading", {
              as: "h3",
              content: "Column two",
              align: "left",
              fontSize: 18,
              paddingBottom: 6,
            }),
            createElement("text", {
              content: "Pair with a second highlight for clean side-by-side layout.",
              align: "left",
              fontSize: 14,
              color: "#4B5563",
            }),
          ]),
        ],
        ...overrides,
      }
    case "two-col-33-67":
      return {
        ...base,
        name: "2 Columns (33 / 67)",
        columns: [
          createColumn(35, [
            createElement("img", {
              src: "/whatsapp/postformat.png",
              alt: "Feature thumbnail",
              width: 160,
              height: 120,
              align: "left",
            }),
          ]),
          createColumn(65, [
            createElement("heading", {
              as: "h3",
              content: "Featured spotlight",
              align: "left",
              fontSize: 18,
              paddingBottom: 6,
            }),
            createElement("text", {
              content: "Describe your product story with a crisp media thumbnail on the left.",
              align: "left",
              fontSize: 14,
            }),
          ]),
        ],
        ...overrides,
      }
    case "three-col":
      return {
        ...base,
        name: "3 Columns",
        columns: [
          createColumn(33.33, [
            createElement("heading", { as: "h4", content: "Fast", align: "center", fontSize: 16 }),
            createElement("text", { content: "Delivered in 24h.", align: "center", fontSize: 13 }),
          ]),
          createColumn(33.33, [
            createElement("heading", { as: "h4", content: "Fresh", align: "center", fontSize: 16 }),
            createElement("text", { content: "Small batch crafted.", align: "center", fontSize: 13 }),
          ]),
          createColumn(33.33, [
            createElement("heading", { as: "h4", content: "Verified", align: "center", fontSize: 16 }),
            createElement("text", { content: "100% pure quality.", align: "center", fontSize: 13 }),
          ]),
        ],
        ...overrides,
      }
    case "header":
      return {
        ...base,
        name: "Brand Header",
        backgroundColor: "#0563E6",
        paddingTop: 28,
        paddingBottom: 24,
        columns: [
          createColumn(100, [
            createElement("heading", {
              as: "h2",
              content: "{{company}}",
              align: "center",
              fontSize: 26,
              color: "#FFFFFF",
              paddingTop: 0,
              paddingBottom: 8,
            }),
            createElement("navLinks"),
          ]),
        ],
        ...overrides,
      }
    case "footer":
      return {
        ...base,
        name: "Footer",
        backgroundColor: "#F9FAFB",
        paddingTop: 22,
        paddingBottom: 26,
        columns: [
          createColumn(100, [
            createElement("hr", { paddingTop: 0, paddingBottom: 14 }),
            createElement("text", {
              content:
                "Sent to {{email}} by {{company}} · {{city}}. You are receiving this email because you subscribed to updates.",
              align: "center",
              fontSize: 12,
              color: "#6B7280",
              paddingBottom: 6,
            }),
            createElement("footerLinks"),
          ]),
        ],
        ...overrides,
      }
    default:
      return {
        ...base,
        name: "Single Column",
        columns: [
          createColumn(100, [
            createElement("heading", { as: "h2", content: "Section heading", align: "center" }),
            createElement("text", {
              content: "Write your message here or drop any React Email component.",
              align: "center",
            }),
          ]),
        ],
        ...overrides,
      }
  }
}

export function cloneDoc(doc) {
  return JSON.parse(JSON.stringify(doc))
}

export function findElementLocation(sections, elementId) {
  for (let sIdx = 0; sIdx < sections.length; sIdx += 1) {
    const sec = sections[sIdx]
    for (let cIdx = 0; cIdx < sec.columns.length; cIdx += 1) {
      const col = sec.columns[cIdx]
      const eIdx = col.elements.findIndex((e) => e.id === elementId)
      if (eIdx !== -1) {
        return { sectionIndex: sIdx, columnIndex: cIdx, elementIndex: eIdx, section: sec, column: col, element: col.elements[eIdx] }
      }
    }
  }
  return null
}

export function insertElementIntoColumn(sections, sectionId, columnId, element, index = null) {
  return sections.map((sec) => {
    if (sec.id !== sectionId) return sec
    return {
      ...sec,
      columns: sec.columns.map((col) => {
        if (col.id !== columnId) return col
        const next = [...col.elements]
        if (index === null || index < 0 || index > next.length) {
          next.push(element)
        } else {
          next.splice(index, 0, element)
        }
        return { ...col, elements: next }
      }),
    }
  })
}

export function updateElementInSections(sections, elementId, patch) {
  return sections.map((sec) => ({
    ...sec,
    columns: sec.columns.map((col) => ({
      ...col,
      elements: col.elements.map((el) =>
        el.id === elementId ? { ...el, ...patch } : el
      ),
    })),
  }))
}

export function deleteElementInSections(sections, elementId) {
  return sections.map((sec) => ({
    ...sec,
    columns: sec.columns.map((col) => ({
      ...col,
      elements: col.elements.filter((el) => el.id !== elementId),
    })),
  }))
}

export function duplicateElementInSections(sections, elementId) {
  let newId = null
  const nextSections = sections.map((sec) => ({
    ...sec,
    columns: sec.columns.map((col) => {
      const idx = col.elements.findIndex((el) => el.id === elementId)
      if (idx === -1) return col
      const copy = cloneDoc(col.elements[idx])
      copy.id = uid("el")
      newId = copy.id
      const next = [...col.elements]
      next.splice(idx + 1, 0, copy)
      return { ...col, elements: next }
    }),
  }))
  return { sections: nextSections, newElementId: newId }
}

export function moveElementBetweenColumns(sections, elementId, targetSectionId, targetColumnId, targetIndex = null) {
  const loc = findElementLocation(sections, elementId)
  if (!loc) return sections
  const element = loc.element
  const stripped = deleteElementInSections(sections, elementId)
  return insertElementIntoColumn(stripped, targetSectionId, targetColumnId, element, targetIndex)
}

export function reorderSectionList(sections, fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= sections.length || toIndex >= sections.length) {
    return sections
  }
  const next = [...sections]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return next
}

export function setSectionColumnRatios(sections, sectionId, ratios) {
  return sections.map((sec) => {
    if (sec.id !== sectionId) return sec
    const nextCols = ratios.map((widthPct, idx) => {
      const existing = sec.columns[idx]
      if (existing) return { ...existing, widthPct }
      return createColumn(widthPct, [])
    })
    if (sec.columns.length > ratios.length) {
      const overflow = sec.columns.slice(ratios.length).flatMap((c) => c.elements)
      nextCols[nextCols.length - 1] = {
        ...nextCols[nextCols.length - 1],
        elements: [...nextCols[nextCols.length - 1].elements, ...overflow],
      }
    }
    return { ...sec, columns: nextCols }
  })
}

/**
 * Extracts all {{variable}} tokens across Subject, Preview text, and all React Email elements.
 */
export function extractVariablesWithCounts(doc) {
  const counts = new Map()
  const scan = (val) => {
    if (typeof val !== "string") return
    const matches = val.matchAll(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g)
    for (const m of matches) {
      const key = m[1]
      counts.set(key, (counts.get(key) || 0) + 1)
    }
  }

  scan(doc?.subject)
  scan(doc?.previewText)

  for (const sec of doc?.sections || []) {
    for (const col of sec.columns || []) {
      for (const el of col.elements || []) {
        scan(el.content)
        scan(el.label)
        scan(el.href)
        scan(el.alt)
        scan(el.code)
        scan(el.prefixText)
        scan(el.suffixText)
        if (Array.isArray(el.links)) {
          el.links.forEach((l) => {
            scan(l.label)
            scan(l.href)
          })
        }
        if (Array.isArray(el.buttons)) {
          el.buttons.forEach((b) => {
            scan(b.label)
            scan(b.href)
          })
        }
      }
    }
  }

  return Array.from(counts.entries()).map(([key, count]) => ({
    key,
    token: `{{${key}}}`,
    count,
  }))
}

export function substituteVariables(text, sampleMap = DEFAULT_SAMPLE_VARS) {
  if (typeof text !== "string") return ""
  return text.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (match, key) => {
    const val = sampleMap[key]
    return val !== undefined && val !== "" ? String(val) : match
  })
}

/**
 * Runs pre-send deliverability & accessibility checks.
 */
export function runPreSendChecks(doc, htmlSizeBytes = 0) {
  const issues = []
  const subjectLen = String(doc?.subject || "").trim().length
  if (subjectLen === 0) {
    issues.push({
      id: "subject-empty",
      severity: "error",
      title: "Missing subject line",
      detail: "Add a clear subject line under the Email tab before sending.",
    })
  } else if (subjectLen > 60) {
    issues.push({
      id: "subject-long",
      severity: "warning",
      title: `Subject line is ${subjectLen} characters`,
      detail: "Keep subject lines under 60 characters so mobile inboxes don't truncate them.",
    })
  }

  if (!String(doc?.previewText || "").trim()) {
    issues.push({
      id: "preview-empty",
      severity: "warning",
      title: "Missing preview text (<Preview>)",
      detail: "Add preview text to boost open rates in Gmail and Apple Mail.",
    })
  }

  let hasUnsubscribe = false
  let missingAltCount = 0
  for (const sec of doc?.sections || []) {
    for (const col of sec.columns || []) {
      for (const el of col.elements || []) {
        if (el.type === "img" && !String(el.alt || "").trim()) {
          missingAltCount += 1
        }
        const combined = JSON.stringify(el).toLowerCase()
        if (combined.includes("unsubscribe")) {
          hasUnsubscribe = true
        }
      }
    }
  }

  if (missingAltCount > 0) {
    issues.push({
      id: "img-alt",
      severity: "warning",
      title: `${missingAltCount} image${missingAltCount > 1 ? "s" : ""} missing alt text`,
      detail: "Set descriptive alt attributes on every <Img> for accessibility and blocked-image clients.",
    })
  }

  if (!hasUnsubscribe && String(doc?.type || "").toLowerCase() === "marketing") {
    issues.push({
      id: "unsubscribe",
      severity: "warning",
      title: "No unsubscribe link detected",
      detail: "Include {{unsubscribe_url}} in your marketing email footer for CAN-SPAM / GDPR compliance.",
    })
  }

  if (htmlSizeBytes > 102 * 1024) {
    issues.push({
      id: "gmail-clip",
      severity: "warning",
      title: "HTML size exceeds 102 KB",
      detail: "Gmail clips emails over 102 KB. Simplify sections or shorten copy.",
    })
  }

  return issues
}

const escapeJsxText = (str = "") =>
  String(str).replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$")

/**
 * Generates clean, copy-pasteable React Email (.jsx) source using @react-email/components only.
 */
export function generateReactEmailJsx(doc) {
  const used = new Set(["Html", "Head", "Preview", "Body", "Container", "Section", "Row", "Column"])
  const theme = { ...DEFAULT_THEME, ...(doc?.theme || {}) }
  const layout = { ...DEFAULT_LAYOUT, ...(doc?.layout || {}) }

  const renderElJsx = (el, indent) => {
    const pad = `${el.paddingTop ?? 0}px ${el.paddingX ?? 0}px ${el.paddingBottom ?? 0}px`
    switch (el.type) {
      case "heading":
        used.add("Heading")
        return `${indent}<Heading as="${el.as || "h2"}" style={{ fontSize: "${el.fontSize || 28}px", fontWeight: "${el.fontWeight || "700"}", color: "${el.color || theme.textColor}", textAlign: "${el.align || "left"}", lineHeight: "${el.lineHeight || 1.25}", margin: "0", padding: "${pad}" }}>\n${indent}  {\`${escapeJsxText(el.content)}\`}\n${indent}</Heading>`
      case "text":
        used.add("Text")
        return `${indent}<Text style={{ fontSize: "${el.fontSize || 15}px", fontWeight: "${el.fontWeight || "400"}", color: "${el.color || theme.mutedColor}", textAlign: "${el.align || "left"}", lineHeight: "${el.lineHeight || 1.6}", margin: "0", padding: "${pad}" }}>\n${indent}  {\`${escapeJsxText(el.content)}\`}\n${indent}</Text>`
      case "button":
        used.add("Button")
        return `${indent}<Section style={{ textAlign: "${el.align || "center"}", padding: "${pad}" }}>\n${indent}  <Button href="${el.href || "#"}" style={{ backgroundColor: "${el.backgroundColor || theme.primaryColor}", color: "${el.color || "#FFFFFF"}", fontSize: "${el.fontSize || 15}px", fontWeight: "${el.fontWeight || "600"}", borderRadius: "${el.borderRadius ?? theme.buttonRadius}px", padding: "${el.paddingY ?? 12}px ${el.paddingXBtn ?? 24}px", textDecoration: "none" }}>\n${indent}    {\`${escapeJsxText(el.label)}\`}\n${indent}  </Button>\n${indent}</Section>`
      case "buttonRow":
        used.add("Button")
        return `${indent}<Row style={{ padding: "${pad}" }}>\n${(el.buttons || [])
          .map(
            (b) =>
              `${indent}  <Column align="center" style={{ padding: "0 6px" }}>\n${indent}    <Button href="${b.href || "#"}" style={{ backgroundColor: "${b.backgroundColor || theme.primaryColor}", color: "${b.color || "#FFFFFF"}", fontSize: "14px", fontWeight: "600", borderRadius: "${b.borderRadius ?? 8}px", padding: "11px 22px", textDecoration: "none" }}>\n${indent}      {\`${escapeJsxText(b.label)}\`}\n${indent}    </Button>\n${indent}  </Column>`
          )
          .join("\n")}\n${indent}</Row>`
      case "img":
        used.add("Img")
        return `${indent}<Img src="${el.src || ""}" alt="${el.alt || ""}" width="${el.width || 520}" style={{ maxWidth: "100%", height: "auto", borderRadius: "${el.borderRadius ?? 8}px", margin: "${el.align === "center" ? "0 auto" : "0"}", display: "block" }} />`
      case "link":
        used.add("Link")
        return `${indent}<Text style={{ textAlign: "${el.align || "left"}", margin: "0", padding: "${pad}" }}>\n${indent}  <Link href="${el.href || "#"}" style={{ color: "${el.color || theme.linkColor}", fontSize: "${el.fontSize || 14}px", fontWeight: "${el.fontWeight || "500"}", textDecoration: "${el.underline ? "underline" : "none"}" }}>\n${indent}    {\`${escapeJsxText(el.label)}\`}\n${indent}  </Link>\n${indent}</Text>`
      case "hr":
        used.add("Hr")
        return `${indent}<Hr style={{ borderColor: "${el.borderColor || "#E5E7EB"}", borderTopWidth: "${el.borderWidth || 1}px", margin: "${el.paddingTop ?? 12}px 0 ${el.paddingBottom ?? 12}px" }} />`
      case "navLinks":
      case "footerLinks":
        used.add("Link")
        return `${indent}<Row style={{ padding: "${pad}" }}>\n${(el.links || [])
          .map(
            (l) =>
              `${indent}  <Column align="center" style={{ padding: "0 10px" }}>\n${indent}    <Link href="${l.href || "#"}" style={{ color: "${el.color || "#FFFFFF"}", fontSize: "${el.fontSize || 14}px", fontWeight: "${el.fontWeight || "600"}", textDecoration: "none" }}>\n${indent}      {\`${escapeJsxText(l.label)}\`}\n${indent}    </Link>\n${indent}  </Column>`
          )
          .join("\n")}\n${indent}</Row>`
      case "markdown":
        used.add("Markdown")
        return `${indent}<Markdown markdownContainerStyles={{ padding: "${pad}", color: "${el.color || theme.mutedColor}", fontSize: "${el.fontSize || 15}px" }}>\n${indent}  {\`${escapeJsxText(el.content)}\`}\n${indent}</Markdown>`
      case "codeBlock":
        used.add("CodeBlock")
        used.add(el.codeTheme || "dracula")
        return `${indent}<CodeBlock code={\`${escapeJsxText(el.code)}\`} language="${el.language || "javascript"}" theme={${el.codeTheme || "dracula"}} ${el.lineNumbers ? "lineNumbers " : ""}/>`
      case "codeInline":
        used.add("Text")
        used.add("CodeInline")
        return `${indent}<Text style={{ textAlign: "${el.align || "center"}", fontSize: "${el.fontSize || 15}px", margin: "0", padding: "${pad}" }}>\n${indent}  {\`${escapeJsxText(el.prefixText || "")}\`}<CodeInline style={{ backgroundColor: "${el.backgroundColor || "#F3F4F6"}", color: "${el.color || theme.primaryColor}", padding: "4px 10px", borderRadius: "6px", fontWeight: "700" }}>{\`${escapeJsxText(el.code)}\`}</CodeInline>{\`${escapeJsxText(el.suffixText || "")}\`}\n${indent}</Text>`
      default:
        return ""
    }
  }

  const sectionsJsx = (doc?.sections || [])
    .map((sec) => {
      const colsJsx = (sec.columns || [])
        .map((col) => {
          const inner = (col.elements || []).map((el) => renderElJsx(el, "              ")).join("\n")
          return `            <Column style={{ width: "${col.widthPct}%", verticalAlign: "${col.verticalAlign || "top"}", padding: "0 ${col.paddingX ?? 8}px" }}>\n${inner}\n            </Column>`
        })
        .join("\n")
      return `          <Section style={{ backgroundColor: "${sec.backgroundColor || theme.contentBg}", padding: "${sec.paddingTop ?? 24}px ${sec.paddingX ?? 32}px ${sec.paddingBottom ?? 24}px" }}>\n            <Row>\n${colsJsx}\n            </Row>\n          </Section>`
    })
    .join("\n")

  const importList = Array.from(used).sort().join(", ")
  const componentName =
    String(doc?.name || "EmailTemplate")
      .replace(/[^a-zA-Z0-9]+/g, " ")
      .trim()
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join("") || "EmailTemplate"

  return `import {\n  ${importList},\n} from "@react-email/components";\n\nexport default function ${componentName}() {\n  return (\n    <Html>\n      <Head />\n      <Preview>{\`${escapeJsxText(doc?.previewText || "")}\`}</Preview>\n      <Body style={{ backgroundColor: "${theme.bodyBg}", fontFamily: "${theme.fontFamily}", margin: "0", padding: "${layout.bodyPaddingY ?? 24}px 0" }}>\n        <Container style={{ maxWidth: "${layout.containerWidth ?? 600}px", margin: "0 auto", backgroundColor: "${theme.contentBg}" }}>\n${sectionsJsx}\n        </Container>\n      </Body>\n    </Html>\n  );\n}\n`
}
