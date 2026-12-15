/**
 * Pure utility functions for RCS Campaigns & Templates.
 * Decoupled from React components for deterministic unit testing.
 */

export const RCS_RATES = {
  text: 0.18,
  rich_card: 0.28,
  carousel: 0.35,
}

export const RCS_GST_RATE = 0.18

const maskVariables = (text) => {
  const variables = []
  const masked = String(text ?? "").replace(/\{\{[^}]*\}\}/g, (token) => {
    variables.push(token)
    return `\uE000${variables.length - 1}\uE001`
  })
  return {
    masked,
    unmask: (value) =>
      value.replace(/\uE000(\d+)\uE001/g, (_, index) => variables[Number(index)]),
  }
}

export const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

export const formatRcsTextToHtml = (text = "") => {
  const safe = escapeHtml(text)
  const { masked, unmask } = maskVariables(safe)
  return unmask(
    masked
      .replace(/\n/g, "<br/>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
      .replace(/_(.*?)_/g, "<em>$1</em>")
      .replace(/~(.*?)~/g, "<del>$1</del>")
  )
}

/**
 * Extracts ordered variable indices from a template body like "Hi {{1}}, enjoy {{2}}".
 */
export const extractVariableIndices = (body = "") => {
  const matches = [...String(body).matchAll(/\{\{(\d+)\}\}/g)]
  const unique = [...new Set(matches.map((m) => parseInt(m[1], 10)).filter((n) => n > 0))]
  return unique.sort((a, b) => a - b)
}

/**
 * Substitutes {{1}}, {{2}}, or named tokens like {{customer_name}} with sample/field values.
 */
export const renderRcsMessage = (body = "", variables = [], namedValues = {}) => {
  let result = String(body ?? "")

  result = result.replace(/\{\{(\d+)\}\}/g, (match, numStr) => {
    const idx = parseInt(numStr, 10) - 1
    const variable = variables[idx]
    return variable?.value ? String(variable.value) : match
  })

  result = result.replace(/\{\{([a-zA-Z0-9_\s]+)\}\}/g, (match, rawKey) => {
    const normalized = rawKey.trim().toLowerCase().replace(/\s+/g, "_")
    const val = namedValues[normalized] ?? namedValues[rawKey.trim()]
    return val !== undefined && val !== "" ? String(val) : match
  })

  return result
}

/**
 * Validates RCS template body rules before submission.
 */
export const validateRcsTemplateBody = (body = "", maxChars = 2000) => {
  const trimmed = String(body ?? "").trim()
  if (!trimmed) {
    return { valid: false, error: "Message body cannot be empty." }
  }
  if (trimmed.length > maxChars) {
    return {
      valid: false,
      error: `Message body exceeds the ${maxChars} character RCS limit.`,
    }
  }
  const startsWithVar = /^\s*\{\{\d+\}\}/.test(trimmed)
  const endsWithVar = /\{\{\d+\}\}\s*$/.test(trimmed)
  if (startsWithVar && endsWithVar && !trimmed.replace(/\{\{\d+\}\}/g, "").trim()) {
    return { valid: false, error: "Variables cannot be the only content in the message body." }
  }
  if (startsWithVar) {
    return { valid: false, error: "Variables cannot be placed at the start of the message body." }
  }
  if (endsWithVar) {
    return { valid: false, error: "Variables cannot be placed at the end of the message body." }
  }
  return { valid: true, error: "" }
}

/**
 * Calculates RCS campaign credit cost including 18% GST.
 */
export const calculateRcsCost = ({
  audienceCount = 0,
  format = "rich_card",
  gstRate = RCS_GST_RATE,
} = {}) => {
  const safeAudience = Math.max(0, Number(audienceCount) || 0)
  const unitCost = RCS_RATES[format] ?? RCS_RATES.rich_card
  const gstPerMessage = Number((unitCost * gstRate).toFixed(4))
  const subtotal = Number((safeAudience * unitCost).toFixed(2))
  const totalGst = Number((safeAudience * unitCost * gstRate).toFixed(2))
  const total = Number((subtotal + totalGst).toFixed(2))
  return {
    unitCost,
    gstPerMessage,
    subtotal,
    totalGst,
    total,
  }
}

/**
 * Formats 24h "HH:mm" time into "9:00 A.M."
 */
export const formatClockTime = (timeStr = "09:00") => {
  const [rawH, rawM] = String(timeStr || "09:00").split(":").map(Number)
  const h = Number.isFinite(rawH) ? rawH : 9
  const m = Number.isFinite(rawM) ? rawM : 0
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, "0")} ${h >= 12 ? "P.M." : "A.M."}`
}

/**
 * Filters RCS campaigns by search text, status, and type.
 */
export const filterRcsCampaigns = (campaigns = [], { search = "", status = "all", type = "all" } = {}) => {
  const q = search.trim().toLowerCase()
  return campaigns.filter((c) => {
    const matchStatus = status === "all" || c.status.toLowerCase() === status.toLowerCase()
    const matchType = type === "all" || c.type.toLowerCase() === type.toLowerCase()
    const matchSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      String(c.formatLabel ?? "").toLowerCase().includes(q)
    return matchStatus && matchType && matchSearch
  })
}

/**
 * Filters RCS templates by search text, approval status, and card format.
 */
export const filterRcsTemplates = (
  templates = [],
  { search = "", status = "all", format = "all" } = {}
) => {
  const q = search.trim().toLowerCase()
  return templates.filter((t) => {
    const matchStatus = status === "all" || t.status.toLowerCase() === status.toLowerCase()
    const matchFormat = format === "all" || (t.format || "rich_card") === format
    const matchSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      String(t.body ?? "").toLowerCase().includes(q) ||
      String(t.cardTitle ?? "").toLowerCase().includes(q)
    return matchStatus && matchFormat && matchSearch
  })
}

/**
 * Builds a clean RFC-4180 CSV string for recipient delivery exports.
 */
export const buildRecipientsCsv = (rows = []) => {
  const escapeCell = (val) => {
    const str = String(val ?? "")
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const header = ["Name", "Phone", "Delivery Channel", "Status", "Action Clicked"].join(",")
  const lines = rows.map((r) =>
    [r.name, r.phone, r.channel ?? "RCS", r.status, r.actionClicked ?? "-"]
      .map(escapeCell)
      .join(",")
  )
  return [header, ...lines].join("\n")
}
