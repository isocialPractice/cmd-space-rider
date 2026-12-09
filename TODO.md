# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### Code Review Override - what the counted dropdown row leaves unstated

- [ ] The counted panel start assumes a row as wide as the viewport, and the bar caps itself
  - **Issue**: `test/docs-site.test.mjs:1287-1303` counts the Development
    panel's start from `.nav-bar`'s own `padding-left` outward, then takes the
    room as `bounds[0] + 1 - start` - the viewport's right edge less a distance
    measured from the bar's left edge. Those share an origin only while the bar
    is as wide as the viewport. `.nav-bar` carries
    `max-width: 1100px; margin: 0 auto`, and the comment at 1232-1234 states the
    premise without asserting it: "The row is under the 1100px `.nav-bar` caps
    itself to, so `margin: 0 auto` adds nothing". Widening the breakpoint is
    caught, because `ROOM` is asserted at 249.63 and moves with `bounds[0]`.
    Narrowing the bar's own cap is not, because neither term moves. Verified:
    with `.nav-bar` at `max-width: 900px` and the bound left at 950px the case
    passes unchanged, still reporting 701.37px of start and 249.63px of room,
    while the browser centres a 900px bar in a 951px row with a 25.5px auto
    margin each side - the panel starts at 726.87px and has 224.13px, which is a
    budget of 21 against the 24 asserted. The longest entry written is 22, so the
    sheet would already draw `Contrast as arithmetic` to 958.33px, 7.33px past a
    `position: fixed` right edge nothing can scroll to, with this case green.
  - **Goal**: assert the premise the comment already states, where the row is
    counted - that `bounds[0] + 1` is at most the `max-width` `.nav-bar`
    declares, read through `declIn('wide', '.nav-bar')` the way its padding and
    gap already are - so a cap narrowed under the row fails here instead of
    shrinking the real room by half the difference while the walk reports the
    old one. The counting is otherwise right and does not move; this is its one
    term that is a premise rather than a reading.
  - From: Code Review Override - what the counted dropdown row leaves unstated
- [ ] The budget's own comment counts four terms where the case rests on five
  - **Issue**: `test/docs-site.test.mjs:1189` opens the rewritten comment with
    "The budget rests on four terms, and 0.16.18 restated three of them as
    browser readings". `budget` at line 1309 is
    `Math.floor((ROOM - entry - panel - SCROLLBAR) / ADVANCE)`, which is five
    terms, and the comment's own account of them splits the same way the
    release note does: three restated - `ROOM`, `SCROLLBAR`, `ADVANCE` - and two
    counted, `entry` at 26px and `panel` at 10px, asserted on two lines of their
    own at 1212-1213. The comment the rewrite replaced said "The two terms that
    are the sheet's own are counted" and named no total, so the total is new and
    it is one short. A reader going looking for the fourth term has to guess
    whether it is the entry's framing, the panel's, or the two read as one.
  - **Goal**: say five, and let the sentence's own next clause keep doing the
    split it already does - three restated in 0.16.18, two the sheet's own. The
    rest of the comment is accurate and does not move: the second paragraph's
    "Two readings stay restated" is right, and so is every figure in both.
  - From: Code Review Override - what the counted dropdown row leaves unstated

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

> 271 earlier items in `TODO-archive.md`, newest last.

- [x] The feature list still tells a player the pause label pulses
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
- [x] The contrast case keeps the word its own new docstring was written to retire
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
- [x] Three engine and parity cases still call the pause label's alternation a pulse
  - **Issue**: 0.16.18 brought `test/palette-contrast.test.mjs`'s five
    references into step with the rename `drawPauseOverlay` took in 0.16.17,
    and the item scoped itself to that file, so nine more went untouched one
    file over. `test/browser-engine.test.mjs` says at line 402 that "the label
    alternates between two inks rather than pulsing" and then names its own
    case `the PAUSED label still pulses across paused frames` at line 337,
    with "The label pulse is the one thing meant to move" at 263 and "Sweep a
    full pulse cycle" at 345. `test/terminal-engine.test.mjs` carries that
    same comment at 239 and that same test name at 248.
    `test/parity.test.mjs` has "the PAUSED label pulses in both builds and
    nothing else may" at 680, "Long enough to cross the label pulse trough" at
    695, "pass whether the label pulsed or not" at 697, and the assertion
    message `the PAUSED label should still be pulsing` at 708. Nine sites, two
    of them test names and one an assertion message, all three printed on
    every run - so the loudest statement the suite makes about this label is
    the one the repository spent two versions retiring, and one file states
    both readings four hundred lines apart. Nothing fails: `phase > 0.3`
    picks between BRIGHT_YELLOW and BRIGHT_WHITE, measured at 1.047:1 rung to
    rung, which is the swing that made "pulse" the wrong word for it.
  - **Goal**: bring the nine into step with `drawPauseOverlay` in both builds
    and with `test/browser-engine.test.mjs:395-404`, the two test names and
    the assertion message included - "alternation" or "alternates" for the two
    rungs, "period" for a share of the cycle. Leave every other `pulse` in the
    three files exactly as it is: `test/parity.test.mjs:101-108` is
    `TUNNEL_PULSE_RATE` by name, `test/browser-engine.test.mjs:318` is the
    four prompt pulses, and each of those swings a bright ink against its own
    dim one, which is the brightness the word is for here. This is the pause
    label's nine references and not a rename across three files.
  - From: Code Review Override - the word the pause label kept outside one file
- [x] The probe's staircase paragraph says the onset only ever jumps outward
  - **Issue**: `test/probes/overlay-anchor.mjs:65-72` gives the shape of the
    onset as "the onset walks a few pixels inward as the window grows taller
    and then jumps outward at each new row", and the sentence above it, which
    0.16.18 rewrote, now sends a reader there for the staircase it names. One
    of the steps goes the other way. Rebuilt integer by integer through
    `test/page-style.mjs` and `fitGrid` over every width from 2500px to 3840px
    at every height from 150px to 210px, the onsets run 2561px at 160px tall
    down to 2557px at 167px, 2956px at 168px down to 2953px at 175px, 3353px
    at 176px down to 3351px at 179px, and then **3300px at 180px** - a step
    51px inward rather than outward - before resuming 3300px down to 3297px at
    188px and jumping to 3746px at 189px. The six onsets the paragraph lists
    are each exact and so is every other figure in it; it is the
    generalization between them that a reader would check against the walk and
    find one counterexample to.
  - **Goal**: either say that the onset jumps at each new row without saying
    which way, or name the 180px step as the exception, so the paragraph
    describes the staircase the walk prints rather than a monotone one. The
    sentence above it is correct as it stands and does not move again.
  - From: Code Review Override - the word the pause label kept outside one file
- [x] The new entry budget's largest term is the one nothing counts
  - **Issue**: `docs: no dropdown entry is written past the room its panel
    has` in `test/docs-site.test.mjs:1128` counts the two terms the sheet owns
    - the entry's 26px of framing and the panel's 10px - and restates three
    browser readings, of which `ROOM = 249.63` is by far the largest. That one
    is not a property of the font or of the window: it is 951px less the
    701.37px the Development group's panel starts at, and where the panel
    starts is the sum of the menu entries drawn before it. Rename a top-level
    entry longer - `Quickstart` to `Quick Start Guide`, say - and the panel
    moves right, the room shrinks by the difference, and this case goes on
    passing against a budget of 24 that the site no longer has. That is the
    same drift on the same line of the same comment that the case was added to
    stop, and the case's own comment names the boundary without closing it.
  - **Goal**: count the panel's start from the markup and the sheet the case
    already reads - `.nav-bar`'s own padding and `--s4` gap, the brand's
    `--s5` mark and its text, the `.menu` `--s1` gaps, and each preceding
    entry's `.menu a` box and `.sub-toggle` caret - against the restated
    8.203px advance, and assert it is 701.37px before deriving the room from
    it. Then a renamed top-level entry fails here rather than leaving the
    budget beside `.sub` describing a row the site no longer draws. The 15px
    scrollbar and the advance stay restated readings; those two genuinely
    cannot be counted from the repository.
  - From: Code Review Override - the word the pause label kept outside one file
