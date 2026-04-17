-- =============================================
-- 002: Workspaces table
-- One workspace = one household (2 members max).
-- owner_id references auth.users directly.
-- on delete restrict: prevents owner from deleting their account
-- while a workspace exists (forces an explicit product decision).
-- =============================================

create table public.workspaces (
  id             uuid primary key default gen_random_uuid(),
  household_name text        not null,
  currency       text        not null default 'INR',
  timezone       text        not null default 'Asia/Kolkata',
  owner_id       uuid        not null references auth.users(id) on delete restrict,
  created_at     timestamptz not null default now()
);

create index workspaces_owner_id_idx on public.workspaces (owner_id);
