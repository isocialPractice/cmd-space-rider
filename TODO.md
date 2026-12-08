# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### Code Review Override - the word the pause label kept outside one file

#### Found Issues

- [ ] Three engine and parity cases still call the pause label's alternation a pulse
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
- [ ] The probe's staircase paragraph says the onset only ever jumps outward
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
- [ ] The new entry budget's largest term is the one nothing counts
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

> 268 earlier items in `TODO-archive.md`, newest last.

- [x] The cap's comment says the panel wants 612px of window, and a browser needs 624px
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
- [x] The 26-character entry budget leaves out the scrollbar the new cap introduces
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
- [x] The probe's corrected band sentence calls a rectangle half of it is lettered "every viewport"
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
