# QBR Flow UI Design Plan

**Status:** Reviewed — ready to build
**Authors:** Claude (UI) + Codex (backend) + User (direction)
**Last updated:** 2026-05-18 (reconciled against `CLAUDE_FRONTEND_HANDOFF.md`)
**Canonical location:** `docs/design/qbrflow-ui-plan.md` — the `G:\qbrflow-ui-plan.md`
copy is outside the repo and cannot be version-controlled; treat this file as authoritative.

---

## 0. Review Notes (2026-05-18)

This plan was reviewed against the current repo state and `CLAUDE_FRONTEND_HANDOFF.md`.
Four conflicts were found and resolved in-place. They are summarized here so the
change from the original draft is explicit:

1. **Layout files are out of write scope.** The handoff write scope lists each
   `page.tsx` individually but does **not** include `src/app/(app)/layout.tsx`,
   `src/app/r/layout.tsx`, or `src/app/layout.tsx`. The original plan called for
   two new route `layout.tsx` files. Resolution: the app shell and public-report
   shell are delivered as **components** under `src/components/ui/` (in scope) and
   composed inside each page. See §6.2 and §6.6.

2. **Extra CSS files are out of write scope.** The handoff permits only
   `src/styles/globals.css`. The original plan proposed `app.css`, `report.css`,
   and `components.css`. Resolution: all styles live in `globals.css`, organized
   by clearly commented sections. See §10.

3. **Editor route id.** The handoff verification step opens `/reports/demo-report`.
   The editor route is `/reports/[reportId]`. Resolution: the demo report's
   `reportId` is fixed to `demo-report` so that URL resolves. See §6.5 / §13.

4. **Open questions resolved.** §15 questions are now answered with decisions so
   the build is unblocked.

Repo state at review time: marketing page (`/`) is substantially built;
`/dashboard`, `/reports/new`, and `/r/[token]` are placeholder stubs;
`/reports/[reportId]` does not exist yet; `src/components/` and `src/features/`
are empty; `globals.css` has the base token set but none of the status, spacing,
radius, or extended shadow tokens below.

---

## 1. What We Are Building

QBR Flow is a B2B SaaS for small MSPs that turns rough monthly service
activity into polished client-ready value reports. The product must feel
credible enough to ask for payment from early users on day one.

The UI has two distinct zones:

- **Public zone** — marketing page (`/`) and public report view (`/r/[token]`)
- **App zone** — dashboard, report builder, report editor (all under `/(app)/`)

These zones have separate shells, separate design registers, and separate
concerns. They should never feel like the same shell with a flag flipped.

---

## 2. Design Philosophy

**Tone:** Refined operational. Calm authority. The product should look like
proof that good design is worth paying for — not flashy, not spartan, but
genuinely crafted.

**Reference mental model:** A well-designed invoice or a Bloomberg terminal
that got a tasteful redesign. Professional without being cold. Efficient
without being boring.

**What we are not doing:**
- Purple/blue gradient AI wrapper aesthetics
- Badge, pill, chip, or tag soup
- Bento card grids
- Oversized hero marketing fluff
- Nested cards
- Decorative elements that don't carry meaning
- Fake social proof or testimonials
- Font sizes scaling linearly with viewport width

**What earns its place:**
- Tables, lists, split panes, document previews
- Restrained motion that shows state transitions
- Color that signals status, not decoration
- Whitespace as a design element, not an afterthought

---

## 3. Typography System

**Primary font:** Satoshi (Variable, already in `/public/fonts/`, declared in
`globals.css` with the `300 900` weight range)
**Fallback stack:** Inter, system-ui, -apple-system, sans-serif

Satoshi has enough personality to feel designed without being distracting.
It works well at both display and body sizes. Because the face is variable
across `300–900`, the intermediate weights below (450, 650, 750) are valid.

### Scale

| Token | Size | Weight | Usage |
|---|---|---|---|
| `--text-xs` | 12px | 650 | Metadata, timestamps, secondary labels |
| `--text-sm` | 13px | 650 | Section labels, table headers, nav items |
| `--text-base` | 15px | 450 | Body copy, form labels, secondary content |
| `--text-md` | 16px | 450 | Primary body copy, report section body |
| `--text-lg` | 18px | 700 | Card headings, sidebar section titles |
| `--text-xl` | 22px | 750 | Page headings inside the app |
| `--text-2xl` | 32px | 800 | Report titles, editor heading |
| `--text-hero` | 64px (fixed) | 800 | Marketing H1 only |

**Note:** Marketing H1 is fixed at 64px, not clamped. Responsive behavior is
handled with a media query breakpoint, not fluid scaling. The current
`page.tsx` ships a `clamp(48px, 6vw, 76px)` H1 — that violates the
"no fluid viewport scaling" rule and must be replaced during the marketing
refinement step (§6.1).

### Rules
- Letter spacing: `0` everywhere (no negative tracking, no positive tracking
  on body copy)
- Section labels inside the app use `0.06em` tracking + uppercase at 12px
  as a functional signal, not decoration
- Line height: `1.0` for display, `1.55` for body, `1.7` for report
  document body (optimized for reading). The marketing hero H1 is the one
  display exception — `0.94` (see §6.1).
- Report document sections get slightly looser line height than app UI chrome

---

## 4. Color System

Built on the existing token set in `globals.css`, extended with status and
semantic tokens.

### Base Palette (already in `globals.css`)

| Token | Value | Usage |
|---|---|---|
| `--background` | `#f7f8f5` | Page background, outermost shell |
| `--surface` | `#ffffff` | Cards, panels, inputs |
| `--surface-strong` | `#eef3ec` | Report content areas, metric panels, active nav |
| `--ink` | `#15201d` | Primary text |
| `--muted` | `#62706b` | Secondary text, labels, placeholder |
| `--border` | `#d9e0dc` | Dividers, input borders, card borders |
| `--accent` | `#216c5b` | Primary CTA, links, active states |
| `--accent-strong` | `#164c41` | Accent hover, pressed states |
| `--accent-soft` | `#dff0ea` | Accent backgrounds, highlights |
| `--warning` | `#9f5b18` | Risk/warning indicators |

### Status Color Tokens (new — add to `globals.css`)

These are used for report status labels only — not decorative use.

| Token | Value | Label | Usage |
|---|---|---|---|
| `--status-draft-bg` | `#f0f0ee` | Draft | Neutral, not started feel |
| `--status-draft-text` | `#52605b` | | |
| `--status-generated-bg` | `#e8f0fe` | Generated | Blue-tinted, AI-produced |
| `--status-generated-text` | `#2d4fa3` | | |
| `--status-published-bg` | `#dff0ea` | Published | Green, live and visible |
| `--status-published-text` | `#164c41` | | |
| `--status-archived-bg` | `#f5f0eb` | Archived | Warm gray, inactive |
| `--status-archived-text` | `#7a6a58` | | |

### Functional Color Rules
- `--surface-strong` is the signal for "this is content being rendered,
  not UI chrome." Used in metric panels, report preview areas, and active
  sidebar items.
- Status color is the only place pills/badges are used. Everywhere else,
  avoid tags.
- Accent color appears on CTAs, active nav states, links, and report
  section headings in the public report only.

---

## 5. Spacing, Radius, Shadow, and Layout Tokens

The current `globals.css` only defines `--radius: 8px`, `--max-width: 1180px`,
and a single `--shadow`. Extend it with the full set below.

```css
--space-1:  4px
--space-2:  8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px

--radius-sm:  4px   /* inputs, small elements */
--radius:     8px   /* cards, panels, buttons (already defined) */
--radius-lg:  12px  /* large panels, product preview */

/* Shadow scale — keep shadows restrained and purposeful */
--shadow-sm:  0 1px 2px rgba(21, 32, 29, 0.06)      /* table row hover, inputs */
--shadow:     0 24px 60px rgba(21, 32, 29, 0.12)    /* product preview (already defined) */
--shadow-doc: 0 12px 32px rgba(21, 32, 29, 0.10)    /* public report document card */

--max-width:      1180px  /* marketing page (already defined) */
--max-width-app:  1280px  /* app shell outer bound */
--max-width-doc:  720px   /* report document, public report */

--sidebar-width:  224px
--sidebar-collapsed: 60px  /* future consideration */
```

---

## 6. Surface Plans

### 6.1 Marketing Page (`/`)

**Layout:** Two-column hero (copy left, product preview right). Stacks to
single column below 860px.

**Shell:** The marketing page handles its own shell via a `.site-shell`
wrapper inside `src/app/page.tsx`. The root `src/app/layout.tsx` stays
minimal (font + metadata only) and is **not modified** — it is outside the
write scope. The marketing styles already exist in `globals.css` and only
need refinement.

**Sections:**
1. Header — brand mark + nav + "Open app" CTA
2. Hero — headline, subhead, two CTAs, product preview card
3. Pricing — two-column, Starter + Pro cards
4. Footer — minimal, legal links only (not present in current `page.tsx`; add it)

**Product preview card refinements:**
- Add a very subtle dot-grid or light paper texture to the preview background
  to evoke a real document
- The metric grid uses `--surface-strong` backgrounds, separated by 1px
  `--border` lines — giving a spreadsheet-row feel without a table
  (the current `.preview-grid` already does this — keep it)
- The document area inside the preview should look like a real report excerpt,
  not a wireframe

**Marketing H1:** Fixed `64px` / `font-weight: 800` / `line-height: 0.94`.
Responsive: drops to `48px` below 860px via media query. Replaces the current
`clamp()` value.

**CTAs:**
- "Create first report" → `--accent` filled, 48px height, links to `/reports/new`
- "View sample report" → `--surface` with `--border` border, links to
  `/r/demo-qbr-flow-report`

**Pricing cards:**
- Starter (`$29/mo`): standard border
- Pro (`$79/mo`): `--accent` border + soft shadow

---

### 6.2 App Shell (`AppShell` component)

**Delivered as a component, not a route layout.** `src/app/(app)/layout.tsx`
is outside the write scope, so the shell is built as
`src/components/ui/AppShell.tsx` and rendered inside each app page
(`dashboard`, `reports/new`, `reports/[reportId]`). Each page body is:

```tsx
<AppShell active="reports">
  {/* page content */}
</AppShell>
```

`AppShell` owns the sidebar, the mobile drawer state, and the scrollable main
region. Because the mobile drawer needs interactive state, `AppShell` is a
Client Component; the pages wrapping it can stay server components and pass
children through.

**Structure:**
```
<div class="app-shell">
  <nav class="app-sidebar">   ← fixed, 224px wide
  <main class="app-main">     ← scrollable, takes remaining width
```

**Sidebar contents (top to bottom):**
- QBR Flow brand mark (small, 32px height)
- Workspace name (truncated, muted text below brand)
- Nav links: Dashboard, Clients, Reports, Settings
- Spacer (flex-grow)
- Billing state indicator (plan name + status)
- User avatar / account link

**Sidebar active state:** Active link uses `--surface-strong` background with
`--accent` left border (3px), full-width within sidebar. No icon-only mode
for MVP — text nav only.

**App main area:** Has its own internal max-width for content
(`--max-width-app: 1280px`). Page-level padding: `32px 40px` on desktop,
`20px 16px` on mobile.

**Mobile behavior:** Sidebar collapses. Hamburger icon in a slim top bar
reveals it as a drawer overlay. Mobile is supported but not the primary target.

---

### 6.3 Dashboard (`/dashboard`)

**Purpose:** Overview of clients and reports. Primary action is starting
a new report.

**Layout:** `AppShell` + full-width main content. No sidebar-within-sidebar.

**Header row:**
- Left: "Reports" page title (text-xl)
- Right: "New report" button (primary, `--accent`)

**Entitlement banner:** Slim bar below header, only shown when not on an
active paid plan. Shows plan name, reports used this month vs limit, and
an "Upgrade" link. When on an active paid plan, this bar disappears entirely.
Not a blocking modal — never blocks access. In demo mode it renders in the
"trial / Starter" state so the Stripe-gating story is visible.

**Report list:** Table format, not cards. Columns:
- Client name
- Report title
- Period (e.g., "April 2026")
- Status (color-coded pill — the one place pills are used)
- Last updated
- Actions (kebab menu: Edit, Publish, Share, Archive)

Each row links to `/reports/[reportId]`. The demo "Published" row links to
`/reports/demo-report` (see §6.5).

**Status pills:** Small, 6px radius, 12px text, dot + label.
- Draft: neutral gray
- Generated: blue-tinted
- Published: green
- Archived: warm gray

**Empty state:** Honest and direct. A simple centered message:
"No reports yet. Create your first one to get started." with the primary
CTA button. No illustration. No fake data.

**Demo state:** Because there is no live Supabase connection, the table is
always pre-populated from `demo-data.ts` with realistic MSP demo reports for
Acme Manufacturing, showing the full status range. The empty state above is
built but only reachable if demo data is cleared.

**Filters/tabs (optional):** If included, a simple text tab row above the
table: All / Draft / Published. Selected tab uses an underline indicator,
not a filled pill.

---

### 6.4 Report Builder (`/reports/new`)

**Purpose:** Guided input form that produces a generated report draft.

**Layout (desktop):** `AppShell` + two-column split. Left: form (60%). Right:
generation readiness / live preview panel (40%).

**Layout (mobile):** Single column. Preview panel moves below the form or
collapses into a toggle.

**Left column — form sections:**

1. **Client & Period**
   - Client name (text input)
   - Reporting period (month + year selectors, or a date range)

2. **Activity Metrics**
   - Tickets closed (number input)
   - Risks prevented (number input)
   - Hours saved (number input)
   - Security incidents (number input)

3. **Narrative Inputs**
   - Service summary notes (textarea, ~6 rows)
   - Wins delivered (textarea, ~4 rows)
   - Recommended next action (textarea, ~3 rows)

4. **CSV Upload** (visual control, not wired for MVP)
   - Drag-and-drop zone with file icon
   - "Upload ticket export (.csv)" label
   - Visually present but shows "Coming soon" on interaction

**Sticky action row (bottom of left column):**
- "Generate report" button — full width, 48px, `--accent` filled
- Small note below: "Generated sections are editable before publishing"

**Right column — preview panel:**
- Header: "Report preview" label
- Updates on blur/tab-away from any input field (not on keystroke)
- Shows a live document-style preview of what has been filled in so far
- Before any input: shows a gentle prompt state ("Fill in client details
  to see a preview")
- After "Generate" is clicked: transitions to show the generated sections
  with a brief loading state (skeleton text, not a spinner)
- Panel has `--surface-strong` background to signal it is a content area

**Generate button states:**
1. Default: "Generate report"
2. Loading: "Generating..." with a subtle animated dot indicator
3. Generated (demo): routes to `/reports/demo-report` (decision in §15)

---

### 6.5 Report Editor (`/reports/[reportId]`)

**Purpose:** Review and edit the generated report before publishing.

**Route note:** The handoff verification step opens `/reports/demo-report`.
The demo report defined in `demo-data.ts` therefore uses the fixed
`reportId` of `demo-report`. The page reads `params.reportId`, looks it up
in demo data, and renders a not-found state for any unknown id.

**Layout:** `AppShell` + two-column. Left: section outline / navigation
(~260px). Right: editable document area.

**Top action bar (sticky):**
- Left: Report title (editable inline, click to edit)
- Left below title: Client name + period (muted, read-only)
- Right: Status badge + Save button + Publish button + Export PDF button
- Status changes from "Generated" → "Published" on publish action

**Left column — section outline:**
- Ordered list of section names
- Clicking a section name scrolls to it in the right column
- Active section highlighted with `--accent` left border

**Right column — document editor:**
- Each section gets:
  - Section label (uppercase, `--accent-strong` color, 12px)
  - Heading (editable, `text-xl` weight)
  - Body (editable textarea, auto-expanding)
- Sections separated by a thin `--border` divider
- Background: `--surface`, not `--surface-strong` (this is the document itself)

**Editable sections (in order):**
1. Executive summary
2. Service activity snapshot
3. Client impact and value delivered
4. Risks reduced or prevented
5. Security and operational notes
6. Recommended next actions
7. Appendix metrics

**Edit behavior:** Textareas auto-expand as content grows. On blur, changes
are saved to local state (no autosave to backend in demo mode). A "Saved"
indicator appears briefly after save.

**Regenerate:** A "Regenerate section" option per section (accessible via
a small icon button on hover). Does not overwrite unless confirmed.

---

### 6.6 Public Report (`/r/[token]`)

**Purpose:** Client-facing report. Looks like a deliverable, not an app.

**Shell:** No app chrome, no sidebar. `src/app/r/layout.tsx` is outside the
write scope, so the public report does **not** get its own route layout.
Instead `src/app/r/[token]/page.tsx` renders the full document directly,
composing a `ReportDocument` component from `src/components/ui/`. The bare
header (logo + print button) and footer are part of the page, not a layout.

**Layout:** Centered document, max-width `720px` (`--max-width-doc`),
generous padding.

**Structure:**
1. **Report header** (outside the document card)
   - QBR Flow logo mark (small, left-aligned)
   - Print/Export PDF button (right-aligned, secondary style)

2. **Document card** (white surface, `--shadow-doc`, 12px radius)
   - Client name (large, top)
   - Report title and period
   - Publication date (muted)
   - Divider
   - Executive summary
   - Activity snapshot (metric grid — tickets, risks, hours)
   - Value delivered section
   - Risks reduced section
   - Security notes section
   - Recommended next actions
   - Appendix metrics

3. **Footer** (below the card)
   - "Powered by QBR Flow" — small, muted, centered
   - Link to qbrflow.com

**Print styles (`@media print`):**
- Hide the header (logo + print button)
- Remove shadow and border from document card
- Remove footer branding
- Ensure clean page breaks between sections
- Font size bumped slightly for print legibility (16px body → 13pt)

**Token handling:** The published demo token is `demo-qbr-flow-report`
(matches the marketing "View sample report" link). Any other token renders
the not-found state.

**Not-found state:** When the token is missing, invalid, or unpublished:
- Simple centered message: "This report is not available."
- No app chrome, no error details, no stack trace

---

## 7. Component Inventory

Components to build in `src/components/ui/` (in write scope):

| Component | Notes |
|---|---|
| `AppShell` | App sidebar + main region. Client Component (mobile drawer state) |
| `Button` | Variants: primary, secondary, ghost. Sizes: md (44px), lg (48px) |
| `StatusPill` | Accepts status string, maps to color token |
| `TextField` | Label + input + optional helper text. Min height 44px |
| `TextArea` | Auto-expanding. Label + textarea. Same height floor |
| `Select` | Styled select element. Consistent with TextField |
| `FormSection` | Groups related fields with a section title |
| `Panel` | Generic surface container. Accepts `strong` variant |
| `SidebarNav` | App sidebar nav links with active state (used by `AppShell`) |
| `PageHeader` | Title + subtitle + right-side action slot |
| `EmptyState` | Centered message + optional CTA. No illustrations |
| `EntitlementBanner` | Slim plan status bar (see also `src/features/billing/`) |
| `ReportTable` | Dashboard report list table |
| `StatusBadge` | Inline status indicator for report editor top bar |
| `SectionEditor` | Single editable report section with label + heading + body |
| `MetricPanel` | Single metric display (label + value) for preview/public report |
| `ReportDocument` | Renders a report as a read-only document (public report) |
| `SkeletonText` | Loading placeholder for generation state |

Feature logic and demo data live in `src/features/reports/**` and
`src/features/billing/**` (both in write scope). `demo-data.ts` is the single
source of demo content.

---

## 8. Interaction Patterns

**Preview updates:** On blur/tab-away from any form field in the report
builder. Not on keystroke. Prevents layout thrashing in the preview panel.

**Generate button flow:**
1. User clicks "Generate report"
2. Button switches to "Generating..." state
3. Right panel shows skeleton text placeholders
4. After a short simulated delay: sections populate
5. User is routed to `/reports/demo-report` (the editor)

**Section editing:** Each section in the editor is a controlled textarea.
Changes are held in React state. A debounced "Saved" indicator appears.
No autosave to the server in demo mode.

**Status transitions:**
- Draft → Generated: happens after generate completes
- Generated → Published: happens when user clicks Publish (with confirmation)
- Published → Archived: available via kebab menu

**Publish confirmation:** A simple inline confirmation ("Are you sure? This
will make the report visible via its share link.") — not a modal. Shown
inline below the Publish button, requiring a second click.

**Share link:** On the editor, after publishing, a share link field appears
below the action bar. It shows the full public URL and a copy-to-clipboard
button.

---

## 9. Motion and Animation

Motion should show product behavior, not decorate. CSS-only where possible.

| Moment | Treatment |
|---|---|
| Generate button → loading state | Button text cross-fades, dots animate |
| Skeleton → content (generation complete) | Fade in, 200ms, no slide |
| Preview panel update on blur | Content cross-fades, 150ms |
| Status pill change | Color transition, 200ms |
| Sidebar active link change | Background slides, 120ms |
| Dashboard table row hover | Subtle background tint, 100ms |
| Publish confirmation reveal | Height expands, 180ms |

No page transition animations for MVP. No scroll-triggered animations.
Focus on state-change moments that communicate "something happened."

---

## 10. CSS Architecture

**Approach:** Plain CSS with custom properties. No Tailwind. No CSS modules.

**Single file:** All styles live in `src/styles/globals.css` — it is the only
stylesheet in the write scope. The original plan's four-file split
(`app.css` / `report.css` / `components.css`) is **not used** because those
files are outside the write scope. Instead, `globals.css` is organized into
clearly commented sections:

```
/* === TOKENS === */
/* === RESET + BASE === */
/* === MARKETING (.site-*) === */
/* === APP SHELL (.app-*) === */
/* === COMPONENTS (.button, .status-pill, .report-table, ...) === */
/* === REPORT DOCUMENT (.report-doc-*) === */
/* === PRINT === */
/* === RESPONSIVE === */
```

If the file grows unwieldy, the fallback is co-locating component CSS as
plain `.css` imports inside `src/components/ui/**` (which *is* in scope) —
but the single-file approach is preferred for MVP and matches the existing
`globals.css` foundation.

**Naming:** BEM-adjacent, flat where possible. Class names describe function,
not appearance.

```
.app-shell
.app-sidebar
.app-sidebar__nav
.app-sidebar__nav-link
.app-sidebar__nav-link--active
.app-main
.page-header
.report-table
.report-table__row
.status-pill
.status-pill--draft
.status-pill--generated
.status-pill--published
.status-pill--archived
```

---

## 11. Responsive Behavior Summary

| Breakpoint | Behavior |
|---|---|
| `< 640px` | Mobile: single column everywhere, sidebar becomes drawer |
| `640px – 860px` | Tablet: marketing page stacks, app sidebar may collapse |
| `> 860px` | Desktop: all two-column layouts active, sidebar visible |
| `> 1280px` | Wide: content max-widths kick in, no further expansion |

---

## 12. Accessibility

- All interactive elements: visible focus ring (`outline: 2px solid --accent`,
  `outline-offset: 2px`)
- Minimum touch target: 44px height on all interactive elements
- Form labels always visible (no placeholder-only labels)
- Status pills have text labels, not color alone
- Print styles ensure public report is readable without color
- No content hidden via `display: none` that screen readers need
- Mobile sidebar drawer is keyboard-dismissible and traps focus while open

---

## 13. Demo Data

Defined in `src/features/reports/demo-data.ts`.

**Demo client:** Acme Manufacturing
**Demo period:** April 2026
**Demo metrics:**
- Tickets closed: 142
- Risks prevented: 9
- Hours saved: 18
- Security incidents: 2 (phishing attempts contained)

**Demo report sections:** Pre-written realistic MSP copy for all seven
sections. Reads like something a real account manager would draft.

**Demo report ids / tokens (fixed so verification URLs resolve):**
- Editor demo report `reportId`: `demo-report` → `/reports/demo-report`
- Public report demo `token`: `demo-qbr-flow-report` → `/r/demo-qbr-flow-report`

**Demo reports list (dashboard):** At minimum three demo reports showing
the full status range — one Draft, one Generated, one Published. The
Published row is `demo-report` and links to the editor; its share token is
`demo-qbr-flow-report`.

---

## 14. Build Order

Recommended implementation sequence:

1. **CSS foundation** — extend `globals.css` with the new status, spacing,
   radius, and shadow tokens, and add the commented section structure
2. **Demo data** — `src/features/reports/demo-data.ts` (everything else
   reads from it)
3. **UI primitives** — Button, TextField, TextArea, Select, StatusPill,
   Panel, EmptyState, SkeletonText
4. **`AppShell` component** — sidebar + main region + mobile drawer
5. **Marketing page refinements** — fix H1 sizing (de-clamp), refine product
   preview card texture, add footer
6. **Dashboard** — PageHeader, ReportTable, EntitlementBanner, wired to demo data
7. **Report builder** — form, live preview panel, generate button flow
8. **Report editor** — SectionEditor components, action bar, share link
9. **Public report** — ReportDocument, document layout, print styles,
   not-found state
10. **Cross-surface QA** — desktop 1440px, mobile 390px, print preview;
    run `npm run lint`, `npm run typecheck`, `npm run build`

---

## 15. Resolved Decisions

The original draft left these open. They are now decided so the build is
unblocked.

- **Builder → editor: route, not in-place reveal.** After "Generate report"
  completes, the builder routes to `/reports/demo-report`. Reason: the editor
  is a distinct, complex surface; an in-place reveal would force the builder
  page to host two full layouts. Routing also matches the handoff's separate
  `/reports/[reportId]` surface and its verification step.

- **Sidebar keeps a Clients link, dashboard stays report-centric.** The
  sidebar shows Dashboard / Clients / Reports / Settings for a credible SaaS
  shell, but the MVP only builds the Reports/Dashboard surface. Clients and
  Settings are present nav items that route to a simple "Coming soon" panel
  inside `AppShell`. Reason: the data model has a `clients` table and the
  handoff asks for "clients and reports," but full client CRUD is out of
  MVP scope.

- **Public report: no client logo slot in MVP.** Not mentioned in the UI at
  all. Reason: avoids implying an unbuilt feature; revisit post-launch.

- **CSV upload: visible "coming soon" control.** Keep the drag-and-drop zone
  in the builder, non-functional, with a "Coming soon" affordance. Reason:
  the handoff explicitly asks for an "optional CSV upload visual/control,
  even if not wired yet."

---

## 16. Verification (from the handoff)

Before considering the UI done, run:

```powershell
npm run lint
npm run typecheck
npm run build
npm run dev
```

Manually check at desktop ~1440px and mobile ~390px:

- `/`
- `/dashboard`
- `/reports/new`
- `/reports/demo-report`
- `/r/demo-qbr-flow-report`

Plus a print preview of `/r/demo-qbr-flow-report`.

---

*This document is a living plan. Update it as decisions are made.*
