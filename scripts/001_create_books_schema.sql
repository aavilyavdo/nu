-- Create books table
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  description text,
  cover_image_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create chapters table
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  chapter_number integer not null,
  title text not null,
  content text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create reading progress table for users
create table if not exists public.reading_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  current_chapter integer default 1,
  last_read_at timestamp with time zone default now(),
  created_at timestamp with time zone default now(),
  unique(user_id, book_id)
);

-- Enable RLS on all tables
alter table public.books enable row level security;
alter table public.chapters enable row level security;
alter table public.reading_progress enable row level security;

-- RLS Policies for books - public read access
create policy "books_select_public"
  on public.books for select
  using (true);

-- RLS Policies for chapters - public read access
create policy "chapters_select_public"
  on public.chapters for select
  using (true);

-- RLS Policies for reading_progress - users can only see their own
create policy "reading_progress_select_own"
  on public.reading_progress for select
  using (auth.uid() = user_id);

create policy "reading_progress_insert_own"
  on public.reading_progress for insert
  with check (auth.uid() = user_id);

create policy "reading_progress_update_own"
  on public.reading_progress for update
  using (auth.uid() = user_id);

create policy "reading_progress_delete_own"
  on public.reading_progress for delete
  using (auth.uid() = user_id);

-- Create indexes for better performance
create index if not exists chapters_book_id_idx on public.chapters(book_id);
create index if not exists reading_progress_user_id_idx on public.reading_progress(user_id);
create index if not exists reading_progress_book_id_idx on public.reading_progress(book_id);
