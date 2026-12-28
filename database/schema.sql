-- PostgreSQL schema for Neon or Supabase. Run it in the SQL editor.
create extension if not exists pgcrypto;

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text,            -- leave empty if Supabase Auth handles sign-in
  created_at timestamptz not null default now()
);

create table courses (
  slug text primary key,
  title text not null,
  level text not null,
  duration text not null,
  price numeric(10,2) not null default 0,
  description text not null,
  outcome text not null
);

create table lessons (
  course_slug text not null references courses(slug) on delete cascade,
  position int not null,
  title text not null,
  body text not null,
  video_url text,
  primary key (course_slug, position)
);

create table lesson_progress (
  user_id uuid not null references users(id) on delete cascade,
  course_slug text not null,
  position int not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_slug, position),
  foreign key (course_slug, position) references lessons(course_slug, position) on delete cascade
);

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  interest text,
  format text,
  message text,
  created_at timestamptz not null default now()
);

-- On Supabase, turn on Row Level Security for every table before using the anon key:
-- alter table users enable row level security;  (repeat for the others, then add policies)
