# PASSJAMB
**Prepare smarter. Pass with confidence.**

A responsive static front-end prototype for a Nigerian exam-preparation platform serving SS1–SS3 learners preparing for JAMB UTME, WAEC, NECO, GCE, Post-UTME and NABTEB.

## Run locally
Open `index.html` in a browser, or serve this folder with any static web server. No build step is required.

## Current prototype features
- Responsive landing page, brand system, exam pathways and Free/Premium plan comparison.
- Demo signup/login screens with explicit no-backend messaging.
- Sample dashboard and subject/topic browsing.
- Original multi-subject question bank in `questions.js`.
- Exam, subject and difficulty filters for practice.
- Timed CBT simulation with question palette, answer selection, flag-for-review, previous/next navigation, submit confirmation, timer expiry and answer explanations.
- Demo score history stored in the browser's local storage only; no personal profile or credentials are saved.
- AI Tutor placeholder that does not pretend to be a live AI service.

## Question bank content status
The included question bank currently contains 70 original, newly written practice questions across Mathematics, English Language, Biology, Chemistry, Physics, Economics, Government, Accounting, Literature in English, Geography, Civic Education, Agricultural Science and Further Mathematics. Questions are tagged with relevant exam pathways, subject, topic, class level and difficulty.

**These are not official past questions and must not be advertised as official JAMB, WAEC, NECO, GCE, Post-UTME or NABTEB papers.** Some exam/subject combinations have limited sample coverage. A production library needs a substantially larger set, subject-expert review, syllabus mapping, answer verification, and licensed or otherwise authorised source material where past questions are used.

## Not yet production-connected
- Authentication, student accounts and cloud database are not connected.
- AI Tutor is a placeholder; no AI provider is connected.
- No payment processor or live subscription entitlement is configured.
- No official past-question archive is included.
- Progress is browser-local demo data and does not sync across devices.

## Pre-production checklist
1. Connect Supabase Auth and Postgres; enforce row-level security and server-side validation.
2. Create a proper question schema with syllabus/topic mapping, editorial review status, provenance/licence, versioning and moderation.
3. Expand and independently verify question coverage for each exam, subject and syllabus year.
4. Add automated tests for CBT timing, answer scoring, navigation, persistence and mobile accessibility.
5. Add server-side AI Tutor integration with secrets kept in server environment variables.
6. Confirm legal/business requirements, prices and payment provider before enabling subscriptions.
7. Configure Netlify public visitor access, connect the GitHub repository and verify the production deployment.

## Automated checks
A GitHub Actions workflow runs the question-bank data validation and JavaScript syntax checks on pushes and pull requests to `main`. The same question-bank check can be run locally with `node scripts/validate-question-bank.cjs`.

## Deployment
This is currently a static prototype. Netlify can host the front end, but it does not become a complete production exam platform until the backend, verified content and operational checks above are implemented.
