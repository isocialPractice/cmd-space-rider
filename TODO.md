# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### Code Review Override - two margins the new pulse case claims wider than they are

#### Found Issues

- [ ] The sampling margin is given as a third where the rate it names misses by a quarter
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
- [ ] "Only a rate that changes the number of whole periods moves a count" is false at 5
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

- [ ] **Decide whether Pages should deploy from Actions instead of the branch** -
  `gh api repos/isocialPractice/cmd-space-rider/pages` reports
  `build_type: legacy` with `source: {branch: main, path: /}`, so the site is
  GitHub's own branch build and any workflow added to `.github/workflows/` would
  be ignored rather than run. Nothing is broken: the game serves from the root
  and `docs/` serves beside it. The cost is that what gets published is whatever
  is on the branch, with no build step available to it. Flipping the source on a
  working site can take it down, so this wants a decision rather than a run:
  leave it as it is, or set `build_type=workflow` and add a workflow that
  uploads the root as the artifact. **Do not flip this unattended.**

## Measurement

Probes that produce the figures quoted in comments, tests, TODO items and the
CHANGELOG. Each prints its method beside its numbers - grid, placement walk,
ship heights, range band, frame rate - so a figure can be rebuilt from the
repository alone instead of from scratch files in `.tmp`. Probes report; the
assertions stay in `test/`.

## Complete

Finished items, archived from `## Current` with the `From:` line recording
the roadmap section each one came from.

> 255 earlier items in `TODO-archive.md`, newest last.

- [x] "never for colour" is false of both files the new case names for it
  - **Issue**: the new case's docstring in `test/palette-contrast.test.mjs` rests
    its account of how the regression was missed on "test/menu-layout.test.mjs and
    test/versus.test.mjs read these same buffers for layout and never for colour".
    Both read `fg`. `test/menu-layout.test.mjs:256` returns
    `screen.fg[y * w + rows[y].indexOf(NAV_HINT)]` and asserts the two phases of
    the debug menu's navigation hint differ, which is a control row's colour being
    read; `test/versus.test.mjs:166` asserts `into.fg[at(2, 1)]` is
    `C.BRIGHT_RED` and `:987` reads `screen.fg` across the reading row. The point
    survives - neither pins which ink a row carries, which is why neither could
    catch the re-ink - but the reason given is one a reader checking it will find
    two counterexamples to in the first file they open.
  - **Goal**: say that neither file asserts which ink a row is drawn in, rather
    than that neither reads colour, and name the navigation hint's pulse as the
    nearest thing the suite already had, since it is a control row read for
    movement and not for legibility.
  - From: UI/UX Override - the pulse, the paper and the two cells at the top of the corridor
- [x] `drawFooter`'s comment sends a reader to a case it says weighs the other build
  - **Issue**: `src/render.ts:987-992` sits directly on the hint row this turn
    pinned and says of `test/palette-contrast.test.mjs` that "It weighs nothing of
    this build, and says so in its own header: a terminal's colours belong to its
    emulator, so there is no hex here for an assertion to read. A reader of this
    file is being sent to a case about the other one." The turn is what made all
    three clauses false: the control legends case now loads the terminal build and
    walks this exact line, and that file's header says so in the opposite words at
    `test/palette-contrast.test.mjs:67-78` - "The control legends case at the foot
    of the file still weighs both builds". Verified rather than argued: with line
    993 put to `C.GRAY` and `tsc` rerun, the case fails with "terminal, dark:
    drawFooter's control hint row in a run is drawn in C.GRAY at column 20", so
    the sentence saying nothing weighs this build is contradicted by the assertion
    that names it. The chain arrives here too - `src/menu.ts:323` sends a reader to
    this comment for where the figures come from - so the one sentence a re-inker
    of either build reaches tells them the suite cannot see the change, which is
    the belief that cost 0.16.11 and 0.16.12 four versions on one decision.
  - **Goal**: say what the case now holds of this build. The accurate split is the
    one the test's own header already draws: no hex is read out of `src/` or
    `out/`, and what carries over is which `C` index an instruction may be drawn
    in, which `test/parity.test.mjs:330-334` makes shared by asserting the two
    builds' `C` maps name the same number for every colour. Weigh `src/render.ts:258`
    in the same pass - "Nothing in the suite weighs this build's own colours, and
    nothing can: they are the emulator's" is scoped to the band hex by the sentence
    before it and still reads as an absolute - because one decision stated in two
    places and drifting is what `Hint Row Ink 1` to `3` spent three turns on.
  - From: Code Review Override - three figures the turn's own comments do not support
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
