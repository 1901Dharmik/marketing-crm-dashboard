import { createColumn, createElement, createSection, DEFAULT_LAYOUT, DEFAULT_THEME, uid } from "./emailModel"
import { buildReactEmailCatalogTemplates } from "./reactEmailCatalog"

/**
 * Editable React Email starter templates (inspired by react.email/templates + Bold Promo Hero).
 * Every element strictly maps to an official @react-email/components component.
 */

export function buildBoldPromoHeroTemplate() {
  return {
    id: "tpl_bold_promo_hero",
    name: "Bold Promo Hero",
    type: "Marketing",
    templateType: "Predefined",
    category: "Promotional",
    favorite: true,
    updatedAt: "2026-12-14T10:00:00Z",
    subject: "Hi {{first_name}}, a little something from {{company}}!",
    previewText: "Hand-picked for you this week.",
    theme: { ...DEFAULT_THEME },
    layout: { ...DEFAULT_LAYOUT, containerWidth: 600 },
    sections: [
      {
        id: "sec_promo_header",
        name: "Brand Header",
        backgroundColor: "#0563E6",
        paddingTop: 30,
        paddingBottom: 26,
        paddingX: 32,
        columns: [
          {
            id: "col_promo_header",
            widthPct: 100,
            verticalAlign: "top",
            paddingX: 0,
            elements: [
              createElement("heading", {
                id: "el_promo_brand",
                as: "h2",
                content: "Sajivan",
                align: "center",
                fontSize: 28,
                fontWeight: "700",
                color: "#FFFFFF",
                paddingTop: 0,
                paddingBottom: 14,
              }),
              createElement("navLinks", {
                id: "el_promo_nav",
                color: "#FFFFFF",
                fontSize: 14,
                fontWeight: "600",
                paddingTop: 0,
                paddingBottom: 0,
                links: [
                  { id: "nav_1", label: "Shop", href: "https://sajivan.in/shop" },
                  { id: "nav_2", label: "New in", href: "https://sajivan.in/new" },
                  { id: "nav_3", label: "Offers", href: "https://sajivan.in/offers" },
                  { id: "nav_4", label: "Contact", href: "https://sajivan.in/contact" },
                ],
              }),
            ],
          },
        ],
      },
      {
        id: "sec_promo_hero",
        name: "Hero Offer",
        backgroundColor: "#FFFFFF",
        paddingTop: 40,
        paddingBottom: 34,
        paddingX: 44,
        columns: [
          {
            id: "col_promo_hero",
            widthPct: 100,
            verticalAlign: "top",
            paddingX: 0,
            elements: [
              createElement("heading", {
                id: "el_promo_h1",
                as: "h1",
                content: "Bold Promo Hero",
                align: "center",
                fontSize: 34,
                fontWeight: "700",
                color: "#111827",
                paddingTop: 0,
                paddingBottom: 14,
              }),
              createElement("text", {
                id: "el_promo_body",
                content:
                  "Hi {{first_name}}, we picked something special for you in {{city}}. Enjoy 20% off your next order this week only.",
                align: "center",
                fontSize: 16,
                color: "#374151",
                lineHeight: 1.6,
                paddingTop: 0,
                paddingBottom: 22,
              }),
              createElement("button", {
                id: "el_promo_cta",
                label: "Shop the sale",
                href: "https://sajivan.in/sale",
                align: "center",
                backgroundColor: "#0563E6",
                color: "#FFFFFF",
                fontSize: 15,
                fontWeight: "600",
                borderRadius: 8,
                paddingY: 14,
                paddingXBtn: 28,
                paddingTop: 4,
                paddingBottom: 8,
              }),
            ],
          },
        ],
      },
      {
        id: "sec_promo_features",
        name: "Two Column Benefits",
        backgroundColor: "#FFFFFF",
        paddingTop: 18,
        paddingBottom: 34,
        paddingX: 32,
        columns: [
          {
            id: "col_promo_f1",
            widthPct: 50,
            verticalAlign: "top",
            paddingX: 12,
            elements: [
              createElement("heading", {
                id: "el_promo_f1_h",
                as: "h3",
                content: "Pure ingredients",
                align: "left",
                fontSize: 20,
                fontWeight: "700",
                color: "#111827",
                paddingTop: 0,
                paddingBottom: 10,
              }),
              createElement("text", {
                id: "el_promo_f1_p",
                content: "Sourced from trusted growers and crafted in small batches every morning.",
                align: "left",
                fontSize: 15,
                color: "#4B5563",
                lineHeight: 1.6,
              }),
            ],
          },
          {
            id: "col_promo_f2",
            widthPct: 50,
            verticalAlign: "top",
            paddingX: 12,
            elements: [
              createElement("heading", {
                id: "el_promo_f2_h",
                as: "h3",
                content: "Free delivery",
                align: "left",
                fontSize: 20,
                fontWeight: "700",
                color: "#111827",
                paddingTop: 0,
                paddingBottom: 10,
              }),
              createElement("text", {
                id: "el_promo_f2_p",
                content: "On every order above ₹999, dispatched straight to your doorstep.",
                align: "left",
                fontSize: 15,
                color: "#4B5563",
                lineHeight: 1.6,
              }),
            ],
          },
        ],
      },
      {
        id: "sec_promo_footer",
        name: "Footer",
        backgroundColor: "#F9FAFB",
        paddingTop: 22,
        paddingBottom: 26,
        paddingX: 32,
        columns: [
          {
            id: "col_promo_footer",
            widthPct: 100,
            verticalAlign: "top",
            paddingX: 0,
            elements: [
              createElement("hr", { id: "el_promo_hr", borderColor: "#E5E7EB", paddingTop: 0, paddingBottom: 16 }),
              createElement("text", {
                id: "el_promo_foot_txt",
                content: "Sent to {{email}} by {{company}}. Questions? Reply directly to this email.",
                align: "center",
                fontSize: 12,
                color: "#6B7280",
                paddingBottom: 8,
              }),
              createElement("footerLinks", {
                id: "el_promo_foot_links",
                links: [
                  { id: "fl_1", label: "Shop", href: "https://sajivan.in/shop" },
                  { id: "fl_2", label: "Privacy", href: "https://sajivan.in/privacy" },
                  { id: "fl_3", label: "Unsubscribe", href: "{{unsubscribe_url}}" },
                ],
              }),
            ],
          },
        ],
      },
    ],
  }
}

export function buildMagicLoginTemplate() {
  return {
    id: "tpl_magic_login",
    name: "Magic Login Code",
    type: "Transactional",
    templateType: "Predefined",
    category: "Transactional",
    favorite: false,
    updatedAt: "2026-12-13T12:00:00Z",
    subject: "Your {{company}} login code is {{code}}",
    previewText: "Use this one-time code to sign in securely.",
    theme: { ...DEFAULT_THEME, primaryColor: "#111827" },
    layout: { ...DEFAULT_LAYOUT, containerWidth: 560 },
    sections: [
      {
        id: uid("sec"),
        name: "Login Verification",
        backgroundColor: "#FFFFFF",
        paddingTop: 36,
        paddingBottom: 32,
        paddingX: 36,
        columns: [
          createColumn(100, [
            createElement("heading", {
              as: "h2",
              content: "Sign in to {{company}}",
              align: "left",
              fontSize: 24,
              color: "#111827",
              paddingBottom: 10,
            }),
            createElement("text", {
              content:
                "Hi {{first_name}}, copy and paste the temporary verification code below. This code expires in 10 minutes.",
              align: "left",
              fontSize: 15,
              color: "#4B5563",
              paddingBottom: 16,
            }),
            createElement("codeInline", {
              prefixText: "",
              code: "{{code}}",
              suffixText: "",
              align: "left",
              backgroundColor: "#EEF4FF",
              color: "#0563E6",
              fontSize: 22,
              paddingTop: 10,
              paddingBottom: 18,
            }),
            createElement("button", {
              label: "Verify & Sign In",
              href: "https://sajivan.in/login",
              align: "left",
              backgroundColor: "#0563E6",
              color: "#FFFFFF",
              paddingTop: 4,
              paddingBottom: 18,
            }),
            createElement("hr"),
            createElement("text", {
              content: "If you didn't request this email for {{email}}, you can safely ignore it.",
              align: "left",
              fontSize: 12,
              color: "#6B7280",
            }),
          ]),
        ],
      },
    ],
  }
}

export function buildOrderReceiptTemplate() {
  return {
    id: "tpl_order_receipt",
    name: "Order Confirmation Receipt",
    type: "Transactional",
    templateType: "Predefined",
    category: "Transactional",
    favorite: true,
    updatedAt: "2026-12-12T09:30:00Z",
    subject: "Order {{order_id}} confirmed — Thank you {{first_name}}",
    previewText: "We've received your order and are preparing it now.",
    theme: { ...DEFAULT_THEME },
    layout: { ...DEFAULT_LAYOUT, containerWidth: 600 },
    sections: [
      {
        id: uid("sec"),
        name: "Receipt Header",
        backgroundColor: "#0563E6",
        paddingTop: 26,
        paddingBottom: 24,
        paddingX: 32,
        columns: [
          createColumn(100, [
            createElement("heading", {
              as: "h2",
              content: "{{company}} Receipt",
              align: "left",
              fontSize: 22,
              color: "#FFFFFF",
              paddingBottom: 4,
            }),
            createElement("text", {
              content: "Order {{order_id}} · Confirmed for {{first_name}}",
              align: "left",
              fontSize: 14,
              color: "#DBEAFE",
            }),
          ]),
        ],
      },
      {
        id: uid("sec"),
        name: "Order Summary",
        backgroundColor: "#FFFFFF",
        paddingTop: 28,
        paddingBottom: 16,
        paddingX: 32,
        columns: [
          createColumn(100, [
            createElement("heading", {
              as: "h3",
              content: "Thanks for your order!",
              align: "left",
              fontSize: 20,
              paddingBottom: 8,
            }),
            createElement("text", {
              content:
                "We are packing your items for delivery to {{city}}. You will receive tracking updates shortly.",
              align: "left",
              fontSize: 15,
              paddingBottom: 14,
            }),
            createElement("hr", { paddingTop: 4, paddingBottom: 10 }),
          ]),
        ],
      },
      {
        id: uid("sec"),
        name: "Line Item",
        backgroundColor: "#FFFFFF",
        paddingTop: 4,
        paddingBottom: 16,
        paddingX: 32,
        columns: [
          createColumn(67, [
            createElement("text", {
              content: "Organic Wellness Ritual Box × 1",
              align: "left",
              fontSize: 15,
              fontWeight: "600",
              color: "#111827",
            }),
            createElement("text", {
              content: "Free Express Shipping included",
              align: "left",
              fontSize: 13,
              color: "#6B7280",
            }),
          ]),
          createColumn(33, [
            createElement("text", {
              content: "₹1,299.00",
              align: "right",
              fontSize: 16,
              fontWeight: "700",
              color: "#111827",
            }),
          ]),
        ],
      },
      {
        id: uid("sec"),
        name: "Receipt CTA",
        backgroundColor: "#FFFFFF",
        paddingTop: 8,
        paddingBottom: 32,
        paddingX: 32,
        columns: [
          createColumn(100, [
            createElement("hr", { paddingTop: 0, paddingBottom: 18 }),
            createElement("button", {
              label: "Track Your Order",
              href: "https://sajivan.in/orders",
              align: "center",
            }),
          ]),
        ],
      },
    ],
  }
}

export function buildWeeklyDigestTemplate() {
  return {
    id: "tpl_weekly_digest",
    name: "Weekly Editorial Newsletter",
    type: "Newsletter",
    templateType: "Predefined",
    category: "Newsletter",
    favorite: false,
    updatedAt: "2026-12-11T14:20:00Z",
    subject: "This week's editorial picks for {{first_name}}",
    previewText: "Fresh recipes, wellness guides, and member-only offers.",
    theme: { ...DEFAULT_THEME },
    layout: { ...DEFAULT_LAYOUT, containerWidth: 600 },
    sections: [
      {
        id: uid("sec"),
        name: "Editorial Masthead",
        backgroundColor: "#FFFFFF",
        paddingTop: 28,
        paddingBottom: 16,
        paddingX: 32,
        columns: [
          createColumn(100, [
            createElement("heading", {
              as: "h1",
              content: "The {{company}} Weekly",
              align: "center",
              fontSize: 30,
              paddingBottom: 8,
            }),
            createElement("img", {
              src: "/whatsapp/postformat.png",
              alt: "Editorial cover photograph",
              width: 536,
              height: 240,
              borderRadius: 12,
            }),
          ]),
        ],
      },
      {
        id: uid("sec"),
        name: "Markdown Feature",
        backgroundColor: "#FFFFFF",
        paddingTop: 8,
        paddingBottom: 24,
        paddingX: 32,
        columns: [
          createColumn(100, [
            createElement("markdown", {
              content:
                "## Inside this week's edition\n\nHi {{first_name}}, here is what our community in {{city}} is loving right now:\n\n- **Morning Rituals:** 3 effortless recipes under 5 minutes\n- **Seasonal Harvest:** Why small-batch sourcing matters\n- **Member Exclusive:** Early access to our winter collection",
            }),
            createElement("button", {
              label: "Read Full Issue",
              href: "https://sajivan.in/journal",
              align: "left",
              paddingTop: 14,
            }),
          ]),
        ],
      },
      createSection("footer"),
    ],
  }
}

export function buildTeamInviteTemplate() {
  return {
    id: "tpl_team_invite",
    name: "Team Workspace Invite",
    type: "Lifecycle",
    templateType: "Predefined",
    category: "Lifecycle",
    favorite: false,
    updatedAt: "2026-12-10T16:45:00Z",
    subject: "Join {{company}} on our workspace",
    previewText: "You've been invited to collaborate with the team.",
    theme: { ...DEFAULT_THEME },
    layout: { ...DEFAULT_LAYOUT, containerWidth: 560 },
    sections: [
      {
        id: uid("sec"),
        name: "Invite Card",
        backgroundColor: "#FFFFFF",
        paddingTop: 36,
        paddingBottom: 32,
        paddingX: 36,
        columns: [
          createColumn(100, [
            createElement("heading", {
              as: "h2",
              content: "Join the {{company}} team",
              align: "center",
              fontSize: 26,
              paddingBottom: 12,
            }),
            createElement("text", {
              content:
                "Hello {{first_name}}, you have been invited to collaborate on {{company}}'s marketing workspace. Accept below to get started.",
              align: "center",
              fontSize: 15,
              paddingBottom: 18,
            }),
            createElement("buttonRow", {
              buttons: [
                {
                  id: uid("btn"),
                  label: "Accept Invitation",
                  href: "https://sajivan.in/invite",
                  backgroundColor: "#0563E6",
                  color: "#FFFFFF",
                  borderRadius: 8,
                },
                {
                  id: uid("btn"),
                  label: "View Workspace",
                  href: "https://sajivan.in",
                  backgroundColor: "#F3F4F6",
                  color: "#111827",
                  borderRadius: 8,
                },
              ],
            }),
            createElement("hr"),
            createElement("link", {
              label: "Or copy invite link: https://sajivan.in/invite",
              href: "https://sajivan.in/invite",
              align: "center",
              fontSize: 12,
            }),
          ]),
        ],
      },
    ],
  }
}

export function buildStarterTemplates() {
  return [
    buildBoldPromoHeroTemplate(),
    buildMagicLoginTemplate(),
    buildOrderReceiptTemplate(),
    buildWeeklyDigestTemplate(),
    buildTeamInviteTemplate(),
    ...buildReactEmailCatalogTemplates(),
  ]
}

export const REACT_EMAIL_BLOCKS = [
  {
    id: "blk_hero",
    name: "Hero Banner",
    desc: "Heading + intro text + primary <Button>",
    create: () =>
      createSection("one-col", {
        name: "Hero Banner",
        paddingTop: 36,
        paddingBottom: 32,
        columns: [
          createColumn(100, [
            createElement("heading", { as: "h1", content: "Introducing Our New Release", align: "center", fontSize: 30 }),
            createElement("text", {
              content: "Hi {{first_name}}, discover everything we crafted for you at {{company}}.",
              align: "center",
              paddingBottom: 16,
            }),
            createElement("button", { label: "Explore Now", align: "center" }),
          ]),
        ],
      }),
  },
  {
    id: "blk_two_features",
    name: "2-Column Features",
    desc: "Balanced <Row> with two <Column> callouts",
    create: () => createSection("two-col", { name: "2-Column Features" }),
  },
  {
    id: "blk_media_split",
    name: "Image + Copy Split",
    desc: "Left <Img> paired with right <Heading> & <Text>",
    create: () => createSection("two-col-33-67", { name: "Image + Copy Split" }),
  },
  {
    id: "blk_code_promo",
    name: "Promo Code Callout",
    desc: "Highlighted <CodeInline> voucher & CTA",
    create: () =>
      createSection("one-col", {
        name: "Promo Code Callout",
        backgroundColor: "#F5F9FF",
        paddingTop: 24,
        paddingBottom: 24,
        columns: [
          createColumn(100, [
            createElement("heading", { as: "h3", content: "Use Your Exclusive Code", align: "center", fontSize: 20 }),
            createElement("codeInline", {
              prefixText: "Code: ",
              code: "{{code}}",
              align: "center",
              backgroundColor: "#FFFFFF",
              color: "#0563E6",
              fontSize: 18,
            }),
            createElement("button", { label: "Apply at Checkout", align: "center" }),
          ]),
        ],
      }),
  },
  {
    id: "blk_markdown_story",
    name: "Markdown Article",
    desc: "Rich formatted <Markdown> story block",
    create: () =>
      createSection("one-col", {
        name: "Markdown Story",
        columns: [createColumn(100, [createElement("markdown")])],
      }),
  },
  {
    id: "blk_code_snippet",
    name: "Developer Code Block",
    desc: "Syntax-highlighted <CodeBlock> via Prism",
    create: () =>
      createSection("one-col", {
        name: "Code Snippet",
        columns: [
          createColumn(100, [
            createElement("heading", { as: "h3", content: "Quick Integration", align: "left", fontSize: 18 }),
            createElement("codeBlock"),
          ]),
        ],
      }),
  },
  {
    id: "blk_footer",
    name: "Compliance Footer",
    desc: "<Hr> + address note + {{unsubscribe_url}}",
    create: () => createSection("footer"),
  },
]

export const REACT_EMAIL_SECTION_PRESETS = [
  { id: "one-col", name: "1 Column", desc: "Full width <Column>", ratios: [100] },
  { id: "two-col", name: "2 Columns (50/50)", desc: "Equal split <Row>", ratios: [50, 50] },
  { id: "two-col-33-67", name: "2 Columns (33/67)", desc: "Sidebar + content", ratios: [35, 65] },
  { id: "three-col", name: "3 Columns", desc: "Three equal columns", ratios: [33.33, 33.33, 33.33] },
  { id: "header", name: "Brand Header Bar", desc: "Colored header + nav links", ratios: [100] },
  { id: "footer", name: "Email Footer", desc: "Divider + unsubscribe links", ratios: [100] },
]

export const REACT_EMAIL_THEME_PRESETS = [
  {
    id: "sajivan_blue",
    name: "Sajivan Blue",
    theme: { ...DEFAULT_THEME },
  },
  {
    id: "minimal_mono",
    name: "Minimal Mono",
    theme: {
      ...DEFAULT_THEME,
      primaryColor: "#111827",
      linkColor: "#111827",
      bodyBg: "#F4F4F5",
      buttonRadius: 6,
    },
  },
  {
    id: "emerald_saas",
    name: "Emerald SaaS",
    theme: {
      ...DEFAULT_THEME,
      primaryColor: "#039855",
      linkColor: "#039855",
      bodyBg: "#F0FDF4",
      buttonRadius: 10,
    },
  },
  {
    id: "editorial_warm",
    name: "Editorial Warm",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Georgia, 'Times New Roman', serif",
      primaryColor: "#B45309",
      linkColor: "#B45309",
      bodyBg: "#FAF7F2",
      buttonRadius: 4,
    },
  },
]

export const REACT_EMAIL_ASSETS = [
  { id: "ast_1", name: "Artisan Dessert Showcase", url: "/whatsapp/postformat.png" },
  { id: "ast_2", name: "Festive Biryani Spread", url: "/whatsapp/one-time/biryani.png" },
  { id: "ast_3", name: "Diwali Celebration", url: "/whatsapp/one-time/diwali.png" },
  { id: "ast_4", name: "Festivals Banner", url: "/whatsapp/one-time/festivals.png" },
  { id: "ast_5", name: "Birthday Gift Graphic", url: "/whatsapp/auto-birthday.png" },
  { id: "ast_6", name: "Welcome Illustration", url: "/whatsapp/auto-welcome.png" },
]
