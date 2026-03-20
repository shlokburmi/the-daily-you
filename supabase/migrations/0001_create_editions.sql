-- Create the editions table used by The Daily You.
-- Run this in Supabase (SQL editor) or via your migration tool.

create extension if not exists pgcrypto;

create table if not exists public.editions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  answers_json jsonb not null,
  generated_json jsonb not null,
  created_at timestamptz not null default now(),
  is_public boolean not null default true
);

alter table public.editions enable row level security;

-- Anyone can read public editions (for share links).
create policy "Public can read public editions"
on public.editions
for select
using (is_public = true);

-- Authenticated users can read their own editions.
create policy "Users can read own editions"
on public.editions
for select
using (auth.uid() = user_id);

-- Authenticated users can insert editions for themselves.
create policy "Users can insert own editions"
on public.editions
for insert
with check (
  auth.uid() = user_id
);

-- Anonymous visitors can insert public editions (share links).
create policy "Anon can insert public editions"
on public.editions
for insert
with check (
  auth.uid() is null
  and user_id is null
  and is_public = true
);

