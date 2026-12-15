import { createElement } from "react"
import { render, toPlainText } from "@react-email/render"
import { ReactEmailDocument } from "./ReactEmailRenderer"

/**
 * Compiles the React Email document into production HTML & plain text via @react-email/render.
 */
export async function compileReactEmail(doc, { substitute = false, sampleVars = {} } = {}) {
  const node = createElement(ReactEmailDocument, { doc, substitute, sampleVars })
  try {
    const html = await render(node)
    const text = toPlainText(html)
    return { html, text }
  } catch {
    const { renderToStaticMarkup } = await import("react-dom/server")
    const markup = renderToStaticMarkup(node)
    const html = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">${markup}`
    const text = toPlainText(html)
    return { html, text }
  }
}
