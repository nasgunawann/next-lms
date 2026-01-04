-- Enable pgcrypto
create extension if not exists "pgcrypto";

-- NOTE: Auth Users should be created manually via the App's "Register" page
-- to ensure password hashing works correctly.

-- 1. Insert Global Announcements (No dependencies)
INSERT INTO public.global_announcements (title, content, is_active)
VALUES
('Selamat Datang di LMS', 'Sistem LMS baru resmi digunakan.', true),
('Jadwal KRS', 'Pengisian KRS Online diperpanjang.', true);

-- 2. Courses can be inserted HERE if you know the instructor_id
-- Example (Replace 'YOUR_UUID_HERE' with your real User ID from Supabase Auth):
/*
INSERT INTO public.courses (id, code, name, description, sks, semester, instructor_id)
VALUES
(uuid_generate_v4(), 'IF302', 'Algoritma dan Pemrograman', 'Dasar C++.', 4, 'Ganjil 2025/2026', 'YOUR_UUID_HERE')
ON CONFLICT (id) DO NOTHING;
*/
