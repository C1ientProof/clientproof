# QBR Flow

QBR Flow is a bootstrapped SaaS for MSPs and service agencies that turns monthly service activity into client-ready value reports.

The MVP goal is direct: get a credible, live product to paid users quickly. The first version focuses on manual input, CSV upload, AI-assisted report drafting, editable outputs, Stripe subscription gating, Supabase auth/data storage, public share links, and PDF export.

## Project Root

`G:\CODEX-PROJECT`

## Early Stack Decision

- Next.js + TypeScript for the app and marketing site.
- Supabase for auth, Postgres, RLS, and storage.
- Stripe for checkout, customer portal, subscription state, and webhook-backed entitlements.
- OpenAI-compatible report generation behind server routes.
- Local fonts from `C:\Users\tlben\OneDrive\Documents\_WebsiteAssets\Fonts`, with Satoshi as the preferred product UI font and Inter as fallback.

## Credentials

Copy `.env.example` values into `.env.local` and fill the credentials locally. `.env.local` is ignored by git.

Required for the current MVP path:

- Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DATABASE_PASSWORD`
- Stripe: `STRIPE_SECRET_KEY` or `STRIPE_SANDBOX_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO`
- AI generation: `OPENAI_API_KEY`, optional `OPENAI_REPORT_MODEL`
- App URL: `NEXT_PUBLIC_APP_URL`

## Local Development

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

## Supabase

The initial schema lives in `supabase/migrations/202605180001_qbrflow_core.sql`.
It creates organizations, memberships, billing state, clients, reports, report inputs, report sections, public report lookup, and RLS policies.

The app creates the authenticated user's workspace and seeds two sample reports on the first successful dashboard load.

## Stripe

Checkout uses Stripe subscription Checkout Sessions. Billing state is updated by the signed webhook at:

`/api/stripe/webhook`

For local webhook testing, forward Stripe events to `http://127.0.0.1:3000/api/stripe/webhook` and set `STRIPE_WEBHOOK_SECRET` to the forwarded endpoint secret.

## Docs

- Product/design spec: `docs/superpowers/specs/2026-05-18-qbrflow-design.md`
- Market and design research notes: `docs/research/2026-05-18-mini-saas-and-design-research.md`
