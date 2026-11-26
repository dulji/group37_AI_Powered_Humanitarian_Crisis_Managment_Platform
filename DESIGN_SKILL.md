---
name: crisissync-design
description: Design system and interaction guidelines for CrisisSync, a humanitarian crisis management platform (React 19, TypeScript, Vite, Tailwind CSS). Professional, high-legibility, calm, low-cognitive-load emergency management interface. Clean slate neutrals, warm humanitarian terracotta/orange accent, subtle 1px borders, gentle ambient elevation, rounded geometry (8px-12px), Atkinson Hyperlegible typography, sequential StepFlows with review steps, and non-alarmist feedback.
---

# CrisisSync Design System

CrisisSync is built for emergency managers, field responders, shelter administrators, and affected citizens operating under high stress, poor connectivity, and fatigue. The interface must be **calm, clean, exceptionally legible, and professional** — strictly avoiding harsh "neo-brutalist" comic/cartoony aesthetics, thick pitch-black outlines, or jarring pure-black-and-bright-orange blocks.

---

## 1. Core Principles

1. **Calm, Low-Fatigue Contrast**:
   - Soft off-white canvas (`#F8FAFC`) paired with clean elevated white surfaces (`#FFFFFF`). Never blinding pure-white-on-pitch-black or thick comic-strip black borders.
   - Text uses deep slate (`#0F172A`) for primary hierarchy and muted slate (`#64748B`) for secondary details.
2. **Subtle 1px Architecture (Anti-Cartoony)**:
   - Use refined 1px subtle borders (`#E2E8F0` / dark: `#1E293B`) and soft ambient shadows (`shadow-xs`, `shadow-card`) instead of thick 2px black outlines.
   - Smooth rounded geometry (`rounded-lg`: 8–10px, `rounded-xl`: 12–14px) instead of harsh boxy corners.
3. **Warm Humanitarian Accent**:
   - Single warm emergency terracotta / amber accent (`#EA580C` / dark: `#F97316`) for primary action buttons, active navigation states, and key status highlights.
   - Buttons use clean white text on accent with gentle hover states, not black text with cartoon borders.
4. **Sequential Task Flows (StepFlow)**:
   - Complex actions (registering agencies, appeals, shelters, donations) follow a 2-step flow:
     - **Step 1: Input Details**
     - **Step 2: Review & Verify** (Summary card before final confirmation).
5. **Reassurance & Undo**:
   - Non-alarmist, calm error notices that explain what happened and how to proceed.
   - 15-second `UndoToast` for reversible operational actions.
6. **Legibility & Accessible Targets**:
   - Atkinson Hyperlegible Next for clean reading across all scripts (English, Sinhala, Tamil).
   - IBM Plex Mono for amounts, currencies, coordinates, and forensic IDs.
   - Minimum interactive touch targets: 44px for standard controls, 52px for primary conversion actions.

---

## 2. Design Tokens

```css
:root {
  /* Color Palette - Modern Humanitarian Slate & Terracotta */
  --accent: #EA580C;          /* Warm humanitarian terracotta/orange */
  --accent-hover: #C2410C;
  --on-accent: #FFFFFF;       /* Clean white text on accent */
  --bg: #F8FAFC;              /* Calm slate-50 background */
  --surface: #FFFFFF;         /* Crisp elevated white card surface */
  --surface-subtle: #F1F5F9;  /* Slate-100 secondary container */
  --fg: #0F172A;              /* Slate-900 primary text */
  --muted: #64748B;           /* Slate-500 secondary text */
  --line: #E2E8F0;            /* 1px subtle divider border */
  --line-strong: #CBD5E1;     /* 1px form input border */
  --focus: #EA580C;

  /* Typography */
  --font-ui: "Atkinson Hyperlegible", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, Menlo, monospace;

  /* Geometry & Touch Targets */
  --radius: 10px;
  --target: 44px;
  --target-primary: 52px;
}

:root[data-theme="dark"] {
  --accent: #F97316;
  --accent-hover: #EA580C;
  --on-accent: #0B0F17;
  --bg: #0B0F17;              /* Deep slate/navy dark background */
  --surface: #131B2A;         /* Elevated dark slate surface */
  --surface-subtle: #1E293B;  /* Slate-800 secondary */
  --fg: #F8FAFC;              /* Light primary text */
  --muted: #94A3B8;           /* Muted secondary text */
  --line: #1E293B;            /* Subtle dark divider */
  --line-strong: #334155;     /* Dark form border */
  --focus: #F97316;
  color-scheme: dark;
}
```

---

## 3. Component Styling Rules

- **Cards & Panels**:
  `bg-surface border border-line rounded-xl p-5 sm:p-6 shadow-card hover:border-line-strong transition`
- **Primary Buttons**:
  `h-10 px-4 sm:px-5 bg-accent hover:bg-accent-hover text-on-accent font-semibold rounded-lg shadow-xs hover:shadow transition flex items-center justify-center gap-2`
- **Secondary Buttons**:
  `h-10 px-3.5 bg-surface border border-line hover:border-line-strong hover:bg-surface-subtle text-fg font-medium rounded-lg shadow-xs transition`
- **Navigation Tabs**:
  `flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition`
  - Active: `bg-accent/10 text-accent font-bold`
  - Inactive: `text-muted hover:text-fg hover:bg-surface-subtle`
- **Forms & Inputs**:
  `w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition`
