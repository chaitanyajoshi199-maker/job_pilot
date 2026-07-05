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
