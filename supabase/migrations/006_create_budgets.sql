-- =============================================
-- 006: Budgets table
-- Monthly spending limit per category per workspace.
-- UNIQUE constraint on (workspace_id, category, month) makes
-- PUT /api/budgets/:category safe to implement as an upsert.
-- month stored as text 'YYYY-MM' (e.g. '2026-04').
-- =============================================

create table public.budgets (
  id            uuid          primary key default gen_random_uuid(),
  workspace_id  uuid          not null references public.workspaces(id) on delete cascade,
  category      text          not null check (category in (
                                'Food', 'Transport', 'Utilities', 'Rent',
                                'Entertainment', 'Health', 'Shopping', 'Other'
                              )),
  monthly_limit numeric(12,2) not null check (monthly_limit > 0),
  month         text          not null,   -- YYYY-MM format, e.g. '2026-04'
  created_at    timestamptz   not null default now(),

  unique (workspace_id, category, month)
);

create index budgets_workspace_month_idx on public.budgets (workspace_id, month);
