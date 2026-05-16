---
name: Zenith Tracker
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#464554'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#767586'
  outline-variant: '#c7c4d7'
  surface-tint: '#494bd6'
  primary: '#4648d4'
  on-primary: '#ffffff'
  primary-container: '#6063ee'
  on-primary-container: '#fffbff'
  inverse-primary: '#c0c1ff'
  secondary: '#b90538'
  on-secondary: '#ffffff'
  secondary-container: '#dc2c4f'
  on-secondary-container: '#fffbff'
  tertiary: '#904900'
  on-tertiary: '#ffffff'
  tertiary-container: '#b55d00'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#ffdadb'
  secondary-fixed-dim: '#ffb2b7'
  on-secondary-fixed: '#40000d'
  on-secondary-fixed-variant: '#92002a'
  tertiary-fixed: '#ffdcc5'
  tertiary-fixed-dim: '#ffb783'
  on-tertiary-fixed: '#301400'
  on-tertiary-fixed-variant: '#703700'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-xl:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  title-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  base: 8px
  container-padding: 24px
  gutter: 16px
  stack-gap: 20px
  section-margin: 40px
---

## Brand & Style

The design system is built on the philosophy of **Gamified Minimalism**. It balances the high-energy motivation of achievement systems with the mental clarity of a focused productivity tool. The interface is intentionally quiet and spacious to reduce cognitive load, allowing vibrant data visualizations and reward states to command attention.

The visual style utilizes a **Modern Corporate** foundation—emphasizing precision and reliability—infused with **Tactile** elements to make interactions feel rewarding. Every action should evoke a sense of progress, using fluid transitions and soft depth to create an environment that is energetic yet organized and calm.

## Colors

The palette is anchored by a sophisticated Neutral Slate and a "Level-Up" Indigo primary. The system relies on a **high-contrast accent logic** where color is used exclusively as a functional signifier for categories:

- **Primary (Indigo):** Core UI actions, system-level progress, and "Level Up" states.
- **Accents:** Reserved strictly for data visualization, category cards, and badges. 
- **Surface Strategy:** Backgrounds remain exceptionally clean (pure white or extremely light cool-grey) to ensure the vibrant category colors "pop" without creating visual fatigue.

The default mode is **Light**, emphasizing freshness and "morning-ready" energy, though the token architecture supports a high-contrast dark mode for evening logging.

## Typography

This design system uses **Inter** exclusively to maintain a systematic, utilitarian aesthetic that feels contemporary and highly readable. 

- **Display & Headlines:** Use tight letter spacing and heavy weights (Bold/ExtraBold) to create a "strong" achievement-oriented feel.
- **Body Text:** Set with generous line heights to ensure the interface feels breathable.
- **Labels:** Small, uppercase labels with increased letter spacing are used for secondary metadata to provide a "dashboard" feel without cluttering the view.

## Layout & Spacing

The layout follows a **Fluid Grid** model optimized for mobile-first thumb reach. The core philosophy is "One Focus per Screen," utilizing generous vertical margins to separate distinct activities.

- **Grid:** A 4-column mobile grid with 24px side margins.
- **Rhythm:** An 8px base unit drives all spacing. Elements are grouped using 8px or 16px gaps, while major sections are separated by 40px to reinforce the minimalist "calm."
- **Touch Targets:** All interactive elements maintain a minimum 48px height for accessibility and ease of logging while on the move.

## Elevation & Depth

To maintain the minimalist aesthetic, depth is created through **Ambient Shadows** rather than heavy borders or dark overlays.

- **Base Layer:** Pure white surface.
- **Mid Layer (Cards):** Utilizes a very soft, diffused shadow (Blur: 20px, Opacity: 4%, Y: 4) to appear as if hovering slightly above the background.
- **Floating Layer (FAB):** Higher elevation with a more pronounced shadow to indicate it is the primary action point.
- **Active State:** When a card is pressed, it should subtly shrink (scale: 0.98) and its shadow should decrease, simulating a physical press into the screen.

## Shapes

The shape language is defined by **Pill-shaped** and ultra-rounded geometry. This softens the "data-heavy" nature of a tracker, making the experience feel friendly and approachable.

- **Cards:** Use `rounded-3xl` (24px) to create a smooth, pebble-like appearance.
- **Progress Bars:** Fully pill-shaped (capsule) ends for both the container and the fill indicator.
- **Buttons:** All buttons, including text inputs, should follow the capsule shape to maintain consistency with the progress indicators.

## Components

### Floating Action Button (FAB)
The primary entry point for logging. It is a large, circular Indigo button situated at the bottom right. Use a simple `plus` icon. On interaction, it may expand into a "speed dial" of category icons.

### Category Cards
Grid-based cards that use a subtle colored top-border or a soft colored tint in the background (5% opacity) corresponding to their category. Icons within these cards should be "Duotone" style, using the category's primary color.

### Progress Rings
The centerpiece of the achievement system. Use thick stroke weights (8px-12px) with rounded caps. The background track should be a very faint grey (Slate-100), while the progress fill uses the vibrant category color.

### Input Fields
Minimalist "ghost" inputs. No heavy borders; instead, use a soft grey bottom-border or a very light grey filled capsule. Focus states should transition the border to the Primary Indigo with a soft outer glow.

### Achievement Badges
Circular or hexagonal containers with high-gloss gradients and centered icons. Unlike the rest of the UI, badges can use subtle gradients to feel more "metallic" and rewarding.

### Lists
Lists should have high vertical padding (16px+) between items and no horizontal dividers. Instead, use white space and subtle typography weight changes to separate information.