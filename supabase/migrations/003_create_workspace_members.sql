-- =============================================
-- 003: Workspace members table
-- Maps users to workspaces with a role.
-- Composite PK prevents a user from being added twice.
-- Max 2 members per workspace is enforced at the API layer.
-- =============================================

create table public.workspace_members (
  workspace_id uuid        not null references public.workspaces(id) on delete cascade,
  user_id      uuid        not null references auth.users(id) on delete cascade,
  role         text        not null check (role in ('owner', 'partner')),
  joined_at    timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index workspace_members_user_id_idx      on public.workspace_members (user_id);
create index workspace_members_workspace_id_idx on public.workspace_members (workspace_id);
