# ClientProof MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a credible local-first MVP of ClientProof with Supabase-ready schema, Stripe-ready billing, AI-ready report generation, and a polished desktop-first SaaS UI.

**Architecture:** Use Next.js App Router with server routes for Stripe, report generation, and public report access. Keep domain logic in small `src/lib` and `src/features` modules so tests can verify billing gates, report generation shaping, and token access without a live production deployment. Supabase RLS and Stripe webhooks are designed up front, while local development can run with demo data until production credentials and a public URL are available.

**Tech Stack:** Next.js 16, React 19, TypeScript, Supabase JS/SSR, Stripe Node SDK, OpenAI Node SDK, Zod, Vitest, Testing Library, Playwright, Tailwind CSS or plain CSS modules depending on scaffold defaults.

---

## File Structure

- `package.json`: scripts, dependencies, and project metadata.
- `next.config.ts`: Next.js configuration.
- `tsconfig.json`: strict TypeScript configuration.
- `src/app/layout.tsx`: global shell, metadata, font loading.
- `src/app/page.tsx`: marketing page with product preview and pricing.
- `src/app/(app)/dashboard/page.tsx`: dashboard entry after sign-in.
- `src/app/(app)/reports/new/page.tsx`: report builder.
- `src/app/(app)/reports/[reportId]/page.tsx`: editable report workspace.
- `src/app/r/[token]/page.tsx`: public report view.
- `src/app/api/reports/generate/route.ts`: server-only AI generation endpoint.
- `src/app/api/stripe/checkout/route.ts`: Stripe Checkout endpoint.
- `src/app/api/stripe/portal/route.ts`: Stripe billing portal endpoint.
- `src/app/api/stripe/webhook/route.ts`: Stripe webhook endpoint.
- `src/components/ui/*`: small reusable buttons, inputs, panels, tables, dialogs, and empty states.
- `src/features/reports/*`: report builder form, report preview, report section editor, CSV parser adapter, and sample data.
- `src/features/billing/*`: plan cards, entitlement banner, billing actions.
- `src/lib/env.ts`: runtime env parsing with clear development errors.
- `src/lib/supabase/client.ts`: browser Supabase client.
- `src/lib/supabase/server.ts`: server Supabase client and service client helpers.
- `src/lib/stripe.ts`: Stripe client and price mapping.
- `src/lib/ai/report-generator.ts`: prompt shaping, schema validation, and fallback generator.
- `src/lib/billing/entitlements.ts`: subscription and report allowance rules.
- `src/lib/reports/public-access.ts`: public-token access decisions.
- `src/lib/reports/report-types.ts`: shared report input/output types.
- `src/styles/globals.css`: design tokens, responsive layout, font faces.
- `supabase/migrations/202605180001_clientproof_core.sql`: schema, RLS, policies, indexes, and seed-friendly functions.
- `docs/operations/setup.md`: local setup instructions.
- `docs/operations/stripe.md`: Stripe product, webhook, and local CLI setup.
- `docs/operations/supabase.md`: Supabase migration and RLS setup notes.
- `docs/operations/deployment.md`: GitHub/Vercel deployment checklist once the repo is seeded.

---

### Task 1: Scaffold The Next.js App

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `eslint.config.mjs`
- Create: `postcss.config.mjs`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/styles/globals.css`

- [ ] **Step 1: Install/scaffold dependencies**

Run:

```powershell
npm init -y
npm install next@16.2.6 react@19.2.6 react-dom@19.2.6 @supabase/ssr@0.10.3 @supabase/supabase-js@2.105.4 stripe@22.1.1 openai@6.38.0 zod lucide-react clsx date-fns papaparse
npm install -D typescript @types/node @types/react @types/react-dom @types/papaparse eslint eslint-config-next vitest jsdom @testing-library/react @testing-library/jest-dom @playwright/test
```

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 2: Replace `package.json` scripts**

Use these scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```

- [ ] **Step 3: Create initial app files**

Create a minimal landing page that imports `src/styles/globals.css`, uses the Satoshi font assets if copied, and renders "ClientProof" plus a short hero. This step proves the scaffold runs before deeper UI work.

- [ ] **Step 4: Verify**

Run:

```powershell
npm run typecheck
npm run build
```

Expected: both commands pass.

- [ ] **Step 5: Commit**

```powershell
git add package.json package-lock.json next.config.ts tsconfig.json eslint.config.mjs postcss.config.mjs src
git commit -m "Scaffold ClientProof web app"
```

---

### Task 2: Add Runtime Env And Service Clients

**Files:**
- Create: `src/lib/env.ts`
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/stripe.ts`
- Create: `src/lib/ai/openai.ts`
- Test: `src/lib/env.test.ts`

- [ ] **Step 1: Write env tests**

Test these behaviors:

```ts
import { describe, expect, it } from "vitest";
import { getRequiredEnv, getOptionalEnv } from "./env";

describe("env helpers", () => {
  it("returns a present env value", () => {
    expect(getRequiredEnv({ FOO: "bar" }, "FOO")).toBe("bar");
  });

  it("throws a clear error for a missing required value", () => {
    expect(() => getRequiredEnv({}, "FOO")).toThrow("Missing required environment variable: FOO");
  });

  it("returns undefined for blank optional values", () => {
    expect(getOptionalEnv({ FOO: "" }, "FOO")).toBeUndefined();
  });
});
```

- [ ] **Step 2: Implement env helpers**

Implement:

```ts
export function getRequiredEnv(source: NodeJS.ProcessEnv | Record<string, string | undefined>, key: string): string {
  const value = source[key];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export function getOptionalEnv(source: NodeJS.ProcessEnv | Record<string, string | undefined>, key: string): string | undefined {
  const value = source[key];
  return value && value.trim().length > 0 ? value : undefined;
}
```

- [ ] **Step 3: Create clients**

Create browser and server Supabase clients using `@supabase/ssr`, a service-role client only for server code, a Stripe client from `STRIPE_SECRET_KEY`, and an OpenAI client from `OPENAI_API_KEY`.

- [ ] **Step 4: Verify**

Run:

```powershell
npm run test -- src/lib/env.test.ts
npm run typecheck
```

Expected: tests and typecheck pass.

- [ ] **Step 5: Commit**

```powershell
git add src/lib
git commit -m "Add environment and service clients"
```

---

### Task 3: Add Supabase Schema And RLS

**Files:**
- Create: `supabase/migrations/202605180001_clientproof_core.sql`
- Create: `docs/operations/supabase.md`

- [ ] **Step 1: Create schema migration**

Add SQL for:

```sql
create extension if not exists "pgcrypto";

create type public.organization_role as enum ('owner', 'member');
create type public.report_status as enum ('draft', 'generated', 'published', 'archived');
create type public.subscription_status as enum ('inactive', 'trialing', 'active', 'past_due', 'canceled');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.billing_customers (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status public.subscription_status not null default 'inactive',
  current_period_end timestamptz,
  plan_key text,
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  contact_name text,
  contact_email text,
  industry text,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  period_start date not null,
  period_end date not null,
  status public.report_status not null default 'draft',
  share_token text unique not null default encode(gen_random_bytes(24), 'hex'),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.report_inputs (
  report_id uuid primary key references public.reports(id) on delete cascade,
  source_notes text not null default '',
  metrics jsonb not null default '{}'::jsonb,
  csv_summary jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.report_sections (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  section_key text not null,
  heading text not null,
  body text not null,
  sort_order integer not null,
  updated_at timestamptz not null default now(),
  unique (report_id, section_key)
);

create table public.report_events (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
```

- [ ] **Step 2: Enable RLS and policies**

Enable RLS on every public table. Add policies that use membership checks and allow public report reads only when `reports.status = 'published'` and the token matches the route lookup.

- [ ] **Step 3: Document Supabase setup**

Document applying migrations, setting auth URL, and why RLS is enabled by default.

- [ ] **Step 4: Verify**

Run:

```powershell
rg -n "enable row level security|create policy" supabase/migrations/202605180001_clientproof_core.sql
```

Expected: every public table has RLS and policies.

- [ ] **Step 5: Commit**

```powershell
git add supabase docs/operations/supabase.md
git commit -m "Add Supabase schema and RLS"
```

---

### Task 4: Implement Billing Entitlements

**Files:**
- Create: `src/lib/billing/entitlements.ts`
- Test: `src/lib/billing/entitlements.test.ts`
- Create: `src/app/api/stripe/checkout/route.ts`
- Create: `src/app/api/stripe/portal/route.ts`
- Create: `src/app/api/stripe/webhook/route.ts`
- Create: `docs/operations/stripe.md`

- [ ] **Step 1: Write entitlement tests**

Test inactive, Starter, and Pro allowance decisions:

```ts
import { describe, expect, it } from "vitest";
import { canGenerateReport, getPlanLimits } from "./entitlements";

describe("entitlements", () => {
  it("blocks inactive real report generation", () => {
    expect(canGenerateReport({ status: "inactive", planKey: null, reportsThisMonth: 0, demoMode: false }).allowed).toBe(false);
  });

  it("allows demo generation without subscription", () => {
    expect(canGenerateReport({ status: "inactive", planKey: null, reportsThisMonth: 0, demoMode: true }).allowed).toBe(true);
  });

  it("limits Starter to 10 monthly reports", () => {
    expect(getPlanLimits("starter").monthlyReports).toBe(10);
    expect(canGenerateReport({ status: "active", planKey: "starter", reportsThisMonth: 10, demoMode: false }).allowed).toBe(false);
  });

  it("allows Pro more room", () => {
    expect(getPlanLimits("pro").monthlyReports).toBe(50);
    expect(canGenerateReport({ status: "active", planKey: "pro", reportsThisMonth: 20, demoMode: false }).allowed).toBe(true);
  });
});
```

- [ ] **Step 2: Implement entitlement functions**

Use explicit plan keys `starter` and `pro`, and fail closed for unknown plans.

- [ ] **Step 3: Add Stripe routes**

Use Stripe Checkout subscription sessions, billing portal sessions, and webhook signature verification from the raw request body. Store webhook results in `billing_customers` through the service Supabase client.

- [ ] **Step 4: Document Stripe setup**

Document test mode products, price IDs, webhook events, and why production mode waits for public URL/business activation.

- [ ] **Step 5: Verify**

Run:

```powershell
npm run test -- src/lib/billing/entitlements.test.ts
npm run typecheck
```

Expected: tests and typecheck pass.

- [ ] **Step 6: Commit**

```powershell
git add src/lib/billing src/app/api/stripe docs/operations/stripe.md
git commit -m "Add Stripe billing foundation"
```

---

### Task 5: Implement Report Generation Logic

**Files:**
- Create: `src/lib/reports/report-types.ts`
- Create: `src/lib/ai/report-generator.ts`
- Test: `src/lib/ai/report-generator.test.ts`
- Create: `src/app/api/reports/generate/route.ts`

- [ ] **Step 1: Write report generator tests**

Test that rough MSP inputs become the seven required sections and that empty notes fail validation.

- [ ] **Step 2: Define report types**

Define `ReportInput`, `ReportSection`, and `GeneratedReport` with Zod schemas.

- [ ] **Step 3: Implement generator**

Shape the prompt server-side. If `OPENAI_API_KEY` is missing in local development, return a deterministic demo report so the app remains usable before final credentials.

- [ ] **Step 4: Implement route**

Validate entitlement before generation, call the generator, write sections to Supabase when credentials exist, and return generated sections to the UI.

- [ ] **Step 5: Verify**

Run:

```powershell
npm run test -- src/lib/ai/report-generator.test.ts
npm run typecheck
```

Expected: tests and typecheck pass.

- [ ] **Step 6: Commit**

```powershell
git add src/lib/reports src/lib/ai src/app/api/reports
git commit -m "Add AI report generation foundation"
```

---

### Task 6: Build The Product UI

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/app/(app)/dashboard/page.tsx`
- Create: `src/app/(app)/reports/new/page.tsx`
- Create: `src/app/(app)/reports/[reportId]/page.tsx`
- Create: `src/app/r/[token]/page.tsx`
- Create: `src/components/ui/*`
- Create: `src/features/reports/*`
- Create: `src/features/billing/*`
- Modify: `src/styles/globals.css`

- [ ] **Step 1: Copy font assets**

Copy Satoshi web font assets into `public/fonts/satoshi` and reference them from `globals.css`.

- [ ] **Step 2: Create UI primitives**

Create Button, TextField, TextArea, Select, Panel, Table, and EmptyState components with 44px minimum interactive height, visible focus states, and no decorative pill/tag overuse.

- [ ] **Step 3: Build marketing page**

Use a desktop-first product preview hero, pricing, and short proof-oriented sections. Avoid generic AI gradients and dense badge rows.

- [ ] **Step 4: Build app dashboard**

Show client/report workflow, seeded demo reports, entitlement state, and a clear "New report" action.

- [ ] **Step 5: Build report builder**

Single-column mobile, two-column desktop. User can enter client/report details, metrics, notes, and generate a deterministic report locally.

- [ ] **Step 6: Build report editor and public report**

Editable sections in app view, read-only document-like public report view, and print-to-PDF styling.

- [ ] **Step 7: Verify**

Run:

```powershell
npm run typecheck
npm run build
```

Expected: both pass.

- [ ] **Step 8: Commit**

```powershell
git add src public
git commit -m "Build ClientProof MVP interface"
```

---

### Task 7: Add Operational Docs And Browser Verification

**Files:**
- Create: `docs/operations/setup.md`
- Create: `docs/operations/deployment.md`
- Create: `docs/operations/launch-checklist.md`
- Create: `tests/e2e/clientproof.spec.ts`

- [ ] **Step 1: Write setup docs**

Document Node, npm, `.env.local`, Supabase, Stripe test mode, OpenAI key, and local dev commands.

- [ ] **Step 2: Write deployment docs**

Document GitHub seeding first, then Vercel project import, then adding production env vars, then Stripe production activation once a public URL exists.

- [ ] **Step 3: Add Playwright smoke test**

Test marketing page renders, report builder is reachable, and public report route renders a seeded/demo report state.

- [ ] **Step 4: Run local server and browser QA**

Run:

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

Verify desktop and mobile views for marketing, dashboard, report builder, and public report.

- [ ] **Step 5: Run final checks**

Run:

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
```

Expected: all pass, or any blocked checks are documented with exact error output and next fix.

- [ ] **Step 6: Commit**

```powershell
git add docs tests
git commit -m "Document ClientProof launch setup"
```

---

## Self-Review

Spec coverage:

- Marketing page, pricing, Supabase schema, RLS, Stripe billing, AI generation, report builder, public share link, PDF/print path, docs, and verification are covered.
- Native MSP integrations are intentionally excluded from MVP.
- Production deployment is intentionally documented as a later gate because Vercel requires GitHub import and Stripe production requires public business presence.

Placeholder scan:

- The plan contains no `TBD`, `TODO`, or unspecified implementation steps.

Type consistency:

- Plan keys are consistently `starter` and `pro`.
- Billing status values match the migration enum.
- Report section names match the design spec.
