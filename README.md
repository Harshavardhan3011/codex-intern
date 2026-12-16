# CodeXa Intern

CodeXa Agency’s workspace for approved interns in its remote internship program. This repository contains the intern-facing Next.js app. The CodeXa application portal supplies the admissions and enrollment records, and the central admin portal is the intended home for staff workflows.

## Project status

The local preview runs with fictional data. The production build includes shared CodeXa email/password sign-in, authenticator verification, and read-only access to approved enrollment details. These paths passed local tests against a Supabase fixture. Hosted activation and testing with the central CodeXa Supabase project are pending.

- [Implemented work](#implemented-work)
- [Pending work](#pending-work)
- [Run locally](#run-locally)
- [Configure live mode](#configure-live-mode)
- [Verification and launch checks](#verification-and-launch-checks)
- [Code map](#code-map)

## Implemented work

| Area | Current behavior |
| --- | --- |
| Intern workspace | Responsive black-and-crimson layout with CodeXa branding, keyboard navigation, a skip link, and an intern sidebar. |
| Local dashboard | Fictional Full Stack Engineering intern with progress, attendance, assignments, projects, upcoming classes, and announcements. |
| Local module views | My Internship, Learning Roadmap, Live Classes, Attendance, Assignments, Projects, and Announcements. These are read-only examples. |
| Existing CodeXa accounts | `/login` accepts the email and password for an existing account in the shared Supabase Auth project. Accounts with a verified authenticator app must complete a code challenge. The portal refreshes and signs out its session. |
| Enrollment access | The server verifies the Supabase user and checks that the linked applicant account is enabled, the offer is accepted, and the enrollment is activated. A populated portal user ID must match the verified user. Ambiguous enrollments are blocked. |
| Live Overview and My Internship | Both views display the official intern ID, name, assigned domain, batch, dates, and mentor from the existing enrollment and admissions records. |
| CodeXa IDE | The local preview links to the CodeXa IDE website. |
| Portal pause | `CODEXA_INTERN_MODE=disabled` pauses portal access. Production defaults to disabled when the mode is unset. |

The domain catalog recognizes all five program tracks. The sample dashboard uses FSE, and the live profile presents the domain assigned in the intern’s batch.

| Code | Track |
| --- | --- |
| FSE | AI-Powered Full Stack Engineering |
| AIA | Agentic AI & Intelligent Automation |
| CSE | Cyber Defence & Security Engineering |
| DIA | Data Intelligence & Analytics |
| CDE | Cloud & DevOps Engineering |

## Pending work

### Production and central services

| Area | Remaining work |
| --- | --- |
| Hosted verification | Configure the intern deployment with the central Supabase project. Validate the existing grants and enrollment mappings, then test with approved and restricted staging accounts. |
| Central login experience | Integrate the main CodeXa site’s session handoff, Google/Firebase sign-in if supplied by the central identity service, assigned usernames, and account recovery. Confirm supported MFA methods and connect security history, device and session management, and session revocation controls. |
| Central administration | Connect the existing admin portal for intern enrollment, activation and suspension, publishing, approvals, audit history, and leadership or mentor permissions. |
| Open and close controls | Enforce global, domain, batch, and individual availability on the server. Cover scheduled windows, emergency pauses, extensions, and direct URL and API access. |
| Existing records | Confirm approved cohorts map to the same central account IDs, intern IDs, domains, and batches. Reconcile existing payments, offer letters, and other official documents against their source records before launch. |

### Intern modules

| Module | Remaining work |
| --- | --- |
| Dashboard and internship profile | Live progress, attendance totals, upcoming deadlines, next class, performance and certificate eligibility. Add learning objectives, policies, and completion requirements to the live internship view. |
| Roadmap and study materials | Domain and batch-specific curriculum, prerequisites, progress tracking, locked modules, mentor feedback, and approved study resources with search and filters. |
| Live Classes and Attendance | Published schedules, authorized meeting links, scheduled or manual check-in windows, server-side enforcement, duplicate check-in prevention, attendance history, correction requests, and eligibility. |
| Assignments and exams | Assignment workflows for drafts, files and links, deadlines, review, grades, and resubmission. Add timed exams, attempts, question delivery, autosave, recovery, and published results. |
| Projects and tasks | Project proposals and approvals, milestones, team and task workflows, GitHub and deployment links, mentor review, and final submissions. |
| IDE and AI Tools | Shared IDE account or workspace access, AI grants and usage limits, access requests, and revocation. Keep provider credentials server-side. |
| Performance, results, and recognition | Configure weights and completion thresholds, publish scorecards and feedback, and implement optional leaderboards and approved achievements. |
| Calendar, mentorship, and community | Unified calendar, mentorship requests, technical posts, comments, reactions, bookmarks, and moderation. |
| Announcements and notifications | Central publishing and audience targeting, acknowledgements, and in-app, email, browser, and mobile notifications as applicable. |
| Payments and benefits | Read verified fees, payments and receipts from the existing system. Support waivers, applicable refunds, and benefit entitlements. |
| Documents, ID cards, and certificates | Authorized downloads and verification, physical ID delivery status, completion checks, reviewer and leadership approvals, and certificate issuance and revocation. |
| Profile, settings, and support | Verified profile fields, editable preferences, privacy and account settings, and support tickets with attachments and official responses. |
| Release readiness | Finish the collapsible sidebar and accessibility checks for the expanded workspace, test mobile and desktop layouts, and validate production cache, file access, monitoring, and recovery behavior. |

The project brief excludes class recordings, leave management, private messaging, and a separate intern-site admin panel. Support tickets, structured mentorship, community posts, and official announcements are part of the planned scope.

## Run locally

Requires Node.js 20 or later and npm. Run these commands from the `codex-intern` repository.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). With the mode unset, development loads the sample dashboard without Supabase credentials. If the machine has a live configuration, set `CODEXA_INTERN_MODE=preview` for a local development preview.

## Configure live mode

Use [`.env.example`](.env.example) as a template for an untracked `.env.local` file or for the deployment’s environment settings.

| Variable | Value |
| --- | --- |
| `CODEXA_INTERN_MODE` | `live` for central sign-in and enrollment, `preview` for local development, or `disabled` to pause access. |
| `CODEXA_SUPABASE_URL` | Base URL of the same Supabase project used by the CodeXa application portal. |
| `CODEXA_SUPABASE_PUBLISHABLE_KEY` | Publishable key for that project’s Auth service. |
| `CODEXA_SUPABASE_SECRET_KEY` | Server-only key for the existing admissions tables. Keep it in the hosting environment or local secret configuration. |

### How access is decided

1. Supabase Auth verifies the signed-in account. The portal requires a confirmed email and checks authenticator verification when the account has an enrolled factor.
2. The server reads `codexa_intern_access` with its linked application, applicant account, offer, and admission batch. The applicant account must belong to the verified Supabase user and be enabled. The application must be selected or complete and the offer must be accepted.
3. The activation timestamp must have passed. The offer and enrollment must agree on the intern ID. If the enrollment has a portal user ID, it must match the verified identity.
4. Exactly one eligible enrollment must match. The server uses it to build the profile. Disabling the account link or withdrawing activation blocks subsequent profile requests.

This app reads from the existing admissions schema. Account linking and enrollment activation are owned by the central workflow. Live mode currently serves Overview and My Internship after the access check.

## Verification and launch checks

```sh
npm run typecheck
npm run build
npm test
```

| Check | Status |
| --- | --- |
| TypeScript and production build | Passed locally. |
| Local preview | Dashboard loaded in the Codex side panel. Preview route and mobile navigation checks passed for the starter. |
| Authentication and enrollment | The built app passed fixture tests for sign-in, MFA, sign-out, profile rendering, direct-route protection, and blocked access for missing, inactive, ambiguous, mismatched, disabled, or declined enrollment records. |
| Existing schema permissions | A local database loaded from the application portal’s migrations allowed the server role to read enrollment joins and denied direct enrollment-table access to regular authenticated clients. |
| Hosted Supabase and production domain | Pending access to the central project and deployment configuration. |

Before enabling hosted access, test a verified active intern, an inactive intern, and a disabled account against staging data. Confirm that each approved account sees its own official ID and assigned batch, required MFA works, and sign-out and revoked access block subsequent requests. Check the live routes on the configured HTTPS domain and confirm private responses are served with `Cache-Control: private, no-store`.

## Code map

| Path | Responsibility |
| --- | --- |
| [`app/[[...page]]/page.tsx`](app/%5B%5B...page%5D%5D/page.tsx) | Dashboard, internship profile, preview module views, and live route checks. |
| [`app/login/`](app/login/) | Existing-account sign-in, authenticator verification, and sign-out. |
| [`lib/session.ts`](lib/session.ts) and [`middleware.ts`](middleware.ts) | Server-side user verification, session cookies, and refresh. |
| [`lib/enrollment.ts`](lib/enrollment.ts) | Read-only enrollment lookup and verification against the admissions records. |
| [`lib/preview.ts`](lib/preview.ts) and [`lib/domains.json`](lib/domains.json) | Fictional preview records and domain catalog. |
| [`tests/access.test.mjs`](tests/access.test.mjs) | Production-build access tests against a local Supabase fixture. |
