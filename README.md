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
```

## Integration status

The production build serves an access-status page. Dashboard data and routes are available in Next.js development mode, which is intended for local use.

Before enabling production intern access, connect the centralized sign-in handoff and existing Supabase data using the approved account and enrollment mappings. Validate active intern status and centralized global, domain, batch, and account controls on the server before returning intern data or accepting actions. Confirm the existing schema and admin API contract before adding migrations. This starter has no database migrations and uses no live records.

Preview records are read-only. Attendance check-ins, assignment submissions, exams, approved meeting access, and the remaining portal modules require the central integrations.
