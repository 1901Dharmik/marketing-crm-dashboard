const maskVariables = (markdown) => {
  const variables = []
  const masked = String(markdown ?? "").replace(/\{\{[^}]*\}\}/g, (token) => {
    variables.push(token)
    return `\uE000${variables.length - 1}\uE001`
  })

  return {
    masked,
    unmask: (value) => value.replace(/\uE000(\d+)\uE001/g, (_, index) => variables[Number(index)]),
  }
}

export const markdownToHtml = (markdown = "") => {
  const { masked, unmask } = maskVariables(markdown)

  return unmask(
    masked
      .replace(/\n/g, "<br/>")
      .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
      .replace(/_(.*?)_/g, "<em>$1</em>")
      .replace(/~(.*?)~/g, "<del>$1</del>")
  )
}

export const htmlToMarkdown = (html = "") => {
  const { masked, unmask } = maskVariables(html)

  return unmask(
    masked
      .replace(/<br\s*\/?\s*>/gi, "\n")
      .replace(/<strong>(.*?)<\/strong>/gi, (_, text) => `*${text.trim()}*`)
      .replace(/<b>(.*?)<\/b>/gi, (_, text) => `*${text.trim()}*`)
      .replace(/<em>(.*?)<\/em>/gi, (_, text) => `_${text.trim()}_`)
      .replace(/<i>(.*?)<\/i>/gi, (_, text) => `_${text.trim()}_`)
      .replace(/<del>(.*?)<\/del>/gi, (_, text) => `~${text.trim()}~`)
      .replace(/&nbsp;/g, " ")
      .replace(/<\/?div>/gi, "")
      .trim()
  )
}
