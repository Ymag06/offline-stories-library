-- Offline Digital Story Library — Supabase PostgreSQL Schema & Row Level Security
-- Paste and run this entire script in your Supabase Dashboard -> SQL Editor
-- (or apply via Supabase MCP).
-- Child privacy design: parent/teacher email lives only in auth.users.
-- Child profiles store only a nickname and animal avatar (no real names, birthdays, or phones).

-- 1. Child profiles owned by a parent/teacher account
create table if not exists public.child_profiles (
  id uuid primary key,
  parent_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null default '',
  avatar_id text not null default 'owl',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_child_profiles_parent_id
  on public.child_profiles (parent_id);

-- 2. Reading progress per child & story
create table if not exists public.reading_progress (
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  story_id text not null,
  page_index integer not null default 0,
  text_offset integer,
  audio_position double precision not null default 0,
  audio_language text,
  completed boolean not null default false,
  last_opened_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (child_id, story_id)
);

-- 3. Favorite stories per child (with soft-delete tombstone for clean offline sync)
create table if not exists public.favorite_stories (
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  story_id text not null,
  added_at timestamptz not null default now(),
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (child_id, story_id)
);

-- 4. Unique point awards per child (prevents duplicate points across devices)
create table if not exists public.points_awards (
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  award_id text not null,
  points integer not null default 0,
  earned_at timestamptz not null default now(),
  primary key (child_id, award_id)
);

-- 5. User-written stories per child (with soft-delete tombstone for clean offline sync)
create table if not exists public.user_stories (
  id text not null,
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default '',
  cover_image text not null default '',
  language text not null default 'en',
  pages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (child_id, id)
);

-- 6. Learning Garden state per child
create table if not exists public.garden_state (
  child_id uuid primary key references public.child_profiles(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 7. Quiz progress per child & story
create table if not exists public.quiz_progress (
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  story_id text not null,
  active_question_ids jsonb not null default '[]'::jsonb,
  correct_question_ids jsonb not null default '[]'::jsonb,
  question_index integer not null default 0,
  finished boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (child_id, story_id)
);

-- Explicit least-privilege API grants for signed-in users
grant select, insert, update, delete on public.child_profiles, public.reading_progress, public.favorite_stories, public.points_awards, public.user_stories, public.garden_state, public.quiz_progress to authenticated;

-- Enable Row Level Security on every table
alter table public.child_profiles enable row level security;
alter table public.reading_progress enable row level security;
alter table public.favorite_stories enable row level security;
alter table public.points_awards enable row level security;
alter table public.user_stories enable row level security;
alter table public.garden_state enable row level security;
alter table public.quiz_progress enable row level security;

-- RLS policies: scoped to `authenticated` role with initPlan-cached `(select auth.uid())`
drop policy if exists "Parents manage own child profiles" on public.child_profiles;
create policy "Parents manage own child profiles"
  on public.child_profiles
  for all
  to authenticated
  using ((select auth.uid()) = parent_id)
  with check ((select auth.uid()) = parent_id);

drop policy if exists "Parents manage own reading progress" on public.reading_progress;
create policy "Parents manage own reading progress"
  on public.reading_progress
  for all
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = reading_progress.child_id
        and cp.parent_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = reading_progress.child_id
        and cp.parent_id = (select auth.uid())
    )
  );

drop policy if exists "Parents manage own favorite stories" on public.favorite_stories;
create policy "Parents manage own favorite stories"
  on public.favorite_stories
  for all
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = favorite_stories.child_id
        and cp.parent_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = favorite_stories.child_id
        and cp.parent_id = (select auth.uid())
    )
  );

drop policy if exists "Parents manage own points awards" on public.points_awards;
create policy "Parents manage own points awards"
  on public.points_awards
  for all
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = points_awards.child_id
        and cp.parent_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = points_awards.child_id
        and cp.parent_id = (select auth.uid())
    )
  );

drop policy if exists "Parents manage own user stories" on public.user_stories;
create policy "Parents manage own user stories"
  on public.user_stories
  for all
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = user_stories.child_id
        and cp.parent_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = user_stories.child_id
        and cp.parent_id = (select auth.uid())
    )
  );

drop policy if exists "Parents manage own garden state" on public.garden_state;
create policy "Parents manage own garden state"
  on public.garden_state
  for all
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = garden_state.child_id
        and cp.parent_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = garden_state.child_id
        and cp.parent_id = (select auth.uid())
    )
  );

drop policy if exists "Parents manage own quiz progress" on public.quiz_progress;
create policy "Parents manage own quiz progress"
  on public.quiz_progress
  for all
  to authenticated
  using (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = quiz_progress.child_id
        and cp.parent_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.child_profiles cp
      where cp.id = quiz_progress.child_id
        and cp.parent_id = (select auth.uid())
    )
  );
