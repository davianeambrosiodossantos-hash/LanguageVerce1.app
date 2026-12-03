/*
# Davi chat, topic quizzes and spaced-repetition progress

1. Plain-English explanation
- Each user now has their own chat history with Davi, stored per account. A brand-new account starts with an empty chat and zero progress — nothing is shared between users.
- Davi teaches topics (greetings, numbers, family, food, daily verbs) and generates quizzes about them.
- After each quiz the user rates it: "difícil", "no ponto" or "fácil".
  - Hard topics come back in almost every quiz until the user rates them "no ponto" or "fácil".
  - "No ponto" topics come back every few quizzes. "Easy" topics come back rarely.
- Quiz results are saved so the dashboard can show real, honest numbers that start at zero for new users.

2. New Tables
- `chat_messages`: one row per chat bubble.
  - `user_id` (uuid, defaults to the signed-in user), `sender` ('davi' or 'user'), `content` (text), `created_at`.
- `topic_progress`: spaced-repetition state per user per topic.
  - `user_id` + `topic_id` form the primary key.
  - `difficulty` ('hard' | 'ok' | 'easy') is the last rating the user gave.
  - `quizzes_until_due`: countdown — the topic becomes a candidate for the next quiz when this reaches 0.
  - `times_studied`, `last_studied_at`.
- `quiz_results`: one row per finished quiz (score + total) used for dashboard statistics.

3. Security
- RLS is enabled on all three tables. All policies are scoped to the row owner via `auth.uid()`, so users can only ever see and write their own chat, progress and results.
- `user_id` defaults to `auth.uid()`, so inserts that omit it still pass the owner check.
- Grants match the verbs used: SELECT/INSERT on chat_messages and quiz_results; SELECT/INSERT/UPDATE on topic_progress. No anon access — everything requires sign-in.

4. Important Notes
- Re-running this migration is safe (idempotent CREATE TABLE IF NOT EXISTS and DROP POLICY IF EXISTS).
- No existing tables were modified.
*/

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('davi', 'user')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.topic_progress (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id text NOT NULL,
  difficulty text NOT NULL DEFAULT 'ok' CHECK (difficulty IN ('hard', 'ok', 'easy')),
  quizzes_until_due integer NOT NULL DEFAULT 1,
  times_studied integer NOT NULL DEFAULT 0,
  last_studied_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE IF NOT EXISTS public.quiz_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id text NOT NULL,
  correct_count integer NOT NULL,
  total_count integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topic_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.chat_messages TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.topic_progress TO authenticated;
GRANT SELECT, INSERT ON public.quiz_results TO authenticated;

DROP POLICY IF EXISTS "Users can view own chat" ON public.chat_messages;
CREATE POLICY "Users can view own chat" ON public.chat_messages FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add own chat messages" ON public.chat_messages;
CREATE POLICY "Users can add own chat messages" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own topic progress" ON public.topic_progress;
CREATE POLICY "Users can view own topic progress" ON public.topic_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own topic progress" ON public.topic_progress;
CREATE POLICY "Users can create own topic progress" ON public.topic_progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own topic progress" ON public.topic_progress;
CREATE POLICY "Users can update own topic progress" ON public.topic_progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own quiz results" ON public.quiz_results;
CREATE POLICY "Users can view own quiz results" ON public.quiz_results FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add own quiz results" ON public.quiz_results;
CREATE POLICY "Users can add own quiz results" ON public.quiz_results FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
