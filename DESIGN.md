# DESIGN.md — DOOR BD · Seven Green Shampoo Bar Landing Page

## 1. Product & User Job
- **Brand:** DOOR BD Skincare and Cosmetics (`facebook.com/doorbdskincare`)
- **Product:** Seven Green Shampoo Bar (Original 120g triangular herbal shampoo bar, China import, barcode `6942929502958`)
- **Primary User Job:** Verify at a glance that Door BD's bar is the **authentic 120g original** (not 50–80g market counterfeits) and place a **Cash on Delivery order** (৳200 fixed advance via Mobile Wallet `01712516713`, deducted from delivery + product balance) with an instant downloadable PNG receipt.
- **Secondary User Job:** Ask questions directly via Facebook Messenger or WhatsApp (`01886498465`).
- **Story Architecture:** Four-scene pinned-product full-screen story (`100svh`, stepped wheel/swipe/keyboard transitions, dual cover/contain scaling `s` & `c` + dedicated `< 0.9` portrait layout) paired with accessible slide-over **Order** and **Authenticity / Usage / Reviews / FAQ** drawers.

---

## 2. Colour Tokens (60 / 30 / 10 Split · WCAG AA Verified)

| Token | Value | Role & Contrast |
|---|---|---|
| `--bg` | `#FDF8F6` | 60% primary blush-ivory canvas (~4% rose-tinted warm neutral) |
| `--hero-bg` | `#F1ECE8` | Hero top mist match for zero-seam 27.6% intro rise |
| `--surface` | `#FFFFFF` | Elevated cards and form fields inside drawers |
| `--surface-2` | `#F8EEF2` | 30% secondary surface — Scene 2/3 blush-cream panel & summary boxes |
| `--surface-dark` | `#1E1316` | Scene 3 final sanctuary dark plum-espresso canvas |
| `--text` | `#24171E` | Primary headings & ink (`15.2:1` on `--bg`) |
| `--text-secondary` | `#4A3842` | Body paragraphs & benefit lines (`9.4:1` on `--bg`, `8.6:1` on `--surface-2`) |
| `--muted` | `#6B5561` | Captions, helper text & field hints (`5.6:1` on `--bg` — passes 4.5:1 AA) |
| `--text-on-dark` | `#F7EFE8` | Primary typography on `--surface-dark` (`14.1:1`) |
| `--muted-on-dark` | `#D7C6BE` | Secondary text on `--surface-dark` (`9.2:1`) |
| `--primary` | `#B83B64` | 10% Door BD rose accent — reserved for 1 primary CTA & focus ring (`5.1:1` with `#FFFFFF`) |
| `--primary-hover` | `#962B4E` | Hover/active state for primary button |
| `--primary-tint` | `#FCECF1` | ~12% rose tint for selected pack/area cards |
| `--mark` | `#E8DAE0` | Subtle giant background wordmark (`SEVEN GREEN`) |
| `--border` | `#E6D6DD` | Subtle card dividers |
| `--border-control` | `#9B828E` | At-rest input & radio borders (`3.3:1` against `#FFFFFF` — passes 3:1 AA) |
| `--border-hairline` | `rgba(36, 23, 30, 0.16)` | 1px decorative ring on circular macro thumbnails |
| `--status-success-bg` / `--status-success-text` | `#E8F5EC` / `#1D6335` | 12% tint + dark green text + icon for Authentic / Verified pills |
| `--status-warn-bg` / `--status-warn-text` | `#FDF3E1` / `#854D0E` | 12% tint + dark amber text + icon for Advance / Pending verification |
| `--status-danger-bg` / `--status-danger-text` | `#FCEBEC` / `#9E1C2B` | 12% tint + dark red text + icon for Counterfeit warnings & form errors |

Gradients use `in oklch` interpolation so rose-to-plum transitions never dip through muddy sRGB grey.

---

## 3. Spacing Tokens (Strict Base-4 Scale)

- `--space-1`: `4px`
- `--space-2`: `8px` (tight: label-to-field, icon-to-text)
- `--space-3`: `12px`
- `--space-4`: `16px` (default: list/card gaps, mobile horizontal padding)
- `--space-6`: `24px` (group separation)
- `--space-8`: `32px` (section padding)
- `--space-12`: `48px`
- `--space-16`: `64px`

---

## 4. Typography Tokens

- **Display / Wordmark:** `'Cormorant Garamond', Georgia, serif` (`600`, `700`)
- **Bengali & UI Body:** `'Hind Siliguri', 'Noto Sans Bengali', 'Plus Jakarta Sans', sans-serif` (`400`, `600`)
- **Ratio Scale (×1.25 on `16px` base):**
  - `--text-xs`: `13px` (badges, captions, table metadata; line-height `1.4`)
  - `--text-base`: `16px` (body paragraphs & all form inputs; Bengali line-height `1.7`, measure `48–64ch`)
  - `--text-lg`: `20px` (card titles, live bill total; line-height `1.35`)
  - `--text-xl`: `25px` (drawer headings, scene benefit titles; line-height `1.25`)
  - `--text-2xl`: `32px` (scene headlines, scaling with UI unit `--c` on wide desktop; line-height `1.2`, tracking `-0.02em`)
- **Numerals:** `font-variant-numeric: tabular-nums` on all prices (`৳`), weights (`120g`), and barcode (`6942929502958`).

---

## 5. Radius, Shadows & Motion Tokens

- **Nested Radii:** `--radius-sm: 10px` (inputs/buttons), `--radius-md: 16px` (inner blocks), `--radius-lg: 24px` (cards/drawers = `16px + 8px`), `--radius-pill: 999px`.
- **Two-Layer Hue-Tinted Shadows (Y-only):**
  - `--shadow-card`: `0 1px 2px rgba(58, 22, 38, 0.06), 0 8px 24px rgba(58, 22, 38, 0.09)`
  - `--shadow-float`: `0 2px 6px rgba(58, 22, 38, 0.08), 0 20px 48px rgba(58, 22, 38, 0.18)`
- **Motion Curves:**
  - Stepped Story Physics (deliberate cinematic showcase exception, immediately bypassed under `prefers-reduced-motion: reduce`):
    - `EJ`: `cubic-bezier(0.3, 0, 0.05, 1)` (pinned product spatial translation & scale)
    - `EP`: `cubic-bezier(0.3, 0, 0.15, 1)` (full-screen scene panels)
    - `EF`: `cubic-bezier(0.25, 0.1, 0.25, 1)` (layer crossfades)
    - `EY`: `cubic-bezier(0.5, 0, 0.1, 1)` (Scene 2→3 pedestal landing curve)
  - Interactive UI Controls:
    - `--ease-out`: `cubic-bezier(0.33, 1, 0.68, 1)`
    - `--ease-in-out`: `cubic-bezier(0.65, 0, 0.35, 1)`
    - `--dur-fast`: `120ms`, `--dur-med`: `200ms`, `--dur-slow`: `280ms`

---

## 6. Icon Set
- Single consistent library: **2px stroke clean geometric inline SVGs** (Lucide-compatible `stroke-width="1.8"` matched to `Hind Siliguri` 400/600 weight, zero mixed icon libraries or emoji clutter in UI controls).
