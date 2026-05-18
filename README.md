# ClientProof

ClientProof is a bootstrapped SaaS for MSPs and service agencies that turns monthly service activity into client-ready value reports.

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

## Docs

- Product/design spec: `docs/superpowers/specs/2026-05-18-clientproof-design.md`
- Market and design research notes: `docs/research/2026-05-18-mini-saas-and-design-research.md`
