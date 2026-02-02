-- ============================================
-- Migration: 初期スキーマ作成
-- Purpose: TrustNode の基本テーブル構造を作成
-- Tables: users, posts, evaluations, scores, communities, community_members
-- ============================================

-- 1. users
create table public.users (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  trust_id text unique not null,
  rank text default 'D' not null,
  email text,
  full_name text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
comment on table public.users is 'ユーザー情報';
alter table public.users enable row level security;

create policy "users_select_all" on public.users for select to authenticated, anon using (true);
create policy "users_update_own" on public.users for update to authenticated using (clerk_user_id = auth.jwt() ->> 'sub');

-- 2. posts
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade not null,
  content text not null,
  ai_score_accuracy float default 0,
  ai_score_constructiveness float default 0,
  ai_analysis_raw jsonb,
  created_at timestamptz default now() not null
);
comment on table public.posts is '投稿';
alter table public.posts enable row level security;

create policy "posts_select_all" on public.posts for select to authenticated, anon using (true);
-- Note: Insert check requires mapping clerk_user_id to user_id. 
-- Since we might not have easy join in policy for insert check without helper, 
-- we often assume the application passes the correct user_id or we use a trigger to set it.
-- For simplicity, we allow insert if the user exists. Proper ID validation should happen in App/Server Action.
create policy "posts_insert_authenticated" on public.posts for insert to authenticated with check (true); 
create policy "posts_delete_own" on public.posts for delete to authenticated using (
  user_id in (select id from public.users where clerk_user_id = auth.jwt() ->> 'sub')
);

-- 3. evaluations
create table public.evaluations (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  type text check (type in ('Correct', 'Useful', 'Constructive')) not null,
  created_at timestamptz default now() not null,
  unique(post_id, user_id, type)
);
comment on table public.evaluations is '評価';
alter table public.evaluations enable row level security;

create policy "evaluations_select_all" on public.evaluations for select to authenticated, anon using (true);
create policy "evaluations_insert_authenticated" on public.evaluations for insert to authenticated with check (true);
create policy "evaluations_delete_own" on public.evaluations for delete to authenticated using (
  user_id in (select id from public.users where clerk_user_id = auth.jwt() ->> 'sub')
);

-- 4. scores
create table public.scores (
  user_id uuid primary key references public.users(id) on delete cascade,
  total_score integer default 0,
  accuracy_points integer default 0,
  constructiveness_points integer default 0,
  reputation_points integer default 0,
  updated_at timestamptz default now() not null
);
comment on table public.scores is '信用スコア';
alter table public.scores enable row level security;

create policy "scores_select_all" on public.scores for select to authenticated, anon using (true);

-- 5. communities
create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  required_score integer default 0 not null,
  creator_id uuid references public.users(id) on delete set null,
  created_at timestamptz default now() not null
);
comment on table public.communities is 'コミュニティ';
alter table public.communities enable row level security;

create policy "communities_select_all" on public.communities for select to authenticated, anon using (true);
create policy "communities_insert_authenticated" on public.communities for insert to authenticated with check (true);

-- 6. community_members
create table public.community_members (
  community_id uuid references public.communities(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  joined_at timestamptz default now() not null,
  primary key (community_id, user_id)
);
comment on table public.community_members is 'コミュニティメンバー';
alter table public.community_members enable row level security;

create policy "members_select_all" on public.community_members for select to authenticated, anon using (true);
create policy "members_insert_authenticated" on public.community_members for insert to authenticated with check (true);
create policy "members_delete_own" on public.community_members for delete to authenticated using (
  user_id in (select id from public.users where clerk_user_id = auth.jwt() ->> 'sub')
);

-- Indexes
create index idx_users_clerk_id on public.users(clerk_user_id);
create index idx_posts_user_id on public.posts(user_id);
create index idx_evaluations_post_id on public.evaluations(post_id);
create index idx_community_members_user on public.community_members(user_id);
create index idx_community_members_community on public.community_members(community_id);

