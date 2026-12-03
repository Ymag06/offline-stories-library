# Supabase Optional Cloud Sync Setup

The Offline Digital Story Library works 100% offline with local IndexedDB storage even without Supabase configured. Adding Supabase enables optional **parent/teacher sign-in**, **multi-child profile switching**, and **automatic cross-device backup** whenever the device is online.

## 1. Create a free Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard.
3. Copy and run the full contents of [`supabase/schema.sql`](../supabase/schema.sql).
   - This creates the five child-safe tables (`child_profiles`, `reading_progress`, `favorite_stories`, `points_awards`, `user_stories`) and enables strict **Row Level Security (RLS)** so each parent/teacher account can only read or write its own child profiles.

## 2. Configure authentication

1. In Supabase Dashboard → **Authentication → Providers**:
   - **Email** is enabled by default.
   - *(Optional)* Enable **Google** and add your Google OAuth Client ID / Secret if you want one-tap "Continue with Google".
2. In **Authentication → URL Configuration**:
   - Set **Site URL** to your production Vercel URL (e.g. `https://your-app.vercel.app`).
   - Add `http://localhost:5173` and your Vercel URL to **Redirect URLs**.

## 3. Add environment variables

Copy `.env.example` to `.env.local` (already git-ignored) and paste your project URL and publishable/anon key from **Project Settings → API**:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

For production on **Vercel**, add the same two variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) under **Project Settings → Environment Variables** and redeploy.

> Never commit `.env.local` or any service-role key to Git. Only the public `VITE_SUPABASE_ANON_KEY` (protected by Row Level Security) belongs in the frontend.
