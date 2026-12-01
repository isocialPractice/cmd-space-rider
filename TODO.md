# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### UI/UX Override - the pulse, the paper and the two cells at the top of the corridor

#### Resolve Issues

- [ ] Banner Duty Count 1
  - **Issue**: the decision verifies and one of the figures it is written on does
    not. `drawPauseOverlay`'s new paragraph, at `index.html:3795` and
    `src/render.ts:1100`, says `[ NEW BEST ]` "came back 55.6% yellow to 44.4%
    white in unbroken spans of 0.33s and 0.30s". `sin(uiTime * 10) > 0` holds
    over exactly half of every period, so the banner's share is 50% by
    construction and its two holds are the same length. Driven in chromium at
    1400x900 with `#crt` up, reached the way a player reaches it - a best of 2000
    on the state, flown until the engine's own crossing test raised the flash on
    frame 333 - and counted off 400 painted frames with the flash held up, the
    banner came back 202 yellow to 198 white, 50.5% to 49.5% over 21.17 cycles,
    in unbroken spans of 0.311s and 0.313s. Over 200 start phases at the
    engine's exact `1/30` step the share runs 49.3% to 50.7% on a 400-frame
    watch and 46.6% to 53.4% on the 58 painted frames the flash's own 2s
    supplies, so 55.6% is outside the range of any watch of it; 0.322s and
    0.300s is what a short watch gives, which is where 0.33s and 0.30s came
    from. The reading the paragraph is for is unaffected and confirmed: the
    label's own 65.3% to 34.8% in spans of 1.32s and 0.772s is inside the
    59.5% to 65.3% band a 400-frame watch of its sine has, and 0.772s against
    0.313s is 2.47x, so "2.5x as long" holds. Everything else in the paragraph
    reads on screen - a pixel diff of the two rungs over the whole 7000-cell
    grid moves 8 cells and they are the label's own 8, in both schemes, so
    nothing a reader takes as content changes between rungs.
  - **Goal**: make the banner's half of that paragraph say 50% to 50% in unbroken
    spans of about 0.31s each, in both builds, and say that the share is the
    sine's own rather than a count - a symmetric blink counted over three cycles
    gives a lopsided answer, which is the arithmetic that produced 55.6%. The
    conclusion drawn from it stays as it is. `test/browser-engine.test.mjs` now
    counts both duties off painted buffers and holds the ratio between 2x and
    3x, so the figure has somewhere to be checked against.
  - From: UI/UX Override - the three inks that moved, read on a screen

#### Found Issues

- [ ] The label's hue step is given for dark alone and light is under half of it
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
- [ ] In dark mode there is no apex at the top of the corridor to see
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
- [ ] The 3:1 floor holds one build and three of the rows the rule it states names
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
- [ ] The shield bar is credited with four columns it does not draw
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
- [ ] "never for colour" is false of both files the new case names for it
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

> 245 earlier items in `TODO-archive.md`, newest last.

- [x] On paper the pause label is level with its hint as a block of ink
  - **Issue**: the re-ink clears the hint on stroke contrast in both schemes and
    `test/palette-contrast.test.mjs` now pins that, but light mode clears it on
    that measure alone. Read at 1400x900 with `#crt` up, ink as the darkest pixel
    of a cell against its own 90th-percentile paper: the label is 17.43:1 on the
    `BRIGHT_WHITE` rung and 12.97:1 on the `BRIGHT_YELLOW` one against the hint's
    8.93:1, which is the ordering the change was made for - but ink per cell is
    47.4 and 45.7 against 44.7, so 1.06x and 1.02x, and over the whole element
    the hint is ahead, 402 against 365 on nine cells to eight. Dark gives 2.72x
    and 2.54x on the same measure. So on paper the two rows still put out the
    same amount of light, and the label reads as the louder only in the stroke.
    The comment calls this out for the state before the change - "ink per cell
    dead level in both phases" - and does not say that half of it is still true
    after.
  - **Goal**: decide whether light wants more than the ordering it has. The pair
    is `LIGHT_INK`'s 11 and 15 at `#403200` and `#101014` against 7's `#4a4a52`,
    and the cheapest lever is the hint rather than the label, since 7 is three
    sites' ink and 15 is the deepest the scheme has. If nothing moves, the
    per-cell figure belongs beside the ratios in `drawPauseOverlay`'s comment, so
    a dark-mode margin is not left standing for both schemes.
  - From: UI/UX Override - the three inks that moved, read on a screen
- [x] The far end's boundary with the shield bar is two cells of a hundred and forty
  - **Issue**: the depth ramp's comment makes that boundary part of a decision -
    "the far band's own termination against the shield bar is what a player meets
    at the top of the corridor, so a decision about the far end is partly a
    decision about that boundary" - and gives dE76 104 with the overlay up and
    127 with it off. Both figures come back exactly, and neither says how wide
    the boundary is. Frozen at 1400x900 with `#crt` up, the corridor's own top
    row carries 2 wall cells, at columns 67 and 73 of 140, because `tunnelSpan`
    tapers the corridor from 7 columns at the far end to 135 at the mouth and
    `thickness` is 1 cell per side up there. dE76 104.4 is measured on those two
    cells. Over the other 138 columns the same height reads mean dE76 84, and
    that is the HUD shield bar's own bottom edge against the unpainted backdrop,
    which is drawn whether or not a corridor is under it. What the screenshot
    shows at the top of the corridor is an apex converging to a point beneath a
    full-width green bar, so the straight line across the screen belongs to the
    HUD and the corridor contributes 1.4% of it.
  - **Goal**: say how wide it is where the figure is quoted, in both builds'
    copies of the ramp comment, and let the decision weigh it accordingly - a
    two-cell meeting is a smaller argument for moving the far end than a line
    across the screen would be. The taper is the figure that carries it and is
    already measured: 7 columns at the far end against 135 at the mouth.
  - From: UI/UX Override - the three inks that moved, read on a screen
- [x] Nothing in the suite pins the two sites this turn moved off GRAY
  - **Issue**: 0.16.12 moved the title screen's key descriptions and each versus
    half's key legend off `GRAY`, and the suite cannot tell. The new case in
    `test/palette-contrast.test.mjs` walks the pause overlay's label against its
    hint, and `TEXT_CONTRAST` holds the ink ratios, but no case asserts which
    ink either of those two sites is drawn in: `test/menu-layout.test.mjs` and
    `test/versus.test.mjs` read the drawn buffer for layout and never for colour,
    and what `GRAY` is asserted on anywhere in `test/` is three other sites - the
    ghost ship in `replay-ghost.test.mjs`, the page shell's own two inks in
    `browser-shell.test.mjs`, a docs-site token in `docs-site.test.mjs` - plus
    its two ratios in `TEXT_CONTRAST`. So `index.html:4046`,
    `index.html:4905` and `src/menu.ts:329` could go back to `GRAY` at 2.82:1
    and 990 cases would stay green - which is how both sites were missed at
    0.16.11 in the first place, four versions on one decision.
  - **Goal**: a case that reads the ink rather than the layout. It needs no
    browser and no new dependency: render the title screen and a versus round
    into a `ScreenBuffer` the way those two files already do, walk the
    instruction rows and the half's legend row, and assert that every cell
    carrying a letter is drawn in an ink whose `TEXT_CONTRAST` entry clears the
    3:1 floor in both schemes - which fails on `GRAY` by name without naming
    `WHITE`, so a later re-ink to a third legible colour still passes. The same
    walk covers the footer's hint row, so the three sites 0.16.11 and 0.16.12
    moved are pinned together rather than one at a time.
  - From: UI/UX Override - the three inks that moved, read on a screen
- [x] Hint Row Ink 3
  - **Issue**: the re-inks are right and both sentences the item asked to be
    made true count less than the code draws. The title screen's key list, at
    `index.html:4032` and `src/menu.ts:313`: "every even part is a key name and
    every odd one is prose, so the whole of ' - steer ship', ' - boost  |  ',
    ' - fire pulse cannon' and the undivided 'Dodge obstacles / Collect energy
    orbs / Survive!' row" sat in `GRAY`. The odd parts of `instructions` are
    five and a row, not three and a row: `' or '` joins `WASD` to `ARROWS` in
    the first row and `' - barrel roll'` is the whole description of the
    `Q / E` row, and both were `GRAY` and are `WHITE` now with the rest. "The
    whole of" is what makes it wrong rather than short - a reader checking the
    claim against the array finds a key description the sentence says nothing
    about. And the list of what `GRAY` is left on, at `index.html:3634`,
    `src/render.ts:961` and `test/palette-contrast.test.mjs:431`, which this
    chain asked to "name what it is actually left on", misses the same two
    sites in both builds: the mine's dim blink phase, `index.html:3055` and
    `src/render.ts:318`, where `blink?C.BRIGHT_RED:C.GRAY` alternates on
    `sin(time*8)`, and the inactive slot's rule under the name entry,
    `index.html:3992` and `src/menu.ts:261`, where `active?ink:C.GRAY` draws
    `'─'` for every slot not being typed into. Neither carries an
    instruction, so the headline claim holds; it is the enumeration under it
    that does not.
  - **Goal**: make both count what the code draws. The key list can name the
    two missing fragments, or drop the enumeration for the rule above it, which
    is exact on its own - "every even part is a key name and every odd one is
    prose" already says which half moved and the list after it adds nothing a
    reader cannot derive from the array three lines up. The left-on list wants
    the mine's dim phase and the name-entry rule added in all three places, or
    a closing phrase saying it is examples rather than the set. The copies have
    to land together: `Hint Row Ink 1` and `Hint Row Ink 2` were both one
    decision stated in several places and drifting, and this is the third turn
    of it.
  - From: UI/UX Override - the five readings a stub DOM cannot take
- [x] `LIGHT_INK`'s entry for 11 names two of the ten sites that draw it
  - **Issue**: `index.html:332` gained a sentence this turn that scopes index 11
    to two drawing sites - "11 carries both: the label's bright rung and the
    ' MUTED ' flag" - and `C.BRIGHT_YELLOW` reaches a buffer from ten places in
    that file: the combo multiplier at `:3470`, the `>> WARNING <<` banner at
    `:3538`, the boss's last quarter of HP at `:3549`, the `[ NEW BEST ]` banner
    at `:3557`, the footer's mute strip at `:3678`, the pause label's bright
    rung at `:3762`, the leaderboard's first place at `:3935`,
    `N E W   H I G H   S C O R E` at `:3965`, `drawMuteLabel` at `:4182` and the
    versus result panel's first line at `:4940`. "Both" is what makes it wrong
    rather than short: anyone retuning `LIGHT_INK[11]` on that sentence would be
    re-inking two banners, a boss readout, a combo multiplier and two
    first-place rows without being told. The half of the sentence about index 3
    is right - nothing draws it, which the set assertion in
    `test/palette-contrast.test.mjs` now holds - and the neon paragraph four
    lines below is the shape the other half wants, naming its four undrawn
    indices exactly.
  - **Goal**: say what 11 carries. The short accurate form is that 3 is drawn
    nowhere and 11 is drawn widely, with the pair's heading left as the
    derivation it records rather than read as a draw-site list; the long one
    names the ten the way the neons name their four. Either way the sentence
    should not put a count on it that the same file contradicts ten lines later.
  - From: Code Review Override - two comments that count less than the code draws
