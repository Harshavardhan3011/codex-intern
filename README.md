# CodeXa Intern

The intern workspace for CodeXa Agency’s remote internship program.

## Local preview

Requires Node.js 20 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The preview uses a fictional Full Stack Engineering intern to demonstrate the dashboard, internship profile, roadmap, class schedule, attendance history, assignment list, projects, and announcements. The sidebar also links out to the CodeXa IDE.

```sh
npm run typecheck
npm run build
npm test
```

The access test starts the production build against a local Supabase fixture.

## Centralized sign-in and enrollment

Copy `.env.example` to `.env.local` for local live-mode testing, or set those variables in the intern portal’s hosting environment. Use the URL and keys from the same Supabase project as the CodeXa application portal. Keep `CODEXA_SUPABASE_SECRET_KEY` server-side.

In live mode, interns sign in with their existing CodeXa email and password at `/login`. Accounts with a verified authenticator app must complete the second-factor challenge. The portal checks the verified Supabase user ID against an enabled `codexa_applicant_accounts` link, an accepted offer, and an activated `codexa_intern_access` row in the existing admissions schema. A populated `portal_user_id` must also match the verified user ID. A disabled account link or withdrawn activation blocks subsequent requests. If an account has more than one eligible enrollment, access requires support to resolve the ambiguity.

The live Overview and My Internship views show the existing intern ID, name, assigned domain, batch, dates, and mentor. The portal does read-only enrollment queries and requires the admissions schema’s existing server-role grants. Set `CODEXA_INTERN_MODE=disabled` to pause portal access. An unset production mode also disables access.

Preview data is available only in development mode. Live classes, attendance, assignments, projects, announcements, Google sign-in, and a cross-portal session handoff still require integration with their central services.
