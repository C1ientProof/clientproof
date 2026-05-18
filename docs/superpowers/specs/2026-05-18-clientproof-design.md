# ClientProof Design Spec

Date: 2026-05-18

## Decision

Build ClientProof: an AI-assisted client value reporting SaaS for small MSPs and service agencies.

The product will turn monthly service activity, notes, metrics, and CSV exports into client-ready reports that prove value, summarize risks reduced, highlight wins, and suggest next actions.

## Goal

Ship a live, credible SaaS that can ask for payment from early MSP users. The MVP must be useful without ConnectWise, Autotask, HaloPSA, or RMM integrations. Manual input and CSV upload are enough for launch if the output is polished, editable, shareable, and fast.

## Target User

Primary buyer: owner/operator or account manager at a small MSP with 2-25 staff.

Primary job: prepare monthly or quarterly client value reports without losing billable time.

Primary success moment: the user creates a client-ready report from rough service activity in under 10 minutes and can share it with a client.

## MVP Scope

Included:

- Public marketing page with clear product preview, pricing, and sign-up CTA.
- Supabase auth for email/password and magic-link capable account access.
- Organization workspace model with one or more users.
- Client records for MSP customers.
- Report builder with guided inputs:
  - reporting period
  - client name
  - service summary notes
  - ticket counts and categories
  - security or uptime incidents
  - wins delivered
  - risks reduced
  - recommended next steps
  - optional CSV upload
- AI report draft generation from structured inputs.
- Editable generated report sections.
- Shareable public report link with unguessable token.
- PDF export from the report view.
- Stripe Checkout for Starter and Pro plans.
- Stripe webhook handling for subscription state.
- Subscription-gated report generation.
- Demo data so the app is credible before the user connects real accounts.
- Basic launch documentation and operational checklist.

Not included in MVP:

- PSA/RMM native integrations.
- Multi-currency billing.
- White-label custom domains.
- Complex role permissions beyond owner/member.
- Team comments or approval workflows.
- Full analytics suite.
- Native mobile app.

## Stack

Use Next.js with TypeScript as the full-stack web app. This gives one deployable surface for marketing, app routes, server actions/API routes, Stripe webhooks, and report rendering.

Use Supabase for:

- Auth.
- Postgres data.
- Row Level Security.
- Storage for uploaded CSVs and future report assets.

Use Stripe for:

- Checkout.
- Customer portal.
- Subscription plans.
- Webhook-backed entitlement sync.

Use OpenAI-compatible server-side generation for report drafting. All AI calls must happen server-side. The browser never receives AI or service-role keys.

Use Satoshi from the local font folder as the primary UI font, with Inter and system sans as fallbacks. Satoshi fits the desired calm, modern B2B product tone without looking like a default template.

## Data Model

Core tables:

- `organizations`: MSP workspace.
- `organization_members`: user-to-organization membership and role.
- `billing_customers`: Stripe customer and subscription state mapped to organization.
- `clients`: MSP customer records owned by organization.
- `reports`: report metadata, period, status, share token, and publication state.
- `report_inputs`: structured source data and uploaded file references.
- `report_sections`: generated/editable report content by section.
- `report_events`: audit trail for generation, publish, export, and share actions.

RLS model:

- Users can only access organizations where they are members.
- Organization data must never be accessible through client-provided IDs alone.
- Public report links read only the explicitly published report by token.
- Service-role operations are restricted to server routes and webhooks.

## UX Direction

Design principles:

- Desktop-first authoring, mobile-friendly reading.
- No generic AI landing page look.
- No overuse of tags, badges, pills, or decorative chips.
- Show the product workflow early.
- Make the first report the onboarding path.
- Use visible pricing and direct conversion copy.
- Keep dashboards focused on finishing work, not displaying empty analytics.

Primary app layout:

- Left navigation rail on desktop.
- Main work area with client/report list or report editor.
- Right-side preview/insight panel only where it helps report generation.
- Sticky action row for primary actions like Generate, Save, Publish, Export PDF.
- Minimum primary button height of 44px, with 48px preferred in the report builder.
- Form fields sized for keyboard/mouse use on desktop, with comfortable mobile tap targets.

Mobile behavior:

- Marketing and public report pages must be polished on mobile.
- Auth, billing, and report reading must work on mobile.
- Report creation can collapse to a single-column guided flow.
- Heavy table editing is not a mobile-first target for MVP.

Visual style:

- White or very light neutral foundation.
- Ink text, restrained slate borders, and one strong accent color.
- Avoid purple-blue gradient dominance.
- Use warm operational accents sparingly for risk, savings, and recommendations.
- Prefer tables, lists, split panes, and document previews over repeated cards.
- Use cards only for repeated report/client items, pricing plans, and modal/dialog surfaces.

## Report Output

Generated report sections:

- Executive summary.
- Service activity snapshot.
- Client impact and value delivered.
- Risks reduced or prevented.
- Security and operational notes.
- Recommended next actions.
- Appendix metrics.

Each section must be editable before publishing. Generation should never overwrite edits unless the user explicitly chooses to regenerate.

## Billing Rules

Launch pricing:

- Starter: lower monthly price, limited reports per month.
- Pro: higher monthly price, larger report allowance and more clients.

Implementation rules:

- Users can explore demo data without payment.
- New real report generation requires an active subscription after any free trial/allowance defined in Stripe.
- Webhooks are the source of truth for subscription status.
- UI should show entitlement state clearly without blocking basic account access.

## Error Handling

- Missing Supabase, Stripe, or AI credentials should fail with clear setup messages in development.
- AI generation failures preserve user input and offer retry.
- CSV parsing failures identify the row or format issue when possible.
- Stripe webhook verification failures return non-2xx and log enough context for debugging without leaking secrets.
- Public report access fails closed when the token is missing, invalid, unpublished, or revoked.

## Documentation

Required docs:

- Setup guide.
- Supabase schema and RLS notes.
- Stripe setup and webhook guide.
- Deployment guide.
- Launch checklist.
- Research notes and product rationale.

## Verification Plan

Minimum verification before calling the MVP complete:

- Type check passes.
- Lint passes.
- Unit tests for entitlement gating, report generation input shaping, and public-token access logic.
- Supabase migration reviewed for RLS on every exposed table.
- Stripe webhook path tested locally with mocked or CLI-forwarded events.
- Browser verification for:
  - desktop marketing page
  - desktop app report builder
  - mobile marketing page
  - mobile public report
  - subscription-gated generation state
  - public share link
  - PDF export path

## Spec Self-Review

- No unresolved placeholders.
- Scope is launchable without third-party MSP integrations.
- The app can be built before final credentials by using local env placeholders and mocked/demo states.
- Security boundary is explicit: Supabase RLS, server-only secrets, webhook verification, public-token fail-closed behavior.
- UI direction matches the product goal: a credible operations workflow for paid B2B users, not a decorative AI wrapper.
