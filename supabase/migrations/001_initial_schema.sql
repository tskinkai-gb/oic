-- Enable uuid extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  avatar_url text,
  bio text,
  created_at timestamptz default now() not null
);

create table public.spots (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  genre text,
  area text,
  lat double precision not null,
  lng double precision not null,
  status text not null check (status in ('visited', 'want')),
  memo text,
  tags text[] default '{}',
  created_at timestamptz default now() not null
);

create table public.follows (
  follower_id uuid not null references public.users(id) on delete cascade,
  following_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz default now() not null,
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table public.invite_codes (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  created_by uuid references public.users(id) on delete set null,
  max_uses int not null default 5,
  used_count int not null default 0,
  expires_at timestamptz,
  created_at timestamptz default now() not null
);

create table public.invite_uses (
  id uuid primary key default uuid_generate_v4(),
  code_id uuid not null references public.invite_codes(id) on delete cascade,
  used_by uuid references public.users(id) on delete set null,
  used_at timestamptz default now() not null
);

-- ============================================================
-- INDEXES
-- ============================================================

create index spots_user_id_idx on public.spots(user_id);
create index spots_status_idx on public.spots(status);
create index follows_follower_id_idx on public.follows(follower_id);
create index follows_following_id_idx on public.follows(following_id);
create index invite_codes_code_idx on public.invite_codes(code);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.users enable row level security;
alter table public.spots enable row level security;
alter table public.follows enable row level security;
alter table public.invite_codes enable row level security;
alter table public.invite_uses enable row level security;

-- users: everyone can read, only owner can update
create policy "users_select" on public.users for select using (true);
create policy "users_insert" on public.users for insert with check (auth.uid() = id);
create policy "users_update" on public.users for update using (auth.uid() = id);

-- spots: owner can manage; followers can read
create policy "spots_select_own" on public.spots for select using (auth.uid() = user_id);
create policy "spots_select_following" on public.spots for select using (
  exists (
    select 1 from public.follows
    where follower_id = auth.uid() and following_id = spots.user_id
  )
);
create policy "spots_insert" on public.spots for insert with check (auth.uid() = user_id);
create policy "spots_update" on public.spots for update using (auth.uid() = user_id);
create policy "spots_delete" on public.spots for delete using (auth.uid() = user_id);

-- follows
create policy "follows_select" on public.follows for select using (
  auth.uid() = follower_id or auth.uid() = following_id
);
create policy "follows_insert" on public.follows for insert with check (auth.uid() = follower_id);
create policy "follows_delete" on public.follows for delete using (auth.uid() = follower_id);

-- invite_codes: anyone can read to validate; owner can read own codes
create policy "invite_codes_select_own" on public.invite_codes for select using (auth.uid() = created_by);
-- Service role can insert/update (for validation API and trigger)
-- invite_uses
create policy "invite_uses_select" on public.invite_uses for select using (auth.uid() = used_by);

-- ============================================================
-- FUNCTION: generate invite codes for new user
-- ============================================================

create or replace function public.generate_invite_codes_for_user(user_id uuid)
returns void
language plpgsql
security definer
as $$
declare
  i int;
  new_code text;
begin
  for i in 1..3 loop
    -- generate 8-char alphanumeric code
    new_code := upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 8));
    insert into public.invite_codes (code, created_by, max_uses, expires_at)
    values (new_code, user_id, 5, now() + interval '1 year');
  end loop;
end;
$$;

-- ============================================================
-- FUNCTION: validate and use invite code (called from API)
-- ============================================================

create or replace function public.use_invite_code(p_code text, p_user_id uuid)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_code_id uuid;
  v_used_count int;
  v_max_uses int;
  v_expires_at timestamptz;
begin
  select id, used_count, max_uses, expires_at
  into v_code_id, v_used_count, v_max_uses, v_expires_at
  from public.invite_codes
  where code = p_code
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'コードが見つかりません');
  end if;

  if v_expires_at is not null and v_expires_at < now() then
    return jsonb_build_object('ok', false, 'error', 'コードの有効期限が切れています');
  end if;

  if v_used_count >= v_max_uses then
    return jsonb_build_object('ok', false, 'error', 'このコードはすでに上限まで使用されています');
  end if;

  -- mark as used
  update public.invite_codes set used_count = used_count + 1 where id = v_code_id;
  insert into public.invite_uses (code_id, used_by) values (v_code_id, p_user_id);

  return jsonb_build_object('ok', true);
end;
$$;
