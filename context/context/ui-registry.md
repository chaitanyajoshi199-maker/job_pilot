# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Button
- **File:** `components/ui/button.tsx`
- **Variants:** `default` (accent background), `secondary` (surface background with border), `ghost` (transparent), `link`
- **Sizes:** `default`, `sm`, `lg`, `icon`
- **Classes:** `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50`

### Navbar
- **File:** `components/layout/Navbar.tsx`
- **Classes:** `h-[64px] w-full bg-surface px-6 flex items-center justify-between border-b border-border`

### Footer
- **File:** `components/layout/Footer.tsx`
- **Classes:** `w-full border-t border-border bg-surface px-6 py-8`

### Hero Section
- **File:** `components/homepage/Hero.tsx`
- **Classes:** `relative w-full overflow-hidden bg-background pt-24 pb-16 flex flex-col items-center text-center px-4`

### Features Section
- **File:** `components/homepage/Features.tsx`
- **Classes:** `w-full max-w-[1440px] mx-auto px-8 py-24 flex flex-col gap-32`

### Testimonial Section
- **File:** `components/homepage/Testimonial.tsx`
- **Classes:** `w-full max-w-[1440px] mx-auto px-8 py-24 flex flex-col items-center text-center gap-10`

### Bottom CTA Section
- **File:** `components/homepage/BottomCTA.tsx`
- **Classes:** `relative w-full overflow-hidden bg-background py-32 flex flex-col items-center text-center px-4 border-t border-border`

### Login Page

File: `app/(auth)/login/page.tsx`
Last updated: 2026-07-06

| Property         | Class                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Background       | `bg-background` (page), `bg-surface` (card)                                                      |
| Border           | `border border-border`                                                                           |
| Border radius    | `rounded-2xl`                                                                                    |
| Text — primary   | `text-text-primary`                                                                              |
| Text — secondary | `text-text-secondary`                                                                            |
| Spacing          | `p-8` (card padding), `gap-6` (vertical gap), `gap-3` (buttons gap)                              |
| Hover state      | `hover:bg-surface-secondary` (Google button), `hover:bg-text-primary/95` (GitHub button)         |
| Shadow           | `shadow-md` (card), `shadow-sm` (logo)                                                           |
| Accent usage     | `bg-gradient-to-tr from-accent to-accent-dark` (logo)                                            |

**Pattern notes:**
The login page layout centers a high-fidelity glassmorphic/sleek card (`max-w-[400px] w-full`) in the viewport. It strictly uses system theme tokens (such as `border-border`, `bg-surface`, and text color variants) and applies custom inline SVGs for Google & GitHub logos.

### CompletionIndicator

File: `components/profile/CompletionIndicator.tsx`
Last updated: 2026-07-08

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` (card), `bg-error/10` (warning icon & tags) |
| Border           | `border border-border` |
| Border radius    | `rounded-2xl` (card), `rounded-full` (icon container), `rounded-sm` (tags) |
| Text — primary   | `text-text-primary` |
| Text — secondary | `text-text-secondary` |
| Spacing          | `p-6` (padding), `gap-4` (flex gap), `gap-2` (tags list gap) |
| Hover state      | none |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |
| Accent usage     | `stroke-error` (progress fill), `text-error` (warning context) |

**Pattern notes:**
Notice banner containing visual indicator elements for warning alerts, dynamic field tags list, and SVG-based circular progress ring to convey profile status.

### ResumeSection

File: `components/profile/ResumeSection.tsx`
Last updated: 2026-07-10

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` (card), `bg-surface-secondary` (dropzone), `bg-accent-light` (upload icon circle), `bg-success-lightest` (success alert), `bg-accent-muted` (active resume wrapper), `bg-accent` (download button) |
| Border           | `border border-border` (card), `border-2 border-dashed` (dropzone), `border-accent/15` (active resume banner) |
| Border radius    | `rounded-2xl` (card), `rounded-xl` (dropzone), `rounded-full` (upload icon wrapper), `rounded-md` (alert message / button) |
| Text — primary   | `text-text-primary`, `text-white` (download button text) |
| Text — secondary | `text-text-secondary`, `text-text-muted` (subtext) |
| Spacing          | `p-6` (card padding), `p-8` (dropzone padding), `gap-6` (card internal gap), `gap-4` (dropzone & generate row gap), `gap-2` (buttons flex container gap) |
| Hover state      | `hover:bg-surface-tertiary/20` (dropzone hover), `hover:bg-accent/90` (generate button), `hover:bg-accent-dark` (download button hover), `hover:bg-accent-muted` (extract button hover) |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |
| Accent usage     | `bg-accent` / `text-accent-foreground` (generate button), `text-accent` (upload icon / extract button text), `bg-accent` (download button) |

**Pattern notes:**
File dropzone container for PDF resume uploads. Shows inline validation message states (success green / error red). Displays the active resume banner containing the PDF viewer link, a secondary-variant "Extract from Resume" action button, and a primary-accent "Download PDF" button side by side. Maps generating features cleanly inside a secondary flex container at the card footer.

### ProfileForm

File: `components/profile/ProfileForm.tsx`
Last updated: 2026-07-08

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` (card), `bg-surface-secondary` (dynamic lists & roles wrapper), `bg-accent-muted` (active tags) |
| Border           | `border border-border` (card & inputs), `border border-border-light` (tags box wrapper) |
| Border radius    | `rounded-2xl` (card), `rounded-xl` (role block), `rounded-md` (inputs & buttons), `rounded-full` (skills tags) |
| Text — primary   | `text-text-primary` |
| Text — secondary | `text-text-secondary`, `text-text-dark` (labels) |
| Spacing          | `p-6` (card padding), `p-4` (role block padding), `gap-8` (form sections gap), `gap-6` (section fields gap), `gap-4` (grid items gap) |
| Hover state      | `hover:text-accent-dark` (remove skill button) |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |
| Accent usage     | `bg-accent` (save button), `bg-accent-muted` / `text-accent` (skill tags) |

**Pattern notes:**
Large multi-section database profile editor. Leverages responsive grid layouts (`grid grid-cols-1 md:grid-cols-2 gap-4`), custom styled uppercase, bold labels (`text-xs font-semibold text-text-dark tracking-wider uppercase mb-1.5 block`), and interactive state management for array input items (skills/industries tags, work experience roles up to 3).

### FindJobsClient

File: `components/find-jobs/FindJobsClient.tsx`
Last updated: 2026-07-11

| Property         | Class                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Background       | `bg-background` (page container), `bg-surface` (nested sections), `bg-success-lightest` (success banner), `bg-error-lightest` (error banner) |
| Border           | `border border-border` (cards), `border border-success-light` (success banner), `border border-error-light` (error banner) |
| Border radius    | `rounded-2xl` (card containers), `rounded-md` (banners)                                            |
| Text — primary   | `text-text-primary`                                                                              |
| Text — secondary | `text-text-secondary`, `text-success-foreground` (success banner text), `text-error-foreground` (error banner text) |
| Spacing          | `p-6` (card padding), `gap-6` (vertical gap), `px-4 py-3` (banner internal padding)              |
| Hover state      | none                                                                                             |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)]`                         |
| Accent usage     | `text-success-alt` (success banner icon), `text-error` (error banner icon), `text-accent` (loading spinner) |

**Pattern notes:**
Main client controller for page filters and pagination. Binds SearchControls, JobFilters, JobsTable, and JobsPagination components together. Fetches live jobs from InsForge DB on mount, handles search API loading/searching triggers, fires PostHog events, and handles inline error/success messages.

### SearchControls

File: `components/find-jobs/SearchControls.tsx`
Last updated: 2026-07-11

| Property         | Class                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Background       | `bg-surface` (card)                                                                              |
| Border           | `border border-border` (card & inputs)                                                           |
| Border radius    | `rounded-2xl` (card), `rounded-md` (inputs, buttons)                                             |
| Text — primary   | `text-text-primary`                                                                              |
| Text — secondary | `text-text-dark` (labels), `text-text-muted` (icons)                                             |
| Spacing          | `p-6` (padding), `gap-4` (flex internal gaps)                                                    |
| Hover state      | `hover:bg-accent-dark` (button hover)                                                            |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)]`                         |
| Accent usage     | `bg-accent` (Find Jobs button), `text-accent-foreground` (button text)                           |

**Pattern notes:**
Horizontal grid-based search input panel. Disables inputs and the search button during search loading states (`disabled:opacity-50`) and renders an inline spin loader inside the CTA.

### JobsTable

File: `components/find-jobs/JobsTable.tsx`
Last updated: 2026-07-10

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` (table wrapper), `bg-surface-tertiary` (company logo box), `bg-border` (progress bar track), `bg-success` / `bg-info-medium` / `bg-warning` (progress bar fill) |
| Border           | `border border-border` (logo box and rows), `border-b border-border` (table headers row) |
| Border radius    | `rounded-xl` (table wrapper), `rounded-lg` (logo box), `rounded-full` (progress bar) |
| Text — primary   | `text-text-primary` |
| Text — secondary | `text-text-secondary` |
| Spacing          | `py-4 px-6` (cell padding), `gap-3` (company and progress items spacing) |
| Hover state      | `hover:bg-surface-secondary` (row hover), `group-hover:text-accent` (company text link hover) |
| Shadow           | `shadow-[0px_1px_2px_rgba(0,0,0,0.02)]` (company logo box) |
| Accent usage     | `group-hover:text-accent` (company name text hover) |

**Pattern notes:**
Clean structured tabular view for job results. Implements custom color-coded progress bars to map GPT match scores (green for high, blue for medium, orange for warnings). Row clicks trigger router-based page transitions.

### JobDetailsClient

File: `components/job-details/JobDetailsClient.tsx`
Last updated: 2026-07-11

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background` (page container) |
| Spacing          | `max-w-4xl mx-auto flex flex-col gap-6` |

**Pattern notes:**
The wrapper client controller for the Job Details page. Binds subcomponents together, formats relative dates, handles the company research API trigger state, and exposes navigation back to find-jobs.

### JobInfo

File: `components/job-details/JobInfo.tsx`
Last updated: 2026-07-11

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` (header card & details cards), `bg-surface-tertiary` (logo box), `bg-success-lightest` / `bg-info-lightest` / `bg-accent-muted` (icon circles) |
| Border           | `border border-border` (cards & logo box), `border-border-light` (info cards border) |
| Border radius    | `rounded-2xl` (cards), `rounded-xl` (logo box), `rounded-full` (badges & icon circles) |
| Text — primary   | `text-text-primary` (role title & metric values) |
| Text — secondary | `text-text-secondary`, `text-text-muted` (labels) |
| Spacing          | `p-6` (header padding), `p-4` (metric card padding), `gap-4` (header internal), `gap-3` (metric card internal) |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |
| Accent usage     | `bg-accent-muted` / `text-accent` (Job Type icon circle), active badge borders |

**Pattern notes:**
Displays the role header card containing the logo placeholder, role title, company name, match score badge, and external button. Below, renders a responsive 4-column layout of key metric cards.

### MatchScore

File: `components/job-details/MatchScore.tsx`
Last updated: 2026-07-11

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` (cards), `bg-success-lightest` (matched skills badges & reasoning icon), `bg-accent-muted` (missing skills badges) |
| Border           | `border border-border` (cards), `border border-success-light/35` (matched tags), `border border-accent/10` (missing tags) |
| Border radius    | `rounded-2xl` (cards), `rounded-full` (skills tags) |
| Text — primary   | `text-text-primary` (reason paragraph) |
| Text — secondary | `text-text-secondary`, `text-success-foreground` (matched tags), `text-accent` (missing tags) |
| Spacing          | `p-6` (card padding), `gap-6` (card internal), `gap-2` (tags flex gap) |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |

### JobDescription

File: `components/job-details/JobDescription.tsx`
Last updated: 2026-07-12

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` (card), `bg-surface-tertiary` (header icon wrapper) |
| Border           | `border border-border` (card & icon wrapper), `border-b border-border-light` (header line) |
| Border radius    | `rounded-2xl` (card), `rounded-full` (icon wrapper) |
| Text — primary   | `text-text-primary` (description body text) |
| Text — secondary | `text-text-slate-medium` (section headers), `text-text-dark` (bullet lists) |
| Spacing          | `p-6` (card padding), `gap-6` (vertical sections spacing), `gap-2` (subheadings gap), `gap-1.5` (list items gap) |
| Hover state      | `hover:text-accent-dark`, `hover:underline` (Adzuna external link) |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |
| Accent usage     | `text-accent` (Adzuna link text) |

**Pattern notes:**
Simple and structured card displaying the job scope description and bulleted requirements / responsibilities list blocks. Conditionally displays a `text-accent` redirect deep-link at the end of the text if it detects the string contains Adzuna preview truncation ellipses.

### CompanyResearch

File: `components/job-details/CompanyResearch.tsx`
Last updated: 2026-07-11

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` (card), `bg-surface-tertiary` (empty state logo & tech badges), `bg-success-lightest` (Your Edge highlighted box) |
| Border           | `border border-border` (card, empty box & tech badges), `border-border-light` (section lines), `border-success-light/35` (Your Edge box) |
| Border radius    | `rounded-2xl` (card), `rounded-xl` (Your Edge box & empty state icon), `rounded-md` (tech badges) |
| Text — primary   | `text-text-primary` (paragraphs), `text-success-foreground` (Your Edge list items) |
| Text — secondary | `text-text-secondary`, `text-text-muted` (empty description / sources labels) |
| Spacing          | `p-6` (card padding), `p-4` (Your Edge padding), `gap-6` (dossier grid gaps) |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |
| Accent usage     | `bg-accent` (Research button), `text-accent` (sources active hover link) |

**Pattern notes:**
AI dossier briefing card. Toggles between an empty state (containing the building placeholder, explanation, and Research Company button) and a detailed double-column brief (mapping company overview, why this role exists, tech stack, culture, your edge, gaps framing strategy, interview prep, questions to ask, and external source link tags).

### JobActions

File: `components/job-details/JobActions.tsx`
Last updated: 2026-07-11

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-accent` (apply button) |
| Border radius    | `rounded-xl` (apply button) |
| Text             | `text-accent-foreground` (button text) |
| Spacing          | `w-full h-12 mt-4` |
| Shadow           | `shadow-md` |

**Pattern notes:**
Primary apply action container at page footer rendering a full-width high-contrast button linking directly to external apply endpoints.
