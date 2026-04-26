# Z4-LAB COMPONENT REGISTRY — LLM REFERENCE

> FORMAT: Component name | File path | Props interface | Status | Notes

---

## DESIGN TOKENS (globals.css)

| Token | Value | Usage |
|-------|-------|-------|
| `--z4-bg` | `#060608` | Page background |
| `--z4-panel-dark` | `#111114` | Sidebar, dark cards |
| `--z4-panel-mid` | `#18181c` | Chat panel, secondary cards |
| `--z4-panel-light` | `#1e1e28` | Viewport, lighter panels |
| `--z4-lime` | `#d5ff5f` | Primary accent, CTAs |
| `--z4-lime-dim` | `#b8e040` | Hover states |
| `--z4-text` | `#f0f0f8` | Body text |
| `--z4-text-muted` | `#6b6b7e` | Secondary text |
| `--z4-border` | `#2a2a38` | Panel borders |
| `--radius-sidebar` | `6px` | Sidebar panel border-radius |
| `--radius-panel` | `12px` | Chat + viewport panel border-radius |

---

## LAYOUT COMPONENTS

### `<AppShell>` (PLANNED)
- File: `src/components/workspace/AppShell.tsx`
- Layout: 3 columns — Sidebar (52px, r-6px) | Chat (280px, r-12px) | Viewport (flex-1, r-12px)
- Gap: 4px between panels, 8px outer padding
- Status: PLANNED

---

## LANDING COMPONENTS

### `<Nav>` (DONE)
- File: `src/components/landing/Nav.tsx`
- Props: none (static)
- Features: Sticky top, logo left, links center, CTAs right
- Status: DONE

### `<Hero>` (DONE)
- File: `src/components/landing/Hero.tsx`
- Props: none
- Features: H1, subline, dual CTAs, animated robot type badge strip
- Status: DONE

### `<PainSolution>` (DONE)
- File: `src/components/landing/PainSolution.tsx`
- Props: none
- Features: 3 cards, each with problem→solution pair, icon
- Status: DONE

### `<HowItWorks>` (DONE)
- File: `src/components/landing/HowItWorks.tsx`
- Props: none
- Features: 4 steps, numbered, horizontal flow desktop / vertical mobile
- Status: DONE

### `<Testimonials>` (DONE)
- File: `src/components/landing/Testimonials.tsx`
- Props: none
- Features: Auto-scroll horizontal strip, 21 cards, infinite loop via CSS animation
- Status: DONE

### `<BetaBanner>` (DONE)
- File: `src/components/landing/BetaBanner.tsx`
- Props: `spotsRemaining: number`
- Features: Lime-tinted full-width section, spots counter, CTA
- Status: DONE

### `<Pricing>` (DONE)
- File: `src/components/landing/Pricing.tsx`
- Props: none
- Features: Explorer/Builder/Engineer cards + Beta card, FAQ accordion
- Status: DONE

### `<WaitlistForm>` (DONE)
- File: `src/components/landing/WaitlistForm.tsx`
- Props: none
- Features: Email + Name input, POST /v1/waitlist, success state
- Status: DONE

### `<Footer>` (DONE)
- File: `src/components/landing/Footer.tsx`
- Props: none
- Status: DONE

---

## SHARED/UI COMPONENTS

| Component | shadcn | Status | Notes |
|-----------|--------|--------|-------|
| Button | ✅ | DONE | Variants: lime (primary), ghost |
| Input | planned | PLANNED | Via shadcn add input |
| Badge | planned | PLANNED | Via shadcn add badge |
| Card | planned | PLANNED | Via shadcn add card |
| Dialog | planned | PLANNED | For approval gate modal |
| Progress | planned | PLANNED | Training progress bar |
| ScrollArea | planned | PLANNED | Chat panel scroll |
| Tooltip | planned | PLANNED | Jargon explanations |
| Accordion | planned | PLANNED | Pricing FAQ |

---

_Last updated: 2026-04-26 by Antigravity_
