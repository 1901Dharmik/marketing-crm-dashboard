# CRM Email Template Builder — Design

Date: 2026-12-13
Status: approved in conversation; supersedes the flat-block v1 in
`crm/src/pages/Marketing/Campaigns/email/templates/`.

## Intent

Rebuild the email template builder in `crm/` so it does what the reference
builder in `A:/Marketing-CRM/MailTemp` does — same style, same editing model,
same features — while being smaller, better factored code that persists to the
CRM's own MongoDB instead of the browser.

The person using it composes a marketing email, drops variables like
`{{first_name}}` anywhere in the copy, sees a preview with those variables
filled, and saves. Reopening the saved template resumes editing where they
left off.

## What "same as MailTemp" means concretely

Features carried over:

- Three-pane shell: elements left, canvas centre, inspector right.
- Drag a block from the palette onto the canvas; drag to reorder; drag a whole
  section.
- Sections contain columns; columns contain blocks. Column resize handles.
- Layered element tree ("Layers") alongside the palette.
- Per-element inspector with Content / Style tabs.
- Email settings: width, body background, content background, font, link colour.
- Device preview (phone / tablet / desktop) and zoom.
- Preview with variables substituted by sample values.
- Export: download HTML, copy HTML, Mailchimp merge-tag variant, plain text.
- Pre-send checks: subject length, email size, link/text contrast.

Explicitly **not** carried over, per the user:

- localStorage persistence — Mongo only.
- Autosave.
- Undo/redo history.
- Version snapshots / restore.
- Saved-blocks and saved-sections libraries.

Also not carried over (MailTemp has them; they are mock-data features with no
CRM equivalent): contacts/forms stores, audience pickers, mock contact data.

## Decisions taken

**Persistence.** Mongo, one collection, following the existing
`contact.js` / `contactCtrl.js` pattern exactly: user-scoped queries, a zod
schema file, a controller, a router mounted in `app.js` behind
`authenticate()`.

Document shape, using the field names the user supplied:

```json
{
  "template_id": "uuid",
  "template_name": "Black Friday",
  "type": "marketing",
  "template_type": "custom",
  "subject": "",
  "preheader": "",
  "template": "<!doctype html>…",
  "design": { "settings": {...}, "root": {...} },
  "variables": ["first_name"],
  "user": "<ObjectId>"
}
```

`template` is the rendered email HTML — exactly what the user asked to store.
`design` is the builder's own node tree, and is what makes a saved template
reopenable. Storing both is the only way to satisfy "save HTML directly" and
"reopen and keep editing" at the same time; storing HTML alone would require an
HTML-to-tree parser, which cannot reliably recover structure.

**Variables.** A variable is text typed into a text field — `{{first_name}}`.
There is no substitution pipeline in the builder. Consequences:

- `renderEmail` escapes everything **except** `{{...}}`, which passes through
  intact so the sending system can fill it.
- `extractVariables(html)` derives the `variables` array by scanning the
  rendered HTML. It is not tracked in UI state.
- Preview substitutes sample values client-side.
- Export leaves `{{...}}` in place.

**Variable input.** Text fields get a caret-based trigger: typing `{{` opens a
small picker of known variables, and choosing one inserts `{{key}}`. Implemented
once as a `VariableText` field component so every text input gets it.

## Approaches considered

**A. Port MailTemp's model nearly verbatim; rewrite the React.** Keep the pure
functions (model, render, checks) because that layer is already good and has no
React; rebuild the shell against zustand and shadcn. — *Chosen.*

**B. Reuse the earlier v2 attempt in `_email_builder_v2_saved/`.** A Tailwind-
token style engine (one generic `Style` object per node, breakpoints `base/sm/
md/lg`, compiles to inline CSS + `@media` for email and to real Tailwind classes
for a React export). Superior styling power, and already written.

Rejected because its node model is display-stack/flex/grid with a
mobile-breakpoint matrix, not MailTemp's fixed section → column → block. Colour
and spacing are edited per breakpoint, so the inspector is a matrix rather than
a set of plain controls — a worse match for "same as MailTemp", and it increases
the work rather than reducing it. Its security lessons were kept (CSS value
filtering, URL allowlists, conservative HTML sanitising); see Review Focus.

**C. Flat block list (the current v1).** Smallest, but cannot express columns,
column resize, or section drag — i.e. not the requested feature set.

## Architecture

```
design (Mongo)  ──┐
                  ├─ renderEmail(doc)  → email HTML  → `template` (Mongo)
node tree ────────┘                   → preview, export, canvas (same function)
                  └─ extractVariables(html) → `variables` (Mongo)
```

One renderer serves the canvas, the preview and the export, so the canvas cannot
drift from what is sent.

## Constraints

- No new npm dependencies. Everything required is installed: `zustand`,
  `@dnd-kit/{core,sortable,utilities}`, `react-resizable-panels`, `sonner`,
  `lucide-react`, and shadcn `tabs tooltip toggle-group context-menu
  scroll-area dialog dropdown-menu input textarea label select switch button
  separator`.
- Plain `.jsx` / `.js` only — this project has no `tsconfig.json`. No TypeScript
  syntax in `crm/` files.
- Follow existing CRM conventions: `@/` import alias, shadcn components from
  `@/components/ui/`, static page components, no new pattern where one exists.
- Backend follows `contact.js` / `contactCtrl.js` / `contactValidation.js`
  shape: `asyncHandler`, `ApiError`, zod `parse`, and the
  `{ status, message, data }` response envelope.

## Anti-goals

- No HTML-to-tree parser.
- No WYSIWYG rich text. Text blocks edit in a textarea; their content is
  escaped on render. Marked in code as a known limit.
- No drag-to-reorder columns by dragging a column; resize handles only.
- No seeded "predefined" templates. `template_type: "predefined"` is a flag the
  API accepts; nothing produces them yet.

## Left to the builder

Exact shadcn component choices per control, exact spacing/typography of the
panes, which lucide icon represents each block type, and the wording of empty
states.
