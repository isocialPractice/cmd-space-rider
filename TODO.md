# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### UI/UX Override - the three inks that moved, read on a screen

#### Found Issues

- [ ] The precedent the pause label's new pair leans on blinks where this pulses
  - **Issue**: `drawPauseOverlay`'s comment takes `BRIGHT_WHITE` for the dim
    rung partly on a precedent - "is the pair `[ NEW BEST ]` already blinks on
    for the same reason" - and the same sentence is in `src/render.ts`. The pair
    is the same and the reading is not, because the two are driven at different
    rates. Counted off painted frames at 1400x900, not taken from the sine:
    `[ PAUSED ]` runs `sin(uiTime*3)*0.5+0.5 > 0.3` and came back 257 yellow
    frames to 143 white out of 400, 64.3% to 35.8% against the sine's own 63.1%
    to 36.9%, in unbroken spans of 1.34s and 0.75s. `[ NEW BEST ]` at
    `index.html:3557` runs `sin(uiTime*10) > 0` and came back 55.6% to 44.4% in
    unbroken spans of 0.33s and 0.30s. So the label holds its white rung 2.5x as
    long as the banner holds its own, on a hue step of 170 of rgb distance in
    dark. The request asked whether a label flashing yellow to white reads as one
    label pulsing or as two states of something, and the figure that decides it
    is the hold rather than the pair. Everything else about the change verifies:
    before, the dim rung was `YELLOW` at 4.01:1 and 0.44x the hint's stroke
    contrast, so the hint was the louder; after, it is 21:1 and 2.32x, and both
    rungs clear the hint in both schemes.
  - **Goal**: decide whether a 0.75s hold on the other ink still reads as one
    label, and make the comment say what was decided. If it does, the precedent
    wants the rate written beside it - the same pair at a third of the rate - so
    the next reader is not sent to a 0.3s blink for a 0.75s hold. If it does
    not, the rung is not the only lever: `sin(uiTime*3)` is the pause overlay's
    own and nothing else reads it, so the rate can move without touching the
    pair. Neither is free, and both want eyes on the screen rather than a
    figure: a faster pulse on a paused screen is a different kind of attention
    from a slow one.
  - From: UI/UX Override - the three inks that moved, read on a screen
- [ ] On paper the pause label is level with its hint as a block of ink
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
- [ ] The far end's boundary with the shield bar is two cells of a hundred and forty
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
- [ ] Nothing in the suite pins the two sites this turn moved off GRAY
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

### Code Review Override - two comments that count less than the code draws

#### Resolve Issues

- [ ] Hint Row Ink 3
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

#### Found Issues

- [ ] `LIGHT_INK`'s entry for 11 names two of the ten sites that draw it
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

> 239 earlier items in `TODO-archive.md`, newest last.

- [x] The tunnel wall's thickness cue never reaches its third tier
  - **Issue**: `drawTunnel` sets `const thickness=max(1,floor(t*3))` and the
    comment above the ramp counts thickness among the cues the depth is carried
    by. `t` is `(row-gameTop)/gameH` over `row < gameBottom`, so it never
    reaches 1 and `floor(t*3)` never reaches 3: the expression gives 0 over the
    first third, 1 over the second and 2 over the last, and `max(1, ...)` folds
    the first two into one. Counted over 150 frames at 1400x900, every row from
    3 to 32 drew 1 cell per side and every row from 33 to 46 drew 2, with no
    row anywhere drawing 3. So the cue has two tiers rather than three, its one
    step sits at t=0.667, and that step lands inside band 3 rather than on any
    of the glyph ramp's own boundaries at 0.2, 0.5 and 0.8.
  - **Goal**: decide whether two tiers were meant. `1+floor(t*3)` is the
    three-tier form and steps at 0.333 and 0.667, neither of which is a glyph
    boundary either, so the choice is really between leaving it at two and
    picking steps that agree with the ramp. It is not free: a third cell per
    side takes two more columns out of the visible corridor at the mouth, which
    is the drawing rather than the geometry - `tunnelSpan` is what the ship is
    held between and nothing here touches it - so it wants eyes on a screen
    before it is taken. `test/warp.test.mjs` walks outward from `tunnelSpan`
    collecting whatever glyph it finds, over the four-glyph set, and a thicker
    wall adds cells without adding a fifth glyph, so it is not in the way.
  - From: UI/UX Override - the two re-inked hint rows, and the depth ramp left
    alone
- [x] On paper the hint row reads level with the HUD it sits under
  - **Issue**: `drawFooter`'s comment gives up the hierarchy and argues the HUD
    recovers it through hue - "The HUD keeps its own voice through hue, being
    cyan" - and every figure behind that was the dark scheme's. In light mode
    both halves are weaker, and this is the reading the completed item asked
    for and did not take. At 1400x900 with `#crt` up, ink read as the darkest
    pixel of a cell against its own 90th-percentile paper: the hint row is
    7.62:1 (6.28:1 at the worst cell, 4.52:1 on the scanlined rows) and the HUD
    score row is 7.48:1, so the hint row is the louder of the two by stroke,
    1.02x, by ink per cell, 1.36x, and by the whole element, 1403 against 717.
    With the overlay down the order comes back, 7.85:1 against 13.53:1, so the
    overlay is what decides it: its vignette is a function of distance from the
    screen centre, and the hint row is centred while the HUD sits in the top
    corners. The hue argument is thinner on paper too - the HUD's cyan resolves
    to `#00565f` and reaches the screen at `0,19,21`, 21 of chroma, against the
    hint row's `43,43,48` at 5, where dark gives `85,255,255` at 170 against
    `WHITE`'s 0. Dark mode is where the comment's claim holds and the reading
    says so: there the hint row is 6.38:1 against the score row's 7.45:1 and
    half its light per cell, 4th of six elements by stroke contrast and 3rd by
    total light. The same overlay-dependence shows in the footer's own border:
    with `#crt` up the hint row out-reads the `SPD: 1.0x` strip beside it,
    1.3x by stroke and 1.6x by light per cell, and with the overlay down the
    strip out-reads the hint row 17.01:1 to 9.04:1, because the vignette keeps
    67% of the centred hint row's ink and 24.5% of the corner-set strip's.
  - **Goal**: decide whether light mode wants its own answer for these two
    rows, or whether the figures simply belong beside the dark ones in the
    comment so the next reader is not left with a hue argument that is a third
    as strong on paper. Nothing here is under a contrast floor - every row
    named clears 3:1 in both schemes with the overlay up - so this is a
    hierarchy decision and not a legibility one. If it lands as a re-ink,
    `LIGHT_INK` is where it goes, and `no two inks the game draws sit closer
    than MIN_INK_SEPARATION` is the case it has to get past.
  - From: UI/UX Override - the two re-inked hint rows, and the depth ramp left
    alone
- [x] Hint Row Ink 2
  - **Issue**: the re-ink is sound and the account of it is not. Four places
    written this turn say the two rows that moved were all the screen text
    telling a player which keys to press, and that `GRAY` now carries none:
    `index.html`'s and `src/render.ts`'s comments above `drawFooter`'s hint row
    ("GRAY stays everywhere it is not carrying words a player has to read"),
    `TEXT_CONTRAST`'s docstring in `test/palette-contrast.test.mjs` ("the two
    rows on screen that tell a player which keys to press" and "What GRAY still
    draws is quiet by design and carries no instruction"), and the release note,
    which the review corrected in place. Two sites still draw an instruction in
    `GRAY` at 2.82:1. `index.html:4740` draws each versus half's key legend row
    there - `drawVersus` lays its own footer row down instead of calling
    `drawFooter`, and `versusHintRow`'s own docstring calls it "the rule the
    footer's own two forms follow, over three", so it is the same row the fix
    moved, missed in the one mode where it is the only control legend on screen.
    `index.html:3889` and `src/menu.ts:317` draw the title screen's key list,
    where `BRIGHT_CYAN` carries the key names at 17.13:1 and `GRAY` carries the
    half of each line that says what the key does - ` - steer ship`,
    ` - boost  |  `, ` - fire pulse cannon`, ` - barrel roll` - and the whole
    `Dodge obstacles / Collect energy orbs / Survive!` row, that row having no
    cyan half at all. Both are reached before a player has pressed anything.
  - **Goal**: decide whether those two sites move as well, then make the prose
    true of whatever is decided. The versus legend is the narrower call of the
    two, being the same row under a different draw path; the title list is a
    legend whose keys already clear 3:1 and whose descriptions do not, so it may
    want a different answer from the row it sits above. If any of it moves, the
    light figure wants taking with the dark one, the way the completed item
    asked. Whatever lands, the sentence that says where `GRAY` is left has to
    name what it is actually left on, in all four places at once - two of them
    are a comment in each build of one function, and the repository has spent
    four versions on one decision stated twice and drifting.
  - From: UI/UX Override - the five readings a stub DOM cannot take
- [x] Pad Poll Record 1
  - **Issue**: the record says the opposite of what the suite does on the one
    sentence a reader would act on. `index.html:5150` has "The polling is below
    the canvas marker, so nothing calls it either", and
    `docs/development.html:48` has "The polling itself is below the marker, so
    no case calls it either". Three cases call it and assert what it returns:
    `test/browser-wiring.test.mjs:455`, `:475` and `:488` - "a pad's A button
    fires pilot 1 in a round and nobody else", "takes the rematch on a settled
    round" and "launches a run from the title screen". Each sets `dom.gamepads`
    through `page().pad(padSnapshot(...))`, and `test/helpers.mjs:456` gives the
    stub `navigator.getGamepads: () => dom.gamepads`, so `index.html:5639`
    passes its own `typeof navigator?.getGamepads !== 'function'` guard, polls,
    and `p.padFire` is read back off it. The file's own header lists "the
    gamepad poll" among what it drives. What is true is the narrower claim the
    same docstring makes four lines earlier - that no run of the suite has
    executed this against hardware - and `docs/development.html` opens the
    paragraph on the broader "the one input path nothing here reaches at all",
    which the rest of its own sentences then contradict.
  - **Goal**: say what is actually uncovered. The poll runs against a stub
    table of pads; what no case can reach is a device - that `mapping:
    'standard'` is reported, that the left stick lands on `PAD_STICK_X` and
    `PAD_STICK_Y`, and that a pad appears in `getGamepads()` at all without a
    person pressing a button on it. The published page is the half that matters,
    since a reader there cannot check it against the suite, and
    `.claude/commit-mode.request` is already `update`, so the uncorrected
    sentence publishes with 0.16.11.
  - From: UI/UX Override - the five readings a stub DOM cannot take
- [x] Contrast Suite 1
  - **Issue**: four comments tell a reader the new file pins figures it does not
    pin, and one of them points at the wrong build. `index.html`'s and
    `src/render.ts`'s comments above the depth ramp close with "Every figure
    above is arithmetic over themePalette, and test/palette-contrast.test.mjs
    holds all of it", and the figures above them include the four bands against
    the backdrop at 1.01:1-1.04:1, 1.13:1-1.76:1, 2.70:1-4.40:1 and
    7.33:1-17.13:1. The file asserts the tightest band-to-band pair at
    1.0930:1 and the far-to-near span at 181.5x-1223.3x and nothing else about
    the ramp, so six of those eight numbers are held nowhere. The two comments
    above the hint row close with "holds every figure above against
    themePalette, in both schemes", and the figures above them include the CRT
    composite at 2.38:1 average, 2.12:1 worst cell and 1.64:1 on a scanlined
    row - which the file's own header says it deliberately does not assert,
    "because the arithmetic does not reproduce what the browser measured". So
    the comment and the test it names disagree about what the test is for.
    `src/render.ts` has the pointer wrong as well: its hint-row comment reads
    "holds every figure above against the palette, in both schemes" and gives a
    light-mode figure, where that file reads `themePalette`
    and `THEME_BG` out of `index.html` and says in its own header that
    "`themePalette` and the light scheme are the browser build's alone". `src/`
    has no `themePalette`, no `THEME_BG` and no light scheme, and nothing in the
    suite weighs the terminal build's text inks.
  - **Goal**: make each pointer name what is behind it. The honest form is that
    the file holds the two ramp figures and the thirteen ink figures, and that
    the band-against-backdrop ranges and the composite are published and not
    pinned - or pin the band ranges, which is the same `over()` and `contrast()`
    the file already has and would make the sentence true as written. In
    `src/render.ts` the pointer wants saying for what it is: the figures are the
    browser build's palette, a terminal's inks are its emulator's, and a reader
    of that file is being sent to a case about `index.html`.
  - From: UI/UX Override - the five readings a stub DOM cannot take
