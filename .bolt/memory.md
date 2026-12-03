# Project memory

## Product intent & audience

- **Language Verce** — language learning app; onboarding complete, dashboard and lessons now implemented.
- Flow: Davi (study guide with custom avatar) welcomes user → collects name, spoken language, target language (single choice) → Supabase email/password registration → dashboard with progress, next activity, Davi chat, and "Aulas" tab.
- Dashboard tabs: Aulas (PDF lessons filtered by the student's target language), Davi chat, plus admin panel for authorized account.
- Admin panel: restricted to **vivianeambrosio72@gmail.com**; first access requires defining a password (with confirmation), subsequent accesses require that same password. Stored securely in DB via secure set/verify functions.
- Admin capabilities: add/remove languages; add lessons per language via PDF upload with lesson name and language selection.
- Lesson flow with Davi: when student opens a lesson, Davi "reads the content" for a few seconds (reading animation), then the lesson is released to the student (PDF viewable + downloadable in-app).
- Only available languages: Portuguese, English, French (admin can change).
- Slogan: "Viva o idioma, não apenas estude". Primary audience: Portuguese-speaking learners.

## Brand personality & voice

- Davi: friendly, welcoming guide persona; conversational and encouraging.
- UX copy in Portuguese.

## Visual design & UX direction

- Guided step-based onboarding; sidebar-menu dashboard responsive for mobile and desktop.
- Lessons shown as cards (name + date) with "Estudar com a Davi" CTA; Davi reading state has a dedicated animation before lesson unlock.
- Password screens styled consistently with existing app CSS.
- Stack conventions: Vite + React, Tailwind, lucide-react icons, `@/` path alias (per `.bolt/prompt`).

## Decisions, constraints & rationale

- Registration mandatory before dashboard access; admin panel gated by both email allowlist and password.
- Admin password persisted in a dedicated DB table with secure functions; never exposed to client.
- PDFs stored in a Supabase storage bucket; lessons keyed by language so students only see their target language's lessons.
- Auth/profile persistence via Supabase; profile stores name and language choices.
- Avoid installing extra UI/icon packages unless necessary (per `.bolt/prompt`).

## Open questions & assumptions

- Davi chat behavior (scripted vs. backend-driven) still unresolved.
- Whether Davi's pre-lesson "reading" should later analyze actual PDF content vs. simulated delay — currently simulated with animation.
- Password recovery/reset flow for admin not defined.
- Assumed Supabase auth (email/password only, no social login) remains acceptable.
- Davi avatar image exists in the project and is used for her representation.