# PostHog post-wizard report

The wizard has completed a deep integration of PostHog into JobPilot. The following files were created or modified to add analytics, user identification, and error tracking:

- **`instrumentation-client.ts`** (new) — initializes posthog-js at startup via Next.js 15.3+ instrumentation. Uses a reverse proxy host (`/ingest`) and enables exception autocapture.
- **`next.config.ts`** (modified) — adds `/ingest/*` reverse proxy rewrites so PostHog requests route through your domain, avoiding ad blockers. Also enables `skipTrailingSlashRedirect`.
- **`lib/posthog-server.ts`** (new) — singleton posthog-node client for server-side event capture in API routes and Server Actions.
- **`app/(auth)/login/page.tsx`** (modified) — captures `login_initiated` (with `provider` property) when a user clicks Google or GitHub, and `login_failed` if the server action returns an error.
- **`app/(auth)/callback/route.ts`** (modified) — captures `oauth_login_completed` on successful OAuth exchange, `oauth_login_failed` on error, and forwards unexpected errors to PostHog exception tracking.
- **`actions/auth.ts`** (modified) — captures `user_signed_out` server-side on logout.
- **`app/dashboard/page.tsx`** (modified) — captures `dashboard_viewed` and calls `posthog.identify()` with the authenticated user's ID and email on every dashboard load.

## Events tracked

| Event | Description | File |
|---|---|---|
| `login_initiated` | User clicks a sign-in button (Google or GitHub) to begin the OAuth flow. | `app/(auth)/login/page.tsx` |
| `login_failed` | OAuth login attempt failed due to an error returned from the server action. | `app/(auth)/login/page.tsx` |
| `oauth_login_completed` | OAuth code exchange succeeded and user is redirected to the dashboard. | `app/(auth)/callback/route.ts` |
| `oauth_login_failed` | OAuth code exchange failed and user is redirected back to the login page with an error. | `app/(auth)/callback/route.ts` |
| `user_signed_out` | User successfully signs out from the application. | `actions/auth.ts` |
| `dashboard_viewed` | Authenticated user views the dashboard page — top of the post-signup conversion funnel. | `app/dashboard/page.tsx` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- [Analytics basics (wizard) — Dashboard](https://us.posthog.com/project/493306/dashboard/1809683)
- [Login attempts over time](https://us.posthog.com/project/493306/insights/8uWfuzg8)
- [Login failures](https://us.posthog.com/project/493306/insights/gDAnsiZv)
- [Login attempts by provider](https://us.posthog.com/project/493306/insights/BLMIfPka)
- [Sign-in to Dashboard conversion funnel](https://us.posthog.com/project/493306/insights/WeY7clf3)
- [User sign-outs over time](https://us.posthog.com/project/493306/insights/3wcw9kIm)

## Verify before merging

- [ ] Run a full production build (`npm run build`) and fix any lint or type errors introduced by the generated code.
- [ ] Run the test suite — call sites that were rewritten or instrumented may need updated mocks or fixtures.
- [ ] Add `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` to `.env.example` and any onboarding/bootstrap scripts so collaborators know what to set.
- [ ] Wire source-map upload (`posthog-cli sourcemap` or your bundler's upload step) into CI so production stack traces de-minify in PostHog Error Tracking.
- [ ] Confirm the returning-visitor path also calls `identify` — currently `identify` only runs on `dashboard_viewed`. If users access other pages without going to the dashboard first, those sessions will be anonymous. Add `identify` to other authenticated pages as they are built.

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.
