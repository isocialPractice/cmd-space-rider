# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### Code Review Override - three figures the turn's own comments do not support

#### Found Issues

- [ ] `drawFooter`'s comment sends a reader to a case it says weighs the other build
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
- [ ] The apex cells are given one ink of the two their band pulses between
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
- [ ] The negative control's count of GRAY rows resolves to three or five, not four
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

> 251 earlier items in `TODO-archive.md`, newest last.

- [x] The label's hue step is given for dark alone and light is under half of it
  - **Issue**: the same paragraph closes its rate argument at `index.html:3799`
    "across a hue step of 170 of rgb distance in dark" and gives nothing for
    light, in a function whose next paragraph carries both schemes for the ink
    figures. `src/render.ts` does not carry the sentence at all. 170 is the rgb
    distance between `BRIGHT_YELLOW` `#ffff55` and `BRIGHT_WHITE` `#ffffff`,
    which is dE76 79.8; the same two rungs in light mode are `LIGHT_INK`'s 11 at
    `#403200` and 15 at `#101014`, which is 62 of rgb distance and dE76 36.5.
    Read off the composited screen at 1400x900 with `#crt` up, as whole-cell
    means over the label's lettered cells, the step is dE76 19.2 in dark against
    4.0 in light - both inks are near-black on light paper, so the cell barely
    moves even where the glyph does. The verdict the paragraph reaches holds in
    both schemes and holds more easily in light, since a weaker step is further
    from reading as two states. Nothing is under a floor: both rungs clear the
    hint in both schemes, as `test/palette-contrast.test.mjs` holds. The two
    sites are also confirmed to carry the same step as each other - the banner
    measured dE76 19.7 dark and 4.2 light on its own letters - so the hold
    length is the only cue that separates the label from the banner, which is
    what the paragraph argues and is worth saying in those words.
  - **Goal**: give the step for both schemes where it is quoted, or say it is
    dark's and that light's is smaller. Whether light wants a wider
    pair is a `LIGHT_INK` question for a person, and it is the same pair the
    completed item above left alone for the same reason: 11 reaches a buffer from
    ten places in `index.html` and 15 is the deepest ink the scheme has.
  - From: UI/UX Override - the pulse, the paper and the two cells at the top of the corridor
- [x] In dark mode there is no apex at the top of the corridor to see
  - **Issue**: `drawTunnel`'s new sentence, at `index.html:2996`, says "what a
    screenshot shows at the top of the corridor is an apex converging to a point
    beneath a full-width green bar". The count
    behind it is exact and reproduces: frozen at 1400x900 with `#crt` up, row 3
    carries 2 wall cells and nothing else, at columns 67 and 73 of 140, which is
    1.43%, with `tunnelSpan(3)` giving 67..73 and `thickness` 1 per side; the bar
    above is 136 `BRIGHT_GREEN` cells at columns 2..137; and the two cells read
    dE76 101.9 and 101.8 against the bar where the other 134 columns inside the
    border read mean 86.6, against the 104 and 84 recorded. What the screen adds
    is that in the dark scheme those two cells cannot be seen: each is `DARK_BLUE`
    `U+2591`, reads 1.07:1 within its own cell, and is dE76 4 from the unpainted
    backdrop two columns away on its own row. They are not lost under the bar -
    they are under the contrast at which anything reads, which is the same thing
    the function already records for band 1 at 1.01:1 to 1.03:1. In light mode
    they are visible, at 8.85:1 and dE76 9.2. Dark is the scheme `index.html`
    publishes.
  - **Goal**: say that the apex is a dark-mode screenshot's two invisible cells
    rather than a point a player meets. It strengthens the argument the paragraph
    is making rather than weakening it: a boundary that cannot be seen is a
    smaller reason to move the far end than a two-cell meeting, which is already
    a smaller reason than a line across the screen. The three recorded repairs
    below it want the same qualifier in both builds - `index.html:3021` and
    `src/render.ts:240` both end that list with "it is 2 cells of 140 wide",
    and "what a player meets at the top of the corridor" is what the third one
    turns on.
  - From: UI/UX Override - the pulse, the paper and the two cells at the top of the corridor
- [x] The 3:1 floor holds one build and three of the rows the rule it states names
  - **Issue**: the new case in `test/palette-contrast.test.mjs` loads the browser
    engine alone, so the terminal build's own control legend is asserted nowhere:
    putting `src/render.ts:985` back to `C.GRAY` leaves 992 of 992 cases passing,
    which is the hole the case was written to close, still open on one side. The
    terminal title screen is covered only by inference - `src/menu.ts:333` on
    `C.GRAY` fails two cases in `test/parity.test.mjs`, which compares the two
    builds' `renderTitleScreen` buffers cell for cell, so a re-ink of both builds
    at once is caught on the browser side alone and a re-ink of the terminal side
    alone is caught as a disagreement rather than as a contrast failure. Separately
    the floor is stated as a rule about every row that tells a player which keys to
    press, and `docs/development.html` publishes it in those words, while five rows
    that do exactly that sit outside it: the title screen's
    `[ PRESS ENTER TO LAUNCH ]` and `drawVersusHint`'s
    `[ V ] TWO-PILOT SPLIT SCREEN`, `renderDebugMenu`'s
    `[ ↑↓ SELECT • ENTER LAUNCH ]`, `renderNameEntry`'s hint row, and
    `renderGameOver`'s `[ PRESS ENTER TO RELAUNCH ]`. Nothing is under the floor
    today - four of the five are `BRIGHT_GREEN` at 15.82:1 and `GREEN` at 6.75:1
    dark and the versus hint is `BRIGHT_MAGENTA` at 8:1 - so no screen is wrong;
    what fails is the claim, and it is a sample written as a set, which is the
    defect this release spent five entries closing elsewhere.
  - **Goal**: bring the terminal build's footer hint row into the same case, which
    is the one control legend in the repository with no assertion of any kind on
    its ink, and then either walk the other five rows with it or say in the case's
    docstring and in both docs pages which rows the floor holds and which it does
    not. Naming the set is cheap and makes the published sentence true; walking it
    is what the rule asks for. `instructionRows` reads the browser build's array
    out of `index.html`, so a terminal arm wants the same rows off `out/menu.js`
    rather than a second reader.
  - From: UI/UX Override - the pulse, the paper and the two cells at the top of the corridor
- [x] The shield bar is credited with four columns it does not draw
  - **Issue**: `index.html:2993` and `src/render.ts:228` both say that over "the
    other 138 columns" at the corridor's top row the same height is the shield
    bar's own bottom edge. The bar is `barWidth = w - 4` drawn from `barStart = 2`
    (`index.html:3480`, `src/render.ts:782`), so on the 140-column grid the
    sentence is about it runs columns 2 to 137 - 136 cells - while the HUD puts
    `║` at columns 0 and 139 and leaves 1 and 138 undrawn. Of the 138 non-wall
    columns on that row only 134 carry the bar above them, so the figure credits
    the bar with the four columns at the frame. The argument it supports is
    untouched, and the reading beside it was taken over 134.
  - **Goal**: say 134 of the other 138 where the figure is quoted, in both builds,
    with `barWidth = w - 4` from `barStart` 2 as the reason it is not the whole
    row. The release note for 1.0.0-alpha.0.16.13 was corrected in place by the
    code review this turn and already reads that way, so the two comments are what
    is left.
  - From: UI/UX Override - the pulse, the paper and the two cells at the top of the corridor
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
