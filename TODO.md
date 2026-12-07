# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### UI/UX Override - the dropdown cap's recorded figures

#### Found Issues

- [ ] The cap's comment says the panel wants 612px of window, and a browser needs 624px
  - **Issue**: The comment beside `.sub` in `docs/assets/style.css` says the
    eleven-entry Development panel "draws 552px and wants 612px of window under a
    60px bar". The 552px is right - read in chromium at 951px wide the panel
    draws 552.00px - but 612px is only the panel plus the bar, and leaves out the
    `--s3` that the rule's own `max-height: calc(100vh - var(--bar) - var(--s3))`
    keeps back. Swept from 660px down to 560px in 2px steps, the panel is
    unclipped from 624px of window up and scrolls at 622px and below, so 612px of
    window already clips it. Nothing drawn is wrong: the cap does what it was
    added for, and at 612px the eleventh entry is still reachable by wheel and by
    keyboard. The figure is the only thing wrong, and it is the figure a reader
    would size the next entry against.
  - **Goal**: Correct 612px to 624px in that comment, as the panel, the bar and
    the `--s3` together rather than the panel and the bar alone.
    `test/docs-site.test.mjs` now counts 624px out of the sheet's own tokens in
    `docs: the wide dropdown caps itself to the window, and the narrow one leaves
    that to the menu`, so the comment and the suite agree once the figure moves.
  - From: UI/UX Override - the dropdown cap's recorded figures
- [ ] The 26-character entry budget leaves out the scrollbar the new cap introduces
  - **Issue**: The same comment budgets the entries at "26 characters at the
    8.2px advance this font draws 14px at", off 249px of room between the panel's
    left edge and the right edge of a 951px viewport. The advance is right -
    measured 8.203px per character - and so is the budget while the panel does
    not scroll: a 26-character entry draws the panel 249.28px wide to a right
    edge of 950.66px at 951x900, clear of the viewport by 0.34px. But the
    `max-height` added beside it is the thing that makes the panel scroll, and a
    scrolling panel takes a scrollbar - 15px on this desktop, read in headed
    chromium, headless drawing an overlay scrollbar that takes no width at all,
    which is why no earlier reading saw it. At 951x600 the shipped panel widens
    from 216.47px to 231.47px, and a 26-character entry there would run to
    965.66px: 14.66px past the right edge of the viewport, inside a
    `position: fixed` bar with nothing able to scroll to it, which is the defect
    the comment's own first paragraph was written to prevent. Nothing is clipped
    today - the longest entry is 22 characters and the panel keeps 18.16px of
    clearance even while scrolling - so this is latent, and would mislead
    whoever next writes an entry up to the stated 26.
  - **Goal**: Restate the budget as 24 characters, which is what 249.62px of room
    leaves once the entry's own 26px of padding and border, the panel's 8px of
    padding and 2px of border, and a 15px scrollbar come out of it: 198.62px over
    an 8.203px advance is 24.2. Or keep 26 and say that it holds only while the
    panel does not scroll, naming the 624px of window that takes. Either way the
    scrollbar belongs in the arithmetic, since the rule that introduces it sits
    two lines below.
  - From: UI/UX Override - the dropdown cap's recorded figures
- [ ] The probe's corrected band sentence calls a rectangle half of it is lettered "every viewport"
  - **Issue**: `test/probes/overlay-anchor.mjs:59-61` now gives the 8px floor's
    band as "every viewport from 2557px to 3840px wide by 160px to 197px tall,
    25,058 of them". Those widths and heights are the band's bounding box rather
    than its membership, and the two figures on one line disagree by a factor of
    two: the rectangle holds 1,284 widths by 38 heights, which is 48,792
    viewports, against the 25,058 the sentence counts. Walked integer by integer
    through the repository's own `test/page-style.mjs` and `fitGrid`, the onset
    at 168px tall is 2956px - so 2600x168 sits well inside the stated rectangle
    with both controls lettered. Every figure in the paragraph is right: all six
    onsets, the 25,058, the 2557px narrowest at 167px tall and nothing
    unlettered at 198px were each rebuilt through that resolver and agree
    exactly, and the paragraph below does spell the staircase out. It is the
    sentence above it, which is the one a reader quotes, that describes a band
    the walk did not find - the same shape of defect the completed item
    corrected on the other axis.
  - **Goal**: give the two ranges as the band's extent rather than as the band -
    that it spans 2557px to 3840px wide by 160px to 197px tall and holds 25,058
    viewports, the onset being a staircase in height - which is what the item's
    own **Goal** asked for when it said to state the band as its extent rather
    than as its own. The copy of the sentence in `CHANGELOG.md` was corrected in
    place by the code review, since a release note is never queued; the probe's
    is the one left.
  - From: UI/UX Override - the dropdown cap's recorded figures
- [ ] The feature list still tells a player the pause label pulses
  - **Issue**: the **Pause** entry in `docs/features.html` says that once an
    in-flight flash or shake has finished, "the pulsing overlay label is all that
    still moves". The same list uses "pulsing" for the tunnel walls a few entries
    above, and those do pulse - `drawTunnel` fades them along
    `TUNNEL_PULSE_RATE` - so the two read as one kind of movement.
    `drawPauseOverlay` instead crosses a threshold between `BRIGHT_YELLOW` and
    `BRIGHT_WHITE`, which this version measured at 1.047:1 of contrast rung to
    rung against the 2.442:1 of the pair it replaced, and both builds' comments
    now close the paragraph with "What the hold does not buy is one thing
    breathing; do not write that back". This is the last place in the repository
    that tells a reader the label pulses, and the only one a player reads. The
    completed item scoped itself to `drawPauseOverlay` in both builds, which is
    why nothing reached it.
  - **Goal**: say what the label does rather than that it pulses - that it is
    the only thing still moving, and that it changes colour on its own clock -
    keeping the entry's own voice, which describes what a player sees rather
    than what the renderer does. No figure belongs in a feature list; the
    measurement lives in the two comments and the CHANGELOG.
  - From: UI/UX Override - the dropdown cap's recorded figures
- [ ] The contrast case keeps the word its own new docstring was written to retire
  - **Issue**: `test/palette-contrast.test.mjs` gained a docstring this version
    at lines 568-578 recording that the local was renamed from `pulse` to
    `phase` "because the label steps between two inks rather than fading along
    the sine", and one assertion message in the same file moved from "every
    pulse" to "every period". Five other places in the file still call the same
    label's alternation a pulse: the file header at lines 27-28 ("the pause
    overlay's label outranks its own hint on both rungs of its pulse"), the
    YELLOW note at line 479 ("for 37.5% of every pulse"), the case's own
    docstring at lines 595 and 600, and the test name at line 620 - "the pause
    overlay's label outranks its hint on both rungs of the pulse" - which the
    suite prints on every run. Nothing fails, which is why it reads as settled:
    the file says two things about one label a few lines apart, and the louder
    of the two is the name in the test output.
  - **Goal**: bring those five into step with the docstring that explains the
    rename, the test name included. Leave every other `pulse` in the file
    exactly as it is: the repository keeps the word for other sine-derived
    thresholds on purpose - `drawTunnel`'s own local, read by the ramp case at
    lines 197-218, and the four prompt pulses at lines 808-818 - so this is the
    pause label's five references and not a rename across the file.
  - From: UI/UX Override - the dropdown cap's recorded figures

## Quick Wins

Small, self-contained changes that build on state and rendering the engine
already has. Most touch a single flag, key binding, or HUD field.

## Medium Effort

Features that add a new system to the engine: audio, new entity types, or a
second input path. Each one spans both the terminal and browser versions.

## Bigger Features

Substantial additions that change how a run plays or how the screen is laid
out. These carry the most risk to existing gameplay and are sequenced last.

## Polish

Presentation and platform refinements that do not change gameplay: rendering
quality, browser integration, accessibility, and performance headroom.

## Measurement

Probes that produce the figures quoted in comments, tests, TODO items and the
CHANGELOG. Each prints its method beside its numbers - grid, placement walk,
ship heights, range band, frame rate - so a figure can be rebuilt from the
repository alone instead of from scratch files in `.tmp`. Probes report; the
assertions stay in `test/`.

## Complete

Finished items, archived from `## Current` with the `From:` line recording
the roadmap section each one came from.

> 263 earlier items in `TODO-archive.md`, newest last.

- [x] The pause label's pulse reads as two inks alternating rather than one label pulsing
  - **Issue**: `drawPauseOverlay` draws the label on
    `pulse > 0.3 ? C.BRIGHT_YELLOW : C.BRIGHT_WHITE`, which is a threshold and
    not a fade, so the label switches outright between two inks every 2.0944s -
    63.1% of each period on `BRIGHT_YELLOW` and 36.9% on `BRIGHT_WHITE`, or
    1.32s and 0.77s. Measured off painted frames at 1400x900 with the overlay
    up, the swing between the two rungs is 1.070x of luminance over the label's
    cells - 1.047:1 rung to rung, stroke contrast 19.69:1 to 21.00:1, a factor
    of 1.067 - against a mean dE76 of 56.27 over the pixels carrying ink and
    79.76 at the most. Driven through the same frames, the pair this replaced in
    0.16.12 swung 8.713x of luminance, 2.442:1 rung to rung and 4.911x of stroke
    contrast, at a comparable dE76 of 60.45. So the brightness amplitude fell by
    a factor of 8.1 while the colour step did not move, and what used to read as
    one thing breathing now reads as two inks swapping places. The hierarchy the
    change was made for does hold: the label outranks its hint on both rungs in
    both schemes, 2.18x and 2.32x of stroke contrast with the overlay up.
  - **Goal**: either hold the label above its hint by a route that leaves the
    pulse a pulse - a second ink on the dim rung that is darker rather than a
    different hue, with the hint's own ink the lever rather than the label's - or
    accept the swap and stop calling it a pulse in `drawPauseOverlay`, both
    builds, so the next reader is not told an alternation is a pulse. Whichever
    way, the 3:1 floor on the hint row and the label-over-hint ordering that
    `test/palette-contrast.test.mjs` pins both stay.
  - From: UI/UX Override - the readings a browser took at 0.16.16
- [x] The wall thickness count is one row short at its near end
  - **Issue**: `src/render.ts:165-166`, `index.html:2942-2943` and
    `test/warp.test.mjs:472` all say of a browser pass over 150 frames at
    1400x900 that "every row from 3 to 32 drew 1 cell per side and every row
    from 33 to 46 drew 2". 1400x900 is a 140x50 grid, where `gameBottom` is
    `50 - FOOTER_ROWS` and the last row of the play area is 47. Counted over
    exactly 150 frames of the browser build at that size, walking outward from
    `tunnelSpan` over the same `WALL_CHARS` the case in `test/warp.test.mjs`
    uses: rows 3 to 32 drew 1 cell per side, rows 33 to **47** drew 2 - fifteen
    rows, not fourteen - and no row drew 3, so the rest of the claim holds. The
    figure was a reading of a window nothing in the suite opened; a case pinning
    both ranges at 140x50 was promoted into `test/warp.test.mjs` this run and
    passes in both builds, so the drawing is now held and only the prose is
    wrong.
  - **Goal**: give the second tier as rows 33 to 47 in all three places, and say
    the grid is 140x50 where the ranges are quoted, so the next reader can tell
    which window the count belongs to without rebuilding it.
  - From: UI/UX Override - the readings a browser took at 0.16.16
- [x] The label floor's band is wider than the probe's prose gives it
  - **Issue**: `test/probes/overlay-anchor.mjs:52-54` gives the 8px floor's band
    as "everything from 2563px to 3837px wide", and both ends are its own 7px
    sampling step rather than the band's edges. Read off the live cascade in
    Chromium, bisecting the width at each height the band covers: the first
    unlettered width is 2561 at 160px tall, **2560** at 161px, 2956 at 170px and
    3742 at 197px, with none at 198px - and from each of those onsets every
    wider viewport up to 3840px is unlettered too, so 3837 is where the sweep
    stops rather than where the band does. 2560x161 is outside the stated range
    and leaves both controls with no letter on them: `--ctl` solves to 29.5938px
    there, which puts `(var(--ctl) - 4px) / 3.2` at 7.998px, under
    `LABEL_FLOOR_PX`. The heights are right - 160px to 197px, walked integer by
    integer by the tight half of the axis - and the counts the probe prints are
    of its own sweep and unaffected.
  - **Goal**: give the band as the probe's sampled extent rather than as the
    band's own, or state the onset width as a function of height the way the
    cascade has it - `--ctl` falls under 29.6px once `2 * vw` passes
    `playpx - vh - 8px - 59.2px`, which is why the onset climbs from 2560px at
    161px tall to 3742px at 197px. Either reads; what the file should not say is
    that nothing narrower than 2563px goes unlettered.
  - From: UI/UX Override - the readings a browser took at 0.16.16
- [x] The banner field is called fixed where both builds take the wider of two
  - **Issue**: `test/hud-row.test.mjs:19-33` sends the next reader to the right
    quantity and then describes it wrongly. It says to do the counter-against-
    banner arithmetic "against BANNER_FIELD, not against a banner's text: the
    field is a fixed 20 cells centred", and closes that "'widen the banner' is
    no longer the figure to watch; raising BANNER_FIELD is." `drawBanner` takes
    `max(BANNER_FIELD, text.length)` in both builds - `src/render.ts:765` and
    `index.html:3510` - so a banner whose own string outgrows 20 opens the field
    exactly as raising the constant does, and the two are one lever rather than
    one live and one retired. `drawBanner`'s own docstring has it right at
    `src/render.ts:755-759` and `index.html:3503-3506`: the span "is widened to
    the text only if a banner ever outgrows the field - at which point the text
    is what has to fit, not the field". So the renderer and the case that
    reasons about the renderer disagree, in the sentence the case is built on.
    Nothing fails today, and that is why it reads as settled: the widest banner
    this row carries is `>> ASTEROID FIELD <<` at exactly 20, and
    `>> WARP LEVEL <n> <<` reaches 20 at a three-digit level and 21 at four,
    which opens the field at column 19 on the 60-column floor against a counter
    ending at column 9. What is wrong is the instruction. A reader who widens a
    banner toward the 42 the same paragraph works through - the field that
    "eats the `8` of `COMBO x8`" - is told by this file that widening a banner
    is not the figure to watch, and the case at lines 124-180 walks the current
    strings only, so nothing would catch it.
  - **Goal**: give the field as `max(BANNER_FIELD, text.length)` and name both
    ways it opens - the constant, and a banner's own string past 20 - so the 42
    the paragraph already carries through reads as a field however it is
    reached. The arithmetic below it is unaffected and stays: the field is 20
    for every banner the row carries today, which is what makes the 10-column
    gap at the 60-column floor the right figure. The two builds' own docstrings
    are the wording to follow rather than a second thing to keep in step.
  - From: Code Review Override - the banner field two sentences call fixed
- [x] **Decide whether Pages should deploy from Actions instead of the branch** -
  `gh api repos/isocialPractice/cmd-space-rider/pages` reports
  `build_type: legacy` with `source: {branch: main, path: /}`, so the site is
  GitHub's own branch build and any workflow added to `.github/workflows/` would
  be ignored rather than run. Nothing is broken: the game serves from the root
  and `docs/` serves beside it. The cost is that what gets published is whatever
  is on the branch, with no build step available to it. Flipping the source on a
  working site can take it down, so this wants a decision rather than a run:
  leave it as it is, or set `build_type=workflow` and add a workflow that
  uploads the root as the artifact.
  - **Decision**: Deploy from branch (*leave it as it is*)
  - From: Polish
