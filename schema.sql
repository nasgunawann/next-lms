-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Enum Type for Roles
do $$ begin
    create type user_role as enum ('student', 'lecturer', 'admin');
exception
    when duplicate_object then null;
end $$;

-- Profiles (Users)
create table if not exists profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  avatar_url text,
  nim text unique, -- Nomor Induk Mahasiswa / NIP (Lecturer ID)
  major text, -- Jurusan (e.g. Teknik Informatika)
  role user_role default 'student'::user_role,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Global Announcements (Pengumuman Kampus)
create table if not exists global_announcements (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  content text not null,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Courses (Mata Kuliah)
create table if not exists courses (
  id uuid default uuid_generate_v4() primary key,
  code text not null, -- Kode MK
  name text not null,
  description text,
  sks int default 3, -- Credits
  semester text, -- e.g., "Ganjil 2025/2026"
  instructor_id uuid references profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enrollments (KRS)
create table if not exists enrollments (
  id uuid default uuid_generate_v4() primary key,
  course_id uuid references courses(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  enrolled_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(course_id, student_id)
);

-- Topics (Pertemuan / Bab)
create table if not exists topics (
  id uuid default uuid_generate_v4() primary key,
  course_id uuid references courses(id) on delete cascade,
  title text not null,
  order_index int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Assignments (Tugas / Materi / Kuis)
create table if not exists assignments (
  id uuid default uuid_generate_v4() primary key,
  topic_id uuid references topics(id) on delete cascade,
  title text not null,
  description text,
  type text check (type in ('material', 'assignment', 'quiz')) default 'assignment',
  is_exam boolean default false,
  due_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Submissions (Pengumpulan Tugas)
create table if not exists submissions (
  id uuid default uuid_generate_v4() primary key,
  assignment_id uuid references assignments(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  content text, -- Text submission or link
  file_url text, -- Storage URL
  grade numeric(5,2), -- 0-100
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(assignment_id, student_id)
);

-- Stream Posts (Forum)
create table if not exists stream_posts (
  id uuid default uuid_generate_v4() primary key,
  course_id uuid references courses(id) on delete cascade,
  author_id uuid references profiles(id),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Stream Comments
create table if not exists stream_comments (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references stream_posts(id) on delete cascade,
  author_id uuid references profiles(id),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Auto-Create Profile Trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url, role)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url', 'student'::user_role);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- RLS Policies (Simple Starters)
alter table profiles enable row level security;
alter table courses enable row level security;
alter table enrollments enable row level security;
alter table topics enable row level security;
alter table assignments enable row level security;
alter table submissions enable row level security;
alter table stream_posts enable row level security;

-- Basic Policies
drop policy if exists "Public profiles are viewable by everyone" on profiles;
create policy "Public profiles are viewable by everyone" on profiles for select using (true);

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile" on profiles for update using (
    auth.uid() = id 
    OR 
    (select role from profiles where id = auth.uid()) = 'admin'::user_role
);

drop policy if exists "Users can insert own profile" on profiles;
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

drop policy if exists "Courses are viewable by everyone" on courses;
create policy "Courses are viewable by everyone" on courses for select using (true);

drop policy if exists "Instructors can create courses" on courses;
create policy "Instructors can create courses" on courses for insert with check (auth.uid() = instructor_id);

drop policy if exists "Users view own enrollments" on enrollments;
create policy "Users view own enrollments" on enrollments for select using (auth.uid() = student_id or auth.uid() in (select instructor_id from courses where id = course_id));

drop policy if exists "Users can enroll themselves" on enrollments;
create policy "Users can enroll themselves" on enrollments for insert with check (auth.uid() = student_id);

drop policy if exists "Topics viewable by everyone" on topics;
create policy "Topics viewable by everyone" on topics for select using (true);

drop policy if exists "Instructors can create topics" on topics;
create policy "Instructors can create topics" on topics for insert with check (exists (select 1 from courses where id = course_id and instructor_id = auth.uid()));

drop policy if exists "Assignments viewable by everyone" on assignments;
create policy "Assignments viewable by everyone" on assignments for select using (true);

drop policy if exists "Instructors can create assignments" on assignments;
create policy "Instructors can create assignments" on assignments for insert with check (exists (select 1 from topics t join courses c on t.course_id = c.id where t.id = topic_id and c.instructor_id = auth.uid()));

drop policy if exists "Students view own submissions" on submissions;
create policy "Students view own submissions" on submissions for select using (auth.uid() = student_id);

drop policy if exists "Instructors view course submissions" on submissions;
create policy "Instructors view course submissions" on submissions for select using (exists (select 1 from assignments a join topics t on a.topic_id = t.id join courses c on t.course_id = c.id where a.id = assignment_id and c.instructor_id = auth.uid()));

drop policy if exists "Students can insert submissions" on submissions;
create policy "Students can insert submissions" on submissions for insert with check (auth.uid() = student_id);

drop policy if exists "Instructors can update grades" on submissions;
create policy "Instructors can update grades" on submissions for update using (exists (select 1 from assignments a join topics t on a.topic_id = t.id join courses c on t.course_id = c.id where a.id = assignment_id and c.instructor_id = auth.uid()));

drop policy if exists "Announcements viewable by everyone" on global_announcements;
create policy "Announcements viewable by everyone" on global_announcements for select using (true);

drop policy if exists "Course stream viewable by members" on stream_posts;
create policy "Course stream viewable by members" on stream_posts for select using (
    exists (select 1 from enrollments e where e.course_id = stream_posts.course_id and e.student_id = auth.uid()) 
    OR 
    exists (select 1 from courses c where c.id = stream_posts.course_id and c.instructor_id = auth.uid())
);

drop policy if exists "Course members can post" on stream_posts;
create policy "Course members can post" on stream_posts for insert with check (
    auth.uid() = author_id 
    AND (
        exists (select 1 from enrollments e where e.course_id = stream_posts.course_id and e.student_id = auth.uid())
        OR
        exists (select 1 from courses c where c.id = stream_posts.course_id and c.instructor_id = auth.uid())
    )
);
