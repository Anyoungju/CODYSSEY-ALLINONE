create table if not exists public.content_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  body text not null check (char_length(trim(body)) between 1 and 10000),
  category text not null check (category in ('일상','맛집·장소','야구맘','AI 공부','기타')),
  status text not null check (status in ('아이디어','작성 중','발행 완료')),
  publish_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.content_ideas enable row level security;
revoke all on public.content_ideas from anon;
grant select, insert, update, delete on public.content_ideas to authenticated;
create policy "Read own ideas" on public.content_ideas for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own ideas" on public.content_ideas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own ideas" on public.content_ideas for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own ideas" on public.content_ideas for delete to authenticated using ((select auth.uid()) = user_id);
create index if not exists content_ideas_user_updated on public.content_ideas(user_id, updated_at desc);
create or replace function public.update_idea_timestamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger content_ideas_updated before update on public.content_ideas for each row execute function public.update_idea_timestamp();
