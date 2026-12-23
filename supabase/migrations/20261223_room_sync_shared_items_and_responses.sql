-- StreakMates Migration: Group Progress Sync (RLS + Schema), Room Shared Items (Knowledge Hub), & Multi-Type Question Responses
-- Safe to run multiple times (idempotent).

-- ============================================================================
-- TASK 1: Fix Group Challenge & Wellness Progress Visibility Across Roommates
-- ============================================================================

-- 1A. Make challenge_completions compatible with deterministic daily challenge IDs & local YYYY-MM-DD date keys
alter table public.challenge_completions
  drop constraint if exists challenge_completions_challenge_id_fkey;

alter table public.challenge_completions
  drop constraint if exists challenge_completions_challenge_id_user_id_key;

alter table public.challenge_completions
  alter column challenge_id type text using challenge_id::text;

alter table public.challenge_completions
  add column if not exists date_key text not null default to_char(current_date, 'YYYY-MM-DD');

alter table public.challenge_completions
  drop constraint if exists challenge_completions_room_user_challenge_date_key;

alter table public.challenge_completions
  add constraint challenge_completions_room_user_challenge_date_key
  unique (room_id, user_id, challenge_id, date_key);

-- Ensure room members can SELECT all completions in their room, while INSERT/UPDATE/DELETE stay own-user only
drop policy if exists "Members view room completions" on public.challenge_completions;
create policy "Members view room completions" on public.challenge_completions
  for select using (
    exists (
      select 1 from public.room_members rm
      where rm.room_id = challenge_completions.room_id
        and rm.user_id = auth.uid()
    )
  );

drop policy if exists "Members record own completions" on public.challenge_completions;
create policy "Members record own completions" on public.challenge_completions
  for insert with check (
    auth.uid() = user_id and public.is_room_member(room_id)
  );

drop policy if exists "Members update own completions" on public.challenge_completions;
create policy "Members update own completions" on public.challenge_completions
  for update using (
    auth.uid() = user_id and public.is_room_member(room_id)
  ) with check (
    auth.uid() = user_id and public.is_room_member(room_id)
  );

drop policy if exists "Members delete own completions" on public.challenge_completions;
create policy "Members delete own completions" on public.challenge_completions
  for delete using (
    auth.uid() = user_id and public.is_room_member(room_id)
  );

-- 1B. Update SELECT RLS policies on habit & wellness tables so teammates sharing a room can view progress
-- (INSERT, UPDATE, DELETE remain strictly restricted to auth.uid() = user_id)

-- personal_habits
drop policy if exists "Users manage own habits" on public.personal_habits;
drop policy if exists "Users view own or roommate habits" on public.personal_habits;
drop policy if exists "Users insert own habits" on public.personal_habits;
drop policy if exists "Users update own habits" on public.personal_habits;
drop policy if exists "Users delete own habits" on public.personal_habits;

create policy "Users view own or roommate habits" on public.personal_habits
  for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own habits" on public.personal_habits
  for insert with check (auth.uid() = user_id);
create policy "Users update own habits" on public.personal_habits
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own habits" on public.personal_habits
  for delete using (auth.uid() = user_id);

-- personal_habit_records
drop policy if exists "Users manage own habit records" on public.personal_habit_records;
drop policy if exists "Users view own or roommate habit records" on public.personal_habit_records;
drop policy if exists "Users insert own habit records" on public.personal_habit_records;
drop policy if exists "Users update own habit records" on public.personal_habit_records;
drop policy if exists "Users delete own habit records" on public.personal_habit_records;

create policy "Users view own or roommate habit records" on public.personal_habit_records
  for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own habit records" on public.personal_habit_records
  for insert with check (auth.uid() = user_id);
create policy "Users update own habit records" on public.personal_habit_records
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own habit records" on public.personal_habit_records
  for delete using (auth.uid() = user_id);

-- sleep_records
drop policy if exists "Users manage own sleep" on public.sleep_records;
drop policy if exists "Users view own or roommate sleep" on public.sleep_records;
drop policy if exists "Users insert own sleep" on public.sleep_records;
drop policy if exists "Users update own sleep" on public.sleep_records;
drop policy if exists "Users delete own sleep" on public.sleep_records;

create policy "Users view own or roommate sleep" on public.sleep_records
  for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own sleep" on public.sleep_records
  for insert with check (auth.uid() = user_id);
create policy "Users update own sleep" on public.sleep_records
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own sleep" on public.sleep_records
  for delete using (auth.uid() = user_id);

-- step_records
drop policy if exists "Users manage own steps" on public.step_records;
drop policy if exists "Users view own or roommate steps" on public.step_records;
drop policy if exists "Users insert own steps" on public.step_records;
drop policy if exists "Users update own steps" on public.step_records;
drop policy if exists "Users delete own steps" on public.step_records;

create policy "Users view own or roommate steps" on public.step_records
  for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own steps" on public.step_records
  for insert with check (auth.uid() = user_id);
create policy "Users update own steps" on public.step_records
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own steps" on public.step_records
  for delete using (auth.uid() = user_id);

-- water_records
drop policy if exists "Users manage own water" on public.water_records;
drop policy if exists "Users view own or roommate water" on public.water_records;
drop policy if exists "Users insert own water" on public.water_records;
drop policy if exists "Users update own water" on public.water_records;
drop policy if exists "Users delete own water" on public.water_records;

create policy "Users view own or roommate water" on public.water_records
  for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own water" on public.water_records
  for insert with check (auth.uid() = user_id);
create policy "Users update own water" on public.water_records
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own water" on public.water_records
  for delete using (auth.uid() = user_id);

-- quiz_attempts
drop policy if exists "Users manage own quiz attempts" on public.quiz_attempts;
drop policy if exists "Users view own or roommate quiz attempts" on public.quiz_attempts;
drop policy if exists "Users insert own quiz attempts" on public.quiz_attempts;
drop policy if exists "Users update own quiz attempts" on public.quiz_attempts;
drop policy if exists "Users delete own quiz attempts" on public.quiz_attempts;

create policy "Users view own or roommate quiz attempts" on public.quiz_attempts
  for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own quiz attempts" on public.quiz_attempts
  for insert with check (auth.uid() = user_id);
create policy "Users update own quiz attempts" on public.quiz_attempts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own quiz attempts" on public.quiz_attempts
  for delete using (auth.uid() = user_id);


-- ============================================================================
-- TASK 2: Knowledge Hub "Share to Room" (room_shared_items)
-- ============================================================================

create table if not exists public.room_shared_items (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  shared_by uuid not null references auth.users(id) on delete cascade,
  sharer_name text not null default '',
  category text not null check (category in ('did_you_know', 'fact', 'news', 'riddle')),
  title text not null,
  content text not null,
  note text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_room_shared_items_room_created
  on public.room_shared_items (room_id, created_at desc);

alter table public.room_shared_items enable row level security;

drop policy if exists "Members view room shared items" on public.room_shared_items;
create policy "Members view room shared items" on public.room_shared_items
  for select using (
    exists (
      select 1 from public.room_members rm
      where rm.room_id = room_shared_items.room_id
        and rm.user_id = auth.uid()
    )
  );

drop policy if exists "Members share items to joined rooms" on public.room_shared_items;
create policy "Members share items to joined rooms" on public.room_shared_items
  for insert with check (
    auth.uid() = shared_by
    and exists (
      select 1 from public.room_members rm
      where rm.room_id = room_shared_items.room_id
        and rm.user_id = auth.uid()
    )
  );

drop policy if exists "Members delete own shared items" on public.room_shared_items;
create policy "Members delete own shared items" on public.room_shared_items
  for delete using (
    auth.uid() = shared_by
    and exists (
      select 1 from public.room_members rm
      where rm.room_id = room_shared_items.room_id
        and rm.user_id = auth.uid()
    )
  );


-- ============================================================================
-- TASK 4: Support All Question Types in "Who Picked What" (room_question_answers)
-- ============================================================================

alter table public.room_question_answers
  add column if not exists question_type text default 'mcq';

alter table public.room_question_answers
  add column if not exists answer_text text;

alter table public.room_question_answers
  add column if not exists is_correct boolean;

alter table public.room_question_answers
  alter column selected_option drop not null;

drop policy if exists "Members view room question answers" on public.room_question_answers;
create policy "Members view room question answers" on public.room_question_answers
  for select using (
    exists (
      select 1 from public.room_members rm
      where rm.room_id = room_question_answers.room_id
        and rm.user_id = auth.uid()
    )
  );

drop policy if exists "Members record own question answers" on public.room_question_answers;
create policy "Members record own question answers" on public.room_question_answers
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.room_members rm
      where rm.room_id = room_question_answers.room_id
        and rm.user_id = auth.uid()
    )
  );

drop policy if exists "Members update own question answers" on public.room_question_answers;
create policy "Members update own question answers" on public.room_question_answers
  for update using (
    auth.uid() = user_id
    and exists (
      select 1 from public.room_members rm
      where rm.room_id = room_question_answers.room_id
        and rm.user_id = auth.uid()
    )
  ) with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.room_members rm
      where rm.room_id = room_question_answers.room_id
        and rm.user_id = auth.uid()
    )
  );


-- ============================================================================
-- REALTIME PUBLICATION: Enable live updates across all room & wellness tables
-- ============================================================================

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.challenge_completions;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.room_shared_items;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.room_question_answers;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.room_reactions;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.step_records;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.water_records;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.sleep_records;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.personal_habit_records;
    exception when duplicate_object then null;
    end;
  end if;
end $$;
