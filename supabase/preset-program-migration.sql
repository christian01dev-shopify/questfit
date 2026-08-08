alter table workouts add column if not exists goal text;
alter table workouts add column if not exists source_template_id text;
alter table workouts add column if not exists program_enrollment_id uuid;
alter table workouts add column if not exists program_week integer;
alter table workouts add column if not exists program_session_id text;
create table if not exists program_enrollments(id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles(id) on delete cascade,program_id text not null,current_week integer not null default 1 check(current_week between 1 and 4),status text not null default 'active' check(status in('active','completed','abandoned')),completed_session_ids text[] not null default '{}',started_at timestamptz not null default now(),completed_at timestamptz);
alter table program_enrollments enable row level security;
drop policy if exists "own program enrollments" on program_enrollments;
create policy "own program enrollments" on program_enrollments for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
