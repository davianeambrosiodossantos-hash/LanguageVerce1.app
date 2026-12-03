/*
# Create Language Verce language library and admin controls

1. New Tables
- languages: the catalog of available languages shown to learners.
- languages.id: stable identifier for a language.
- languages.name: display name, unique.
- languages.code: stable short identifier, unique.
- languages.is_active: controls whether learners can choose the language; removing a language deactivates it without deleting its lessons.
- languages.sort_order: display order in the learner experience.
- lessons: PDF lessons connected to one language.
- lessons.id: stable lesson identifier.
- lessons.language_id: language that owns the lesson.
- lessons.title: lesson title shown in the admin panel and learner area.
- lessons.pdf_path: private Storage object path for the PDF.
- lessons.published: whether signed-in learners can see the lesson.
- lessons.created_by: authenticated admin who uploaded the lesson.
- lessons.created_at: upload timestamp.

2. Modified Tables
- profiles: existing fixed language checks are replaced with foreign keys to languages so newly added languages work in onboarding.
- storage.buckets: creates the private lesson-pdfs bucket, limited to PDF files up to 10 MB.
- storage.objects: adds access rules for the private lesson PDF bucket.

3. Security
- is_language_verce_admin recognizes only the authenticated account with email davianeambrosiodossantos1@gmail.com.
- Languages are readable publicly only when active; authenticated admins can also read inactive entries.
- Only the fixed admin account can create, update, or remove languages.
- Learners can read published lessons for active languages; only the admin can create, update, or delete lessons.
- Only the admin can upload, replace, or delete lesson PDFs. Authenticated learners may read PDFs that the app exposes from this private bucket.
- Row Level Security is enabled on both new tables, with separate policies for each CRUD operation.

4. Important Notes
- “Remove” is implemented as deactivation, keeping existing lessons intact and preventing accidental data loss.
- The database enforces the admin check; hiding the admin button in the browser is not the security boundary.
- PDF type and 10 MB size limits are enforced by Storage as well as hinted in the upload form.
*/

CREATE TABLE IF NOT EXISTS public.languages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  code text NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  language_id uuid NOT NULL REFERENCES public.languages(id) ON DELETE RESTRICT,
  title text NOT NULL,
  pdf_path text NOT NULL UNIQUE,
  published boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_native_language_check;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_learning_language_check;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_native_language_fkey') THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_native_language_fkey FOREIGN KEY (native_language) REFERENCES public.languages(name) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_learning_language_fkey') THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_learning_language_fkey FOREIGN KEY (learning_language) REFERENCES public.languages(name) ON DELETE RESTRICT;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.is_language_verce_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(coalesce(auth.jwt() ->> 'email', '')) = 'davianeambrosiodossantos1@gmail.com';
$$;

REVOKE EXECUTE ON FUNCTION public.is_language_verce_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_language_verce_admin() TO authenticated;

INSERT INTO public.languages (name, code, sort_order)
VALUES ('Português', 'pt', 1), ('English', 'en', 2), ('Français', 'fr', 3)
ON CONFLICT (code) DO UPDATE SET is_active = true;

GRANT SELECT ON public.languages TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.languages TO authenticated;
GRANT SELECT ON public.lessons TO authenticated;
GRANT INSERT (language_id, title, pdf_path, published), UPDATE, DELETE ON public.lessons TO authenticated;

DROP POLICY IF EXISTS "Anyone can view active languages" ON public.languages;
CREATE POLICY "Anyone can view active languages" ON public.languages FOR SELECT TO anon USING (is_active = true);

DROP POLICY IF EXISTS "Signed-in users can view active languages" ON public.languages;
CREATE POLICY "Signed-in users can view active languages" ON public.languages FOR SELECT TO authenticated USING (is_active = true OR public.is_language_verce_admin());

DROP POLICY IF EXISTS "Only the admin can add languages" ON public.languages;
CREATE POLICY "Only the admin can add languages" ON public.languages FOR INSERT TO authenticated WITH CHECK (public.is_language_verce_admin());

DROP POLICY IF EXISTS "Only the admin can update languages" ON public.languages;
CREATE POLICY "Only the admin can update languages" ON public.languages FOR UPDATE TO authenticated USING (public.is_language_verce_admin()) WITH CHECK (public.is_language_verce_admin());

DROP POLICY IF EXISTS "Only the admin can remove languages" ON public.languages;
CREATE POLICY "Only the admin can remove languages" ON public.languages FOR DELETE TO authenticated USING (public.is_language_verce_admin());

DROP POLICY IF EXISTS "Learners can view published lessons" ON public.lessons;
CREATE POLICY "Learners can view published lessons" ON public.lessons FOR SELECT TO authenticated USING (
  public.is_language_verce_admin()
  OR (published = true AND EXISTS (SELECT 1 FROM public.languages WHERE languages.id = lessons.language_id AND languages.is_active = true))
);

DROP POLICY IF EXISTS "Only the admin can add lessons" ON public.lessons;
CREATE POLICY "Only the admin can add lessons" ON public.lessons FOR INSERT TO authenticated WITH CHECK (public.is_language_verce_admin() AND created_by = auth.uid());

DROP POLICY IF EXISTS "Only the admin can update lessons" ON public.lessons;
CREATE POLICY "Only the admin can update lessons" ON public.lessons FOR UPDATE TO authenticated USING (public.is_language_verce_admin()) WITH CHECK (public.is_language_verce_admin() AND created_by = auth.uid());

DROP POLICY IF EXISTS "Only the admin can delete lessons" ON public.lessons;
CREATE POLICY "Only the admin can delete lessons" ON public.lessons FOR DELETE TO authenticated USING (public.is_language_verce_admin());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('lesson-pdfs', 'lesson-pdfs', false, 10485760, ARRAY['application/pdf']::text[])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 10485760, allowed_mime_types = ARRAY['application/pdf']::text[];

DROP POLICY IF EXISTS "Learners can read lesson PDFs" ON storage.objects;
CREATE POLICY "Learners can read lesson PDFs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'lesson-pdfs');

DROP POLICY IF EXISTS "Only the admin can upload lesson PDFs" ON storage.objects;
CREATE POLICY "Only the admin can upload lesson PDFs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'lesson-pdfs' AND public.is_language_verce_admin());

DROP POLICY IF EXISTS "Only the admin can replace lesson PDFs" ON storage.objects;
CREATE POLICY "Only the admin can replace lesson PDFs" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'lesson-pdfs' AND public.is_language_verce_admin()) WITH CHECK (bucket_id = 'lesson-pdfs' AND public.is_language_verce_admin());

DROP POLICY IF EXISTS "Only the admin can delete lesson PDFs" ON storage.objects;
CREATE POLICY "Only the admin can delete lesson PDFs" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'lesson-pdfs' AND public.is_language_verce_admin());
