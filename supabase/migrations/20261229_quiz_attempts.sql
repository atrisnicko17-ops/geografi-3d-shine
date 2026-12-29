-- Atlas Geosfer 3D — Migrasi Lokal Tabel Percobaan Kuis Interaktif
-- CATATAN: File ini disiapkan secara lokal untuk ditinjau sebelum dijalankan di Supabase.
-- Prinsip Keamanan: Zero-Leakage Data Architecture (RLS aktif, anon hanya INSERT tervalidasi,
-- SELECT penuh hanya untuk Guru/Admin terverifikasi di public.admin_users).

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  game_id text not null check (char_length(game_id) between 2 and 64),
  game_title text not null check (char_length(game_title) between 2 and 160),
  sphere text not null check (sphere in ('litosfer', 'atmosfer', 'hidrosfer')),
  student_name text not null check (char_length(trim(student_name)) between 2 and 80),
  student_class text check (student_class is null or char_length(student_class) <= 32),
  avatar_id text not null check (char_length(avatar_id) between 2 and 32),
  correct_count integer not null check (correct_count >= 0),
  wrong_count integer not null check (wrong_count >= 0),
  total_questions integer not null check (total_questions > 0),
  score_percent integer not null check (score_percent between 0 and 100),
  elapsed_ms integer not null check (elapsed_ms >= 0 and elapsed_ms <= 7200000),
  answers_review jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  constraint quiz_attempts_counts_check check (correct_count + wrong_count <= total_questions)
);

-- Indeks komposit untuk peringkat cepat:
-- Benar terbanyak (DESC), tie-breaker waktu tercepat (ASC).
create index if not exists idx_quiz_attempts_leaderboard
  on public.quiz_attempts (game_id, correct_count desc, elapsed_ms asc, created_at asc);

create index if not exists idx_quiz_attempts_sphere_created
  on public.quiz_attempts (sphere, created_at desc);

alter table public.quiz_attempts enable row level security;

-- Kebijakan INSERT anon/siswa: hanya data dengan batasan valid yang boleh masuk.
drop policy if exists "quiz_attempts_anon_insert" on public.quiz_attempts;
create policy "quiz_attempts_anon_insert"
  on public.quiz_attempts
  for insert
  to anon, authenticated
  with check (
    sphere in ('litosfer', 'atmosfer', 'hidrosfer')
    and char_length(trim(student_name)) between 2 and 80
    and total_questions > 0
    and correct_count >= 0
    and wrong_count >= 0
    and correct_count + wrong_count <= total_questions
    and score_percent between 0 and 100
    and elapsed_ms >= 0
    and elapsed_ms <= 7200000
  );

-- Kebijakan SELECT Zero-Leakage: hanya Guru/Admin yang terdaftar di public.admin_users
-- yang boleh membaca seluruh data rekap siswa.
drop policy if exists "quiz_attempts_admin_select" on public.quiz_attempts;
create policy "quiz_attempts_admin_select"
  on public.quiz_attempts
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users a
      where a.id = auth.uid()
    )
  );

-- Kebijakan DELETE: hanya Guru/Admin untuk membersihkan data uji coba.
drop policy if exists "quiz_attempts_admin_delete" on public.quiz_attempts;
create policy "quiz_attempts_admin_delete"
  on public.quiz_attempts
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users a
      where a.id = auth.uid()
    )
  );

-- Fungsi agregat papan peringkat aman (tidak membocorkan detail answers_review/identitas penuh).
create or replace function public.get_quiz_leaderboard(
  p_game_id text default null,
  p_limit integer default 20
)
returns table (
  game_id text,
  sphere text,
  student_name text,
  student_class text,
  avatar_id text,
  correct_count integer,
  total_questions integer,
  score_percent integer,
  elapsed_ms integer,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    qa.game_id,
    qa.sphere,
    qa.student_name,
    qa.student_class,
    qa.avatar_id,
    qa.correct_count,
    qa.total_questions,
    qa.score_percent,
    qa.elapsed_ms,
    qa.created_at
  from public.quiz_attempts qa
  where p_game_id is null or qa.game_id = p_game_id
  order by qa.correct_count desc, qa.elapsed_ms asc, qa.created_at asc
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
$$;

revoke all on function public.get_quiz_leaderboard(text, integer) from public;
grant execute on function public.get_quiz_leaderboard(text, integer) to anon, authenticated;
