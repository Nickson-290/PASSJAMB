# PASSJAMB backend setup notes

## Important project separation
Do not connect PASSJAMB to the existing Supabase project named \`supabase-copper-field\`: its database contains TechRise Academy tables. PASSJAMB needs a dedicated Supabase project to keep student accounts, questions, classroom posts and AI usage separate.

## Passwordless email OTP
The front end uses Supabase Auth \`signInWithOtp\` and \`verifyOtp({ email, token, type: "email" })\`. It does not ask for or store passwords.

After a dedicated project is created:
1. Set \`supabaseUrl\` and \`supabasePublishableKey\` in \`passjamb-config.js\`. Use the project's publishable key only; never use the service-role or secret key in browser code.
2. In Authentication → URL Configuration, add the deployed PASSJAMB site URL to Site URL and Redirect URLs.
3. In Authentication → Email Templates, edit both **Magic link or OTP** and **Confirm sign up** templates to include \`{{ .Token }}\`, so users receive a six-digit code rather than a magic link.
4. Configure custom SMTP for reliable delivery before public launch. Verify email delivery and OTP rate limits.

## AI Teacher
Deploy \`supabase/functions/ai-teacher/index.ts\` to the dedicated project with JWT verification enabled. Set these Edge Function secrets:
- \`OPENAI_API_KEY\` — server-side only; never place it in passjamb-config.js.
- \`OPENAI_MODEL\` — optional; defaults to \`gpt-4.1-mini\`.
- \`PASSJAMB_ALLOWED_ORIGIN\` — exact deployed PASSJAMB origin, e.g. \`https://your-site.netlify.app\`.

The function verifies the user's Supabase session and validates request size before calling the model provider. Add per-user rate limiting and usage monitoring before a large public launch.

## Classroom interaction
The classroom UI currently saves student questions in local browser storage only. It is a functional preview, not yet a shared classroom. A dedicated database is needed for teacher accounts, student questions, replies, moderation, announcements and durable progress. Do not expose student email addresses or personal details in public discussions.

## Question bank
The current bank is original practice content. Do not label it official JAMB/WAEC/NECO past questions unless each item has verified provenance and permission for use. Expand and subject-review the bank before advertising full past-paper coverage.

## Before public deployment
- Create and configure the dedicated Supabase project.
- Apply reviewed classroom database schema and RLS policies.
- Configure email templates and SMTP; test code delivery and verification.
- Deploy and test the AI Edge Function with a server-side API key.
- Test mobile layouts, class question flows, auth, question scoring and error states.
- Confirm all public URLs and Netlify access settings.
