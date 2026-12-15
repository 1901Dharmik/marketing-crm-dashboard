# Design Guideline — CRM

Source of truth is `src/index.css`. This document describes what already exists; if the
two disagree, the CSS wins. Update both together.

- **Stack:** Vite + React 19 + Tailwind v4 + shadcn (`style: radix-nova`) + Radix UI
- **No TypeScript in components** — `components.json` has `"tsx": false`, so files are `.jsx`
- **Icons:** lucide-react
- **Font:** Inter (`--font-sans`), also used for headings, the font is Inter.
- **Aliases:** `@/components`, `@/components/ui`, `@/lib`, `@/hooks`, `@/utils`

## 1. Tokens

Never hardcode a hex, `rgb()`, or Tailwind palette color (`bg-blue-500`, `text-slate-400`).
Use the semantic token that already means what you want. All tokens are CSS variables defined
in `:root`, mapped to Tailwind utilities via `@theme inline`, and redefined under `.dark`.

### Surfaces and text

| Utility | Token | Light | Use |
|---|---|---|---|
| `bg-background` | `--background` | `#ffffff` | Page canvas |
| `bg-card` | `--card` | `#ffffff` | Cards, panels |
| `bg-popover` | `--popover` | `#ffffff` | Popovers, dropdowns, menus |
| `bg-muted` | `--muted` | `#F8F8F8` | Row hover, inert fills |
| `bg-secondary` | `--secondary` | `#f9fafb` | Low-emphasis fills |
| `bg-accent` | `--accent` | `#f9fafb` | Hover/active on menu items |
| `text-foreground` | `--foreground` | `#000000` | Body and heading text |
| `text-muted-foreground` | `--muted-foreground` | `#979797` | Secondary, placeholder, meta |
| `border-border` | `--border` | `#E0E0E0` | All borders and dividers |
| `bg-ring` / `border-ring` | `--ring` | `#bfdbfe` | Focus ring |

### Brand and status

| Utility | Light | Meaning |
|---|---|---|
| `primary` / `primary-foreground` | `#0563E6` / white | Primary action, selected state |
| `primary-light` | `#eff6ff` | Tinted brand surface |
| `primary-stroke` | `#bfdbfe` | Brand-tinted border (also `--ring`) |
| `primary-mild` | `#60a5fa` | Mid brand, charts |
| `primary-hover` | `#0051C3` | Brand hover |
| `destructive` | `#d92d20` | Error, delete |
| `success-bg` / `-content` / `-header` | `#ecfdf3` / `#039855` / `#027a48` | Success |
| `warning-bg` / `-content` / `-header` | `#fff8e5` / `#d9a541` / `#dc9203` | Warning |
| `error-bg` / `-content` / `-header` | `#fff5f6` / `#d92d20` / `#c52031` | Error |
| `prediction-bg` / `-content` / `-header` | `#e7f1ff` / `#3a84ec` / `#1361ce` | AI prediction |
| `ai-bg` / `ai-stroke` | `#4f7d97` | AI surfaces |
| `note` | `#4f7d97` | Neutral annotation |

Status colors come as a **bg / content / header** trio. Use `-bg` for the fill,
`-content` for the text on it, `-header` for the stronger title text.

Charts use `--chart-1` … `--chart-5` (brand, prediction, success, warning, note).
There is also a Figma raw layer (`--neutral-*`, `--hover-bg`, `--hover-bg-soft`) —
prefer the semantic token above it; the raw layer exists for the shared DataTable.

### Dark mode

The `neutral-*`, `primary-*`, `hover-bg`, and status trios **are redefined** in `.dark`
because they are referenced directly by the shared DataTable and its toolbar. Any new
token you add must be redefined in `.dark` too, or it stays light-on-dark. The `neutral-*`,
`--primary-brand`, and status mappings in the `.dark` block are the ones to follow.

`primary-brand` is deliberately *not* redefined in `.dark` — it stays `#0563E6` in both
themes. `primary` still points at it, so `bg-primary` is brand blue on dark as well.

## 2. Radius

`--radius: 0.500rem` (8px). The scale is derived, not a Tailwind default:

| Utility | Computed | Use |
|---|---|---|
| `rounded-sm` | 4.8px | Tiny chips |
| `rounded-md` | 6.4px | Inputs, small controls |
| `rounded-lg` | 8px | **Buttons, cards — the default** |
| `rounded-xl` | 11.2px | Panels, sheet headers |
| `rounded-2xl` | 14.4px | Large containers |

Buttons use `rounded-lg`. Do not write `rounded-[8px]` — use the token.

## 3. Typography

Headings are set on the elements themselves in `@layer base`, and **scale with viewport
width** across four desktop breakpoints. Never hardcode a heading size; use the element or
the `.text-*` class so it responds.

| Class | < 1366px | 1366px+ | 1920px+ |
|---|---|---|---|
| `h1` / `.text-h1` | 24/32 | 32/46 | 38/46 |
| `h2` / `.text-h2` | 20/28 | 28/38 | 30/38 |
| `h3` / `.text-h3` | 16/24 | 24/32 | 24/32 |
| `h4` / `.text-h4` | 14/20 | 20/28 | 20/28 |
| `h5` / `.text-h5` | — | 16/24 | 16/24 |
| `h6` / `.text-h6` | — | 14/20 | 14/20 |
| `p` / `.text-paragraph` | 12/20 | 14/20 | 14/20 |
| `.text-info` | 12/18 | 12/18 | 12/18 |

*(font-size / line-height in px, weight 600 for h1–h6, 400 for body.)*

Small text inside components (button labels, table cells, badges) uses fixed Tailwind
sizes — `text-xs`, `text-sm` — because those are control-sized, not content-sized.

## 4. Spacing and layout

Tailwind's default 4px scale. No custom spacing tokens. Conventions in use:

- Component padding: `px-2.5` / `py-2` inside controls, `p-4` to `p-6` in cards
- Gaps: `gap-1.5` inside buttons, `gap-2` to `gap-4` between form fields, `gap-6` between sections
- Icon-to-text: `gap-1.5`

## 5. Controls

Heights are fixed on the control, not the text. Use the `Button` `size` variant rather
than overriding height:

| Size | Height | Radius |
|---|---|---|
| `xs` | 24px (`h-6`) | capped 10px |
| `sm` | 28px (`h-7`) | capped 12px |
| `default` | 32px (`h-8`) | `rounded-lg` |
| `lg` | 36px (`h-9`) | `rounded-lg` |
| `icon` | 32×32 | `rounded-lg` |
| `icon-xs` / `icon-sm` / `icon-lg` | 24 / 28 / 36 | capped / capped / `rounded-lg` |

The `min(var(--radius-md), Npx)` caps exist so buttons stay square in narrow rows.
Do not fight them.

Contextual overrides that are intentional and should be preserved:

- `aria-invalid` on a Button → destructive border plus `ring-destructive/20`
- `aria-expanded` on `outline` / `secondary` / `ghost` → fills to `bg-muted` (menu triggers)
- `active:not-aria-[haspopup]:translate-y-px` — press feedback, suppressed on menu triggers

## 6. Focus

Focus is expressed as **border + ring**, never `outline` alone:

```
focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50
```

`ring-3` (3px) is the house width for controls — used in 32 places. A few older components
still use `ring-2`. Follow the surrounding file; prefer `ring-3` in new code. Inputs and
invalid controls use the same pattern with `ring-destructive/20`. The global `@layer base`
sets `outline-ring/50` on everything, so do not add another `outline-*`.

## 7. Component conventions

### The `cn` helper

```jsx
import { cn } from "cn"          // components/ui/* — re-exported from the "cn" package
import { cn } from "@/lib/utils" // app code — same function, alias form
```

`src/lib/utils.js` is just `export { cn } from "cn"`. Both imports resolve to the same
function. `ui/` is currently mixed — 25 files use `"cn"`, 31 use `"@/lib/utils"` — so
match the file you are editing, and use `"cn"` in new ones.

### Anatomy of a primitives file

Every file in `components/ui/` follows this shape — match it exactly:

1. Named function, no default export: `function Card({ className, ...props })`
2. `data-slot="card"` on the root of every exported element
3. Spread `...props` last so callers can override
4. Always merge: `className={cn(variants({ className }))}`
5. Sub-parts exported together at the bottom as named exports
6. Variants via `cva` from `class-variance-authority`; use `data-*` attributes for state
   styling (`data-[state=open]:…`) instead of conditional class strings

```jsx
function Card({ className, ...props }) {
  return (
    <div
      data-slot="card"
      className={cn("bg-card text-card-foreground flex flex-col gap-6 rounded-lg border py-6", className)}
      {...props}
    />
  )
}
```

### Where new code goes

| Directory | Purpose |
|---|---|
| `components/ui/` | shadcn primitives. Generated — edit only to fix a bug |
| `components/shared/` | App-wide composites: layout, sidebar, header, table chrome |
| `components/custom/` | One-off feature pieces |
| `components/ai-elements/` | AI-surface components, registry `@ai-elements` |
| `components/date-picker/` | Date and range pickers |

Before building a composite, check `shared/` — `TablePageChrome`, `SettingsLayout`,
`AccessDenied`, and the `nav-*` family already cover most page scaffolding.

`components/ui/shadcn-table/` is a directory, not a flat file like its siblings. Everything
else in `ui/` is a flat `.jsx`.

## 8. Accessibility

- Every interactive element gets a visible `focus-visible` treatment (§6)
- `disabled:opacity-50 disabled:pointer-events-none` on controls
- Invalid state via `aria-invalid`, not a red class alone
- Icon-only buttons need `aria-label` and an icon-only `size`
- Prefer Radix primitives from `ui/` over hand-rolled menus, dialogs, and popovers —
  they bring focus trapping, `Escape`, and correct ARIA

## 9. Rules

**Do:** use semantic tokens; use element headings / `.text-h*` for content type; use
`Button size` variants; compose from `ui/`; add `data-slot`; put a new token in both
`:root` and `.dark`.

**Don't:** hardcode hex or Tailwind palette colors; hardcode heading font sizes or line
heights; override control heights; mix `hsl(var(--x))` with the Tailwind v4 token form —
this file uses `var(--x)` directly; add a second focus outline.

---

*`shadcn-table/` and `ui/combobox`, `ui/multi-select`, `ui/phone-input`, `ui/tag-input`,
`ui/number-input`, `ui/date-picker`, `ui/button-group`, `ui/field`, and `ui/empty` are
project additions on top of stock shadcn. Read them before reimplementing the same thing.*

## 10. Known debt

Hardcoded Tailwind palette colors survive in a handful of `ui/` files
(`bg-gray-100`, `text-gray-500`, `bg-slate-50` and similar — roughly 16 occurrences).
These do not follow the dark-mode tokens and will look wrong in dark mode. Fix them to
semantic tokens when you touch those files; do not copy the pattern.
