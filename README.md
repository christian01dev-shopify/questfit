# QuestFit

Mobile-first fitness RPG MVP built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Run locally

```bash
npm install
npm run dev
```

The app works immediately in local demo mode and persists progress in `localStorage`.

## Enable Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in its SQL editor.
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
4. Add local and production URLs to the Supabase Auth redirect allow list.

Email/password authentication is then enabled. Configure the production Site URL and `/auth/callback` redirect in Supabase Auth. Anonymous access is disabled, and the schema includes user-scoped row-level security for all progress data.

If the base schema was installed before preset programs were added, run `supabase/preset-program-migration.sql` once. Preset definitions are built into the app; only user workout instances and program progress are stored in Supabase.

For an existing project, also run `supabase/nutrition-migration.sql` once to enable nutrition profiles, meal-plan enrollments, meal check-ins, nutrition streaks, and shopping-list synchronization. Meal and recipe definitions remain version-controlled in the application.
