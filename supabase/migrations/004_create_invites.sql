-- =============================================
-- 004: Invites table
-- Stores partner invite links with a random 8-char code.
-- Expires after 72 hours. Status: pending → accepted | declined.
-- =============================================

create table public.invites (
  id             uuid        primary key default gen_random_uuid(),
  workspace_id   uuid        not null references public.workspaces(id) on delete cascade,
  invited_email  text        not null,
  code           text        not null unique,
  status         text        not null default 'pending'
                             check (status in ('pending', 'accepted', 'declined')),
  expires_at     timestamptz not null,
  created_at     timestamptz not null default now()
);

-- Fast lookup by workspace (owner checking their invites)
create index invites_workspace_id_idx on public.invites (workspace_id);

-- Fast lookup by code (invitee arriving at /invite/[code])
create index invites_code_idx on public.invites (code);
