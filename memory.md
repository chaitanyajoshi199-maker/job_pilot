# Memory — Phase 3: Find Jobs Page (Features 10 & 11)

Last updated: 2026-07-11 5:00 PM

## What was built

- **Adzuna Client Wrapper**: Created [lib/adzuna.ts](file:///c:/Users/chait/OneDrive/Desktop/job_pilot/lib/adzuna.ts) to interface with the Adzuna search API (added IT filtering and keyword-based country path mapping).
- **Job Discovery Agent**: Created [agent/adzuna.ts](file:///c:/Users/chait/OneDrive/Desktop/job_pilot/agent/adzuna.ts) containing the discovery run orchestrator. Retrieves the user's profile to extract matching context, scores all 10 jobs in a single batch Gemini 2.5 Flash API call, and handles database logging (`agent_logs`) and bulk insertions to the `jobs` table.
- **API Route Handler**: Created [find/route.ts](file:///c:/Users/chait/OneDrive/Desktop/job_pilot/app/api/agent/find/route.ts) for `POST /api/agent/find`. Protects the endpoint with user session verification and manages the transaction state (`agent_runs` logging).
- **Search Client UI**: Updated [FindJobsClient.tsx](file:///c:/Users/chait/OneDrive/Desktop/job_pilot/components/find-jobs/FindJobsClient.tsx) to query the latest completed run's jobs, toggle load spinner states, capture PostHog events (`job_search_started`, `job_found`), and render success/error banners.
- **SSR Safe Guards**: Integrated a client-side `mounted` state guard in [SearchControls.tsx](file:///c:/Users/chait/OneDrive/Desktop/job_pilot/components/find-jobs/SearchControls.tsx) to align button attributes during initial hydration.
- **Filters, Sorting, and Pagination (Feature 11)**: Linked Match Filter dropdown ("All Matches", "High Match" `>= 70`, "Low Match" `< 70`), Sort select dropdown ("Match Score", "Newest", "Oldest"), and text input filters dynamically to the loaded jobs. Configured pagination size `PAGE_SIZE` to 10 jobs per page on UI while fetching 30 jobs from the API to show rich multi-page results. Defaulted filters to "All Matches" and sorted by "Match Score" on mount and search completion.

## Decisions made

- **Single Batch Scoring**: Combined all 10 job description matching requests into a single Gemini batch prompt to optimize quota. Transitioned all modules to use stable `gemini-flash-latest` (1,500 RPD) instead of experimental `gemini-2.5-flash` (20 RPD) to resolve rate limiting permanently.
- **Latest Run Isolation**: Configured the frontend client to query the `agent_runs` table for the most recent completed run ID, displaying only those jobs to prevent mixing results from different queries.
- **SSR Mounted Hooks**: Resolved hydration mismatch warnings by delaying interactive state checking of attributes (like `disabled` state on button) until the client component mounts in the browser.
- **Client-Side Data Operations**: Used React `useMemo` hooks to compute local search filtering, score partitioning, page slicing, and sorting keys dynamically for instant responsiveness.

## Problems solved

- **Database Constraint Violations**: Fixed database insert failures caused by null company names (violating `NOT NULL` constraints on the `jobs` table) by using optional chaining and defensive fallbacks (e.g. `"Confidential"`, `"Unknown Location"`).
- **Route Authorization Failures**: Fixed `insforge.auth.getCurrentUser()` returning null by setting the API route signature to use `NextRequest` and adding `export const dynamic = "force-dynamic"` at the top of the file to force runtime cookie reading.
- **JSX Space Stripping**: Fixed spacing stripping (e.g. `"0strong"`) by wrapping text outputs in a single JavaScript template literal.
- **AI Quota 429 Failures**: Resolved daily rate-limiting errors (resulting in fallback `50` scoring for all jobs) by migrating all modules from the quota-restricted `gemini-2.5-flash` (20 RPD limit) to the stable `gemini-flash-latest` (1,500 RPD free tier limit).

## Current state

- Phase 3 (Find Jobs Page - Features 09, 10, and 11) is fully completed, type-checked (`npx tsc --noEmit` pass), and functionally verified. Users can run real searches, see loaders, view matches, and filter/sort/paginate live database records.

## Next session starts with

- Start **Phase 4: 12 Job Details Page — Full UI**.
- Build the complete job details page layout (`/find-jobs/[id]`) wiring real database data for all job info, match reasoning, requirements vs candidate profile comparisons, and action CTA links.

## Open questions

- None.
