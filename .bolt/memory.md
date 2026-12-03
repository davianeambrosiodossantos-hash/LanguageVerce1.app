# Project memory

## Product intent & audience

- **Language Verce** — language learning app; current focus is onboarding.
- Flow: Davi (interactive study guide, has a custom avatar image) welcomes the user → asks name, spoken language, and target language (single choice) → registration (email + password) via Supabase → dashboard with progress, next activity, and a Davi chat area.
- Only available languages: Portuguese, English, French.
- Slogan: "Viva o idioma, não apenas estude" (live the language, don't just study it).
- Primary audience appears to be Portuguese-speaking learners.

## Brand personality & voice

- Davi is a friendly, welcoming guide persona; conversational and encouraging tone.
- UX copy in Portuguese.

## Visual design & UX direction

- Guided, step-based onboarding flow rather than a single form.
- Dashboard adapts responsively for mobile and desktop.
- Stack conventions: Vite + React, Tailwind, lucide-react icons, `@/` path alias (per `.bolt/prompt`).

## Decisions, constraints & rationale

- Registration is mandatory before dashboard/chat access — enforced sequentially in the flow.
- Language preference: user picks exactly one target language (single-select).
- Auth/profile persistence uses Supabase; per-user profile stores name and language choices.
- Avoid installing extra UI/icon packages unless necessary (per `.bolt/prompt`).

## Open questions & assumptions

- Dashboard content beyond progress/next activity/chat is not yet defined.
- Learning content and Davi chat behavior (scripted vs. backend-driven) are unresolved.
- Assumed Supabase auth (email/password) is acceptable; no social login requested.
- Avatar image for Davi exists in the project and is used for her representation.