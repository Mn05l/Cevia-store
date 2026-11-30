# Cevia — Style Guide

All colors, fonts and sizes live in `css/variables.css` (taken from Figma).
Use the variables. Never copy a value by hand.

## 1. Rules (everyone)

1. **No hard-coded colors, fonts or font sizes** in any CSS file.
   Write `color: var(--color-text-primary)`, not `color: #1D1D1D`.
   A hard-coded color will not change in dark mode.
2. **Never set `font-size` on `html` or `body`.** The `rem` sizes assume 16px.
3. **Do not edit `variables.css` or `base.css` directly.** Ask member 1, or open a Pull Request.
   Exception: members 2 and 3 add their own tokens inside their labeled block at the end of `:root` in `variables.css`.
4. Each member edits only their own CSS file (see the README table).
5. Need a value that is not in `variables.css`? Ask member 1 to add it, so we keep one source of truth.
6. **Headings always use `var(--font-display)`.** Never write a `font-family` by hand.

## 2. Token naming

| Prefix | Meaning | Example |
|---|---|---|
| `--font-*` | font family | `var(--font-sans)` |
| `--font-weight-*` | weight | `var(--font-weight-bold)` |
| `--text-*` | font **size** | `var(--text-h2)` |
| `--leading-*` | line-height | `var(--leading-normal)` |
| `--tracking-*` | letter-spacing | `var(--tracking-wide)` |
| `--color-bg-*` | page / section backgrounds | `var(--color-bg-page)` |
| `--color-surface-*` | cards, badges, banners | `var(--color-surface-card)` |
| `--color-text-*` | text **color** | `var(--color-text-muted)` |
| `--color-btn-*` | button colors | `var(--color-btn-primary-bg)` |
| `--color-border-*` | borders and dividers | `var(--color-border-subtle)` |
| `--color-accent*` | gold accent | `var(--color-accent)` |
| `--color-error` | error messages and invalid inputs (not from Figma) | `var(--color-error)` |
| `--overlay-*`, `--gradient-*` | image overlays and gradients | `var(--overlay-image-medium)` |
| `--page-width`, `--page-height` | Figma frame size (landing page) | `var(--page-width)` |

Careful: `--text-*` is a size, `--color-text-*` is a color.

## 3. Dark / light theme

- The theme is the `data-theme` attribute on `<html>`: `light` or `dark`.
- `js/theme.js` reads it from `localStorage` and sets it, so it stays the same on every page.
- Dark values override the same variable names, so you write your CSS once.
- To switch the theme from a button, call `toggleTheme()` from `theme.js`.

## 4. Files in every page's `<head>` (this order)

```html
<script src="js/theme.js"></script>
<link rel="stylesheet" href="css/variables.css">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/components.css">
<link rel="stylesheet" href="css/layout.css">
<link rel="stylesheet" href="css/PAGE.css">
```

## 5. Fonts

The Figma template uses one commercial font for headings (Roslindale Deck Narrow Bold).
As agreed with the TA, we use a similar free Google font instead. All other fonts are the same as Figma.

| Use | Variable | Font |
|---|---|---|
| Headings | `--font-display` | Playfair Display Bold (free substitute for Roslindale Deck Narrow Bold) |
| Body, buttons, UI | `--font-sans` | Manrope |
| Eyebrows, stats, meta | `--font-accent` | Raleway |
| Navigation links | `--font-nav` | EB Garamond |
| Logo | `--font-logo` | Playfair Display SC |
| Captions | `--font-editorial` | Old Standard TT |

Headings are wider than the Figma font. Keep the Figma `font-size`, check that lines break where Figma breaks them, and only if needed adjust `letter-spacing` by a very small amount.