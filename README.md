# PASSJAMB
**Prepare smarter. Pass with confidence.**

PASSJAMB is a Nigerian secondary-school exam-preparation platform for SS1–SS3 learners preparing for JAMB UTME, WAEC, NECO, GCE, Post-UTME and NABTEB.

## Current product preview
- Responsive landing page and Free/Premium plan presentation.
- Subject classroom directory for 13 subjects, with topic outlines, teacher-style explanations, worked-example guidance and a student question form.
- AI Teacher chat interface with subject selection, guided prompt starters and session-aware calls to a secure Supabase Edge Function.
- Passwordless email sign-in UI using six-digit email OTP. No password field or password-reset flow.
- Original multi-subject question bank, filters, timed CBT, question navigation, flagging, scoring and answer explanations.
- Browser-local question drafts and CBT demo history where backend persistence is not yet enabled.

## Question bank status
The existing bank contains original, newly written practice items across Mathematics, English Language, Biology, Chemistry, Physics, Economics, Government, Accounting, Literature in English, Geography, Civic Education, Agricultural Science and Further Mathematics.

**These are not official past questions.** Do not advertise them as official JAMB, WAEC, NECO, GCE, Post-UTME or NABTEB papers. To build a genuine past-question library, each paper/item needs verified provenance, permission or licensing where required, answer validation, syllabus mapping and editorial review.

## Run locally
Serve this folder with a local static web server. The front end does not require a compile step. The OTP module imports Supabase JS from esm.sh and requires a configured project.

## Backend status and separation
The repository includes:
- \`passjamb-config.js\`: safe browser configuration placeholders.
- \`auth-otp.js\`: Supabase passwordless email OTP client flow.
- \`supabase/migrations/20261228000000_classroom_foundation.sql\`: proposed teacher/student classroom schema with row-level security.
- \`supabase/functions/ai-teacher/index.ts\`: authenticated AI Teacher Edge Function.
- \`PASSJAMB_SETUP.md\`: setup steps and required secrets.

**Do not connect PASSJAMB to the existing Supabase project named \`supabase-copper-field\`.** Its database contains TechRise Academy data. Create a dedicated PASSJAMB Supabase project first, then configure the public project URL and publishable key in \`passjamb-config.js\`.

The classroom currently previews lessons and stores questions in the local browser only. It is not yet a shared teacher/student discussion service. Apply the migration to the dedicated PASSJAMB project before enabling shared teacher replies and announcements.

The AI Teacher screen is ready, but live answers require the Edge Function to be deployed and an \`OPENAI_API_KEY\` secret set on the server. Never put an AI provider key or Supabase service-role key in browser code.

## OTP email setup
After creating the dedicated Supabase project:
1. Add the PASSJAMB site URL to Auth URL Configuration.
2. Edit both **Magic link or OTP** and **Confirm sign up** templates to display \`{{ .Token }}\` as a six-digit code.
3. Configure reliable SMTP and test code delivery, expiry and rate limits.
4. Put only the project URL and publishable key in \`passjamb-config.js\`.

## AI Teacher setup
Deploy the Edge Function with JWT verification enabled. Set \`OPENAI_API_KEY\`, optional \`OPENAI_MODEL\`, and exact \`PASSJAMB_ALLOWED_ORIGIN\` secrets. Add per-user rate limiting, usage monitoring and abuse controls before a public launch.

## Before deployment
- Create a dedicated PASSJAMB Supabase project and configure Auth.
- Apply and test the classroom migration and RLS policies.
- Deploy and test the AI Teacher Edge Function.
- Expand the question bank substantially and verify all answers with subject reviewers.
- Add shared class discussion moderation, teacher role management and persistent student progress.
- Test OTP, session handling, CBT scoring, accessibility and mobile layouts.
- Confirm public Netlify visitor access and production deployment settings.

## Automated checks
GitHub Actions validates the question bank and runs JavaScript syntax checks on pushes and pull requests to \`main\`.
