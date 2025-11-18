-- Create admin table to track admin users
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now()
);

alter table public.admin_users enable row level security;

-- Only admins can insert/update/delete books and chapters
create policy "admin_insert_books"
  on public.books for insert
  with check (
    exists(select 1 from public.admin_users where id = auth.uid())
  );

create policy "admin_update_books"
  on public.books for update
  using (
    exists(select 1 from public.admin_users where id = auth.uid())
  );

create policy "admin_delete_books"
  on public.books for delete
  using (
    exists(select 1 from public.admin_users where id = auth.uid())
  );

create policy "admin_insert_chapters"
  on public.chapters for insert
  with check (
    exists(select 1 from public.admin_users where id = auth.uid())
  );

create policy "admin_update_chapters"
  on public.chapters for update
  using (
    exists(select 1 from public.admin_users where id = auth.uid())
  );

create policy "admin_delete_chapters"
  on public.chapters for delete
  using (
    exists(select 1 from public.admin_users where id = auth.uid())
  );
