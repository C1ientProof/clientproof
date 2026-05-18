create extension if not exists "pgcrypto";

create schema if not exists private;

create type public.organization_role as enum ('owner', 'member');
create type public.report_status as enum ('draft', 'generated', 'published', 'archived');
create type public.subscription_status as enum ('inactive', 'trialing', 'active', 'past_due', 'canceled');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_role not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.billing_customers (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status public.subscription_status not null default 'inactive',
  current_period_end timestamptz,
  plan_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  contact_name text,
  contact_email text,
  industry text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  period_start date not null,
  period_end date not null,
  status public.report_status not null default 'draft',
  share_token text unique not null default encode(gen_random_bytes(24), 'hex'),
  published_at timestamptz,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reports_period_order check (period_end >= period_start),
  unique (id, organization_id),
  constraint reports_client_organization_fk foreign key (client_id, organization_id)
    references public.clients(id, organization_id) on delete cascade
);

create table public.report_inputs (
  report_id uuid primary key references public.reports(id) on delete cascade,
  source_notes text not null default '',
  metrics jsonb not null default '{}'::jsonb,
  csv_summary jsonb not null default '{}'::jsonb,
  uploaded_files jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.report_sections (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  section_key text not null check (char_length(trim(section_key)) > 0),
  heading text not null check (char_length(trim(heading)) > 0),
  body text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (report_id, section_key)
);

create table public.report_events (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (char_length(trim(event_type)) > 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint report_events_report_organization_fk foreign key (report_id, organization_id)
    references public.reports(id, organization_id) on delete cascade
);

create index organization_members_user_id_idx on public.organization_members (user_id);
create index billing_customers_stripe_customer_id_idx on public.billing_customers (stripe_customer_id);
create index clients_organization_id_name_idx on public.clients (organization_id, lower(name));
create index reports_organization_id_status_idx on public.reports (organization_id, status);
create index reports_client_id_idx on public.reports (client_id);
create index reports_share_token_published_idx on public.reports (share_token) where status = 'published';
create index report_sections_report_id_sort_order_idx on public.report_sections (report_id, sort_order);
create index report_events_report_id_created_at_idx on public.report_events (report_id, created_at desc);
create index report_events_organization_id_created_at_idx on public.report_events (organization_id, created_at desc);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_organizations_updated_at
before update on public.organizations
for each row execute function private.set_updated_at();

create trigger set_organization_members_updated_at
before update on public.organization_members
for each row execute function private.set_updated_at();

create trigger set_billing_customers_updated_at
before update on public.billing_customers
for each row execute function private.set_updated_at();

create trigger set_clients_updated_at
before update on public.clients
for each row execute function private.set_updated_at();

create trigger set_reports_updated_at
before update on public.reports
for each row execute function private.set_updated_at();

create trigger set_report_inputs_updated_at
before update on public.report_inputs
for each row execute function private.set_updated_at();

create trigger set_report_sections_updated_at
before update on public.report_sections
for each row execute function private.set_updated_at();

create or replace function private.is_organization_member(check_organization_id uuid, check_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = check_organization_id
      and om.user_id = check_user_id
  );
$$;

create or replace function private.has_organization_role(
  check_organization_id uuid,
  check_user_id uuid,
  allowed_roles public.organization_role[]
)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = check_organization_id
      and om.user_id = check_user_id
      and om.role = any(allowed_roles)
  );
$$;

create or replace function private.organization_has_members(check_organization_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = check_organization_id
  );
$$;

create or replace function private.organization_created_by(check_organization_id uuid, check_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organizations o
    where o.id = check_organization_id
      and o.created_by = check_user_id
  );
$$;

revoke all on function private.is_organization_member(uuid, uuid) from public;
revoke all on function private.has_organization_role(uuid, uuid, public.organization_role[]) from public;
revoke all on function private.organization_has_members(uuid) from public;
revoke all on function private.organization_created_by(uuid, uuid) from public;

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.billing_customers enable row level security;
alter table public.clients enable row level security;
alter table public.reports enable row level security;
alter table public.report_inputs enable row level security;
alter table public.report_sections enable row level security;
alter table public.report_events enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.organizations to authenticated;
grant select, insert, update, delete on public.organization_members to authenticated;
grant select, insert, update, delete on public.billing_customers to authenticated;
grant select, insert, update, delete on public.clients to authenticated;
grant select, insert, update, delete on public.reports to authenticated;
grant select, insert, update, delete on public.report_inputs to authenticated;
grant select, insert, update, delete on public.report_sections to authenticated;
grant select, insert on public.report_events to authenticated;

create policy "Members can read their organizations"
on public.organizations
for select
to authenticated
using (private.is_organization_member(id, auth.uid()));

create policy "Authenticated users can create organizations"
on public.organizations
for insert
to authenticated
with check (created_by = auth.uid());

create policy "Owners can update organizations"
on public.organizations
for update
to authenticated
using (private.has_organization_role(id, auth.uid(), array['owner']::public.organization_role[]))
with check (private.has_organization_role(id, auth.uid(), array['owner']::public.organization_role[]));

create policy "Owners can delete organizations"
on public.organizations
for delete
to authenticated
using (private.has_organization_role(id, auth.uid(), array['owner']::public.organization_role[]));

create policy "Members can read organization memberships"
on public.organization_members
for select
to authenticated
using (private.is_organization_member(organization_id, auth.uid()));

create policy "First member or owners can add organization memberships"
on public.organization_members
for insert
to authenticated
with check (
  (
    auth.uid() = user_id
    and role = 'owner'
    and not private.organization_has_members(organization_id)
    and private.organization_created_by(organization_id, auth.uid())
  )
  or private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[])
);

create policy "Owners can update organization memberships"
on public.organization_members
for update
to authenticated
using (private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[]))
with check (private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[]));

create policy "Owners can delete organization memberships"
on public.organization_members
for delete
to authenticated
using (private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[]));

create policy "Members can read billing customers"
on public.billing_customers
for select
to authenticated
using (private.is_organization_member(organization_id, auth.uid()));

create policy "Owners can manage billing customers"
on public.billing_customers
for all
to authenticated
using (private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[]))
with check (private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[]));

create policy "Members can read clients"
on public.clients
for select
to authenticated
using (private.is_organization_member(organization_id, auth.uid()));

create policy "Members can create clients"
on public.clients
for insert
to authenticated
with check (private.is_organization_member(organization_id, auth.uid()));

create policy "Members can update clients"
on public.clients
for update
to authenticated
using (private.is_organization_member(organization_id, auth.uid()))
with check (private.is_organization_member(organization_id, auth.uid()));

create policy "Owners can delete clients"
on public.clients
for delete
to authenticated
using (private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[]));

create policy "Members can read reports"
on public.reports
for select
to authenticated
using (private.is_organization_member(organization_id, auth.uid()));

create policy "Members can create reports"
on public.reports
for insert
to authenticated
with check (
  private.is_organization_member(organization_id, auth.uid())
  and created_by = auth.uid()
);

create policy "Members can update reports"
on public.reports
for update
to authenticated
using (private.is_organization_member(organization_id, auth.uid()))
with check (private.is_organization_member(organization_id, auth.uid()));

create policy "Owners can delete reports"
on public.reports
for delete
to authenticated
using (private.has_organization_role(organization_id, auth.uid(), array['owner']::public.organization_role[]));

create policy "Members can read report inputs"
on public.report_inputs
for select
to authenticated
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
);

create policy "Members can create report inputs"
on public.report_inputs
for insert
to authenticated
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
);

create policy "Members can update report inputs"
on public.report_inputs
for update
to authenticated
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
);

create policy "Owners can delete report inputs"
on public.report_inputs
for delete
to authenticated
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.has_organization_role(r.organization_id, auth.uid(), array['owner']::public.organization_role[])
  )
);

create policy "Members can read report sections"
on public.report_sections
for select
to authenticated
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
);

create policy "Members can create report sections"
on public.report_sections
for insert
to authenticated
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
);

create policy "Members can update report sections"
on public.report_sections
for update
to authenticated
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, auth.uid())
  )
);

create policy "Owners can delete report sections"
on public.report_sections
for delete
to authenticated
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.has_organization_role(r.organization_id, auth.uid(), array['owner']::public.organization_role[])
  )
);

create policy "Members can read report events"
on public.report_events
for select
to authenticated
using (private.is_organization_member(organization_id, auth.uid()));

create policy "Members can create report events"
on public.report_events
for insert
to authenticated
with check (private.is_organization_member(organization_id, auth.uid()));

create or replace function private.get_published_report_by_token(p_share_token text)
returns table (
  report jsonb,
  sections jsonb
)
language sql
security definer
set search_path = public
stable
as $$
  select
    jsonb_build_object(
      'id', r.id,
      'title', r.title,
      'periodStart', r.period_start,
      'periodEnd', r.period_end,
      'publishedAt', r.published_at,
      'metrics', ri.metrics,
      'clientName', c.name,
      'organizationName', o.name
    ) as report,
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'sectionKey', rs.section_key,
          'heading', rs.heading,
          'body', rs.body,
          'sortOrder', rs.sort_order
        )
        order by rs.sort_order, rs.heading
      ) filter (where rs.id is not null),
      '[]'::jsonb
    ) as sections
  from public.reports r
  join public.clients c on c.id = r.client_id and c.organization_id = r.organization_id
  join public.organizations o on o.id = r.organization_id
  left join public.report_inputs ri on ri.report_id = r.id
  left join public.report_sections rs on rs.report_id = r.id
  where p_share_token is not null
    and char_length(trim(p_share_token)) > 0
    and r.share_token = p_share_token
    and r.status = 'published'
  group by r.id, c.name, o.name, ri.metrics;
$$;

create or replace function public.get_published_report_by_token(p_share_token text)
returns table (
  report jsonb,
  sections jsonb
)
language sql
stable
security invoker
set search_path = public, private
as $$
  select *
  from private.get_published_report_by_token(p_share_token);
$$;

grant usage on schema private to anon, authenticated;
revoke all on function private.get_published_report_by_token(text) from public;
grant execute on function private.get_published_report_by_token(text) to anon, authenticated;
revoke all on function public.get_published_report_by_token(text) from public;
grant execute on function public.get_published_report_by_token(text) to anon, authenticated;
