# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### UI/UX Override - the readings a browser took at 0.16.16

#### Found Issues

- [ ] The Tests paragraph on the development page is two screens of unbroken prose
  - **Issue**: `docs/development.html` holds its whole account of the suite in
    one `<p>` of 966 words and 5,292 characters. Read in Chromium against the
    page's own stylesheet, where `main` is `max-width: 80ch` over a 26.4px line
    box, that paragraph is a 750 x 1794.6px box - 68 lines, ~80 characters a
    line, 1.99 viewport-heights at 1400x900 and 4.25 at 390x844, and 13.7% of
    the page's whole 13,133px scroll height. Inside it are 18 sentences
    averaging 53.7 words, the longest 124, held together by 54 commas and no
    semicolons. The page offers no way in: one `h1`, three `h2`, and no `h3` or
    `h4` anywhere in 39,902 bytes, though `DESIGN_LANGUAGE.md` sets both on its
    type scale at 20px/700 and 16px/700. So the only index is the nav's
    Development dropdown with three anchors, and `#tests` lands the reader on
    the heading directly above this paragraph. Six more paragraphs on the page
    run over 300 words - 597, 441, 358, 347, 336 and 302 - and this is the one
    that grew, in five of the last six releases.
  - **Goal**: Resolve to [development-tests-paragraph.prompt.md](.claude/prompts/development-tests-paragraph.prompt.md)
  - From: UI/UX Override - the readings a browser took at 0.16.16
- [ ] The pause label's pulse reads as two inks alternating rather than one label pulsing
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
- [ ] The wall thickness count is one row short at its near end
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
- [ ] The label floor's band is wider than the probe's prose gives it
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

### Code Review Override - the banner field two sentences call fixed

#### Found Issues

- [ ] The banner field is called fixed where both builds take the wider of two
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

## Measurement

Probes that produce the figures quoted in comments, tests, TODO items and the
CHANGELOG. Each prints its method beside its numbers - grid, placement walk,
ship heights, range band, frame rate - so a figure can be rebuilt from the
repository alone instead of from scratch files in `.tmp`. Probes report; the
assertions stay in `test/`.

## Complete

Finished items, archived from `## Current` with the `From:` line recording
the roadmap section each one came from.

> 257 earlier items in `TODO-archive.md`, newest last.

- [x] The apex cells are given one ink of the two their band pulses between
  - **Issue**: `index.html:3003` says of the corridor's two top-row wall cells that
    "Each is DARK_BLUE U+2591, reads 1.07:1 within its own cell". Band 1 is
    `wallColor = pulse > 0.6 ? C.DARK_BLUE : C.BLUE` on
    `pulse = sin(state.time * 3 + row * 0.15) * 0.3 + 0.7`, which ranges 0.4 to
    1.0, so `> 0.6` holds wherever `sin > -1/3` - 60.8% of the cycle. The cells are
    `DARK_BLUE` for that share and `BLUE` for the other 39.2%, and a reader
    retuning them on this sentence finds a second ink it says nothing about. The
    verdict is unaffected: band 1 against the backdrop is the 1.01:1 to 1.03:1 the
    same comment records at `index.html:2948`, which covers both inks, so neither
    is readable. The second figure is in the same sentence - 1.07:1 is offered at
    `index.html:3006-3008` as "the same thing this comment records above for band 1
    at 1.01:1 to 1.03:1", and 1.07 is outside 1.01 to 1.03. Those are two different
    measures, a glyph against its own cell against a band against the backdrop, and
    the sentence does not say so, so a reader comparing the two numbers reads the
    comment as contradicting itself.
  - **Goal**: name both inks, or say the reading is of the one phase a paused
    screenshot freezes and that the other is `BLUE` inside the same recorded range.
    And separate the two measures where 1.07:1 meets 1.01:1 to 1.03:1, so a figure
    is not said to be the same as a range it sits outside. `src/render.ts:234`
    carries the 1.07:1 without either fault - no ink named, no range compared - so
    this one is `index.html` alone, and the two files should not be made to
    disagree in closing it.
  - From: Code Review Override - three figures the turn's own comments do not support
- [x] The negative control's count of GRAY rows resolves to three or five, not four
  - **Issue**: `test/palette-contrast.test.mjs:1037` closes the case with "GRAY is
    where four of these rows were", changed this turn from "all three of these rows
    were" when the walk went from 3 rows of one build to 8 of two. Of the rows the
    case now walks, those ever drawn in `GRAY` are `drawFooter`'s hint row, the
    title screen's key list and each versus half's legend - 3 named rows. Counted
    as the per-build rows the case actually walks it is 5, since 0.16.11 moved the
    footer row in "Both builds" and `src/menu.ts:311` says the title descriptions
    "were GRAY until 0.16.12", also both. Neither count is four, and none of the
    five rows added this turn was ever `GRAY` - the same docstring gives them as
    `BRIGHT_GREEN`, `GREEN` and `BRIGHT_MAGENTA`. `drawPauseOverlay`'s hint would
    make a fourth and is the one control row the docstring says is not walked here,
    so the likeliest reading of "four" is a per-build count with the terminal title
    screen's own key list left out of it.
  - **Goal**: three if the count is of named rows, five if it is of the per-build
    rows the case walks. Either reads; four is the one figure a reader cannot
    rebuild from the file, in the negative control of the case this release was
    spent widening.
  - From: Code Review Override - three figures the turn's own comments do not support
- [x] Nothing in the suite holds the rate the tunnel's pulse runs at
  - **Issue**: `src/render.ts:185` and `index.html:2940` both draw the walls off
    `sin(state.time * 3 + row * 0.15) * 0.3 + 0.7`, and the 3 is asserted
    nowhere. Verified rather than argued: put to `* 6` in both files, with
    `tsc` rerun, all 996 cases stay green. The apex case 0.16.15 added does not
    close it and cannot as written - its share is `pulse > 0.6` turned into
    `sin(...) > -1/3`, which is 60.82% of a period whatever the period is, so
    the figure belongs to the threshold alone and reads the same 438 of 720 at
    either rate. The one place the rate does reach that case is its window,
    `PERIOD = (2 * Math.PI) / 3` at `test/warp.test.mjs:569`, and it cuts the
    wrong way: a rate that is a multiple of 3 spans whole periods and passes,
    while a rate that is not spans a fraction of one and fails the case on a
    figure that is still true of the drawing. The rate is quoted in prose in
    both renderers' comments and at `test/palette-contrast.test.mjs:230`, which
    is the state four versions went on for the hint row's ink.
  - **Goal**: hold the rate off the drawing, in both builds, rather than
    widening the apex case - and then read the apex case's window off whatever
    holds it, so the two cannot drift apart. The apex's own ink is the reading:
    its DARK_BLUE-to-BLUE transitions are one period apart, so timing two
    successive ones over a window a few units long gives 2.0944 for the rate
    drawn and a different figure for any other. Counting the transitions
    instead does not separate every rate and is the trap to avoid - over a
    window of `2 * PI / 3` a rate of 4 flips twice, exactly as 3 does, while 6
    flips four times.
  - From: Code Review Override - the rate the tunnel's pulse runs at is pinned nowhere
- [x] The sampling margin is given as a third where the rate it names misses by a quarter
  - **Issue**: `test/warp.test.mjs:627-632` closes the window's rationale with "360
    readings to a declared period, so a gap is resolved to 0.28% of one and a wrong
    rate misses by at least a third of the figure". The resolution is right - `STEP`
    is `PERIOD / 360`, 0.278% - and the margin is not. "The figure" is the declared
    period the sentence has just been measuring in, 2.0944s, and the nearest wrong
    rate the same comment names is 4, whose period is 1.5708s: the miss is 0.5236s,
    a quarter of the declared figure and not a third. It is a third only of the
    measured gap, which is the one quantity in the paragraph the sentence is not
    written in, and that reading fails on its own terms anyway - a rate of 2.5
    misses by 16.7% of the measured gap and 3.5 by the same, both under a third
    either way. Unbounded as written: the claim is false for every rate inside 0.3%
    of 3, which is where the 0.28% resolution is what decides the case. The
    assertion is unaffected and stays - the tolerance is one `STEP`, not a third of
    anything - so what is wrong is the margin a later reader would size a
    re-sampling against.
  - **Goal**: give the margin as a quarter of the declared period and name the rate
    it is a quarter at, which is the 4 the paragraph above already singles out as
    the trap - 1.5708s against 2.0944s, 25.0%, against a resolution of 0.28%. Say it
    of the rates the case is built to catch rather than of "a wrong rate", since a
    rate arbitrarily close to 3 misses by arbitrarily little and the assertion
    catching it at one `STEP` is the real statement of the margin.
  - From: Code Review Override - two margins the new pulse case claims wider than they are
- [x] "Only a rate that changes the number of whole periods moves a count" is false at 5
  - **Issue**: `test/warp.test.mjs:613-618` justifies timing over counting with "over
    a window of `2 * PI / 3` a rate of 4 flips twice, exactly as 3 does, so a case
    built on the count would pass at 4 and report the rate held; only a rate that
    changes the number of whole periods in the window, such as 6 at four flips,
    moves a count at all". The first half holds and is worth keeping: counted over
    that window from the apex's own phase offset of `row * 0.15` at row 3, rate 3
    flips twice, rate 4 flips twice, rate 6 flips four times. The "only" does not. A
    rate of 5 holds 1.667 periods in the same window - one whole period, the same as
    3 and 4 - and flips three times, because what the window's end lands past is a
    crossing and not a period boundary. So a count does move at a rate that leaves
    the whole-period count alone, and the stated reason a count cannot separate
    every rate is not the reason. The case itself is sound and the negative controls
    pass: `* 6` into either `pulse` line under a constant still reading 3 fails
    naming 6.0000, and `* 4` fails naming 4.0000.
  - **Goal**: drop the "only" clause, or replace it with what the arithmetic
    supports - a count is the number of crossings of `sin(...) = -1/3` the window
    spans, which moves at some wrong rates and not at others, 4 being the one that
    does not. The true claim the paragraph needs is the weaker one it already makes:
    a count does not separate every rate, 4 against 3 being the case, which is why
    the gap is timed.
  - From: Code Review Override - two margins the new pulse case claims wider than they are
