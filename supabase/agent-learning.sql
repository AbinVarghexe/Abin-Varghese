-- AI agent: quality log and approved facts.
-- Run once in: Supabase Dashboard → SQL Editor → New query. Safe to run again.
-- It only adds two new tables and changes nothing that exists.

-- One row per reply. `question` is filled only when the site had no answer or the
-- visitor gave a thumbs down, with emails, numbers and links removed.
-- The site deletes rows older than 90 days.
create table if not exists public.agent_turns (
  id uuid primary key,
  outcome text not null,
  provider text,
  model text,
  latency_ms integer,
  tools text[] not null default '{}',
  question text check (char_length(question) <= 300),
  rating smallint check (rating in (-1, 1)),
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists agent_turns_created_at_idx on public.agent_turns (created_at desc);
create index if not exists agent_turns_open_idx on public.agent_turns (created_at desc) where question is not null and not reviewed;

-- Answers written on the admin page. The agent reads these with the site's own content.
create table if not exists public.agent_facts (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(question) <= 300),
  answer text not null check (char_length(answer) <= 800),
  created_at timestamptz not null default now()
);

-- Row level security with no policies: only the server's service role can read or write.
alter table public.agent_turns enable row level security;
alter table public.agent_facts enable row level security;
revoke all on public.agent_turns, public.agent_facts from anon, authenticated;
grant all on public.agent_turns, public.agent_facts to service_role;
