# Design pass: before critique

Screens captured before the redesign are in [`docs/before/`](before/) (375, 768, 1440, plus 1440 with a light OS preference).

The ten biggest problems, worst first:

1. **Indigo night palette.** Navy `#121433` background, lavender accent and violet-to-cyan gradient bars read as a generic AI template, and they collide with the portfolio's own indigo and lavender. No link to the Nimbus brand.
2. **No light theme.** A light OS preference still renders the dark navy UI. Only one theme was designed.
3. **Off-brand logo and favicon.** A lavender cloud tile with a bolt does not match the shared "signal cloud" mark.
4. **Generic type.** Bricolage Grotesk loaded from Google Fonts, so it isn't self-hosted, and there's no display/text pairing. Sizes are ad hoc and don't follow a scale.
5. **ALL-CAPS eyebrows and badges** ("PREPAID · NO CONTRACT", "ACTIVE", "FREE", "TEST MODE") go against the sentence-case voice and add noise.
6. **Identical icon-card grid** on the landing ("What this demo covers"): four equal cards with tinted icon tiles. It's the classic template tell and says nothing about a carrier.
7. **Too many equal-weight actions.** Outline buttons sit beside primaries in most places ("Refresh usage" competes with the plan banner), and the lavender primary is a rounded rectangle, not a clear pill.
8. **Hand-rolled icon set.** Inconsistent strokes and sizes; the brand calls for Lucide at 1.75.
9. **Decorative effects.** Radial glow blobs in the body background, gradient sheen on the plan banner, translucent glassy panels and a pulsing ring are motion and decoration with no meaning.
10. **Amounts and figures lack hierarchy.** Prices show as one flat string (`$35.00/mo`), mono fonts are used for data, and loading uses spinners instead of skeletons shaped like the content.
