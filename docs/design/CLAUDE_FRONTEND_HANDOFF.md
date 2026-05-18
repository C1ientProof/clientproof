# Claude Code Frontend Handoff: ClientProof UI

You are Claude Code working in `G:\CODEX-PROJECT`.

Use your frontend design skill/workflow if available. Treat this as a serious B2B SaaS interface, not a generic AI landing page.

## Product

ClientProof is an AI-assisted client value reporting SaaS for small MSPs and service agencies.

It helps an MSP owner or account manager turn rough monthly service activity, ticket counts, notes, risks reduced, wins delivered, and recommendations into a polished client-ready value report.

The goal is a bootstrap SaaS that can credibly ask for payment from early users.

## User And Device Assumption

Primary user:

- Owner/operator or account manager at a small MSP.
- Works mostly on laptop/desktop.
- Needs to build monthly or quarterly client reports quickly.

Primary device:

- Desktop/laptop first for report authoring.
- Mobile must be polished for marketing pages and public report viewing.
- Mobile report creation can collapse into a guided single-column flow, but desktop is the main authoring surface.

## Current Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Supabase planned for auth/data
- Stripe planned for billing
- OpenAI-compatible server route planned for report drafting
- Local fonts available in the repo:
  - `public/fonts/Satoshi-Variable.woff2`
  - `public/fonts/Satoshi-VariableItalic.woff2`

Use Satoshi as the primary UI font. Inter/system sans can be fallback only.

## Existing Important Files

Read these first:

- `docs/superpowers/specs/2026-05-18-clientproof-design.md`
- `docs/research/2026-05-18-mini-saas-and-design-research.md`
- `README.md`
- `src/app/page.tsx`
- `src/app/(app)/dashboard/page.tsx`
- `src/app/(app)/reports/new/page.tsx`
- `src/app/r/[token]/page.tsx`
- `src/styles/globals.css`

## Your Write Scope

You may modify/create frontend UI files only:

- `src/app/page.tsx`
- `src/app/(app)/dashboard/page.tsx`
- `src/app/(app)/reports/new/page.tsx`
- `src/app/r/[token]/page.tsx`
- `src/app/(app)/reports/[reportId]/page.tsx`
- `src/components/ui/**`
- `src/features/reports/**`
- `src/features/billing/**`
- `src/styles/globals.css`
- `public/brand/**`
- `docs/design/**`

Do not touch:

- `.env.local`
- `.env.example`
- `supabase/**`
- `src/lib/**`
- `src/app/api/**`
- `package.json`
- `package-lock.json`
- git history

If you need a dependency, stop and explain why instead of installing it.

## Design Direction

Make the product feel like a useful operations tool that also has a refined commercial website.

Use:

- Calm, modern, high-trust B2B SaaS design.
- Desktop-first app shell.
- Clear product preview above the fold.
- Concrete report workflow, not abstract AI magic.
- White or very light neutral base.
- Ink text, restrained borders, one strong accent color.
- Tables, lists, split panes, document previews, and forms where appropriate.
- Cards only where they are genuinely useful: repeated items, pricing plans, modals/dialogs.
- Button height of at least 44px, preferably 48px for primary actions.
- Clear focus states.
- Large enough form controls for repeated professional use.
- Polished mobile marketing and public report views.

Avoid:

- Purple/blue gradient AI-wrapper look.
- Badge/tag/pill soup.
- Decorative chip rows.
- Nested cards.
- Oversized marketing fluff.
- Fake social proof.
- Generic illustrations that do not show the product.
- Overly rounded UI. Keep cards at 8px radius or less unless a specific surface needs 12px.
- Text that describes how to use the UI inside the UI itself.
- Negative letter spacing.
- Font sizes that scale directly with viewport width.

## Required UI Surfaces

### 1. Marketing Page

Route: `/`

Must include:

- Header with ClientProof brand and simple nav.
- First viewport with direct headline:
  - “Turn MSP work into client-ready value reports.”
- Supporting copy about tickets, notes, metrics, risks reduced, and client-ready monthly reports.
- Primary CTA: “Create first report”
- Secondary CTA: “View sample report”
- Product UI preview that clearly shows:
  - client name
  - monthly report
  - ticket/activity metrics
  - executive summary
  - recommended next action
- Pricing section:
  - Starter: `$29/mo`
  - Pro: `$79/mo`
- Clear explanation that this starts with manual inputs/CSV before integrations.

### 2. Dashboard

Route: `/dashboard`

Must feel like a real SaaS app, even while demo-backed.

Include:

- App shell with left navigation on desktop.
- Header with workspace name and billing state.
- Primary action: “New report”
- List/table of clients and reports.
- A small entitlement/status area that makes clear the product has Stripe-gated report generation.
- Empty/demo states that look honest, not placeholder-like.

### 3. New Report Builder

Route: `/reports/new`

Desktop layout:

- Main form area.
- Right-side report preview or generation readiness panel.
- Sticky action row or clear primary action placement.

Inputs should include:

- Client name
- Reporting period
- Service notes
- Tickets closed
- Risks prevented
- Hours saved
- Security incidents
- Wins delivered
- Recommended next action
- Optional CSV upload visual/control, even if not wired yet

Primary action:

- “Generate report”

The UI should make it obvious that generated sections will be editable before publishing.

### 4. Report Editor

Route: `/reports/[reportId]`

Build a credible static/demo editor surface:

- Report title and client.
- Section list or document outline.
- Editable-looking report sections.
- Actions: Save, Regenerate, Publish, Export PDF.
- Status: Draft/Generated/Published.

### 5. Public Report

Route: `/r/[token]`

Must look like a client-facing report, not an app dashboard.

Include:

- Client name.
- Reporting period.
- Executive summary.
- Activity snapshot.
- Value delivered.
- Risks reduced.
- Recommended next actions.
- Print/PDF-friendly styling.

## Data

Use local static demo data inside frontend files or `src/features/reports/demo-data.ts`.

Do not call Supabase, Stripe, OpenAI, or any API route unless it already exists and works.

Use realistic MSP content:

- Client: Acme Manufacturing
- Period: April 2026
- Tickets closed: 142
- Risks prevented: 9
- Hours saved: 18
- Example security issue: two phishing attempts contained
- Example recommendation: approve endpoint hardening for finance users

## Interaction Expectations

Make the frontend feel alive with local React state where appropriate:

- Report builder form updates preview.
- Generate button can switch to a generated/demo state.
- Report editor sections can appear editable using textareas or content panels.
- Dashboard filters/tabs can have selected states if included.

Do not build fake backend logic.

## Verification

Run:

```powershell
npm run lint
npm run typecheck
npm run build
```

If a command fails, fix frontend-caused failures. If the failure is outside your write scope, document it clearly.

Also run the local app:

```powershell
npm run dev
```

Check:

- `/`
- `/dashboard`
- `/reports/new`
- `/reports/demo-report`
- `/r/demo-clientproof-report`

Check both:

- Desktop width around 1440px.
- Mobile width around 390px.

## Deliverable

When done, provide:

- Files changed.
- Design rationale in 5-8 bullets.
- Verification commands run and results.
- Any routes I should review manually.
- Any concerns or follow-up items.

Do not commit unless explicitly asked.
