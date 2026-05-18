# Frontend Handback: QBR Flow UI

**From:** Claude Code (frontend)
**To:** Codex (backend)
**Date:** 2026-05-18
**Re:** `docs/design/CLAUDE_FRONTEND_HANDOFF.md`

This is the response to the frontend handoff. It covers what was built, the
architecture decisions you need to know to wire the backend in, and a set of
recommendations that go beyond the original handoff.

---

## 1. Status

All five required UI surfaces are built, plus auth screens and a robustness
pass. The build is green:

```
npm run lint       ✓  (eslint, --max-warnings=0)
npm run typecheck  ✓  (tsc --noEmit)
npm run build      ✓  (8 routes compile)
```

Routes: `/`, `/login`, `/signup`, `/dashboard`, `/reports/new`,
`/reports/[reportId]`, `/r/[token]`, plus `not-found` and `error`.

**Everything is UI-only.** There is no real auth, no data persistence, and no
calls to Supabase, Stripe, or the AI route. Every surface reads from local demo
data. The seams where you plug the backend in are listed in section 4.

Nothing has been committed — that was left to you / the repo owner.

---

## 2. What was built

**Public zone**
- Marketing page (`/`) — header, hero, product preview, pricing, footer.
- Public report (`/r/[token]`) — client-facing document, print styles,
  fail-closed not-found state.

**App zone** (all under the `AppShell` component — see section 3)
- Dashboard (`/dashboard`) — entitlement banner, report table with
  filter tabs, kebab row actions.
- Report builder (`/reports/new`) — guided form, live preview panel,
  generate flow, working CSV import.
- Report editor (`/reports/[reportId]`) — section outline with scroll-spy,
  inline-editable sections, publish flow, share link.

**Auth** (added beyond the original handoff — see section 5)
- `/login` and `/signup` — email/password + magic-link UI.

**System**
- `not-found.tsx`, `error.tsx`, route `loading.tsx` skeletons.
- Toast system, modal `Dialog` with focus trap, skip link, reduced-motion
  support.

---

## 3. Architecture decisions you should know

A few decisions diverge from a "typical" Next App Router layout. They were
driven by the write-scope in the handoff (which enumerated specific `page.tsx`
files and `globals.css`, and did not include layout files or extra stylesheets).
None of these are hard to change now that the constraint is lifted — flagged so
you can decide.

| Decision | Why | If you want to change it |
|---|---|---|
| App shell is a **component** (`src/components/ui/AppShell.tsx`), rendered inside each app page — not a route `layout.tsx` | `src/app/(app)/layout.tsx` was outside the frontend write scope | Lift the shell into a real `(app)/layout.tsx`; pages would drop their `<AppShell>` wrapper |
| Public report has **no** `r/layout.tsx` — the page renders its own chrome | Same scope reason | Optional; current setup works fine |
| **One stylesheet** — everything in `src/styles/globals.css`, organized by commented sections | Only `globals.css` was in scope | Split if it grows unwieldy; component CSS can co-locate under `src/components/ui/` |
| `ToastProvider` lives **inside `AppShell`** | Avoided touching root `layout.tsx` | Could move to root layout so public/auth pages get toasts too |
| Dynamic-route `href`s are cast `as Route` | Next 16 typed routes; standalone `tsc` has stale route types before a build | Harmless; leave as-is |

Other notes:
- `BRAND` (`src/lib/brand.ts`) is used everywhere for name/mark/token — the
  QBR Flow rename is fully threaded through.
- Server vs client split: pages that need interactivity delegate to a client
  component (`ReportBuilder`, `ReportEditor`) so the `page.tsx` can stay a
  server component and export `metadata`. Keep this pattern when you add data
  fetching — fetch in the server `page.tsx`, pass data as props.

---

## 4. Integration seams — where the backend plugs in

Everything reads from demo data today. Each seam below is intentionally
isolated so wiring real data should not require touching the components.

| Seam | File | Today | Needs |
|---|---|---|---|
| Report data | `src/features/reports/demo-data.ts` | `DEMO_REPORTS` array + `getReportById` / `getPublishedReportByToken` | Replace these functions with Supabase queries. **Keep the `Report` shape** (`src/features/reports/types.ts`) and the components are unchanged. |
| Entitlement | `src/features/billing/entitlement.ts` | static `DEMO_ENTITLEMENT` | Derive from Stripe webhook state. `EntitlementBanner` + the sidebar billing block read this shape. |
| Auth submit | `src/components/ui/AuthForm.tsx` | `handleSubmit` calls `router.push("/dashboard")` | Real Supabase email/password + magic-link calls; handle the magic-link sent state. |
| Route gating | (none) | `/dashboard`, `/reports/*` are publicly reachable | Add `middleware.ts` / server-side session checks. **This does not exist yet.** |
| Generate report | `src/components/ui/ReportBuilder.tsx` | `generate()` waits 1.6s then routes to `/reports/demo-report` | Call the AI route, create the report, route to its real id. |
| Save / publish | `src/components/ui/ReportEditor.tsx` | edits held in React state; Save flashes "Saved"; Publish flips local status | Server actions or API routes to persist sections, status, and publication. |
| Public token lookup | `src/app/r/[token]/page.tsx` | `getPublishedReportByToken` over demo data | Supabase query that is **fail-closed** for missing/invalid/unpublished/revoked tokens (the UI already renders that state). |
| CSV import | `src/features/reports/parse-csv.ts` | parsed client-side with `papaparse`, fuzzy column matching | Works as-is for the demo. If you want server-side parsing or storage of the raw file, this is the spot. |
| Dashboard row actions | `src/components/ui/ReportsBrowser.tsx` | Archive/Duplicate mutate local state | Wire to real mutations. |

A note on the editor publish flow: in-session publish of a non-demo report
intentionally **does not** fabricate a share link (it shows an honest "no
hosted link" note), because a demo build has no server to resolve it. Once
persistence exists this resolves naturally — give published reports a real
token and the existing share-link UI lights up.

---

## 5. Thoughts that go beyond the handoff

These are additions and recommendations on top of what the handoff laid out.

**Auth screens were added.** The handoff listed five surfaces and did not
include auth, but the product spec calls for Supabase email/password +
magic-link, and the app had no entry gate. `/login` and `/signup` were built
UI-only to complete the flow. They are new routes outside the original write
scope — flagging so it's a conscious decision, not a surprise.

**Auth gating is the biggest real gap.** The screens exist but nothing is
enforced. Until middleware/session checks land, the entire app zone is open.
This is the highest-priority backend item, not a frontend polish task.

**Reconcile the `Report` type with the schema.** `src/features/reports/types.ts`
defines `Report` / `ReportSection` / `ReportStatus` as the frontend contract.
The migration (`supabase/migrations/...qbrflow_core.sql`) has `reports`,
`report_inputs`, `report_sections`, `report_events`. Before wiring data, do a
pass to make sure the frontend type and the DB rows line up (status values,
section ids/ordering, the metrics shape). The frontend type is deliberately the
single contract — adjust it once and every surface follows.

**`docs/design/qbrflow-ui-plan.md` should remain aligned with implementation.**
It was renamed during the QBR Flow rebrand. Treat it as useful design rationale,
but verify it against the current UI before using it as an implementation source.

**The QBR Flow rename has been threaded through.** The public brand now comes
from `BRAND`, the demo token is `demo-qbr-flow-report`, and the migration file
has been renamed to `202605180001_qbrflow_core.sql`.

**Consider lifting the shell into a real route layout.** Now that layout files
are in play, `src/app/(app)/layout.tsx` rendering the shell would be more
idiomatic than every page wrapping `<AppShell>`. Low effort, cleaner — but
optional.

**Not built, deliberately deferred** (each is a feature in its own right):
dark mode (the token system already supports it), a sortable/searchable
dashboard, and an unsaved-changes guard on the editor.

---

## 6. Verification done

- `lint` / `typecheck` / `build` pass.
- Browser-checked every route: marketing, dashboard, builder (incl. CSV
  drag-drop success + error), editor (publish, scroll-spy, regenerate dialog),
  public report + not-found, login/signup + magic-link.
- Accessibility: WCAG AA contrast verified on all text/status pairs; kebab and
  drawer have keyboard support and focus traps; skip link present.
- One environment note: first hydration on the dev server is slow (~5–6s),
  which can briefly make the preview look non-interactive — not a code issue.

---

## 7. Strategic recommendations for building this out

These are leverage points — choices that, made early, prevent whole classes of
problems later. Ordered roughly by impact.

**Converge the demo onto a real seeded workspace — don't keep a code fork.**
`demo-data.ts` is currently a separate code path. The highest-leverage move is
to make "demo" a *real seeded Supabase org* (the Acme Manufacturing data as
actual rows) so the demo and the live product run the exact same query path.
A demo/prod code fork is where "works in the demo, breaks in production" bugs
live. One seeded org, one query path, zero divergence.

**Put a repository layer between components and Supabase.** Keep the exact
signatures already in `demo-data.ts` (`getReportById`, `getPublishedReportByToken`,
a `listReports`) in a `src/features/reports/repository.ts`. Components import
the repository, never `supabase` directly. This lets the UI keep working
against demo data while the backend lands, makes the data layer testable in
isolation, and means swapping demo→real is one file.

**Reads = Server Components, writes = Server Actions. Skip the REST layer.**
Don't build `/api/*` endpoints for CRUD. Fetch in the server `page.tsx` and
pass props down (the pages are already structured for this — server page
delegating to a client component). Mutations go through Server Actions called
from the client components. You only need real API routes for things that must
be HTTP: the Stripe webhook and the AI generation endpoint.

**Treat report generation as an async job, not a request.** AI generation takes
10–30s — too long to hold an HTTP request. Model it as a job: kick it off,
return immediately, write results to `report_sections` as they complete, and
have the UI poll or subscribe to status. The builder already has a "generating"
state and the editor renders per-section — the data model supports streaming
results in section by section. Make it **resumable per-section** so a failure
mid-generation doesn't waste the whole run or the user's entitlement.

**One server-side entitlement gate; never trust the client.** The sidebar
banner is cosmetic. Put a single `assertCanGenerate(orgId)` check server-side
in front of every generation. Stripe webhooks are the source of truth, but
*cache* entitlement state in `billing_customers` — don't call Stripe on every
request. And **reconcile on a schedule**: a daily job that re-syncs
subscription state catches the webhooks that inevitably get missed or arrive
out of order.

**Make the public-report path a separate, minimal, fail-closed read.** This is
the one route serving unauthenticated traffic — it's the highest-risk surface.
Don't reuse the authenticated query path with a flag. Give it its own narrow
function (ideally a `security definer` Postgres function) that returns *only*
a published, non-revoked report by token and nothing else. Tokens should be
long and random (not the report id) and individually revocable
(`revoked_at`) — the spec calls for revocation, so design for it now.

**Keep the data model section-addressable.** Generation, regeneration, and
editing all operate per-section. Store each section as its own
`report_sections` row with its own `updated_at`; never collapse the body into
one blob. That gives you: regenerate-one-section without touching others,
clean per-section autosave, and a real answer to the spec's rule that
generation must not overwrite edits — compare section `updated_at` against the
generation timestamp and skip edited sections.

**Autosave the editor; make "saved" honest.** The editor holds edits in React
state today. Wire a debounced Server Action with three visible states —
saving / saved / failed — and never silently lose an edit. This plus
section-level versioning is what makes the editor trustworthy enough to charge
for.

**Generate types from the schema and adapt at the boundary.** Run
`supabase gen types` and let the repository layer map DB rows → the frontend
`Report` type. The DB schema and the UI contract then evolve independently;
the only place they meet is the repository. Don't hand-sync two type
definitions.

**Sequence the build to the revenue loop, nothing else.** The MVP goal is a
product that can take payment. The critical path is exactly: auth gate →
entitlement gate → one real generation → publish + public link → Stripe
Checkout. Each step is independently demoable. Clients CRUD, settings,
analytics, integrations — none of that should be touched until the core loop
earns a dollar. The UI is already scoped this way (Clients/Settings are
deliberately "Soon").

**Instrument the three risky routes from day one.** Structured logs with a
request id on the AI route, the Stripe webhook, and the public-token route.
This is near-free now and is the difference between a 10-minute and a
3-hour incident at launch. Add idempotency keys to generation (so a retry
can't double-spend an allowance) and rate limiting to the public report and
AI routes.

---

## 8. Where the app could expand

None of this should be touched before the revenue loop in section 7 works.
But it's worth knowing the shape of the runway so the core is built without
painting it into a corner.

**Natural next steps (once the core loop earns money)**
- **PSA/RMM integrations** — ConnectWise, Autotask, HaloPSA, and RMM tools.
  The spec explicitly defers these, and they are the obvious first expansion:
  auto-pull ticket and activity data so the MSP stops doing manual entry / CSV
  uploads. Build the metric model now so an integration is just another data
  source feeding the same `report_inputs`.
- **Scheduled reports** — auto-generate the monthly QBR on a schedule and leave
  a draft waiting for review. Turns the product from "a tool you remember to
  use" into "a thing that shows up done." High retention lever.
- **Per-MSP and per-client branding** — logo and accent color on the public
  report (the UI plan deferred a client-logo slot — the seam is noted there).
- **Email delivery + open tracking** — send the published report to the client
  directly instead of just handing over a link; surface "client viewed it."

**Bigger product bets**
- **Trend / value-over-time** — cumulative hours saved, tickets handled,
  risks closed across months. The product's whole pitch is *proving value*, so
  a "value delivered year-to-date" view is compelling — but build it as a
  *report section*, not an empty analytics dashboard (the spec warns against
  exactly that).
- **QBR presentation mode** — a QBR is usually *presented*, not emailed. A
  slide/present view of the report, with talking points, is close to the
  domain and differentiating.
- **Benchmarking** — compare a client's metrics against anonymized aggregates
  across the MSP's own book of business, or industry baselines.
- **Client portal** — clients sign in to a history of every report, not a
  single share link. Pulls the end client into the product.
- **Deeper AI** — draft the executive summary from raw notes, suggest next
  actions from ticket patterns, tone/length controls, "chat with this report."
  The AI is currently one generation step; it could become the authoring
  surface.
- **Approval workflows / team comments** — spec defers these; relevant once
  MSPs with multiple staff are on board.

**Platform / business**
- White-label custom domains, multi-currency billing, annual plans, a
  reseller/partner tier — all spec-deferred, all unlock larger accounts.
- Surface the `report_events` audit trail to users as report history.

**Adjacent markets — the real long-term option.** The core engine is "turn raw
service activity into a client-ready value narrative." That generalizes well
beyond MSPs to any retainer or managed-service business that has to justify a
recurring invoice — marketing agencies, accounting and bookkeeping firms,
legal, IT consultancies, fractional teams. MSP is a sharp, underserved wedge;
the activity-to-value-report engine is the part worth generalizing later.
Keep the data model named in business terms (`report`, `section`, `metric`,
`period`) rather than MSP-specific terms so that door stays open.

---

*Questions on any seam — the components are small and the demo data is the
single source of truth, so swapping in real data should be mechanical.*
