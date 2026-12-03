/*
# Add Davi lesson readiness timestamp

1. Modified Tables
- lessons.davi_ready_at: records when the lesson became available for Davi's study flow.

2. Security
- Existing Row Level Security policies remain unchanged.
- The column is filled by the database and is not writable through the learner-facing insert grant.

3. Important Notes
- New and existing lessons receive a timestamp so the admin panel can show whether the lesson is prepared before it is presented.
- No lesson content or stored PDF is removed by this change.
*/

ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS davi_ready_at timestamptz NOT NULL DEFAULT now();
