/*
# Create Language Verce learner profiles

1. New Tables
- profiles: stores the private onboarding choices for each signed-in learner.
- id: the profile identifier and auth user identifier.
- display_name: the learner's preferred name shown by the app.
- native_language: one of Portuguese, English, or French.
- learning_language: the single language selected to learn.
- created_at: profile creation timestamp.
- updated_at: last profile update timestamp.

2. Modified Tables
- None. The built-in auth.users table remains the source of truth for email and password credentials.

3. Security
- Row Level Security is enabled on profiles.
- Signed-in users can select, insert, update, and delete only their own profile.
- Access is granted only to the authenticated role.

4. Important Notes
- The profile id references auth.users and is removed automatically when the account is removed.
- The app validates the three available language choices before writing onboarding data.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  native_language text NOT NULL CHECK (native_language IN ('Português', 'English', 'Français')),
  learning_language text NOT NULL CHECK (learning_language IN ('Português', 'English', 'Français')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can create their own profile" ON public.profiles;
CREATE POLICY "Users can create their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can delete their own profile" ON public.profiles;
CREATE POLICY "Users can delete their own profile"
ON public.profiles FOR DELETE
TO authenticated
USING (auth.uid() = id);
