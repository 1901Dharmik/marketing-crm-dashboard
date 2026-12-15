import {
  Body,
  Button,
  CodeBlock,
  CodeInline,
  Column,
  Container,
  dracula,
  ghcolors,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Markdown,
  oneLight,
  Preview,
  Row,
  Section,
  Text,
  vscDarkPlus,
} from "@react-email/components"
import { DEFAULT_LAYOUT, DEFAULT_THEME, substituteVariables } from "./emailModel"

const CODE_THEMES = {
  dracula,
  oneLight,
  ghcolors,
  vscDarkPlus,
}

const resolveText = (value, substitute, sampleVars) =>
  substitute ? substituteVariables(String(value ?? ""), sampleVars) : String(value ?? "")

/**
 * Renders a single React Email element strictly using @react-email/components.
 */
export function ReactEmailElement({
  element,
  theme = DEFAULT_THEME,
  substitute = false,
  sampleVars = {},
  interactive = false,
}) {
  if (!element) return null
  const pad = `${element.paddingTop ?? 0}px ${element.paddingX ?? 0}px ${element.paddingBottom ?? 0}px`
  const preventNav = interactive ? (e) => e.preventDefault() : undefined

  switch (element.type) {
    case "heading": {
      const asTag = ["h1", "h2", "h3", "h4", "h5", "h6"].includes(element.as) ? element.as : "h2"
      return (
        <Heading
          as={asTag}
          style={{
            fontSize: `${element.fontSize ?? 28}px`,
            fontWeight: element.fontWeight ?? "700",
            color: element.color ?? theme.textColor,
            textAlign: element.align ?? "left",
            lineHeight: element.lineHeight ?? 1.25,
            margin: 0,
            padding: pad,
            fontFamily: theme.fontFamily,
          }}
        >
          {resolveText(element.content, substitute, sampleVars)}
        </Heading>
      )
    }

    case "text":
      return (
        <Text
          style={{
            fontSize: `${element.fontSize ?? 15}px`,
            fontWeight: element.fontWeight ?? "400",
            color: element.color ?? theme.mutedColor,
            textAlign: element.align ?? "left",
            lineHeight: element.lineHeight ?? 1.6,
            margin: 0,
            padding: pad,
            fontFamily: theme.fontFamily,
            whiteSpace: "pre-line",
          }}
        >
          {resolveText(element.content, substitute, sampleVars)}
        </Text>
      )

    case "button":
      return (
        <Section style={{ textAlign: element.align ?? "center", padding: pad }}>
          <Button
            href={resolveText(element.href || "#", substitute, sampleVars)}
            onClick={preventNav}
            style={{
              backgroundColor: element.backgroundColor ?? theme.primaryColor,
              color: element.color ?? "#FFFFFF",
              fontSize: `${element.fontSize ?? 15}px`,
              fontWeight: element.fontWeight ?? "600",
              borderRadius: `${element.borderRadius ?? theme.buttonRadius}px`,
              padding: `${element.paddingY ?? 13}px ${element.paddingXBtn ?? 28}px`,
              textDecoration: "none",
              fontFamily: theme.fontFamily,
              display: "inline-block",
            }}
          >
            {resolveText(element.label || "Button", substitute, sampleVars)}
          </Button>
        </Section>
      )

    case "buttonRow":
      return (
        <Section style={{ padding: pad, textAlign: element.align ?? "center" }}>
          <Row>
            {(element.buttons || []).map((btn) => (
              <Column key={btn.id} align="center" style={{ padding: "0 6px" }}>
                <Button
                  href={resolveText(btn.href || "#", substitute, sampleVars)}
                  onClick={preventNav}
                  style={{
                    backgroundColor: btn.backgroundColor ?? theme.primaryColor,
                    color: btn.color ?? "#FFFFFF",
                    fontSize: "14px",
                    fontWeight: "600",
                    borderRadius: `${btn.borderRadius ?? theme.buttonRadius}px`,
                    padding: "11px 22px",
                    textDecoration: "none",
                    fontFamily: theme.fontFamily,
                    display: "inline-block",
                  }}
                >
                  {resolveText(btn.label || "Action", substitute, sampleVars)}
                </Button>
              </Column>
            ))}
          </Row>
        </Section>
      )

    case "img": {
      const marginVal =
        element.align === "center"
          ? "0 auto"
          : element.align === "right"
            ? "0 0 0 auto"
            : "0"
      const imgNode = (
        <Img
          src={element.src || "/whatsapp/postformat.png"}
          alt={resolveText(element.alt || "", substitute, sampleVars)}
          width={element.width ?? 520}
          height={element.height || undefined}
          style={{
            maxWidth: "100%",
            height: "auto",
            borderRadius: `${element.borderRadius ?? 8}px`,
            margin: marginVal,
            display: "block",
            objectFit: "cover",
          }}
        />
      )
      return (
        <Section style={{ padding: pad, textAlign: element.align ?? "center" }}>
          {element.href ? (
            <Link
              href={resolveText(element.href, substitute, sampleVars)}
              onClick={preventNav}
            >
              {imgNode}
            </Link>
          ) : (
            imgNode
          )}
        </Section>
      )
    }

    case "link":
      return (
        <Text
          style={{
            textAlign: element.align ?? "center",
            margin: 0,
            padding: pad,
            fontFamily: theme.fontFamily,
          }}
        >
          <Link
            href={resolveText(element.href || "#", substitute, sampleVars)}
            onClick={preventNav}
            style={{
              color: element.color ?? theme.linkColor,
              fontSize: `${element.fontSize ?? 14}px`,
              fontWeight: element.fontWeight ?? "500",
              textDecoration: element.underline ? "underline" : "none",
            }}
          >
            {resolveText(element.label || "Click here", substitute, sampleVars)}
          </Link>
        </Text>
      )

    case "hr":
      return (
        <Hr
          style={{
            borderColor: element.borderColor ?? "#E5E7EB",
            borderTopWidth: `${element.borderWidth ?? 1}px`,
            margin: `${element.paddingTop ?? 12}px 0 ${element.paddingBottom ?? 12}px`,
          }}
        />
      )

    case "navLinks":
    case "footerLinks":
      return (
        <Section style={{ padding: pad, textAlign: element.align ?? "center" }}>
          <Row style={{ width: "auto", margin: "0 auto" }}>
            {(element.links || []).map((lnk) => (
              <Column key={lnk.id} align="center" style={{ padding: "0 12px" }}>
                <Link
                  href={resolveText(lnk.href || "#", substitute, sampleVars)}
                  onClick={preventNav}
                  style={{
                    color: element.color ?? "#FFFFFF",
                    fontSize: `${element.fontSize ?? 14}px`,
                    fontWeight: element.fontWeight ?? "600",
                    textDecoration: "none",
                    fontFamily: theme.fontFamily,
                    whiteSpace: "nowrap",
                  }}
                >
                  {resolveText(lnk.label, substitute, sampleVars)}
                </Link>
              </Column>
            ))}
          </Row>
        </Section>
      )

    case "markdown":
      return (
        <Markdown
          markdownContainerStyles={{
            padding: pad,
            color: element.color ?? theme.mutedColor,
            fontSize: `${element.fontSize ?? 15}px`,
            lineHeight: "1.6",
            fontFamily: theme.fontFamily,
          }}
          markdownCustomStyles={{
            h1: { fontSize: "24px", fontWeight: "700", color: theme.textColor, margin: "0 0 10px" },
            h2: { fontSize: "20px", fontWeight: "700", color: theme.textColor, margin: "0 0 8px" },
            h3: { fontSize: "17px", fontWeight: "700", color: theme.textColor, margin: "0 0 6px" },
            p: { margin: "0 0 10px", color: element.color ?? theme.mutedColor },
            link: { color: theme.linkColor, textDecoration: "underline" },
          }}
        >
          {resolveText(element.content || "", substitute, sampleVars)}
        </Markdown>
      )

    case "codeBlock": {
      const prismTheme = CODE_THEMES[element.codeTheme] || dracula
      return (
        <Section style={{ padding: pad }}>
          <CodeBlock
            code={resolveText(element.code || "", substitute, sampleVars)}
            language={element.language || "javascript"}
            theme={prismTheme}
            lineNumbers={Boolean(element.lineNumbers)}
            style={{
              fontSize: `${element.fontSize ?? 13}px`,
              borderRadius: "8px",
            }}
          />
        </Section>
      )
    }

    case "codeInline":
      return (
        <Text
          style={{
            textAlign: element.align ?? "center",
            fontSize: `${element.fontSize ?? 16}px`,
            margin: 0,
            padding: pad,
            color: theme.textColor,
            fontFamily: theme.fontFamily,
          }}
        >
          {resolveText(element.prefixText || "", substitute, sampleVars)}
          <CodeInline
            style={{
              backgroundColor: element.backgroundColor ?? "#F3F4F6",
              color: element.color ?? theme.primaryColor,
              padding: "4px 10px",
              borderRadius: "6px",
              fontWeight: "700",
              letterSpacing: "0.04em",
            }}
          >
            {resolveText(element.code || "{{code}}", substitute, sampleVars)}
          </CodeInline>
          {resolveText(element.suffixText || "", substitute, sampleVars)}
        </Text>
      )

    default:
      return null
  }
}

/**
 * Full React Email Document (<Html> -> <Head> -> <Preview> -> <Body> -> <Container>)
 * Used by @react-email/render to produce standards-compliant HTML & Plain Text emails.
 */
export function ReactEmailDocument({ doc, substitute = false, sampleVars = {} }) {
  const theme = { ...DEFAULT_THEME, ...(doc?.theme || {}) }
  const layout = { ...DEFAULT_LAYOUT, ...(doc?.layout || {}) }

  return (
    <Html lang="en">
      <Head />
      {doc?.previewText ? (
        <Preview>{resolveText(doc.previewText, substitute, sampleVars)}</Preview>
      ) : null}
      <Body
        style={{
          backgroundColor: theme.bodyBg,
          fontFamily: theme.fontFamily,
          margin: 0,
          padding: `${layout.bodyPaddingY ?? 24}px 0`,
        }}
      >
        <Container
          style={{
            maxWidth: `${layout.containerWidth ?? 600}px`,
            width: "100%",
            margin: "0 auto",
            backgroundColor: theme.contentBg,
            padding: `0 ${layout.contentPaddingX ?? 0}px`,
          }}
        >
          {(doc?.sections || []).map((sec) => (
            <Section
              key={sec.id}
              style={{
                backgroundColor: sec.backgroundColor ?? theme.contentBg,
                borderCollapse: "separate",
                padding: `${sec.paddingTop ?? 24}px ${sec.paddingX ?? 32}px ${sec.paddingBottom ?? 24}px`,
              }}
            >
              <Row>
                {(sec.columns || []).map((col) => (
                  <Column
                    key={col.id}
                    style={{
                      width: `${col.widthPct ?? 100}%`,
                      verticalAlign: col.verticalAlign ?? "top",
                      padding: `0 ${col.paddingX ?? 8}px`,
                    }}
                  >
                    {(col.elements || []).map((el) => (
                      <ReactEmailElement
                        key={el.id}
                        element={el}
                        theme={theme}
                        substitute={substitute}
                        sampleVars={sampleVars}
                      />
                    ))}
                  </Column>
                ))}
              </Row>
            </Section>
          ))}
        </Container>
      </Body>
    </Html>
  )
}

