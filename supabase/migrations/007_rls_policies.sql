-- =============================================
-- 007: Row Level Security (RLS) Policies
--
-- Key rules:
--   1. auth.uid() is wrapped in (SELECT auth.uid()) everywhere — this
--      evaluates the function once per query, not once per row.
--      On large tables this is 5-10x faster.
--
--   2. workspace_members inserts are handled by API routes using the
--      service role key (bypasses RLS). No insert policy needed for
--      the authenticated role on that table.
--
--   3. Invite lookups for the /invite/[code] page also use the service
--      role key so an unauthenticated or non-member user can read the
--      invite by code.
-- =============================================


-- =============================================
-- PROFILES
-- =============================================
alter table public.profiles enable row level security;

-- User can read their own profile
create policy "profiles: select own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- User can read their partner's profile
-- (needed to display partner name on transactions)
create policy "profiles: select partner"
  on public.profiles for select
  to authenticated
  using (
    exists (
      select 1
      from public.workspace_members wm1
      join public.workspace_members wm2
        on wm1.workspace_id = wm2.workspace_id
      where wm1.user_id = (select auth.uid())
        and wm2.user_id = profiles.id
    )
  );

-- User can update only their own profile
create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id);


-- =============================================
-- WORKSPACES
-- =============================================
alter table public.workspaces enable row level security;

-- Both members can read the workspace they belong to
create policy "workspaces: select if member"
  on public.workspaces for select
  to authenticated
  using (
    exists (
      select 1 from public.workspace_members
      where workspace_id = workspaces.id
        and user_id = (select auth.uid())
    )
  );

-- Any authenticated user can create a workspace (owner_id must be themselves)
create policy "workspaces: insert own"
  on public.workspaces for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

-- Only the owner can update workspace settings
create policy "workspaces: update if owner"
  on public.workspaces for update
  to authenticated
  using ((select auth.uid()) = owner_id);


-- =============================================
-- WORKSPACE_MEMBERS
-- =============================================
alter table public.workspace_members enable row level security;

-- Members can see who else is in their workspace
create policy "workspace_members: select if member"
  on public.workspace_members for select
  to authenticated
  using (
    exists (
      select 1 from public.workspace_members self_check
      where self_check.workspace_id = workspace_members.workspace_id
        and self_check.user_id = (select auth.uid())
    )
  );

-- NOTE: INSERT is intentionally handled only via the service role key
-- in API routes (workspace creation, invite acceptance).
-- No insert policy for the 'authenticated' role.


-- =============================================
-- INVITES
-- =============================================
alter table public.invites enable row level security;

-- Workspace owner can see invites they created
create policy "invites: select if owner"
  on public.invites for select
  to authenticated
  using (
    exists (
      select 1 from public.workspaces
      where id = invites.workspace_id
        and owner_id = (select auth.uid())
    )
  );

-- Owner can create invites for their workspace
create policy "invites: insert if owner"
  on public.invites for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workspaces
      where id = invites.workspace_id
        and owner_id = (select auth.uid())
    )
  );

-- Owner or the invited email can update invite status (accept / decline)
-- Note: invite accept/decline in API routes uses service role key,
-- so this policy is a safety net for direct authenticated calls.
create policy "invites: update if owner or recipient"
  on public.invites for update
  to authenticated
  using (
    exists (
      select 1 from public.workspaces
      where id = invites.workspace_id
        and owner_id = (select auth.uid())
    )
    or invited_email = (select auth.email())
  );


-- =============================================
-- TRANSACTIONS
-- =============================================
alter table public.transactions enable row level security;

-- Both members can read all transactions in their shared workspace
create policy "transactions: select if member"
  on public.transactions for select
  to authenticated
  using (
    exists (
      select 1 from public.workspace_members
      where workspace_id = transactions.workspace_id
        and user_id = (select auth.uid())
    )
  );

-- Members can insert transactions into their workspace,
-- but only as themselves (owner_id must match caller)
create policy "transactions: insert if member"
  on public.transactions for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.workspace_members
      where workspace_id = transactions.workspace_id
        and user_id = (select auth.uid())
    )
  );

-- Only the transaction owner can update it
create policy "transactions: update if owner"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = owner_id);

-- Only the transaction owner can delete it
create policy "transactions: delete if owner"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = owner_id);


-- =============================================
-- BUDGETS
-- =============================================
alter table public.budgets enable row level security;

-- Both members can read budgets for their workspace
create policy "budgets: select if member"
  on public.budgets for select
  to authenticated
  using (
    exists (
      select 1 from public.workspace_members
      where workspace_id = budgets.workspace_id
        and user_id = (select auth.uid())
    )
  );

-- Both members can set/update budgets (shared household budget)
create policy "budgets: insert if member"
  on public.budgets for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workspace_members
      where workspace_id = budgets.workspace_id
        and user_id = (select auth.uid())
    )
  );

create policy "budgets: update if member"
  on public.budgets for update
  to authenticated
  using (
    exists (
      select 1 from public.workspace_members
      where workspace_id = budgets.workspace_id
        and user_id = (select auth.uid())
    )
  );
