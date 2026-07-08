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
Last updated: 2026-07-08

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` (card), `bg-surface-secondary` (dropzone), `bg-accent-light` (upload icon circle), `bg-success-lightest` (success alert) |
| Border           | `border border-border` (card), `border-2 border-dashed` (dropzone) |
| Border radius    | `rounded-2xl` (card), `rounded-xl` (dropzone), `rounded-full` (upload icon wrapper), `rounded-md` (alert message) |
| Text — primary   | `text-text-primary` |
| Text — secondary | `text-text-secondary`, `text-text-muted` (subtext) |
| Spacing          | `p-6` (card padding), `p-8` (dropzone padding), `gap-6` (card internal gap), `gap-4` (dropzone & generate row gap) |
| Hover state      | `hover:bg-surface-tertiary/20` (dropzone hover), `hover:bg-accent/90` (generate button) |
| Shadow           | `shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)]` |
| Accent usage     | `bg-accent` / `text-accent-foreground` (generate button), `text-accent` (upload icon) |

**Pattern notes:**
File dropzone container for PDF resume uploads. Shows inline validation message states (success green / error red) and maps generating features cleanly inside a secondary flex container at the card footer.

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




