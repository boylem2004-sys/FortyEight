# Brand asset manifest

Where each asset came from. Everything is hand-written SVG, or PNGs made from it. No image generator or stock art was used. The only font is League Spartan (SIL Open Font License), for the words in the share image.

| Asset                         | Source                                                                  | Date       | Use                          |
| ----------------------------- | ----------------------------------------------------------------------- | ---------- | ---------------------------- |
| `logo/golden-master.svg`      | Written directly as SVG by Claude, Michael's brief                      | 2026-12-28 | Main logo, clear background  |
| `logo/header-logo.svg`        | Same drawing, plus "48" drawn as shapes                                 | 2026-12-28 | Site header                  |
| `logo/app-icon-1024.png`      | Exported from the main logo                                             | 2026-12-28 | App icon, no transparency    |
| `logo/favicon.svg`            | Simplified redraw                                                       | 2026-12-28 | Browser tab                  |
| `logo/favicon-16, 32, 48.png` | Exported from `favicon.svg`                                             | 2026-12-28 | Browser tab fallback         |
| `logo/golden-mono-dark.svg`   | One merged shape                                                        | 2026-12-28 | One color, light backgrounds |
| `logo/golden-mono-cream.svg`  | One merged shape                                                        | 2026-12-28 | One color, dark backgrounds  |
| `hero/hero-desktop.svg`       | Written directly as SVG by Claude, using the main logo's head, mirrored | 2026-12-28 | Wide hero, clear background  |
| `hero/hero-mobile.svg`        | Same scene, square                                                      | 2026-12-28 | Phone hero, clear background |
| `hero/social-share.png`       | Same scene, plus "48" and "Plan your weekend."                          | 2026-12-28 | Link preview                 |

In the hero files each dog and prop is its own named layer. Ears are one layer per dog, all with the class `ears`.

The site uses copies: `logo.svg` and `hero.svg` (the mobile hero, cropped) in `apps/web/public`, and `icon.svg`, `favicon.ico`, `apple-icon.png`, and `opengraph-image.png` in `apps/web/app`. If the art changes, update those too.

No trademark search has been done. Do one before registering the logo.
