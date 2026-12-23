-- StreakMates Complete Supabase PostgreSQL Schema (All 28 Tables + Row Level Security)
-- Principle: Stress-free, privacy-first, shared room challenges, no photo proof required.

create extension if not exists "pgcrypto";

-- 1. profiles (Parent, Friend, Family Member, Individual — no Student category)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  category text not null check (category in ('Parent', 'Friend', 'Family Member', 'Individual')),
  avatar_id text default 'av-lotus',
  preferred_language text default 'en' check (preferred_language in ('en', 'te')),
  bio text default '',
  interests text[] default '{}',
  active_title text default '',
  notification_prefs jsonb default '{}'::jsonb,
  privacy_prefs jsonb default '{"profileVisibility":"rooms","hideLeaderboardRank":false,"allowRoomInvites":true}'::jsonb,
  created_at timestamptz default now()
);

-- 2. rooms
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  room_type text not null check (room_type in ('Family Room', 'Friends Room', 'Custom Room')),
  room_code text unique not null,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  description text default '',
  is_paused boolean default false,
  room_streak_enabled boolean default true,
  auto_select_categories boolean default true,
  selected_categories text[] default '{}',
  created_at timestamptz default now()
);

-- 3. room_members
create table if not exists public.room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text default 'member' check (role in ('creator', 'member')),
  active_title text default '',
  joined_at timestamptz default now(),
  unique (room_id, user_id)
);

-- 4. challenge_categories
create table if not exists public.challenge_categories (
  id text primary key,
  name text not null,
  description text default ''
);

-- 5. room_challenges (shared by every member of the room for a given challenge_date)
create table if not exists public.room_challenges (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  category_id text not null references public.challenge_categories(id),
  title text not null,
  prompt text not null,
  subtype text default 'Daily Challenge',
  points integer default 15,
  is_custom boolean default false,
  created_by uuid references public.profiles(id) on delete set null,
  challenge_date date not null default current_date,
  created_at timestamptz default now()
);

-- 6. challenge_completions (individual completions of shared room challenges)
create table if not exists public.challenge_completions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  challenge_id text not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  date_key text not null default to_char(current_date, 'YYYY-MM-DD'),
  status text not null check (status in ('completed', 'skipped')),
  response_text text default '',
  points_awarded integer default 0,
  completed_at timestamptz default now(),
  unique (room_id, user_id, challenge_id, date_key)
);

-- 7. personal_habits
create table if not exists public.personal_habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text default 'Personal',
  is_paused boolean default false,
  created_at timestamptz default now()
);

-- 8. personal_habit_records
create table if not exists public.personal_habit_records (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.personal_habits(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  record_date date not null default current_date,
  status text not null check (status in ('completed', 'skipped', 'pending')),
  unique (habit_id, record_date)
);

-- 9. sleep_records (supportive manual check-ins only)
create table if not exists public.sleep_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  record_date date not null default current_date,
  preferred_bedtime time,
  preferred_wakeup time,
  actual_bedtime time,
  actual_wakeup time,
  estimated_hours numeric(4,2),
  followed_schedule text,
  unique (user_id, record_date)
);

-- 10. step_records
create table if not exists public.step_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  record_date date not null default current_date,
  steps integer not null default 0,
  goal integer not null default 7000,
  unique (user_id, record_date)
);

-- 11. water_records
create table if not exists public.water_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  record_date date not null default current_date,
  glasses integer not null default 0,
  goal integer not null default 8,
  goal_disabled boolean default false,
  unique (user_id, record_date)
);

-- 12. news_articles
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  headline text not null,
  summary text not null,
  why_it_matters text not null,
  source text not null,
  published_date date not null default current_date
);

-- 13. daily_facts
create table if not exists public.daily_facts (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  title text not null,
  explanation text not null,
  source text default ''
);

-- 14. historical_events
create table if not exists public.historical_events (
  id uuid primary key default gen_random_uuid(),
  event_month integer not null,
  event_day integer not null,
  region text not null,
  title text not null,
  explanation text not null,
  why_important text not null,
  source text default ''
);

-- 15. quizzes
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  room_id uuid references public.rooms(id) on delete cascade,
  created_at timestamptz default now()
);

-- 16. quiz_questions
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid references public.quizzes(id) on delete cascade,
  category text not null,
  difficulty text not null,
  question text not null,
  options jsonb not null,
  correct_index integer not null,
  explanation text not null
);

-- 17. quiz_attempts
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id uuid references public.quizzes(id) on delete set null,
  room_id uuid references public.rooms(id) on delete set null,
  category text not null,
  difficulty text not null,
  score integer not null,
  total_questions integer not null,
  points_earned integer not null default 0,
  attempted_at timestamptz default now()
);

-- 18. mystery_challenges
create table if not exists public.mystery_challenges (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  challenge_date date not null default current_date,
  archetype text not null,
  title text not null,
  prompt text not null,
  clues jsonb default '[]'::jsonb,
  options jsonb not null,
  correct_index integer not null,
  explanation text not null,
  points integer default 20,
  team_bonus integer default 15,
  unique (room_id, challenge_date)
);

-- 19. room_points
create table if not exists public.room_points (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  total_points integer default 0,
  updated_at timestamptz default now(),
  unique (room_id)
);

-- 20. user_points
create table if not exists public.user_points (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  total_points integer default 0,
  weekly_points integer default 0,
  monthly_points integer default 0,
  spent_points integer default 0,
  updated_at timestamptz default now(),
  unique (user_id)
);

-- 21. rewards
create table if not exists public.rewards (
  id text primary key,
  reward_type text not null,
  name text not null,
  cost integer not null,
  metadata jsonb default '{}'::jsonb
);

-- 22. user_rewards
create table if not exists public.user_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reward_id text not null references public.rewards(id) on delete cascade,
  is_equipped boolean default false,
  unlocked_at timestamptz default now(),
  unique (user_id, reward_id)
);

-- 23. achievements
create table if not exists public.achievements (
  id text primary key,
  name text not null,
  description text not null,
  scope text default 'personal' check (scope in ('personal', 'room'))
);

-- 24. user_achievements
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  earned_at timestamptz default now(),
  unique (user_id, achievement_id)
);

-- 25. personal_streaks
create table if not exists public.personal_streaks (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  current_streak integer default 0,
  longest_streak integer default 0,
  is_paused boolean default false,
  last_active_date date
);

-- 26. room_streaks
create table if not exists public.room_streaks (
  room_id uuid primary key references public.rooms(id) on delete cascade,
  current_streak integer default 0,
  longest_streak integer default 0,
  total_active_days integer default 0,
  last_active_date date
);

-- 27. notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  title text not null,
  message text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- 28. content_reports (Phase 6 moderation & safety)
create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null,
  target_id text not null,
  reason text not null,
  details text default '',
  status text default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz default now()
);

-- ROW LEVEL SECURITY (RLS) — Enabled across ALL public tables
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.challenge_categories enable row level security;
alter table public.room_challenges enable row level security;
alter table public.challenge_completions enable row level security;
alter table public.personal_habits enable row level security;
alter table public.personal_habit_records enable row level security;
alter table public.sleep_records enable row level security;
alter table public.step_records enable row level security;
alter table public.water_records enable row level security;
alter table public.news_articles enable row level security;
alter table public.daily_facts enable row level security;
alter table public.historical_events enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.mystery_challenges enable row level security;
alter table public.room_points enable row level security;
alter table public.user_points enable row level security;
alter table public.rewards enable row level security;
alter table public.user_rewards enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.personal_streaks enable row level security;
alter table public.room_streaks enable row level security;
alter table public.notifications enable row level security;
alter table public.content_reports enable row level security;

-- Helper functions (security definer with pinned search_path)
create or replace function public.is_room_member(target_room_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.room_members
    where room_id = target_room_id and user_id = auth.uid()
  );
$$;

create or replace function public.shares_room_with(other_user_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.room_members m1
    join public.room_members m2 on m1.room_id = m2.room_id
    where m1.user_id = auth.uid() and m2.user_id = other_user_id
  );
$$;

create or replace function public.room_exists(target_room_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.rooms where id = target_room_id
  );
$$;

create or replace function public.join_room_by_code(target_code text)
returns setof public.rooms
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_code text := upper(trim(coalesce(target_code, '')));
  v_room public.rooms%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required to join a room.';
  end if;

  if v_code = '' then
    raise exception 'Please enter a room code.';
  end if;

  select * into v_room
  from public.rooms
  where upper(trim(room_code)) = v_code
  limit 1;

  if not found then
    raise exception 'No room found with code "%".', v_code;
  end if;

  if exists (
    select 1 from public.room_members
    where room_id = v_room.id and user_id = v_user_id
  ) then
    raise exception 'You are already a member of "%".', v_room.name;
  end if;

  insert into public.room_members (room_id, user_id, role)
  values (v_room.id, v_user_id, 'member');

  return next v_room;
end;
$$;

-- Personal ownership & privacy-aware profile policies
create policy "Users view own or co-member non-private profiles" on public.profiles
  for select using (
    auth.uid() = id
    or (
      public.shares_room_with(id)
      and coalesce(privacy_prefs->>'profileVisibility', 'rooms') <> 'private'
    )
  );
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Users view own or roommate habits" on public.personal_habits for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own habits" on public.personal_habits for insert with check (auth.uid() = user_id);
create policy "Users update own habits" on public.personal_habits for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own habits" on public.personal_habits for delete using (auth.uid() = user_id);

create policy "Users view own or roommate habit records" on public.personal_habit_records for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own habit records" on public.personal_habit_records for insert with check (auth.uid() = user_id);
create policy "Users update own habit records" on public.personal_habit_records for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own habit records" on public.personal_habit_records for delete using (auth.uid() = user_id);

create policy "Users view own or roommate sleep" on public.sleep_records for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own sleep" on public.sleep_records for insert with check (auth.uid() = user_id);
create policy "Users update own sleep" on public.sleep_records for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own sleep" on public.sleep_records for delete using (auth.uid() = user_id);

create policy "Users view own or roommate steps" on public.step_records for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own steps" on public.step_records for insert with check (auth.uid() = user_id);
create policy "Users update own steps" on public.step_records for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own steps" on public.step_records for delete using (auth.uid() = user_id);

create policy "Users view own or roommate water" on public.water_records for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own water" on public.water_records for insert with check (auth.uid() = user_id);
create policy "Users update own water" on public.water_records for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own water" on public.water_records for delete using (auth.uid() = user_id);

create policy "Users view own or roommate quiz attempts" on public.quiz_attempts for select using (auth.uid() = user_id or public.shares_room_with(user_id));
create policy "Users insert own quiz attempts" on public.quiz_attempts for insert with check (auth.uid() = user_id);
create policy "Users update own quiz attempts" on public.quiz_attempts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own quiz attempts" on public.quiz_attempts for delete using (auth.uid() = user_id);
create policy "Users manage own user points" on public.user_points for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own rewards" on public.user_rewards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own achievements" on public.user_achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own streaks" on public.personal_streaks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own notifications" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users view own reports" on public.content_reports for select using (auth.uid() = reporter_id);
create policy "Users submit reports" on public.content_reports for insert with check (auth.uid() = reporter_id);

-- Read-only public knowledge & catalog tables (mutations restricted to service_role)
create policy "Authenticated read challenge categories" on public.challenge_categories for select using (true);
create policy "Authenticated read news" on public.news_articles for select using (true);
create policy "Authenticated read facts" on public.daily_facts for select using (true);
create policy "Authenticated read history" on public.historical_events for select using (true);
create policy "Read public or member quizzes" on public.quizzes for select using (room_id is null or public.is_room_member(room_id));
create policy "Read quiz questions" on public.quiz_questions for select using (true);
create policy "Read reward catalog" on public.rewards for select using (true);
create policy "Read achievement catalog" on public.achievements for select using (true);

-- Private Room policies (strictly scoped to room members!)
create policy "Members view rooms" on public.rooms for select using (public.is_room_member(id) or creator_id = auth.uid());
create policy "Creators update rooms" on public.rooms for update using (creator_id = auth.uid()) with check (creator_id = auth.uid());
create policy "Creators delete rooms" on public.rooms for delete using (creator_id = auth.uid());
create policy "Users create rooms" on public.rooms for insert with check (creator_id = auth.uid());

create policy "Members view room membership" on public.room_members for select using (public.is_room_member(room_id));
create policy "Users join rooms" on public.room_members for insert with check (
  auth.uid() = user_id and public.room_exists(room_id)
);
create policy "Creators remove or self leave" on public.room_members for delete using (
  auth.uid() = user_id or exists (select 1 from public.rooms where id = room_id and creator_id = auth.uid())
);

create policy "Members view room challenges" on public.room_challenges for select using (public.is_room_member(room_id));
create policy "Members add custom room challenges" on public.room_challenges for insert with check (
  public.is_room_member(room_id) and auth.uid() = created_by
);
create policy "Creators delete custom challenges" on public.room_challenges for delete using (
  auth.uid() = created_by and is_custom = true
);

create policy "Members view room completions" on public.challenge_completions for select using (public.is_room_member(room_id));
create policy "Members record own completions" on public.challenge_completions for insert with check (
  auth.uid() = user_id and public.is_room_member(room_id)
);
create policy "Members update own completions" on public.challenge_completions for update using (
  auth.uid() = user_id and public.is_room_member(room_id)
) with check (
  auth.uid() = user_id and public.is_room_member(room_id)
);

create policy "Members view room mystery" on public.mystery_challenges for select using (public.is_room_member(room_id));
create policy "Members view room points" on public.room_points for select using (public.is_room_member(room_id));
create policy "Members view room streaks" on public.room_streaks for select using (public.is_room_member(room_id));

-- 29. room_question_answers ("Who Picked What" real-time room polls, riddles & daily challenges)
alter table public.profiles add column if not exists active_title text default '';
alter table public.profiles add column if not exists preferred_theme text default 'lavender';
alter table public.room_members add column if not exists active_title text default '';

create table if not exists public.room_question_answers (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id text not null,
  question_type text default 'mcq',
  date date not null default current_date,
  selected_option text,
  selected_index integer,
  answer_text text,
  is_correct boolean,
  created_at timestamptz default now(),
  unique (room_id, user_id, question_id, date)
);

alter table public.room_question_answers enable row level security;

drop policy if exists "Members view room question answers" on public.room_question_answers;
create policy "Members view room question answers" on public.room_question_answers
  for select using (public.is_room_member(room_id));
drop policy if exists "Members record own question answers" on public.room_question_answers;
create policy "Members record own question answers" on public.room_question_answers
  for insert with check (auth.uid() = user_id and public.is_room_member(room_id));
drop policy if exists "Members update own question answers" on public.room_question_answers;
create policy "Members update own question answers" on public.room_question_answers
  for update using (auth.uid() = user_id and public.is_room_member(room_id))
  with check (auth.uid() = user_id and public.is_room_member(room_id));

-- 30. room_reactions (Full-emoji cheers, nudges, and reactions)
create table if not exists public.room_reactions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid references public.profiles(id) on delete cascade,
  target_type text not null default 'member_progress',
  target_id text not null,
  emoji text not null,
  reaction_date date not null default current_date,
  created_at timestamptz default now()
);

alter table public.room_reactions enable row level security;

drop policy if exists "Members view room reactions" on public.room_reactions;
create policy "Members view room reactions" on public.room_reactions
  for select using (public.is_room_member(room_id));
drop policy if exists "Members send room reactions" on public.room_reactions;
create policy "Members send room reactions" on public.room_reactions
  for insert with check (auth.uid() = sender_id and public.is_room_member(room_id));
drop policy if exists "Members delete own room reactions" on public.room_reactions;
create policy "Members delete own room reactions" on public.room_reactions
  for delete using (auth.uid() = sender_id and public.is_room_member(room_id));

drop policy if exists "Members update own room membership title" on public.room_members;
create policy "Members update own room membership title" on public.room_members
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger to deliver real-time notification bell entries when a teammate sends a cheer/nudge emoji
create or replace function public.notify_on_room_reaction()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender_name text;
  v_room_name text;
begin
  if new.recipient_id is null or new.recipient_id = new.sender_id then
    return new;
  end if;

  select coalesce(display_name, 'A teammate') into v_sender_name
  from public.profiles where id = new.sender_id limit 1;

  select coalesce(name, 'your room') into v_room_name
  from public.rooms where id = new.room_id limit 1;

  insert into public.notifications (user_id, category, title, message)
  values (
    new.recipient_id,
    'roomActivities',
    v_sender_name || ' sent you ' || new.emoji || ' in ' || v_room_name,
    v_sender_name || ' reacted with ' || new.emoji || ' in ' || v_room_name || '.'
  );

  return new;
end;
$$;

drop trigger if exists trg_notify_on_room_reaction on public.room_reactions;
create trigger trg_notify_on_room_reaction
  after insert on public.room_reactions
  for each row execute function public.notify_on_room_reaction();

-- Enable Supabase Realtime replication for live room tables
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.room_question_answers;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.room_reactions;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.room_members;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.profiles;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.challenge_completions;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.notifications;
    exception when duplicate_object then null;
    end;
  end if;
end $$;
