# ClientProof Supabase Operations

## Setup

ClientProof uses Supabase Auth and Postgres as the system of record for organizations, members, billing state, clients, reports, report inputs, editable report sections, and report events.

Required project settings:

- Enable email/password auth. Magic links can be enabled for the same project when the app UI is ready.
- Set the local site URL to `http://localhost:3000`.
- Set production site URL and redirect URLs to the deployed application domain before launch.
- Keep the service-role key server-only. It is only for trusted server routes, Stripe webhooks, and operational scripts.
- Do not use `user_metadata` for authorization. Organization access is based only on `organization_members`.

## Apply The Migration

From the repository root:

```powershell
supabase migration list
supabase db push
```

For a linked production project, review the SQL first, then apply through the normal Supabase migration workflow for the environment:

```powershell
supabase link --project-ref <project-ref>
supabase migration list
supabase db push
```

The core migration is:

```text
supabase/migrations/202605180001_clientproof_core.sql
```

It creates these public tables:

- `organizations`
- `organization_members`
- `billing_customers`
- `clients`
- `reports`
- `report_inputs`
- `report_sections`
- `report_events`

It also creates enum types for `organization_role`, `report_status`, and `subscription_status`.

## RLS Model

RLS is enabled on every public table created by the migration.

Authenticated application access is organization-scoped:

- Users can read an organization only when they have a row in `organization_members`.
- New organizations record `created_by`, and the initial owner membership must be claimed by that same authenticated user.
- Organization data is guarded by private membership helper functions, not by client-provided IDs.
- Owners can update organization settings, manage billing rows, manage memberships, and delete organization-owned records.
- Members can create and update clients, reports, report inputs, report sections, and report events inside organizations where they are members.
- `user_metadata` is not used in policies.

The membership helper functions live in the `private` schema so the `organization_members` policies do not recurse. The helper functions are security-definer functions outside the exposed `public` schema.

## Public Report Links

Direct anonymous table reads are not opened for report tables. Public report access is through:

```sql
public.get_published_report_by_token(p_share_token text)
```

The RPC returns a report payload and ordered sections only when all conditions are true:

- The token is nonblank.
- The token exactly matches `reports.share_token`.
- The report status is `published`.

Missing, blank, invalid, archived, draft, or generated report tokens return no rows. The public route should call this RPC with the route token and render a not-found state when it returns no rows.

## Data API Exposure Note

Supabase changed Data API defaults in 2026 so newly created tables may not be automatically exposed to PostgREST or GraphQL depending on project settings. RLS controls rows after a table is reachable; it does not by itself expose the table.

For production, explicitly review the Data API settings and expose only the tables/functions the app needs. If direct table access is disabled, server routes using the service-role client can still perform trusted writes, while browser clients should use authenticated Supabase calls only where intended.

## Local Notes

Recommended local verification:

```powershell
rg -n "enable row level security|create policy" supabase/migrations/202605180001_clientproof_core.sql
```

If a local Supabase instance is available, also run:

```powershell
supabase db reset
```

Then smoke-test these access paths:

- A user can create an organization and insert their first owner membership.
- A member can read only rows for their organization.
- A non-member receives no rows for another organization.
- A public token returns only a published report.
- A missing, invalid, draft, generated, or archived report token returns no rows.

## Production Notes

- Stripe webhooks should update `billing_customers` from trusted server code with the service-role key.
- AI generation and report publication should happen through server routes. The browser must never receive the service-role key or AI provider keys.
- Keep JWT expiry appropriate for the app's sensitivity. Membership changes are enforced by the database policies on each request.
- Before launch, run Supabase database advisors and review RLS policies in the dashboard.
