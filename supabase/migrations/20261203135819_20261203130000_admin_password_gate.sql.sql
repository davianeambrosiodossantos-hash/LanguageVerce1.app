/*
# Admin panel password gate and corrected admin email

1. Plain-English explanation
- The admin panel (visible only to the admin e-mail account) now requires a password.
- The first time the admin opens the panel, the app asks to DEFINE a password.
- Every later visit asks for that same password before showing the panel.
- The admin e-mail recognized by the database is corrected to vivianeambrosio72@gmail.com.

2. New Tables
- `admin_access`: single-row table that stores the admin panel password.
  - `id` (integer, always 1, enforced by a check constraint).
  - `password_hash` (text, nullable): SHA-256 hex hash of the password. NULL means no password has been defined yet, which triggers the "define your password" step.
  - `updated_at` (timestamp): when the password was last changed.

3. New Functions (all SECURITY DEFINER, restricted to authenticated)
- `admin_password_is_set()`: returns true when a password has already been defined. The app uses this to decide between the "define password" and "enter password" screens.
- `verify_admin_password(candidate_hash text)`: returns true when the provided SHA-256 hash matches the stored one.
- `set_admin_password(new_hash text)`: stores a new password hash. Only callable by the admin e-mail account, so nobody else can claim the panel on first use.

4. Modified Tables
- None. The `is_language_verce_admin()` function is recreated to recognize vivianeambrosio72@gmail.com instead of the previous address.

5. Security
- RLS is enabled on `admin_access` with no policies, so no client can read or write the password hash directly; access happens only through the three functions above.
- EXECUTE on the three functions is revoked from PUBLIC and anon, and granted only to authenticated.
- Only the admin e-mail can set or change the password; verification requires an authenticated session.
- Storing only a SHA-256 hash means the real password never reaches the database.

6. Important Notes
- The admin account itself must exist in Supabase Auth (created by signing up with vivianeambrosio72@gmail.com in the app).
- Re-running this migration is safe: the table and rows are created conditionally and functions are replaced.
*/

CREATE TABLE IF NOT EXISTS public.admin_access (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  password_hash text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.admin_access (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.admin_access ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.admin_password_is_set()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT password_hash IS NOT NULL FROM public.admin_access WHERE id = 1;
$$;

CREATE OR REPLACE FUNCTION public.verify_admin_password(candidate_hash text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_access
    WHERE id = 1 AND password_hash IS NOT NULL AND password_hash = candidate_hash
  );
$$;

CREATE OR REPLACE FUNCTION public.set_admin_password(new_hash text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.admin_access
  SET password_hash = new_hash, updated_at = now()
  WHERE id = 1 AND public.is_language_verce_admin();
$$;

CREATE OR REPLACE FUNCTION public.is_language_verce_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(coalesce(auth.jwt() ->> 'email', '')) = 'vivianeambrosio72@gmail.com';
$$;

REVOKE EXECUTE ON FUNCTION public.admin_password_is_set() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.verify_admin_password(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_admin_password(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_language_verce_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_password_is_set() TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_admin_password(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_admin_password(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_language_verce_admin() TO authenticated;
