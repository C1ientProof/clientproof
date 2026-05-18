alter policy "Members can read their organizations"
on public.organizations
using (private.is_organization_member(id, (select auth.uid())));

alter policy "Authenticated users can create organizations"
on public.organizations
with check (created_by = (select auth.uid()));

alter policy "Owners can update organizations"
on public.organizations
using (private.has_organization_role(id, (select auth.uid()), array['owner']::public.organization_role[]))
with check (private.has_organization_role(id, (select auth.uid()), array['owner']::public.organization_role[]));

alter policy "Owners can delete organizations"
on public.organizations
using (private.has_organization_role(id, (select auth.uid()), array['owner']::public.organization_role[]));

alter policy "Members can read organization memberships"
on public.organization_members
using (private.is_organization_member(organization_id, (select auth.uid())));

alter policy "First member or owners can add organization memberships"
on public.organization_members
with check (
  (
    (select auth.uid()) = user_id
    and role = 'owner'
    and not private.organization_has_members(organization_id)
    and private.organization_created_by(organization_id, (select auth.uid()))
  )
  or private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[])
);

alter policy "Owners can update organization memberships"
on public.organization_members
using (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]))
with check (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]));

alter policy "Owners can delete organization memberships"
on public.organization_members
using (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]));

alter policy "Members can read billing customers"
on public.billing_customers
using (private.is_organization_member(organization_id, (select auth.uid())));

drop policy "Owners can manage billing customers" on public.billing_customers;

create policy "Owners can create billing customers"
on public.billing_customers
for insert
to authenticated
with check (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]));

create policy "Owners can update billing customers"
on public.billing_customers
for update
to authenticated
using (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]))
with check (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]));

create policy "Owners can delete billing customers"
on public.billing_customers
for delete
to authenticated
using (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]));

alter policy "Members can read clients"
on public.clients
using (private.is_organization_member(organization_id, (select auth.uid())));

alter policy "Members can create clients"
on public.clients
with check (private.is_organization_member(organization_id, (select auth.uid())));

alter policy "Members can update clients"
on public.clients
using (private.is_organization_member(organization_id, (select auth.uid())))
with check (private.is_organization_member(organization_id, (select auth.uid())));

alter policy "Owners can delete clients"
on public.clients
using (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]));

alter policy "Members can read reports"
on public.reports
using (private.is_organization_member(organization_id, (select auth.uid())));

alter policy "Members can create reports"
on public.reports
with check (
  private.is_organization_member(organization_id, (select auth.uid()))
  and created_by = (select auth.uid())
);

alter policy "Members can update reports"
on public.reports
using (private.is_organization_member(organization_id, (select auth.uid())))
with check (private.is_organization_member(organization_id, (select auth.uid())));

alter policy "Owners can delete reports"
on public.reports
using (private.has_organization_role(organization_id, (select auth.uid()), array['owner']::public.organization_role[]));

alter policy "Members can read report inputs"
on public.report_inputs
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
);

alter policy "Members can create report inputs"
on public.report_inputs
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
);

alter policy "Members can update report inputs"
on public.report_inputs
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
)
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
);

alter policy "Owners can delete report inputs"
on public.report_inputs
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_inputs.report_id
      and private.has_organization_role(r.organization_id, (select auth.uid()), array['owner']::public.organization_role[])
  )
);

alter policy "Members can read report sections"
on public.report_sections
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
);

alter policy "Members can create report sections"
on public.report_sections
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
);

alter policy "Members can update report sections"
on public.report_sections
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
)
with check (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.is_organization_member(r.organization_id, (select auth.uid()))
  )
);

alter policy "Owners can delete report sections"
on public.report_sections
using (
  exists (
    select 1
    from public.reports r
    where r.id = report_sections.report_id
      and private.has_organization_role(r.organization_id, (select auth.uid()), array['owner']::public.organization_role[])
  )
);

alter policy "Members can read report events"
on public.report_events
using (private.is_organization_member(organization_id, (select auth.uid())));

alter policy "Members can create report events"
on public.report_events
with check (private.is_organization_member(organization_id, (select auth.uid())));
