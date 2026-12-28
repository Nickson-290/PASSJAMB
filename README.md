# PASSJAMB

**Prepare smarter. Pass with confidence.**

A responsive front-end prototype for a Nigerian exam-preparation platform supporting SS1–SS3 learners preparing for JAMB UTME, WAEC, NECO, GCE, Post-UTME and NABTEB.

## Run locally
Open `index.html` in a browser. No build step is required for this prototype.

## Included in this first build
- Responsive PASSJAMB landing page and brand system
- Feature, exam pathway and Free/Premium sections
- Signup/login interface (demo only; no credentials are transmitted)
- Sample student dashboard
- Subject/topic browser and sample lesson view
- Interactive practice and CBT question flow with scoring and explanations
- AI Tutor placeholder with honest demo-mode messaging

## Important prototype limitations
- No real authentication, database, AI model, payment processing or official past-question database is connected.
- Student profile form is front-end only and does not save personal details.
- Sample questions are original interface-demo content, not official WAEC/JAMB/NECO questions.
- Premium prices are intentionally not invented.

## Production roadmap
1. Connect Supabase Auth and PostgreSQL with row-level security.
2. Add class/exam onboarding and a verified curriculum/content model.
3. Import only licensed or otherwise authorized past-question content.
4. Build server-side AI Tutor integration; keep provider keys in server environment variables.
5. Add payment provider after pricing and legal/business requirements are confirmed.
6. Add automated unit, accessibility, browser and security tests.
7. Configure Netlify build/deploy and environment variables.

## Deployment
This is a static prototype. Publish the folder to a GitHub repository and connect that repository to the existing Netlify site. Do not configure production authentication or payments until the backend is implemented and tested.
