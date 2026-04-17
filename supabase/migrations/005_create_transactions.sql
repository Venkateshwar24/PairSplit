-- =============================================
-- 005: Transactions table
-- Core financial data. Key decisions:
--   - amount: numeric(12,2) — never float for money
--   - date: date type (not timestamptz) — stores the calendar day the
--     user selected, avoiding UTC/IST timezone boundary issues
--   - split_details: jsonb — flexible split data per split_type
--   - All enum-like columns use text + CHECK (easier to extend than ENUM types)
-- =============================================

create table public.transactions (
  id           uuid        primary key default gen_random_uuid(),
  workspace_id uuid        not null references public.workspaces(id) on delete cascade,
  owner_id     uuid        not null references auth.users(id) on delete restrict,
  title        text        not null,
  amount       numeric(12,2) not null check (amount > 0),
  type         text        not null check (type in ('income', 'expense')),
  category     text        not null check (category in (
                             'Food', 'Transport', 'Utilities', 'Rent',
                             'Entertainment', 'Health', 'Shopping', 'Other'
                           )),
  payment_mode text        not null check (payment_mode in (
                             'Cash', 'UPI', 'Credit Card', 'Debit Card',
                             'Net Banking', 'Other'
                           )),
  date         date        not null,
  split_type   text        not null check (split_type in (
                             'personal', 'equal', 'percentage', 'amount'
                           )),
  split_details jsonb       not null default '{}',
  notes        text,
  created_at   timestamptz not null default now()
);

-- FK indexes
create index transactions_workspace_id_idx on public.transactions (workspace_id);
create index transactions_owner_id_idx     on public.transactions (owner_id);

-- Query filter indexes (used by GET /api/transactions filters)
create index transactions_workspace_date_idx on public.transactions (workspace_id, date desc);
create index transactions_category_idx       on public.transactions (workspace_id, category);
create index transactions_type_idx           on public.transactions (workspace_id, type);
