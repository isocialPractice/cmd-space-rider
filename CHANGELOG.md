# Changelog

> 27 earlier entries in `CHANGELOG-2026.md`, newest first.

## [1.0.0-alpha.0.16.14] - 2026-12-02

### Changed

- **The 3:1 floor now holds both builds and every row the published rule names.**
  0.16.13 added the floor and left it at three rows of the browser build, while
  `docs/development.html` published it as a rule about every row of screen text
  that tells a player which keys to press. Two gaps followed from that. The
  terminal build's own hint row was the one control legend in the repository with
  no assertion of any kind on its ink - putting `src/render.ts` back to `C.GRAY`
  left 992 of 992 cases passing - and its title screen was covered only by
  inference, since `test/parity.test.mjs` compares the two builds' title buffers
  cell for cell and so catches a re-ink of both at once on the browser side alone
  and a re-ink of the terminal side alone as a disagreement rather than as a
  contrast failure. Separately, five rows that tell a player which keys to press
  sat outside the walk: the title screen's start prompt, the split-screen label,
  the debug menu's navigation hint, the name entry's hint row and the relaunch
  prompt. Nothing was under the floor - four of the five pulse `BRIGHT_GREEN` at
  15.82:1 against `GREEN` at 6.75:1 and the label is `BRIGHT_MAGENTA` at 8:1 - so
  no screen was wrong; what failed was the claim, which is a sample written as a
  set. The case now loads the terminal build beside the browser one and walks
  every control row in each: the key list, the start prompt, the navigation hint,
  the name entry's hint row, the relaunch prompt and `drawFooter`'s hint row in a
  run, plus each versus half's legend and the split-screen label in the build
  that has them. Each of the four pulsing prompts is walked on both rungs of its
  pulse, since all four turn on `sin(time * 3) * 0.5 + 0.5` against 0.3 and a
  floor that saw one rung would pass a prompt whose other half had gone somewhere
  nobody meant. `instructionRows` became one reader taking a build's source
  rather than two readers of one array; `INK_NAMES` became per build, because a
  terminal buffer holds the numbers `out/types.js` gave it and taking one build's
  map for the other would read a disagreement as an ink. What the floor holds is
  which `C` index an instruction may be drawn in rather than what that index
  measures, and the index is shared - `test/parity.test.mjs` asserts the two
  builds' maps name the same number for every colour - so the hex that turns an
  index into a ratio stays the browser's, as every figure in that file is.
  `docs/development.html` now publishes the set it walks.

### Fixed

- **`[ NEW BEST ]`'s duty was a count of a window too short to divide.**
  `drawPauseOverlay`'s comment said the banner "came back 55.6% yellow to 44.4%
  white in unbroken spans of 0.33s and 0.30s", in both builds. `sin(uiTime * 10)
  > 0` holds over exactly half of every period, so the share is 50% by
  construction and the two holds are the same length: three cycles will not
  divide into a lopsided answer, and the arithmetic of a short window is what
  produced one. Both builds now say 50% to 50% in unbroken spans of about 0.31s
  each, and say that each share is its own sine's rather than a count. The
  conclusion the figure was quoted for is unchanged and was confirmed on a
  screen: the label's own 64.3% to 35.8% in spans of 1.34s and 0.75s is inside
  the band a 400-frame watch of its sine has, and 0.772s against 0.313s is 2.47x,
  so "2.5x as long" holds. `test/browser-engine.test.mjs` counts both duties off
  painted buffers at the engine's own fixed frame and holds the ratio between 2x
  and 3x, so neither figure has to be taken on a screen again.
- **The label's hue step was given for dark alone, and light's is under half of
  it.** The same paragraph closed its rate argument "across a hue step of 170 of
  rgb distance in dark" and gave nothing for light, in a function whose next
  paragraph carries both schemes for the ink figures. 170 is the rgb distance
  between `BRIGHT_YELLOW` `#ffff55` and `BRIGHT_WHITE` `#ffffff`, dE76 79.8; the
  same two rungs in light are `LIGHT_INK`'s 11 at `#403200` and 15 at `#101014`,
  62 of rgb distance and dE76 36.5. Off the composited screen at 1400x900 with
  `#crt` up, as whole-cell means over the label's own lettered cells, the step is
  dE76 19.2 dark against 4.0 light - both inks are near-black on paper, so the
  cell barely moves even where the glyph does. Both figures are now quoted where
  the step is. The verdict holds in both schemes and holds more easily in light,
  since a weaker step is further from reading as two states, and nothing is under
  a floor either way. `[ NEW BEST ]` crosses the same step as the label, dE76
  19.7 dark and 4.2 light over its own letters, so the hold length is the only
  cue separating the two - which is what the rate is written there to say, and is
  now said in those words. Whether light wants a wider pair is a `LIGHT_INK`
  question for a person: 11 reaches a buffer from ten places in `index.html` and
  15 is the deepest ink the scheme has.
- **In dark mode there is no apex at the top of the corridor to see.**
  `drawTunnel`'s comment said "what a screenshot shows at the top of the corridor
  is an apex converging to a point beneath a full-width green bar". The count
  behind it reproduces - row 3 carries 2 wall cells at columns 67 and 73 of 140,
  1.43%, with `tunnelSpan(3)` giving 67..73 and `thickness` 1 per side - and what
  the screen adds is that in the dark scheme those two cells cannot be seen. Each
  is `DARK_BLUE` `U+2591`, reads 1.07:1 within its own cell and is dE76 4 from
  the unpainted backdrop two columns away on its own row: not lost under the bar,
  but under the contrast at which anything reads, which is the same thing the
  comment already records for band 1 at 1.01:1 to 1.03:1. In light they are
  visible, at 8.85:1 and dE76 9.2, and dark is the scheme `index.html` publishes.
  Both builds now say so, and the third of the three recorded repairs - the one
  that turns on what a player meets at the top of the corridor - carries the
  qualifier with it. It strengthens the argument rather than weakening it: a
  boundary that cannot be seen is a smaller reason to move the far end than a
  two-cell meeting, which is already a smaller reason than a line across the
  screen.
- **The shield bar was credited with four columns it does not draw.** Both builds
  said that over "the other 138 columns" at the corridor's top row the same
  height is the shield bar's own bottom edge. The bar is `barWidth = w - 4` drawn
  from `barStart = 2`, so on the 140-column grid it runs columns 2 to 137 - 136
  cells - while the HUD puts `║` at 0 and 139 and leaves 1 and 138 undrawn. Of
  the 138 non-wall columns on that row only 134 carry the bar above them, and 134
  is where the reading was taken. Both comments now say 134 of the other 138,
  with `barWidth = w - 4` from `barStart` 2 as the reason it is not the whole row;
  the sentence four lines down that called the bar full-width says all but the
  four columns at the frame. The argument the figure supports is untouched.
- **"never for colour" was false of both files the floor's docstring named for
  it.** The case's docstring rested its account of how the regression was missed
  on "`test/menu-layout.test.mjs` and `test/versus.test.mjs` read these same
  buffers for layout and never for colour". Both read `fg`.
  `test/menu-layout.test.mjs:256` returns the debug menu's navigation hint colour
  and asserts the two phases differ; `test/versus.test.mjs:166` asserts a
  synthetic buffer's `fg` and `bg` survive a `blit`, and `:987` pins inks off a
  drawn round - the score in `BRIGHT_CYAN`, a shield in `BRIGHT_RED` at 12% and
  `BRIGHT_GREEN` at 80%. The point survives: none of those pins the ink of a row
  that carries an instruction. The navigation hint is read for movement rather
  than for legibility, so it would have passed on any two inks at all and is the
  nearest thing the suite already had to this case; the versus readings are the
  half's HUD row, where the ink is the reading and not the legibility of it, and
  the legend row under that one is what nothing weighed. The docstring now says
  that rather than that neither file reads colour, which is a reason a reader
  would find two counterexamples to in the first file they opened.

## [1.0.0-alpha.0.16.13] - 2026-12-01

### Added

- **A case that reads the ink rather than the layout, for every row that tells a
  player which keys to press.** 0.16.11 moved two of those rows off `GRAY` and
  0.16.12 found two more, and the suite could not tell either time:
  `TEXT_CONTRAST` holds what each ink measures and says nothing about which ink a
  row is drawn in, while `test/menu-layout.test.mjs` and `test/versus.test.mjs`
  read these same buffers for layout and never for colour. So the title screen's
  key descriptions and each versus half's legend could have gone back to `GRAY`
  at 2.82:1 with 990 cases staying green, which is how both were missed in the
  first place - four versions on one decision. The new case in
  `test/palette-contrast.test.mjs` renders the title screen, a run and a versus
  round into a `ScreenBuffer`, finds each row by its own text or by the
  `FOOTER_ROWS` the drawing places it with, and holds every cell carrying a
  letter to **3:1** against the paper of both schemes. It is a walk of the
  drawing rather than a list of expected inks, so it fails on `GRAY` by name
  without naming `WHITE` and a later re-ink to a third legible colour passes
  unchanged; a negative control asserts that `GRAY` at 2.82:1 and `RED` at 2.71:1
  still fall under the floor, since a floor nothing in the table falls under
  would pass on every arrangement. Three sites pinned together instead of one at
  a time; `drawPauseOverlay`'s hint is the fourth and the pause-overlay case
  already holds it against the label above it. It is the one floor in a file that
  is otherwise all pinnings, and the header now says why that is the right shape
  here and the wrong shape everywhere else in it.

### Fixed

- **The pause label leaned on a precedent that blinks three times as fast as it
  pulses.** `drawPauseOverlay`'s comment took `BRIGHT_WHITE` for the dim rung
  partly on "is the pair `[ NEW BEST ]` already blinks on for the same reason",
  in both builds. The pair is the same and the reading is not, because the two
  are driven at different rates. Counted off painted frames at 1400x900 rather
  than taken from the sine: `[ PAUSED ]` runs `sin(uiTime*3)*0.5+0.5 > 0.3` and
  came back 257 yellow frames to 143 white out of 400, **64.3% to 35.8%** against
  the sine's own 63.1% to 36.9%, in unbroken spans of **1.34s and 0.75s**. The
  banner is the half of that with nothing to count: `[ NEW BEST ]` runs
  `sin(uiTime*10) > 0`, and a strict threshold at zero holds over exactly half of
  every period, so its share is the sine's own **50% to 50%** in equal holds of
  **0.31s**. The label therefore holds its white rung about **2.4x** as long as
  the banner holds its own, across a hue step of 170 of rgb distance in dark. The
  decision taken is that it still reads as one label pulsing: the box is the only
  thing moving on a stopped screen and never changes its position or its text, so
  a hold that long reads as the label breathing rather than as the label
  reporting. The rate was the free lever - `sin(uiTime*3)` is that function's own
  and nothing else reads it - and it was left alone deliberately, because a
  faster pulse on a paused screen is a different kind of attention from a slow
  one. Both rates are now written beside the precedent, so the next reader is not
  sent to a 0.30s blink for a 0.75s hold. Both builds.
- **The pause overlay's light-mode margin was a dark-mode margin left standing
  for both schemes.** The re-ink clears the hint on stroke contrast in both, and
  `test/palette-contrast.test.mjs` pins that, but light clears it on that measure
  alone. Read at 1400x900 with `#crt` up, ink as the darkest pixel of a cell
  against its own 90th-percentile paper: the label is **17.43:1** on the
  `BRIGHT_WHITE` rung and **12.97:1** on the `BRIGHT_YELLOW` one against the
  hint's **8.93:1**, which is the ordering the change was made for - but ink per
  cell is 47.4 and 45.7 against 44.7, **1.06x and 1.02x**, and over the whole
  element the hint is ahead, 402 against 365 on nine cells to eight. Dark gives
  2.72x and 2.54x on the same measure. The comment's "ink per cell dead level in
  both phases" described the state before the change and half of it still holds
  after, which it did not say. Nothing moves: no rung is under a floor, and the
  cheapest lever is the hint rather than the label - `LIGHT_INK`'s 11 at `#403200`
  and 15 at `#101014` against 7's `#4a4a52`, where 15 is the deepest ink the
  scheme has and 7 is three sites' ink, so buying this box a margin would re-ink
  every text site `WHITE` draws. The per-cell figures are beside the ratios
  instead.
- **The far end's boundary with the shield bar is two cells of a hundred and
  forty.** The depth ramp's comment makes that boundary part of a decision - "the
  far band's own termination against the shield bar is what a player meets at the
  top of the corridor" - and gives dE76 104 with the overlay up and 127 with it
  off without saying how wide it is. Frozen at 1400x900 with `#crt` up, the
  corridor's own top row carries **2** wall cells, at columns 67 and 73 of 140,
  because `tunnelSpan` tapers the walls from 7 columns at the far end to 135 at
  the mouth and `thickness` is 1 per side up there; the dE76 is measured on those
  two cells. Over the **134** of the other 138 columns that carry the bar above
  them - `barWidth` is `w - 4` drawn from `barStart` 2, so the bar runs columns
  2..137 - the same height reads mean dE76 **84**, which is the HUD shield bar's
  own bottom edge against the unpainted backdrop and is drawn whether or not a
  corridor is under it. So the straight line across the screen belongs to the HUD
  and the corridor contributes **1.4%** of it, which is a smaller argument for
  moving the far end than a line across the screen would be. Both builds' copies
  of the ramp comment now say so where the figure is quoted. Both builds.
- **`LIGHT_INK`'s entry for 11 named two of the ten sites that draw it.** The
  entry gained "11 carries both: the label's bright rung and the ' MUTED ' flag"
  at 0.16.12, and `C.BRIGHT_YELLOW` reaches a buffer from **ten** places in
  `index.html`: the combo multiplier, the `>> WARNING <<` banner, the boss's last
  quarter of HP, the `[ NEW BEST ]` banner, the footer's mute strip, the pause
  label's bright rung, the leaderboard's first place, the
  `N E W   H I G H   S C O R E` row, `drawMuteLabel` and the versus result
  panel's first line. "Both" is what made it wrong rather than short - anyone
  retuning `LIGHT_INK[11]` on that sentence would re-ink two banners, a boss
  readout, a combo multiplier and two first-place rows without being told. The
  ten are now named the way the neon paragraph four lines below names its four,
  with the pair's heading left as the derivation it records; the half of the
  sentence about index 3 being drawn nowhere was right and stays.
- **The title screen's key list enumerated three of five fragments.** The comment
  above it, in both builds, said "every even part is a key name and every odd one
  is prose, so the whole of ' - steer ship', ' - boost  |  ', ' - fire pulse
  cannon' and the undivided `Dodge obstacles / Collect energy orbs / Survive!`
  row" sat in `GRAY`. The odd parts of `instructions` are five and a row: `' or '`
  joins `WASD` to `ARROWS` in the first row and the whole description of the
  `Q / E` row is one, and both were `GRAY` and are `WHITE` now with the rest.
  "The whole of" is what made it wrong rather than short. The enumeration is
  dropped for the rule above it, which is exact on its own and sits three lines
  under the array it describes, and what stood there is written out rather than
  trimmed. Both builds.
- **The list of what `GRAY` is left on is now the set, not an opening.** It stood
  at six sites for two versions in `index.html`, five in `src/render.ts` and six
  in `test/palette-contrast.test.mjs`, and missed the same two in all three: the
  mine's dim blink phase, where `blink?C.BRIGHT_RED:C.GRAY` alternates on
  `sin(time*8)`, and the rule drawn under an inactive name-entry slot, where
  `active?ink:C.GRAY` draws the dash for every slot not being typed into.
  Neither carries an instruction, so the headline claim held and the enumeration
  under it did not. All three now name every `C.GRAY` either build draws, and
  note that the starfield reaches the same ink by its index instead - two of the
  five colours `makeStar` picks between being 8 - and say they are a set so the
  next reader checks them rather than extending them. Both builds.

## [1.0.0-alpha.0.16.12] - 2026-11-29

### Fixed

- **The pause label was the quieter of the two rows in its own box for 37.5% of
  every pulse.** 0.16.11 moved `drawPauseOverlay`'s `P to resume` off `GRAY` at
  2.82:1 to `WHITE` at **9.04:1**, and left the label it belongs to pulsing
  between `BRIGHT_YELLOW` at 19.69:1 and `YELLOW` at **4.01:1** - so for the
  half of each pulse the dim rung was up, the hint outshouted the label. A
  browser pass counted that off painted frames rather than taking it from the
  sine: 150 of 400 frames at 60.1fps, **37.5%** of the cycle in unbroken spans
  of **0.77s**, against the sine's own 36.9%, with the hint reading 2.18x the
  label's stroke contrast and 2.54x its light per cell. `GRAY`'s 2.82:1 had sat
  under the dim rung, so the ordering had held through the whole pulse until the
  hint moved. Light mode inverted the same way and narrower, 8.40:1 against
  8.93:1. The dim rung was the cheaper of the two ends to move - `YELLOW` was
  the only thing in the box under the hint - so it is `BRIGHT_WHITE` at 21:1
  dark and 16.98:1 light, which keeps a pulse rather than flattening the label
  to one ink and is the pair `[ NEW BEST ]` already blinks on. Yellow stays the
  label's colour for 63.1% of the cycle. The box's `BRIGHT_CYAN` border still
  frames the pair rather than being outshone. Index 3 is now drawn nowhere in
  either build, the way four of the five neons are, and is left as the pair it
  was derived as. Both builds.
- **Two more rows of instruction text were still drawn at 2.82:1, and four
  places said there were none.** 0.16.11's note already named them; this moves
  them. Each versus half's own key legend row, which `drawVersus` lays down
  itself rather than calling `drawFooter` and which `versusHintRow`'s docstring
  calls the rule the footer's own forms follow - the one mode where it is the
  only control legend on screen, since it is laid over the hint row
  `drawFooter` itself drew into the half. And the title
  screen's key list, where `BRIGHT_CYAN` carried the key names at 17.13:1 and
  `GRAY` carried the half of each line saying what the key does, plus the
  undivided `Dodge obstacles / Collect energy orbs / Survive!` row, on the one
  screen a player meets before pressing anything. Both are `WHITE` now, and the
  keys stay the louder half of each line, 17.13:1 against 9.04:1 dark and
  12.1:1 against 7.85:1 light. `GRAY` carries no instruction anywhere, which is
  what the sentence in `index.html`, `src/render.ts` and
  `test/palette-contrast.test.mjs` had been claiming for a version; all three
  now name what it is actually left on - the spent cells of the shield bar, the
  fading end of a particle, the ghost ship, an unselected menu row beside a cyan
  selected one, the detail-tier badge, an eliminated pilot's name in the versus
  standings.
- **The record said nothing calls the gamepad poll, and three cases call it and
  read back what it returns.** `index.html` had "The polling is below the canvas
  marker, so nothing calls it either" and `docs/development.html` had "The
  polling itself is below the marker, so no case calls it either", the latter
  under a paragraph opening on "the one input path nothing here reaches at all".
  `pollGamepads` runs inside the frame loop, `loadBrowserPage` evaluates the
  whole script, and `test/browser-wiring.test.mjs` drives it three times - a
  pad's A button firing pilot 1 in a round and nobody else, taking the rematch
  on a settled round, and launching a run from the title screen - each setting
  the stub's pad table, which `navigator.getGamepads` is answered from, so the
  `typeof` guard passes and the key the A button went down on is read off the
  result. What is uncovered is the device and not the call, and both places now
  say so: three readings are taken on the Gamepad API's word, that a pad reports
  `mapping: 'standard'` at all, that its left stick lands on the axes
  `PAD_STICK_X` and `PAD_STICK_Y` name, and that a pad appears in
  `getGamepads()` at all without a person pressing a button on it. The narrower
  claim the same docstring made four lines earlier - that no run of the suite
  has executed this against hardware - was the true one all along.
- **Four comments told a reader `test/palette-contrast.test.mjs` pinned figures
  it did not pin, and one pointed at the wrong build.** The ramp comments in
  both builds closed on "Every figure above is arithmetic over `themePalette`,
  and `test/palette-contrast.test.mjs` holds all of it" while the file asserted
  the tightest band-to-band pair and the far-to-near span and nothing else about
  the ramp - so the four bands' ranges against the backdrop, six of the eight
  numbers those comments state, were held nowhere. They are pinned now rather
  than the sentence being narrowed, since they cost the same `over()` and
  `contrast()` the file is already built from. That moved one published figure:
  band 1's brighter ink is `BLUE` at a quarter of a cell, **1.03:1** and not the
  1.04:1 both comments carried, which was the browser pass's band-mean reading
  from three sentences later rounded into the arithmetic one. The two hint-row
  comments closed on "holds every figure above against `themePalette`, in both
  schemes" where the figures above them include the CRT composite at 2.38:1,
  2.12:1 and 1.64:1, which that file's own header says it deliberately does not
  assert; those are now published and named as unpinned, on the same terms as
  the composite. And `src/render.ts` was sending a reader to a case about the
  other build: it reads `themePalette` and `THEME_BG` out of `index.html`, `src/`
  has neither and no light scheme, and nothing in the suite weighs a terminal's
  inks because they are the emulator's. Every ratio in that file now says whose
  palette it is.
- **The tunnel wall's thickness cue had two tiers and an expression that read as
  three.** `const thickness = max(1, floor(t * 3))`: `t` is
  `(row - gameTop) / gameH` over `row < gameBottom`, so it never reaches 1,
  `floor(t * 3)` never reaches 3, and `max(1, ...)` folded 0 and 1 together.
  Counted over 150 frames at 1400x900, every row from 3 to 32 drew 1 cell per
  side and every row from 33 to 46 drew 2, with **no row anywhere drawing 3** -
  one step, at t = 2/3, which is not one of the glyph ramp's own boundaries at
  0.2, 0.5 and 0.8. Two tiers were kept and the expression now says two, drawing
  exactly what it drew before: the three-tier form steps at 1/3 and 2/3, which
  disagrees with the ramp as well, and a third cell per side takes two more
  columns out of the visible corridor at the mouth, so taking it wants eyes on a
  screen. `tunnelSpan` is untouched - that is what the ship is held between, and
  this is the drawing outside it. Both builds, with the two tiers and the row
  the step lands on now pinned in `test/warp.test.mjs`.
- **Two sentences above the depth ramp were arguments wearing a reading's
  clothes, and both are written out.** The comment rested the decision to leave
  the two far bands alone on the far pair being "below the contrast at which a
  difference can be seen" and the far end "fading into the dark, which is what
  aerial perspective looks like". Both were taken on a frozen browser frame this
  turn - a paused run stops `state.time` and `state.distance`, so the pulse holds
  its phase and a screenshot is the frame its glyph list was read off - and
  neither holds. **The far pair is not invisible**: with both bands on `BLUE`, so
  that only coverage separates them, the whole-cell mean goes `0,0,23.5` for
  `U+2591`'s quarter to `0,0,48.9` for `U+2592`'s half with `#crt` off - the blue
  channel doubles, at **dE76 20.43** and dL\* 1.42 - and `0,0,19.4` to `0,0,40.8`
  with the overlay up, dE76 16.65. WCAG's **1.0311:1** for that same pair is the
  figure that misleads, its own +0.05 flare term being a hundred times the light
  being compared, and the boundary is a straight horizontal line across the width
  of the screen at one row. Whether a person sees it turns on the display's black
  level, which is why it is recorded as a reading and not a verdict. **The far
  end does not fade; it stops**: every row of band 1 reads the same whole-cell
  mean with the overlay off, dE76 **0.00** end to end and between any two
  neighbours, and with it up the band runs `0,0,18` to `0,0,20`, dE76 0.96,
  under a just-noticeable difference and supplied by the vignette rather than by
  the ramp. What band 1 meets above it is the HUD shield bar, dE76 104 with the
  overlay up and 127 with it off. The ramp itself is unchanged, and what survives
  of the decision is where the recession actually comes from: the walls taper
  from 7 columns to 135, the ring ends run 12.75:1 against the backdrop over 10
  rows a frame, and the one large ink step is at t=0.5, +419% Weber. A warp
  removes the closeness outright, the tightest band-1-against-band-2 instant
  reading 1.2794:1 where the blue ramp is 1:1. The two repairs the comment
  already listed are joined by a third the figures had hidden: the far band's own
  termination against the shield bar is what a player meets at the top of the
  corridor, so a decision about the far end is partly a decision about that
  boundary.
- **The hint row's hue argument was a third as strong on paper, and every figure
  behind it had been the dark scheme's.** `drawFooter`'s comment gave up the
  hierarchy to legibility and argued the HUD recovers it through hue, "being
  cyan". In dark that holds and now carries its figures: this row is 6.38:1 with
  the overlay up against the HUD score row's 7.45:1, half its light per cell,
  and the HUD's cyan reaches the screen at `85,255,255`, 170 of chroma, against
  `WHITE`'s 0. On paper neither half holds. Read at 1400x900 with `#crt` up as
  the darkest pixel of a cell against its own 90th-percentile paper, the hint row
  is **7.62:1** and the HUD score row **7.48:1** - the hint row louder by stroke,
  1.02x, by ink per cell, 1.36x, and by the whole element, 1403 against 717 -
  while with the overlay down the order comes back, 7.85:1 against 13.53:1. The
  vignette is what decides it: a function of distance from the screen centre, it
  keeps **67%** of the centred hint row's ink and **24.5%** of the corner-set
  `SPD` strip's. The hue argument is thinner too, the HUD's `#00565f` reaching
  the screen at `0,19,21`, 21 of chroma, against the hint row's `43,43,48` at 5.
  Recorded rather than re-inked, and the reason is stated beside it: nothing here
  is under a floor, every row named clears 3:1 in both schemes with the overlay
  up, so this is a hierarchy figure and not a legibility one - and a light answer
  would have to move `LIGHT_INK`, re-inking every text site `WHITE` draws and
  getting past `no two inks the game draws sit closer than MIN_INK_SEPARATION`,
  to correct an ordering the vignette's geometry produces.

### Added

- **Three cases, two files.** `test/palette-contrast.test.mjs` gains **the pause
  overlay's label against its own hint**: both inks the label's pulse picks
  between and the one ink the hint is written in are read off the two
  `putStringCenter` calls rather than restated, and each rung is asserted at or
  above the hint's own contrast in both schemes, with the message naming the rung
  that collapsed. Written as a ramp and not a floor for the same reason the depth
  ramp's case is: `YELLOW`'s 4.01:1 clears every floor worth writing, so a
  threshold would have admitted exactly the state the case exists to reject. It
  also gains **each band against the backdrop**, as the range its own two inks
  span, asserted band by band so the message names the one that moved; dark
  alone, since on paper a nearer band is darker rather than brighter and every
  figure would have to be inverted first. `test/warp.test.mjs` gains **the wall's
  two thickness tiers**, counted by walking outward from `tunnelSpan` over
  `WALL_CHARS` - a ring row has its one wall cell taken by the ring end at
  `tunnelSpan`'s own column, which is the wall still being drawn there and not a
  thinner wall - with the distinct tier count held to 1 and 2 and every row's
  count held to the side of t = 2/3 it falls on. Both builds, which is what
  caught a three-tier form in one build while the other stayed at two. `YELLOW`
  leaves `TEXT_CONTRAST` in the same turn, since nothing writes text in it any
  more and a figure left standing for a drawing site that is gone is a figure
  about nothing; the set assertion in both directions is what makes that a
  decision rather than a drift.

## [1.0.0-alpha.0.16.11] - 2026-11-28

### Fixed

- **Two of the rows that tell a player which keys to press were drawn in an ink
  this repository had already ruled out of carrying text.** `drawFooter`'s
  control hint row and `drawPauseOverlay`'s `P to resume` were `C.GRAY`, index
  8, which resolves to `#555555` on the `#000000` the renderer leaves unpainted
  behind it: **2.82:1**, under the 3:1 a large-text minimum asks for, before
  anything is laid over it. A browser pass at 1400x900 read it at 2.38:1 on
  average and **2.12:1** at the worst cell with `#crt` up, which is on out of
  the box, and 1.64:1 on the scanlined pixel rows against 2.38:1 on the
  untouched ones. Both rows are now `C.WHITE`, at **9.04:1** dark and
  **7.85:1** light, so each clears 3:1 in both schemes with the overlay up.
  `DESIGN_LANGUAGE.md` reached the same verdict for the documentation site
  before the game did - it rules `GRAY` out of carrying text there at 2.82:1,
  rules `LIGHT_INK[8]` out at 3.06:1, and picks `WHITE` at 9.04:1 for the
  site's body text - so the site held to a figure the renderer did not, and
  this is the game catching up rather than a new policy. What is given up is
  the hierarchy, those rows having been deliberately fainter than the HUD above
  them; the trade is stated beside the change, because a hint nobody can read
  is quieter than intended rather than quiet by design. `GRAY` keeps the sites
  that carry no instruction: the spent cells of the shield bar, the fading end
  of a particle, the ghost ship, an unselected menu row beside a cyan selected
  one, an eliminated pilot's name in the versus standings. Both builds, and the
  figures are recorded at both drawing sites in each. Two sites that do carry
  an instruction were missed and still draw it at 2.82:1: the title screen's
  key list, where the key names are `BRIGHT_CYAN` and the half of each line
  saying what the key does is not, in both builds; and each versus half's own
  key legend row, which `drawVersus` lays down itself rather than calling
  `drawFooter`, and which `versusHintRow` writes to the rule the footer's own
  forms follow. `TODO.md` carries both as a code review override.
- **`ignoredByRepo` read a leading-whitespace `.gitignore` rule the lenient way
  its own docstring refused.** `ignoreRules` opened with
  `.map((line) => line.trim())`, and `trim()` drops leading whitespace as well
  as trailing where git drops only trailing: `  CHANGELOG-2026.md` is a pattern
  for a file whose name begins with two spaces, so git leaves
  `CHANGELOG-2026.md` tracked. Checked against git in a scratch repository
  rather than argued - `git check-ignore -v` reported only the unindented rule
  while the parser answered `true` for both. The answer is spent on the relaxed
  branch of `changelog: every pointer and the file it names agree, in both
  directions`, where `true` passes, so a `CHANGELOG.md` pointer naming an
  absent archive would have been accepted as excluded-on-purpose while git
  excluded nothing - the hand edit that check exists to catch. That is the
  lenient direction, and `ignoredByRepo`'s docstring claimed the strict one.
  Now `.replace(/\s+$/, '')`, which still takes the `\r` of a CRLF line and
  leaves an indented rule unmatched the way git leaves it; both docstrings say
  what is read, and a new case pins the two ends of a line apart with five
  injected fixtures. No input in this tree ever reached it: nothing in this
  repository's own `.gitignore` is indented, and the file's existing fixtures
  passed arrays that were already trimmed, so nothing exercised either end.
- **The depth ramp item's far-to-near figure disagreed with its own four
  means.** `TODO.md` stated the four bands' mean linear luminance as 0.00211,
  0.01720, 0.16064 and 0.46728 far-to-near and then closed "far wall to near
  wall is 167x", where those means give **221x**. The means are the
  corroborated half - all seven contrast figures in the same item derive from
  them exactly - and 167 is the count of `#00005f` readings the same item gives
  for band 1 three lines later, so the ratio is the stray. Re-derived rather
  than retaken, and the item says which it is. Taken at face value, 167x made
  the far pair look three times better separated than the means say, which is
  the opposite of what the rest of the item argued.

### Added

- **`test/palette-contrast.test.mjs` - the contrast readings as arithmetic,
  because the browser they were taken in is the one place they will not be
  taken again.** A glyph the renderer draws is one `PALETTE` hex over another
  at a coverage the glyph fixes - `U+2591` a quarter, `U+2592` a half, `U+2593`
  three quarters, `U+2588` all of it - so relative luminance and the WCAG ratio
  are closed-form from `themePalette` and run on every change rather than when
  an agent with a Chromium passes through. Three cases. **The depth ramp**:
  the four bands are read off `drawTunnel`'s own four lines rather than
  restated, each weighed at its glyph's coverage, over all sixteen arrangements
  of the pulse - independent because `pulse` is a function of the row, so two
  rows in two bands are at different phases of it on one frame. Every
  arrangement climbs far to near, the span is held to 181.5x-1223.3x, and the
  tightest band-to-band pair is pinned at **1.0930:1 between bands 1 and 2** as
  an expected value rather than a floor, no floor worth writing admitting it.
  **The text inks**: the thirteen inks the renderer writes text in, derived by
  paren-matching every `putString`, `putStringCenter` and `drawBanner` call in
  the page and held equal to the table in both directions, each with its ratio
  against `THEME_BG` in both schemes. **The CRT alphas**: `.26` and `.55`, and
  the 1px band in a 3px repeat, read off `#crt` through `test/page-style.mjs`
  rather than restated. Each of the four guards was shown to fail on the thing
  it pins - a re-inked `LIGHT_INK[8]`, a band given the inks of the one behind
  it, a fifth wall glyph, a moved scanline alpha - rather than only to pass.
- **The one input path nothing here can execute, written down where it is read
  instead of where it is hit.** `padKeys`' docstring and
  `docs/development.html` now both say that the gamepad poll is stub-only and
  what that leaves unchecked: the stub proves the mapping - the sectors and
  deadzone `stickKeys` decides a thumb by, `A` resolving by mode, the release
  rule `padFireKey` holds a press under - and proves neither that a real pad
  reports `mapping: 'standard'`, which is the condition the early return turns
  on, nor that its left stick lands on the axes `PAD_STICK_X` and
  `PAD_STICK_Y` name. Nor can an unattended run close it, which is why every
  previous pass reached this wall and recorded it only in machine output
  `.gitignore` keeps out of the repository: `navigator.getGamepads()` answers
  four null slots in a headless and a headed Chromium alike, with no
  `gamepadconnected` event behind it, and Chromium only surfaces a pad once a
  button on it has been physically pressed. A pad held against a browser by a
  person is the only thing that closes it. The page's own "Two readings do not
  survive that move and are not faked" is now three.

### Changed

- **The depth ramp's far pair is accepted, and the figures are recorded where
  the ramp is chosen.** Nothing about the drawing moved. Band 1 takes
  `DARK_BLUE` or `BLUE` and band 2 takes `BLUE` or `BRIGHT_BLUE`, so the pulse
  overlaps the ramp by one rung and the two bands carry the same ink whenever
  band 1 is on its brighter half and band 2 on its dimmer one - separated then
  by coverage alone, a quarter of a cell against a half, which is 1.0930:1 and
  the tightest the ramp ever gets. Against the backdrop the four bands run
  1.01:1-1.04:1, 1.13:1-1.76:1, 2.70:1-4.40:1 and 7.33:1-17.13:1. Of the three
  answers the finding left open - accept it and say so, give the far bands inks
  that cannot coincide, or lift the far end off black - the first is taken: a
  corridor whose far end fades into the dark is aerial perspective, the
  screenshot the reading came from shows it reading that way, and the depth is
  carried by the near end at 2.70:1 and up. The comment above those four lines
  in both builds now says the far pair is below the threshold a difference can
  be seen at and is deliberately so, which stops the next reader treating the
  four as four distinguishable bands, and records both alternatives with what
  each would cost so the next reader does not have to re-derive them. The four
  glyphs stay four: `test/warp.test.mjs` walks outward from `tunnelSpan` over
  that exact set.

### Notes

- Six items, all of them findings an earlier turn's review agents queued: four
  under `### UI/UX Override - the five readings a stub DOM cannot take` and two
  under `### Code Review Override - two figures that disagree with what they
  are read off`, both `#### Found Issues` and so both tier 1. **987 of 987
  tests passing, nothing skipped**, against 983 before - the four new cases are
  the three in `test/palette-contrast.test.mjs` and the indented-rule case in
  `test/changelog-roll.test.mjs`. Every file was handed back LF, which
  `.gitattributes` pins here. Across the five source and documentation files the
  work touched - `index.html`, `src/render.ts`,
  `test/changelog-roll.test.mjs` and the two pages - `git diff --numstat`
  reports 233 insertions against 8 deletions, and nearly all of the insertions
  are prose: the behaviour that moved is four `C.GRAY` tokens becoming
  `C.WHITE`, two in each build, and one `.trim()` becoming a `.replace`.
  `TODO.md`'s own figures are not comparable with those, its diff being mostly
  the archiver rolling six finished items out to `TODO-archive.md`. The new case
  file is 496 lines, 241 of them comment or docstring
  and 12 of them assertions, which is the ratio this suite's files already run
  at and for the reason they do - the figures are the deliverable, and a figure
  with no account of how it was taken is a figure the next reader re-measures.
- `.gitignore` still reads as `w/mixed` under `git ls-files --eol` while the
  index holds it as `lf`. Two CRLF lines of thirty, predating every turn that
  has recorded it, costing no diff because `.gitattributes` normalizes on
  checkin - recorded rather than repaired, the file being the owner's. Reading
  which two they are turned out to matter to the fix above: they are
  `"CHANGELOG-*.md \r"` and `"TODO-archive.md \r"`, the repository's two archive
  rules, and each carries a trailing space as well as the `\r`. So the trailing
  half of the old `trim()` was load-bearing on this very file and only the
  leading half was wrong, which is why the fix drops one end rather than
  neither. The `\r` itself never reaches a rule - `lines` splits on `/\r?\n/`
  and has eaten it already - but the space does, and `^CHANGELOG-[^/]*\.md $`
  matches no archive. Checked by stripping nothing and running the file: the
  first case still passed, because `CHANGELOG-2026.md` is present in this
  working copy and `existsSync` short-circuits before `ignoredByRepo` is asked,
  so the break would have surfaced only in a clone - exactly the failure
  0.16.10 was spent on. The new case is what catches it here.
- The code review of this turn corrected the first entry above, which had
  claimed the two re-inked rows were the only screen text telling a player
  which keys to press and that `GRAY` now carries no instruction anywhere.
  Three further findings are queued under
  `### Code Review Override - what the new prose claims and the code does not`,
  all of the same shape: a sentence this turn wrote that a reader would act on
  and the tree does not support. No source behaviour was touched, and 987 of
  987 still pass.
- The entries below under **Notes** were written by the 11-27-26 review turn,
  which applied no version and left them under `## [Unreleased]`. This version
  drains that section, so they ship here.
- A review turn. `## Current` was empty and carried no pause marker, and the
  only level 3 header under it is
  `### Create and Deploy GitHub Pages Override`, which is excluded from the
  override set by its exact text - so **Active TODO Items** case 1 routed the
  turn, nothing was built, no version was applied, and the manifest stays at
  `1.0.0-alpha.0.16.10`. The suite was run against the source as it stands: 983
  of 983 passing, nothing skipped. The two probes that take no flags were
  flown - `overlay-anchor` reporting 0 of 682,500 viewports misplacing a
  control once the controls are bounded by the band against 158,235 when they
  are not, and 0 of 1,365,000 labels sheared once the label is solved out of
  `--ctl`; and `glyph-tuning` printing its five unrebuildable readings with the
  method beside each. The refill ran and moved nothing, which is the rule being
  followed rather than an exception to it: the skip list is an override run, a
  Resolve turn, a review turn whose override is wholly paused, and a paused
  `## Current` or override header, and *"those are the whole skip list, and an
  empty queue is in none of them"* - so section 5 ran, and found that the one
  pending roadmap item left in the file says in its own text that flipping the
  Pages source can take the site down and that it wants a decision rather than
  a run.
- **Both agent note checks answered, so `.claude/agent-note.md` is deleted** -
  neither item they name is in this repository, so there was nothing here to
  check off. The first asked a review turn to confirm that its refill answer
  comes from the rule rather than from reasoning, and the item behind it is
  that section 5 had no written answer for a review turn reached by an empty
  queue. It has one now, and this turn cites it rather than arguing to it. The
  second asked whether the day after an unclosed run finishes that run's
  record: `runlog.mjs --previous-close` answers `closed-late` for 11-26-26, all
  four of its conditions hold, and the end line is in
  `automateTodo-11-26-26.held.log` beside the day log rather than in it,
  because the stalled wrapper still holds the log open - which is the answer
  the 11-23-26 reading of that note left open, taken as "write the end line
  beside it" rather than "wait on the pid the lock names".
- `.gitignore` reads as `w/mixed` under `git ls-files --eol` while the index
  holds it as `lf`. It is two CRLF lines of thirty, it predates this turn, the
  tree is clean, and `.gitattributes` normalizes it on checkin, so it costs no
  diff - recorded rather than repaired, the file being the owner's.

## [1.0.0-alpha.0.16.10] - 2026-11-26

### Fixed

- `npm test` could not pass in a fresh clone. `CHANGELOG.md:3` carries the
  roll's pointer at `CHANGELOG-2026.md`, and `66e5131` ignored and untracked
  `CHANGELOG-*.md` and `TODO-archive.md` to keep their size out of the history -
  so the pointer is in a tracked file and the archive it names is in no clone.
  `changelog: every pointer and the file it names agree, in both directions`
  compared its pointers against the year files beside it with a `deepEqual` in
  both directions, read one pointer and no file, and failed with "CHANGELOG.md
  points at CHANGELOG-2026.md and the archives beside it are none". The case
  after it failed the same way, its no-archive branch asserting that a
  repository with no year file names none. Both passed here only because the
  working copy still holds the ignored file. Reproduced by cloning the
  repository and running the one file: two of three cases failed.
  Of the three answers - track the archives again, stop publishing a pointer at
  all, or read a pointer whose file is both absent and excluded as the ordinary
  clone state - the third is taken, because it is the only one this repository
  owns: the first undoes the owner's own commit, and the pointer is written by
  the automation tool that rolls the file. `ignoredByRepo` reads `.gitignore`
  for the root-level filename rules it can parse - no `/` in the pattern, `*`
  and `?` as the wildcards, trailing whitespace dropped the way git drops it,
  and a leading `!` read as the negation it is, the last rule naming a file
  deciding the way git decides it. A line in any other form decides nothing,
  and no `.gitignore` at all answers false, which leaves the checks strict. It
  is read there rather than from
  `git check-ignore`, which answers for the global excludes file as well: that
  is per-machine, and would let one developer's configuration switch a drift
  check off for everybody, where this reads the repository's own decision and a
  download with no `.git` beside it still runs the suite. The
  file-has-a-pointer direction is unconditional, and the pointer-has-a-file
  direction now holds an absent file to being one `.gitignore` excludes. The
  second case returns on a tree with no archive rather than restating that
  condition more weakly. One pointer per archive is stated outright, because
  the single `deepEqual` that read both directions at once carried it for free -
  two pointers naming one file made the lists different lengths - and neither
  half of the split notices a line written twice. A repeated pointer is a hand
  edit of the kind this file exists to catch: the roll rewrites each pointer in
  place from the archive it names, and two that disagree leave a reader nothing
  to go by. Checked by duplicating the pointer line against a tree holding the
  archive: it failed, naming the file.
  What this gives up is named in the test file's header: a hand edit inventing
  `CHANGELOG-2019.md` passes anywhere, here as readily as in a clone, because
  the invented file is absent from both and nothing is there to read it against.
  Everywhere the file is present the count, the year and the split are
  read as before. Checked five ways: a fresh clone passes every case; deleting
  the `CHANGELOG-*.md` rule in that clone fails on the pointer, naming it;
  un-ignoring the archive with a `!CHANGELOG-2026.md` line under that rule fails
  the same way, which is the form this repository un-ignores its own dotfiles
  in; a `CHANGELOG-2025.md` with no pointer fails, naming it; and a pointer
  stating one entry fewer than the file beside it holds fails as it always did.
  `changelog: an archive .gitignore negates reads as carried, not as excluded`
  pins the negation and the ordering on injected rules, since the states that
  matter are ones this repository's own file does not hold. No figure is
  written down here on purpose - the roll rewrites the pointer on every pass, so
  a count quoted in an entry is one a later roll leaves behind, which is the
  defect `Rolled Changelog Pointer 1` was. Tracking the archives again
  tightens the check back on its own, so either of the other two answers stays
  open to whoever owns them.

### Added

- `probes: the account lists every docstring that states the reading` holds
  `EXCLUSION_ACCOUNT` equal, in both directions, to the declarations this file's
  own docstrings put in the exclusion account. Membership was the hand-kept half
  and it is the half that failed twice: `READING_DENIED` was left out of the
  list in 0.16.8, the version that wrote it, and `READING_AFFIRMED` in 0.16.9,
  the version that corrected that - both of them paragraphs about denials and so
  the likeliest to carry one, and neither reachable by the case that reads the
  account, which opens only what the list names. `accountByAffirmation` walks
  every top-level declaration with `topLevelDeclarations`, takes the docstring
  above each, and keeps the ones `readingAffirmations` answers for;
  `docstringAbove` gained `required: false`, which answers `null` for a
  declaration carrying no paragraph, most of this file's declarations carrying
  none. The reading answers exactly the five current members, so the case is
  green as it stands. Checked both ways: dropping `const READING_AFFIRMED` from
  the list fails with it named on the left, and adding
  `function publishedExclusions` fails with it named on the right - and that
  second one fails the case above it as well, on the affirmation that paragraph
  has no sentence for. A fixture of three declarations written out as joined
  lines holds the reader to answering with the affirming one alone, past the
  silent and the undocumented, since the state it has to read is one this file
  does not hold.
  The width is the chosen cost, and `EXCLUSION_ACCOUNT`'s docstring records why.
  `READING_AFFIRMED` takes either of the two phrasings the file writes the
  account in, and `HARNESS_IMPORT`'s affirmation names two sources and no probe,
  so requiring a probe as the object drops a member the account needs; requiring
  the paragraph to name the harness or the exclusion as well keeps all five
  while excluding nothing that is out today, so it would pin nothing and would
  still not tell `publishedExclusions` from a member, that paragraph being about
  the exclusion throughout. So a docstring that comes to affirm the reading
  about some other subject is pulled in - which fails loudly, names itself, and
  is settled by one line, where a paragraph left out is read by nothing and has
  now happened twice running. Neither affirming phrasing is quoted in that
  docstring for the same reason: a paragraph outside the list that quoted one
  would enter the set by its own example, which is why the fixture above is
  joined lines rather than a template literal - a `const` at column zero inside
  one reads as this file's own declaration. `docstringAbove`'s docstring now
  says the read is bounded by the docstring rather than by the list, no test
  body being a docstring, which is what keeps the written-out fixtures out of
  it.

### Changed

- `docs/development.html` stops enumerating the account's members. Its
  third-reading paragraph listed them - "the declared pair, the import pattern,
  the function that decides, and the two sets of shapes it reads a denial and an
  affirmation by" - which 0.16.9 wrote in place of the count "the three
  paragraphs" precisely because a count goes stale when a paragraph joins. An
  enumeration goes stale the same way, and nothing read it against the list. It
  now states that which paragraphs those are is read off the file rather than
  written down, which no new member can falsify, and records the hand-kept
  membership and the two consecutive omissions as what that replaced. The
  paragraph on the rolled changelog is updated for the conditional direction
  above, and says why the exclusion is read off `.gitignore` rather than from
  `git check-ignore`.

## [1.0.0-alpha.0.16.9] - 2026-11-25

### Fixed

- `probes: neither excluded probe names the engagement, in an import or in
  prose` in `test/probes.test.mjs` matched against the path it had written
  rather than against the probe's own line. Every line was mapped to
  `` `${file}:${i + 1} ${line.trim()}` `` and the composed string filtered for
  `engagement`, so the text the reader supplied was part of what the match was
  made against - the one property the guard's subject does not have, its whole
  subject being text read off a file. The declared pair reads the same either
  way, neither `glyph-tuning` nor `overlay-anchor` holding the word anywhere,
  which is what left the order free to be the wrong one. A probe whose own name
  held it did not: an `engagement-trace` declared in `HARNESS_EXCLUSIONS` for
  importing no engagement reported every one of its lines as a mention, blank
  lines included, and the message named the file as naming the engagement when
  no line of it did. The filter now runs on the line and the message is composed
  afterwards with the index carried. Checked both ways: against a three-line
  `engagement-trace` the old order reports three mentions and the new one
  reports the single line that holds the word, and adding a comment naming the
  engagement to `test/probes/glyph-tuning.mjs` still fails the case with the
  file and line named.
- `EXCLUSION_ACCOUNT`'s docstring said of its three declarations that "nothing
  else in the file states it", and `READING_DENIED`'s own docstring, written in
  the same turn, states the same account: "`callsHarness` is what decides, by
  reading each source, and the `continue` in the harness test above is where
  that answer is spent; HARNESS_EXCLUSIONS pins it rather than supplying it".
  It was out of the list, so nothing read it, and it is the paragraph a denial
  is likeliest to reach, being the one written about denials.
  `const READING_DENIED` joins the list, which the case takes green, and the
  docstring now says what puts a paragraph in, a sentence affirming the reading,
  and names the declarations out of it and on what ground:
  `publishedExclusions` accounts for the docs copy being pinned, and
  `docstringAbove`, `flatProse`, `readingDenials` and `readingAffirmations` for
  how the text is found, flattened and read. Checked by adding
  `function publishedExclusions` to the list, which fails the case on the
  affirmation that paragraph has no sentence for.
- `READING_AFFIRMED`'s own docstring, added below in the same turn as the fix
  above, opens "Prose affirming what the shapes above refuse: the exclusion read
  off the probe's own source" and was itself left out of `EXCLUSION_ACCOUNT` - so
  the omission the entry above corrects was reproduced in the turn that corrected
  it, and the docstring's ground for what is out of the list, "the ones that say
  nothing about the reading", was false of it. It states the reading twice, in
  the same words as two of the four paragraphs that were in the list, and nothing
  read it: a `rather than read off the probe` clause added to it left the suite
  green, where the same clause in any listed paragraph fails.
  `const READING_AFFIRMED` joins the list, taken green, and the ground is now
  one a reader can check: every other declaration in the file carries no
  sentence affirming the reading, so the five in the list are every paragraph
  that states it. Checked by adding such a clause to that docstring - the case
  fails, names the declaration and quotes the clause back - and by reading every
  top-level declaration's docstring for an affirmation, which answers these five
  and nothing else.
- The case was titled `probes: all three docstrings say the exclusion is read
  off the probe` and held only that none of the three denied it. Deleting the
  sentence 0.16.8 wrote into `HARNESS_IMPORT`'s docstring - "The exclusion
  itself is read off those same two sources" - left that paragraph silent on the
  reading, denying nothing, and the case green under a name saying the paragraph
  states it. The count is also one the next paragraph to join the account would
  leave behind, which is the same way `test/changelog-roll.test.mjs`'s header
  went stale: it quoted how many entries `CHANGELOG-2026.md` held, the next roll
  moved the figure, and 0.16.7 took the number out rather than restate it. Both
  paragraphs joined the account this turn, which is the figure moving again.
  Renamed to `probes: every docstring in the account says the exclusion
  is read off the probe`, and the affirmation is now held rather than only its
  denial refused.

### Added

- The account case asks each docstring to state the reading as well as to refuse
  the denial, which is what makes its name true of what it checks.
  `READING_AFFIRMED` reads the one shape the file writes the affirmation in, the
  alternation carrying both phrasings - the answer "read off" a source, and
  `callsHarness` "reading each" of them - and `readingAffirmations` takes text
  rather than a path, the way `readingDenials` and `claimsIn` do. Both readers
  flatten through one `flatProse` rather than a copy each, because a denial and
  an affirmation read off differently flattened text could both be false of the
  same paragraph, which is the one answer the pair must not be able to give. Two
  fixtures tell a deletion from the sentence it removed: the sentence that states
  the reading has to be read as an affirmation, and the paragraph left behind by
  deleting it has to be read as neither an affirmation nor a denial. Checked by
  deleting that sentence from `HARNESS_IMPORT`'s docstring, which now fails the
  case and names the declaration where before it passed.
  `docs/development.html` publishes the same account, with the count out of it
  and both sets of shapes named rather than the denial's alone.

## [1.0.0-alpha.0.16.8] - 2026-11-24

### Fixed

- `HARNESS_IMPORT`'s docstring in `test/probes.test.mjs` closed on a causal
  clause the same file denies twice: "test/probes/overlay-anchor.mjs never names
  the engagement at all, which is why the exclusion had to be written down here
  rather than read off the probe". The exclusion is read off the probe.
  `callsHarness` reads that probe's source, finds no engagement import, answers
  `false`, and the `if (!callsHarness(name)) continue` in the harness test is
  what drops it from the run. `HARNESS_EXCLUSIONS`'s own docstring says so twice
  over - "declared rather than inferred, so a third one has to be written down
  here before the suite will accept it", and "`callsHarness` below is what
  actually decides, by reading each probe's source, and this list does not drive
  that - it pins it" - and `callsHarness`'s docstring promises the same from the
  other side, "read off its own source rather than listed here". The probe not
  naming the engagement is not an obstacle to reading it; it is exactly what the
  reading returns. The clause also distinguished nothing: `glyph-tuning` names no
  engagement either, its one import being `../helpers.mjs`, so whatever it
  explained was true of both halves of the pair. What is left is the sentence it
  was attached to - neither probe mentions the engagement, so the negative prose
  fixture has no probe line to quote and takes this file's own sentence instead -
  with the list pinning what `callsHarness` already decides. A reader who
  believed the clause had been told `HARNESS_EXCLUSIONS` decides exclusions,
  which is the inference `callsHarness`'s docstring was written to refuse, and
  acting on it would turn the read-off-source design back into a hand-maintained
  list.

### Added

- `probes: all three docstrings say the exclusion is read off the probe` reads
  the three paragraphs that state how a probe comes to be left out of the
  harness run - `HARNESS_EXCLUSIONS`, `HARNESS_IMPORT` and `callsHarness` - and
  refuses prose denying that the exclusion is read off the probe's own source.
  Two corrections to those same three paragraphs in two versions had nothing in
  the suite reading any of them. `docstringAbove` takes each docstring by the
  declaration it sits above rather than by line, asserting that nothing but
  whitespace separates the two, so the account travels with what it documents;
  the reader takes text rather than a path, the way `claimsIn` and `callsHarness`
  do, which is what lets the clause removed above be held as a fixture the guard
  has to catch. Checked by restoring that clause: the case fails, names the
  declaration and quotes the clause back. Three sentences are held beside it as
  fixtures that have to keep passing - the replacement, and the true `rather
  than` in each of the other two docstrings, which spend the same words on a
  different object. Bounding the read to those three paragraphs is what lets the
  fixtures be written out in full, a guard reading its own whole source being
  unable to hold the sentence it refuses.
- `probes: neither excluded probe names the engagement, in an import or in
  prose` reads both excluded probes for any mention of the engagement, which is
  what the negative fixture's provenance rests on and was pinned from neither
  side. An import is caught by `callsHarness` and named by the two-direction
  `deepEqual` at the foot of the harness test; a mention in a comment is caught
  by nothing, and prose is the whole reason the fixture is drawn from the test
  file - a probe whose header starts naming the engagement is a line the fixture
  should be quoting instead, with every assertion above still passing. Checked
  by adding such a comment to `test/probes/glyph-tuning.mjs` and reverting: the
  case fails and names the file and the line. `npm test` is 981 pass, 0 fail.

### Changed

- `docs/development.html` publishes the third reading the rig now makes, beside
  the two readings of source text it already described: the paragraphs stating
  how the exclusion is decided are read themselves, with the clause that got
  past three passes over one of them held beside its replacement, and both
  excluded probes are read for a mention of the engagement rather than taken on
  trust.

## [1.0.0-alpha.0.16.7] - 2026-11-23

### Changed

- The block at the foot of `probes: a harness call is read whichever import
  form it is written in` that asserted `callsHarness` answers `false` for each
  name in `HARNESS_EXCLUSIONS` is removed, and the comment opening the case now
  names what does cover the pair. Its own comment claimed sole coverage - "the
  one reading the assertions above cannot stand in for", because "nothing else
  in the file refuses it" - and both halves were false. The two-direction
  `deepEqual` at the foot of the harness test holds the pair out of `reached`,
  and the sole-claim test holds `pair.filter((name) => !callsHarness(name))`
  equal to the pair; both pre-date the block. Checked by appending
  `import { BUILDS } from '../engagement.mjs';` to
  `test/probes/overlay-anchor.mjs` and reverting: with the block in place three
  cases failed, and with it gone the same two older cases fail - the harness run
  and the sole-claim test - while the form reader passes, which is right,
  because what it reads is the pattern. A misread is a property of the pattern
  rather than of those two files, and no assertion that `callsHarness` answers
  `false` can catch one, `false` being what a misread returns. The `forms` loop
  above is the whole of what covers them, and the comment says that rather than
  claiming the block did. A later reader deleting either older assertion is no
  longer told a third one stands in for it.

### Fixed

- `HARNESS_IMPORT`'s docstring in `test/probes.test.mjs` attributed its negative
  fixture to the wrong file: "test/probes/overlay-anchor.mjs's header says it
  'imports nothing from test/engagement.mjs'". That probe never mentions the
  engagement - grepping it for `engagement` returns nothing, and its imports are
  `node:fs`, `node:path`, `../helpers.mjs` and `../page-style.mjs` - and the
  sentence quoted is this same file's own `HARNESS_EXCLUSIONS` docstring. The
  comment on the fixtures carried the error from the other side, "Both of these
  are real lines from probes" being true only of the second, which is
  `test/probes/frame-rate.mjs:15`. Both places name the real source now, and the
  fixture comment is narrowed to the one line that does come from a probe. A
  reader sent to `overlay-anchor.mjs` to see the prose the pattern must not
  match found no such prose, and could take the negative fixture for something a
  probe file pins when nothing pins it at all.
- `test/changelog-roll.test.mjs`'s header stated "`CHANGELOG-2026.md` holds 17
  of 2026's 66 entries" in the present tense, and at `1.0.0-alpha.0.16.6` it
  held 18 of 67: `grep -c '^## \['` read 18 in the archive and 49 in
  `CHANGELOG.md`, and the pointer at `CHANGELOG.md:3` read 18 as well, both
  figures having moved again by the next roll. The archive pass rolled
  `0.6.2-alpha` out later in that same turn and rewrote the pointer, so the
  header was left quoting a figure the turn had already seen move. That header
  is the file's argument for keeping the year name and the argument is made out
  of counts, so a wrong count is the one thing in it a reader cannot check
  against the files without finding the argument wrong too. No figure is quoted
  there now. The roll rebuilds each pointer from the file it names on every pass,
  so a count written into a comment is one a later roll can leave behind, and the
  argument never needed the number - a fraction of 2026's entries carries it, and
  the paragraph below it already explains why no file holds all of a year.

## [1.0.0-alpha.0.16.6] - 2026-11-22

### Added

- `test/changelog-roll.test.mjs`, which reads `CHANGELOG.md`'s rolled archive
  against the pointer naming it. Nothing in `test/` read either changelog, so
  the split was pinned from neither side: a hand edit to the pointer, or a year
  file nothing names, read as fine. Three cases. The pointer and the file agree
  in both directions - every pointer names a file beside it and states the
  number of `## [` entries that file holds, and every `CHANGELOG-<year>.md`
  beside the changelog has a pointer, a file nothing names being history no
  reader is told about. A year file holds that year: every entry in it is dated,
  dated to the year the name carries, and everything rolled is older than
  everything `CHANGELOG.md` keeps, so a reader going by the name and the date is
  sent to the file that has it. And the pointers sit above the first entry,
  which is where the roll puts them and the only place one reads as a statement
  about the file rather than as part of a release's notes. Verified by hand in
  six directions, each reverted: the count stepped off what the archive holds,
  the pointer deleted with the file left unnamed, an entry redated to 2025, an
  entry redated newer than the oldest `CHANGELOG.md` keeps, the pointer moved
  below the first entry heading, and an entry's date removed - each fails, and
  each names which of the two files it read. The counts the mutations were run
  against were 17 and 66; the archive pass later in this turn rolled one more
  entry and rewrote the pointer, so they are 18 and 67 now.
  `docs/project-structure.html` names the new file, which its own census case
  requires, and `docs/development.html` carries the account of it.
- A case reading `callsHarness` against each import form this repository can
  produce, in `test/probes.test.mjs`: the static `from` and the dynamic
  `import(`, against either quote and with the space the parser allows, plus two
  real prose lines naming the harness without importing it, plus the two
  declared exclusions read against their own sources. Fails before the widening
  below and passes after, reporting the double-quoted static form first.
- A case reading what the sole-claim reader hands back, for the one name the
  capture can produce that `PROBES` answers to without holding. `claimsIn` takes
  the text, so `the constructor is the one that flies nothing.` is read on its
  own rather than by editing a probe to carry it, and the name it yields is
  asserted against both membership forms - the hazard still being real, and the
  predicate refusing it. Fails before the change below and passes after.

### Fixed

- `callsHarness` in `test/probes.test.mjs` decided whether a probe calls the
  harness with `/from '\.\.\/engagement\.mjs'/`, which matches the static
  single-quoted import and nothing else: `await import('../engagement.mjs')`
  reads false, and so does `from "../engagement.mjs"`. For the eight probes
  expected to call the harness a misread is caught by the two-direction
  `deepEqual` - the probe drops out of `reached`, `excluded` stops matching
  `HARNESS_EXCLUSIONS`, and the message names it. For `glyph-tuning` and
  `overlay-anchor` it is not caught at all: a false there agrees with the
  declared list, `excluded` still equals `declared`, the suite stays green, and
  that probe's harness calls are reached by nothing - `npm test` globs
  `test/*.test.mjs`, and the harness test is the only path in the suite that
  runs a probe. The dynamic form is not hypothetical here, `test/probes/probes.mjs`
  loading every one of the ten probes with `import()`. The pattern is now
  `/(?:from|import\s*\()\s*(['"])[^'"]*\/engagement\.mjs\1/`, which takes both
  keywords against either quote with the backreference holding the quote pair,
  and the quote has to follow the keyword so prose naming the file is not read
  as a call to it - the `HARNESS_EXCLUSIONS` docstring in the same test file
  says of `overlay-anchor` that it "imports nothing from test/engagement.mjs",
  and that sentence is the fixture. The source text is a parameter now,
  defaulting to the probe's own file, which is the precedent `claimsIn` already
  set in the same file and is what lets every form be read in one case.
- The sole-claim reader accepted `constructor` as the name of a probe.
  `test/probes.test.mjs` asserted `probe in PROBES`, and `in` walks the
  prototype chain over a plain object literal, so every `Object.prototype` key
  answered true - and one of them is spellable by the `([a-z][a-z-]+)` capture
  in `CLAIM_SHAPES`, the rest carrying capitals or underscores. So
  `the constructor is the one that flies nothing.` passed the assertion whose
  own message reads "is not a probe", and the check written to catch a sentence
  outliving a renamed probe did not catch it. No file in `READ_FOR_CLAIMS`
  carries such a sentence, so it cost nothing yet; `test/probes/*.mjs` headers
  are in that set and a constructor is an ordinary thing for one of them to
  name. It is `Object.hasOwn` now, in a named `isProbe` predicate rather than
  inline, so the new case reads the predicate the check takes rather than a copy
  of it.

### Notes

- **The bullet immediately below is 11-21-26's**, which applied no version: it
  sat under `## [Unreleased]` until this turn, and a turn that applies a version
  drains that heading into its own entry rather than leaving the section for a
  later release. Every figure in it is that turn's, including the manifest
  version it left standing.
- A review turn. `## Current` was empty and carried no pause marker, and the
  only level 3 header under it is
  `### Create and Deploy GitHub Pages Override`, which is excluded from the
  override set by its exact text - so nothing was built, no version was
  applied, and the manifest stays at `1.0.0-alpha.0.16.5`. The suite was run
  against the source as it stands: 974 of 974 passing, nothing skipped.
  `npm run probe` prints its usage rather than a figure when called without a
  probe name, which is what it is meant to do, and the two probes that take no
  flags were flown - `overlay-anchor` reporting 0 of 682,500 viewports
  misplacing a control once the controls are bounded by the band against
  158,235 when they are not, and 0 of 1,365,000 labels sheared once the label
  is solved out of `--ctl`; and `glyph-tuning` printing its four unrebuildable
  readings with the method beside each. The refill moved nothing, and that is
  the rule being followed rather than an exception to it: the skip list is an
  override run, a Resolve turn, a review turn whose override is wholly paused,
  and a paused `## Current` or override header, and an empty queue is in none
  of them - so section 5 ran, and found that the one pending roadmap item left
  in the file says in its own text that flipping the Pages source can take the
  site down and that it wants a decision rather than a run. What the turn wrote
  under `.claude/`, which this repository does not track, is two request flags:
  the code review reads the whole repository rather than an empty diff, and an
  unattended browser pass drives the versus rematch, the mute flag through a
  rematch and the resize handler, below the
  `// ===== Canvas Setup & Sizing =====` marker. The reason written beside that
  second flag was wrong and is corrected here by the review: the suite does
  execute that region. `loadBrowserPage` in `test/helpers.mjs` evaluates the
  whole inline script against a stub DOM, and the 33 cases of
  `test/browser-wiring.test.mjs`, which landed at `1.0.0-alpha.0.15.3`, drive
  the lines the flag named - the rematch carrying the mute and the rematch
  after it, `M` inside a round, a resize re-seating both halves, two pad cases
  and `?versus` - all 33 passing. What a browser adds there is what a stub
  cannot take: the real CSS cascade, real resize events, painted pixels and a
  physical pad. `.claude/current.roadmap.md`, which the request flags are
  written from, still carries the stale claim, and the browser pass queued that
  under `## Current`.

- **The rolled changelog keeps its year name, and that is a decision.**
  `CHANGELOG-2026.md` held 17 of 2026's 66 entries when the item was raised, and
  holds 18 of 67 now, which reads as a file named for a year it does not
  partition. The two answers were to rename it after what it is, the way
  `TODO-archive.md` is named, or to keep the year and say why.
  The year is kept, because the name is not this repository's to choose: the
  roll is the automation tool's, it writes `CHANGELOG-<year>.md`, and a rename
  lasts until the next roll - which creates `CHANGELOG-2026.md` fresh, writes a
  pointer naming only that, and leaves the renamed file orphaned with nothing
  pointing at it. The year name is also what the tool's history reader looks
  for. Two premises behind the rename are false and are recorded as such in the
  new test file's header, because they are why it looked like the better answer:
  the scheme does have a next step, later rolls merging into the same year file
  and a new year opening its own, so the name stays true of what each file holds
  even while no file holds all of a year; and the count cannot go stale through
  a roll, the pointer being rebuilt from the file it names on every pass rather
  than added to - which this turn demonstrated, the archive pass rolling
  `0.6.2-alpha` out and rewriting the pointer from 17 to 18 unprompted. What
  was genuinely unpinned is a hand edit, and a year file that stops being
  named - which is what the new cases read.
- `.claude/current.roadmap.md` is untracked and carries no version weight, and
  two of this turn's items were corrections to it. Its standing note still
  called the `// ===== Canvas Setup & Sizing =====` marker in `index.html` a
  test boundary and said a green suite is no evidence about any line below it.
  That stopped being true at `1.0.0-alpha.0.15.3`, when
  `test/browser-wiring.test.mjs` landed: `loadBrowserPage` evaluates the whole
  inline script against a stub DOM and drives the frame loop off a manual
  `requestAnimationFrame` pump, and its 33 cases cover every line the note
  named. The file says of itself that it is what the review requests are written
  from, so both of 11-21-26's requests carried the stale claim and scoped that
  review on it - a browser pass then found no defect below the marker in 308
  assertions. The bullet now says the region is executed, keeps 0.13.0, 0.13.1
  and 0.13.2 as the reason that harness exists rather than as evidence the lines
  are unrun, and names what a stub cannot take: the painted pixels and real
  pointer plumbing `test/helpers.mjs` already names, plus the real CSS cascade
  solving `--ctl` against `--playpx`, real resize events, and a physical pad.
  The same file's account of 11-21-26 said one change reached a tracked file,
  the `## [Unreleased]` note below, and the same turn also rolled 17 entries out
  of `CHANGELOG.md` and created `CHANGELOG-2026.md`; it now says both.

## [1.0.0-alpha.0.16.5] - 2026-11-20

### Fixed

- The guard 0.16.4 added over `PHRASE_ORDERS` compared each order against the
  list as written and never against the orders before it, so two of the three
  could coincide without being refused. `test/probes.test.mjs` asserted that
  each of `sorted alphabetically` and `reversed` is a permutation of
  `SHARED_BY_THE_PAIR` and differs from the list as written, which is four
  assertions and less than the comment above them promised. The state that got
  past them: writing the list out in reverse-alphabetical order leaves
  `[...written].sort()` and `[...written].reverse()` holding the identical
  array, because reversing an already reverse-sorted list sorts it, while both
  still differ from the list as written. All four assertions pass in that state
  and the loop over `sentences` reads two identical orders where the comment
  says three different ones, so what it cost is the redundant third order
  rather than the order-freedom itself - the harness still catches the
  pre-0.16.3 `find` form in that state, `as written` and the coinciding pair
  being two distinct orders. Every pair of orders is now compared rather than
  each order against the first, three comparisons rather than two, and the pair
  the four assertions made are still among them. Each message names both orders
  that coincide rather than one of them, the edit that causes it being a rewrite
  of the list rather than a change to `PHRASE_ORDERS`. The permutation assertion
  stays beside the comparison rather than inside it: the pairwise check cannot
  see one list swapped for another, two orders built from different lists
  differing from each other as readily as two orders of one list do. Verified in
  both directions by hand, as 0.16.4 was: with `SHARED_BY_THE_PAIR` written out
  reverse-alphabetically the new assertion fails and reports `reversed` and
  `sorted alphabetically` as the same order, while the pre-change four
  assertions pass on that same list with all nine probe tests green; with the
  list as it stands the suite stays at 974 of 974, the comparison being read
  inside an existing test rather than as a new one. The comment above the guard
  now states what the comparison checks rather than what the four assertions
  left to a reader.

## [1.0.0-alpha.0.16.4] - 2026-11-19

### Added

- The order-freedom 0.16.3 was cut for is now read by the suite rather than
  only by its release note. That entry closes by saying the suite "passes with
  the list sorted alphabetically", which was true and verified by hand, and
  nothing in `test/` read `SHARED_BY_THE_PAIR` in any order but the one it is
  written in at `test/probes.test.mjs:410`. Putting the pre-0.16.3 assertion
  back in place of the pair left `npm test` at 974 of 974, so the suite could
  not tell the state 0.16.2 shipped in from the state 0.16.3 was cut to leave,
  and the property sat in exactly the position the fixtures themselves were
  written to end: a guard nothing had been shown to catch anything.
  `PHRASE_ORDERS` now holds the list as written, sorted alphabetically, and
  reversed, and the two assertions that replaced the `find` are read once per
  order inside the loop over `sentences`. The ordering is a parameter of that
  loop rather than a case beside it, because a test of its own would prove a
  copy of the assertion order-free while the shipped one could be regressed
  on its own - the fault being fixed, repeated one level down. Whatever stands
  in that spot now reads `list`. Each failure message names the order it was
  read in, because a failure under one order is an assertion reading a
  position while a failure under all three is the phrase genuinely being
  absent or wrong. Verified in both directions by hand, as 0.16.3 was: with
  `list.find((phrase) => claims[0].property.includes(phrase))` put back in
  place of the pair, the published fixture fails first and reads `flies no`
  where it names `flies nothing`, under `sorted alphabetically` and under
  `reversed`, having passed `as written`; with the shipped pair it passes. The
  suite stays at 974 of 974, the orders being read inside an existing test
  rather than as a new one, and the pair is read nine times rather than three.
- Each order has to be a permutation of the list, and a different order from
  the list as written, which the fixture asserts before it reads them. It does
  not compare the orders against each other, so two of them coinciding is not
  refused. The list is written in inflection pairs rather than alphabetically,
  so sorting it moves something today; a later edit that wrote it out sorted
  would make that case a copy of the first and leave the order-freedom
  unexercised while the loop still ran, which is the same silence this release
  is closing. Four assertions rather than a comment, because the comment is
  what 0.16.3 left and this is what reading it would have cost.

## [1.0.0-alpha.0.16.3] - 2026-11-16

### Fixed

- The fixtures added in 0.16.2 pinned which phrase of `SHARED_BY_THE_PAIR`
  matched, so reordering the list failed them with the guard working exactly as
  before. `test/probes.test.mjs` asserted that
  `SHARED_BY_THE_PAIR.find((phrase) => claims[0].property.includes(phrase))`
  equalled the fixture's own `shared` string, and the phrases are prefixes of
  one another - `flies no` of `flies nothing`, `flying no` of
  `flying nothing` - while `find` answers in array order. Sorting the 18-entry
  list alphabetically puts each short form ahead of the long one it is a prefix
  of, and fails all three fixtures, the published one first rather than only
  the participle one: on the sorted list the pre-change assertion reads
  `flies no` where it expects `flies nothing`. The assertion is now the two
  things it meant, each of which holds whatever order the list is in - that
  `SHARED_BY_THE_PAIR` carries the inflection the fixture names, and that the
  sentence read is the one giving that inflection away. The second is read
  against the property rather than against the list, because asking only
  whether some phrase of the list matched leaves the fixture's own `shared`
  answering to nothing but the list: the participle fixture passes that pair
  with `walks viewports` written in place of `flying nothing`, naming a
  property its sentence never gave away, and what that fixture is in the suite
  for is the inflection the second shape was added for. One phrase read
  against one property is no more order-bound than a membership test. The
  check beside it reads the same `find` only to name a phrase in its message
  and asserts on `!shared`, so order could not reach it there either. The
  suite stays at 974 of 974; it passes with the list sorted alphabetically,
  and fails with either the participle phrases dropped from the list or that
  fixture's `shared` pointed at another entry.
- That release's own account of what the new test reads said the repository had
  carried a sentence it never held. The comment opening `probes: the sole-claim
  reader catches the shapes that got past it` called its three fixtures "the
  three sentences the repository actually carried", and outside the fixture
  itself and these notes `git log --all -S"probe flying nothing"` puts that
  string in two places only: `TODO.md`, where the review that queued the
  widened pattern coined it as the shape the old one would miss, and
  `docs/development.html`, inside a different sentence about the 0.16.1 fix.
  No file here ever held "glyph-tuning is the one probe flying nothing". The
  bullet beneath then put the participle form in the same past tense as the two
  sentences that really did get past, so a reader was told a third defect had
  shipped and been corrected and was sent into the history after it. The
  comment now says that two of the three were carried and that the third is the
  shape the second pattern was added for, which is what the `### Added` entry
  below already said and what the page's own account says. All three fixtures
  stay - the participle one is the only case pinning the shape that was
  widened, and its worth does not rest on this repository ever having held it.

## [1.0.0-alpha.0.16.2] - 2026-11-15

### Fixed

- The page's own account of the 0.16.1 fix counted two paragraphs where it had
  one. `docs/development.html` closed its probe-harness paragraph with "two of
  them naming one of that pair as the only probe flying nothing while the other
  flew nothing beside it", and the page as it stood before that rewrite carries
  exactly one flying-nothing claim, `overlay-anchor`'s. The second was never on
  the page at all: it was the header of `test/probes/run.mjs`, which gave the
  same property to `glyph-tuning`, and that is what made the fault worth
  describing - two files each claiming sole possession of one property and
  each disproved by the other. The three paragraphs below did each make a
  sole-possession claim, and what they claimed was measuring nothing, flying
  nothing and reporting a width, one apiece. The sentence now says that and
  names where the other half lived, so it no longer sends a reader down the
  page after a second flying-nothing paragraph, and no longer disagrees with
  the 0.16.1 entry above, which names both files.
- The docstring that release added landed on the wrong constant. A second
  `/** */` block for `PUBLISHED` was written between "The predicates that single
  out neither probe in HARNESS_EXCLUSIONS" and the code, so the predicates
  docstring documented `PUBLISHED` - a list of three file paths - and
  `SHARED_BY_THE_PAIR` was left with none, which is what a reader or an editor
  hovering either name was told. Each constant carries its own block now. That
  same docstring put "Two load the browser alone" two paragraphs above the
  claim it replaced in `test/probes/run.mjs`, and it is one paragraph: the
  words are in the paragraph at lines 8-15 and the claim they replaced was the
  paragraph at lines 17-26.
- The guard that release added reached the half of the fault that had already
  been corrected and not the half the other sentence had been in. `PUBLISHED`
  listed `docs/development.html`, `CHEATSHEET.md` and `docs/cheatsheet.html`
  only, so restoring "glyph-tuning is also the one probe that flies nothing" to
  `test/probes/run.mjs` passed `npm test` while restoring a claim to the page
  failed it. The read set is now those three files beside
  `test/probes/run.mjs`, `test/probes/probes.mjs` and one file per probe, the
  per-probe paths taken off `PROBES` so a new probe's header is read without a
  line being added. The predicate shape was narrow in the same direction: it
  required the claim to open on `that` or `whose`, so "`glyph-tuning` is the one
  probe flying nothing" was not read as a claim at all. A second shape reads a
  predicate opening on a participle, with the noun required in front of it so
  an ordinary gerund is not taken for one -
  `test/probes/overlay-anchor.mjs` says "which is the one reading
  test/helpers.mjs says is safe to restate", where the subject is not a probe.
  `also` and `still` are allowed between `is` and `the one`, and `only` beside
  `one`, because the sentence in the rig's own header carried an adverb and a
  pattern without one walks past the claim that prompted the test.
  `SHARED_BY_THE_PAIR` carries each property in both inflections for the same
  reason: "flying nothing" contains no phrase the third-person list held. Both
  halves were checked against a real file - the rig's header fails with the
  pair named, and so does a participle claim added to a probe's own header.

### Changed

- `probes: no published sentence singles a probe out by a property the pair
  shares` is now `probes: no sentence singles a probe out by a property the pair
  shares`, the rig's source not being published. Its failure messages quote the
  sentence as the file holds it rather than refilling an "X is the one
  <property>" template, which with an adverb, `only` or the noun in the
  sentence sent a reader to the file after words it does not carry.

### Added

- `probes: the sole-claim reader catches the shapes that got past it` in
  `test/probes.test.mjs`, the first thing in the suite to show that guard
  catching anything. The check beside it reads the files as they stand, so it
  passes on a repository holding no such sentence, which is the state 0.16.1
  left this one in. The new test reads three sentences against the reader on
  its own: the two this repository carried - the published claim, and the
  rig's header with its adverb - and the participle form, which no file here
  ever held and which the second shape was added for. It pins the probe each
  names, the property each gives away and the words the failure message
  quotes. It also asserts that
  `test/probes/run.mjs` and a probe's own file are in the read set, which is
  the half the shapes cannot cover. The suite goes from 973 to 974.

## [1.0.0-alpha.0.16.1] - 2026-11-14

### Fixed

- The new probe's published prose called it the only probe that reports a
  rate, and three others do. `CHEATSHEET.md`, `docs/cheatsheet.html` and
  `docs/development.html` opened `section-jolt`'s paragraph with "the one
  probe that reports a rate", and `npm run probe -- column --count 3 --grid
  80x24 --build terminal` prints a block the probe itself labels `rates:`
  with three percentages under it - a lone shot landing 90% of 58, a volley
  98%, and contact killing 75% of 12. `seen-versus-kill` prints a kill rate
  per band and aim, and the `AIMED_BANDS` docstring in `test/engagement.mjs`
  quotes `free-flight`'s own bands the same way, "lands 88% at 80x24, 93% at
  60x20 and 67% at 205x50". So a reader sent to the one probe that reports a
  rate found four. The opening clause now names what is this probe's alone,
  which is its subject rather than the kind of figure it reports: it is the
  only probe whose subject is the asteroid field, which is the line
  `test/engagement.mjs` draws in its own header - the pulse cannon engagement
  is most of that module, and the asteroid field section at its foot is there
  for the same reason rather than the same subject. The incidence is still
  described - how often an event falls out of a whole seeded sequence, rather
  than what share of shots land - but is no longer claimed as this probe's
  alone, because `overlay-anchor` reports four of them over the viewport
  space: 2,132, 3,581, 5,491 and 7,766 of 682,500 viewports unlettered at the
  four label floors it walks, which are shares of viewports and not of shots.
  Every figure in the three paragraphs is unchanged and the walk was re-run to
  confirm them. The other probes' "the one that ..." sentences were left
  alone, and are not all true: `docs/development.html` also calls
  `overlay-anchor` "the one that flies nothing" while `glyph-tuning` flies
  nothing by the same test - neither names a grid or a build, both carry
  `flags: []`, and neither steps a frame - which is queued rather than
  corrected here. Nothing executes any of these sentences, so the suite
  staying at 972 of 972 is the whole check.
- Three more of those sentences claimed a property two probes share, and two
  of them disagreed with each other across the repository.
  `docs/development.html` called `overlay-anchor` "the one that flies nothing"
  and the header of `test/probes/run.mjs` called `glyph-tuning` "the one probe
  that flies nothing": neither probe imports `test/engagement.mjs`, both carry
  `flags: []`, and each loads the browser only to read constants and functions
  off the page, so flying nothing belongs to the pair and to neither of them
  alone. `glyph-tuning`'s "the one that measures nothing" fell to something
  easier to miss - `reachable()` in that probe walks every integer width from
  200 to 2200 against heights from 150 to 1400 through the page's own
  `fitGrid` and reports how many of the eleven font sizes it can settle on,
  with the viewport count behind each, so the probe held up as pure arithmetic
  counts outcomes over a walk exactly as `overlay-anchor` does. And
  `versus-half`'s "the one that reports a width" is wrong in two places at
  once: `column` prints `volley spread at the muzzle: N columns` and a creep
  in columns beside it, and `overlay-anchor` prints the smallest control it
  draws in px and the px band each label floor reaches over. All three now
  open on the probe's subject - the touch overlay, the glyph centring, the
  split screen - which is the shape `section-jolt`'s sentence was given above
  for the same reason, and a subject does not go stale when a probe gains a
  walk, which is how two of these three broke. `drop-clip`'s "the one that
  reports a time rather than a count" was walked against all ten probes and
  left standing: it is the only one that times anything, `hrtime`,
  `performance.now` and `BUDGET_US` appearing in no other probe's source.
  Every figure in the four paragraphs is unchanged.
- The replacement the queued item proposed does not survive its own test, and
  is recorded here rather than silently dropped: "the one that walks a space
  without flying it" is true of `glyph-tuning` as well, on the viewport walk
  above, and so is the reasoning offered for it - that `glyph-tuning` "derives
  figures and counts nothing" - since that probe also reports how many of the
  eleven sizes get a different cell under the two models it compares. The
  property had to come off the probe's subject rather than off what it does
  with a space.

### Added

- `probes: no published sentence singles a probe out by a property the pair
  shares` in `test/probes.test.mjs`, the first thing in the suite to read a
  "the one that ..." sentence at all. It flattens `docs/development.html`,
  `CHEATSHEET.md` and `docs/cheatsheet.html`, reads every
  `<probe> is the one ...` claim out of them, asserts each names a probe in
  `PROBES`, and refuses any whose predicate is one `overlay-anchor` and
  `glyph-tuning` cannot be told apart by. Two of those predicates are computed
  rather than listed - the probes importing no engagement, and the probes the
  table lists no flags for - so the test states why it refuses instead of
  matching a string it was handed. Restoring "the one that flies nothing" to
  `docs/development.html` fails it with the pair named and the fix spelled
  out. The page published from `CHEATSHEET.md` is read beside the file because
  `test/docs-site.test.mjs` compares the two in one direction only, so a
  sentence added to the page alone would otherwise pass. The suite goes from
  972 to 973.

## [1.0.0-alpha.0.16.0] - 2026-11-12

### Fixed

- The reason written beside the stub resolver's at-rule gate did not hold in
  the file it was written in. `resolvedStyle`'s docstring in
  `test/helpers.mjs` justified skipping a rule inside an at-rule with "nothing
  running here has a viewport or a colour scheme to test a prelude against",
  which is `declarationsFor`'s reason in `test/page-style.mjs` - whose own
  docstring says "**This module** has no viewport and no colour scheme",
  speaking about itself - widened to the whole harness on the way across. The
  stub has both. `resolvedStyle` builds its viewport out of
  `dom.window.innerWidth` and `innerHeight`, which `lengthPx` resolves every
  `vw` and `vh` in the sheet against, and `stubDom` carries a `schemeQuery`
  exposed as `matchMedia` that the harness flips between schemes, so a stub
  asked at `1400x800` with a light scheme holds exactly the two things the
  sentence said nothing here had. What actually blocks the fold is that
  neither resolver evaluates a prelude at all - `at` carries it as raw text
  and no code in either reads it as a condition - so an `@media` or
  `@supports` condition cannot be decided here whatever the stub happens to
  hold. That is the reason a reader asking whether the stub could honour
  `@media (max-width:600px)` needs, and it is the stronger of the two: it does
  not go away when the stub gains a dimension. The gate itself and the `0.15.7`
  fix behind it are unchanged.

- The comment opening the case that pins that gate, in
  `test/browser-wiring.test.mjs`, carried the same widened claim and
  contradicted its own body with it: it said there was no viewport to test a
  prelude against, and the case then resolves at `1400x800` and reasons from
  that width that the sheet's `max-width:600px` rule does not apply. It now
  names the missing evaluator, which is what the case is actually a statement
  about.

- `docs/development.html` published the widened form, as "nothing running in
  Node has a viewport or a colour scheme to test a prelude against", so the
  site stated it as well. Corrected in the same terms.

### Added

- `test/probes/section-jolt.mjs`, the probe behind the rate the asteroid field
  section's jolted wall case has quoted since `0.15.2` and nothing in the
  repository could rebuild. A section's rocks are placed from the draw, so
  whether one reaches the ship on the frame the walls come back is a draw too,
  and the suite pins both outcomes at a seed apiece; the probe walks seeds 1 to
  60,000 of the open-and-close sequence and counts which draw each world was.
  It reads the wall columns twice off every frame - at the span the jolt left
  them on, which is what the suite asserts, and at the span they were drawn on -
  and reports the contingency between the two as four cells rather than two
  totals, because the claim being measured is that the build that shook is the
  build that misread. It takes `--grid`, `--build` and `--passes`; the whole
  walk is six build-and-grid pairs of 60,000 worlds and ran in about half a
  minute on the machine it was taken on.
- The figures from that walk, in place of the two the case comment carried.
  254 of 60,000 worlds put a rock into the ship at 80x24, which is 0.42% and the
  "four runs in a thousand" the case already claimed. Every one of those 254 is
  a world where the terminal build's bare-span reading is wrong and the browser
  build's is right, and neither build's jolted-span reading is ever wrong, so
  the fix the case was written for holds across the walk rather than at one
  seed. The jolt is one column at all 254, 497 and 22 of them.
- `QUIET_SECTION_SEED` and `JOLTED_SECTION_SEED` as exports of
  `test/engagement.mjs`, where the sequence they seed now lives. The probe
  reads the jolted one, so it can say whether the seed the suite pins is inside
  the walk it just made and whether it still shook. The module already held the
  floors the suite pins for the same reason.

### Changed

- The open-and-close sequence itself moved out of
  `test/asteroid-field.test.mjs` and into `test/engagement.mjs`, with the six
  helpers it is built from: `armSection`, `closeSection`, `clearTunnel`,
  `renderFrame`, `shakeShift` and `wallGlyphs`, plus an `openAndClose` that
  flies the whole sequence and hands back the three readings. The two cases that
  walk a seeded section now call it, so the probe's rate and the suite's
  assertions come from one function rather than from two copies of it - which is
  the rule that module opens with, and the reason the figure it replaces could
  not be checked. The test's own `quietRun` went with them: it was
  `emptyRun(build, GRIDS[0])` with one extra line clearing a `powerups` array
  that `startGame` has already emptied in both builds.
- The rate is now quoted with a grid, because it belongs to one. The hit test is
  a bounding-box overlap on the character cells, so the same walk gives 0.83% at
  60x20 and 0.04% at 205x50 against 0.42% at 80x24 - 497 worlds against 22, so
  a rock reaches the ship twenty-two times as often on the smallest grid as on
  the largest.
- Both builds shake on exactly the same worlds, 254 of them at 80x24, which
  retires the half of the old figure that read as a difference between the
  builds. 237 shakes against 258 was two unseeded draws of one sequence, not two
  behaviours: the jolt is the whole of what separates the two renders, and it is
  in `renderGame` rather than in the section.
- `wallGlyphs`' docstring no longer counts the rows it skips as "one row of
  twenty-two". It is read at three grids now, where that figure was a reading of
  one of them.
- `test/probes/run.mjs` and the narrowed-workload docstring in
  `test/probes.test.mjs` say what the new probe reads `--passes` as, and
  `CHEATSHEET.md`, `docs/cheatsheet.html`, `docs/development.html` and
  `docs/project-structure.html` carry it in the probe listings and prose a
  reader goes to.

### Notes

- The three **Fixed** entries above are the `11-11-26` turn's, which applied no
  version: every change in that diff was a comment or published prose - one
  docstring, one case comment, one clause on the site - so nothing in it
  executed, and it opened `## [Unreleased]` for the work instead. They ship
  here, under the first version applied since, which is what that section is
  drained by. Nothing in them was rewritten on the way.
- A minor rather than a patch, on the precedent of `0.12.0`, which is where
  `test/probes/versus-half.mjs` arrived: a probe reaching the rig as a queued
  item of its own is an addition to what the repository can measure.
- The suite is at 972 of 972, the count it was at before this run. The probe
  adds no case of its own - `test/probes.test.mjs` already reaches every probe
  that imports the shared engagement, and it reaches this one on one world - and
  the one assertion added, that the bare span is the misreading on the build
  that jolts its grid and is not on the build that does not, went into the case
  that already pinned that seed.
- The `0.15.7` entry below carried the same overreach and was corrected in
  place during that turn, so it already reads as `test/page-style.mjs`
  speaking about itself and wanted no further change here.
- The `11-11-26` turn was an override run, working the one found issue the
  `11-10-26` code review raised, and it left the regular `## Current` item - the
  probe that would rebuild `0.15.2`'s 60,000-run figures - unchecked and in
  place for the next run. This is that run, and that item is what it worked.
- `### Create and Deploy GitHub Pages Override` stays a bare header under
  `## Current`. `README.md` is 126 lines and 8,420 characters, under both
  defaults, so the check that owns it decided nothing this run.

## [1.0.0-alpha.0.15.7] - 2026-11-10

### Fixed

- `resolvedStyle` in `test/helpers.mjs` - the stub's `window.getComputedStyle` -
  walked every rule in the page's sheet and never read `rule.at`, so a
  declaration inside an `@media` or `@supports` block was folded as though it
  were top level. Its own docstring offered the opposite as the model, citing
  `declarationsFor` in `test/page-style.mjs`, which opens its loop with
  `if (rule.at.length) continue;` for the reason that module spells out about
  itself: it has no viewport and no colour scheme to test a prelude against, so
  a folded conditional block answers with a real value from the sheet for a
  layout the caller never asked about. Nothing failed, because `index.html`
  declares no at-rule at all - `@media` appears in it only inside a comment -
  and the two resolvers therefore had nothing to disagree about. The state that
  would have made them disagree is the first at-rule naming `#fire` or `#boost`,
  a narrow-screen or `prefers-reduced-motion` override of the label's size, at
  which point the stub answers with a length the browser only uses under the
  query and the label-floor cases pass or fail on a size no player sees. It now
  skips a rule inside an at-rule, and takes an optional sheet so a case can
  bring one the page cannot supply.

- `index.html`'s comment on the blanking rule said the `#crt` scanline gradient
  crossed the label's glyphs and cost another half step of contrast on all
  three of the sizes the floor is justified by. It does not reach them. `#crt`
  and `#touch` are both `position:fixed`, the page declares no `z-index`
  anywhere, and `#touch` is the later element in the body - so two boxes at
  `z-index:auto` paint in document order and the label goes over the gradient.
  The `11-09-26` browser pass read the glyphs' own pixels in Chromium
  `151.0.7922.34` at `deviceScaleFactor: 1`, with `BOOST` taken out of the
  markup to isolate them and the CRT toggled by the page's own `C` key: of 220
  glyph pixels at `13px`, 0 change; of 106 at `7.99844px`, 1 changes by 0.7 of
  255 a channel; of 26 at `3.98906px`, 2 change by 1.7. The gradient is plainly
  on - it changes 18,659 pixels of the `1400x800` window - and plainly not on
  the glyphs. What it does band is the circle's own 35%-alpha fill, so the word
  is read against a striped backdrop rather than a clean one, which is the half
  of the claim that held. The three sizes themselves are exact and were never in
  question. The same sentence went into this file's `0.15.6` entry already
  corrected, so only the page carried it.

- The docstrings over `floorSweep` in `test/browser-shell.test.mjs` and `axis`
  in `test/probes/overlay-anchor.mjs` each justified a sampling step by
  coprimality with the cells `fitGrid` produces, and neither step has it to
  offer. The fitter's whole set is `4x8`, `5x9`, `5x10`, `6x11`, `6x12`, `7x13`,
  `8x14`, `8x15`, `9x16`, `9x17` and `10x18`. The sweep's height step of 11 is
  exactly `6x11`'s height, and the sweep settles on `6x11` at some of its own
  viewports; the probe's coarse step of 7 is a cell width outright and divides
  `8x14`'s height. Nothing fails either way, and in the sweep's case a step
  equal to a cell height is lock-step rather than a gap - where the fitter is on
  an 11px cell, `floor(h / 11)` over a step of 11 moves the row count by exactly
  one a sample. What was wrong was the reason given, which a reader changing
  either axis would have trusted. Both now rest on the size of what they are
  looking for: the floor's band is `2563px` to `3837px` wide and `160px` to
  `197px` tall, the sweep puts 56 of its widths and the heights 164, 175, 186
  and 197 inside it, and the probe samples that width span 183 times while
  walking the band's heights integer by integer, since `160` to `197` falls
  inside its tight range.

- `test/browser-shell.test.mjs` carried `188,421` and `1,276` in two places and
  nothing in the repository produces either. The `floorSweep` docstring
  attributed the first to `test/probes/overlay-anchor.mjs`, and the comment on
  the case below it said `1,276 of the 188,421 fitted viewports letter under
  8px`; both figures came from the `11-08-26` review's own scratch lattice, as
  this file's `0.15.6` notes already recorded. Three readings disagreed with
  them. `node test/probes/run.mjs overlay-anchor` reports `3581 of 682500
  viewports unlettered (0.52%)`, which is what `index.html` and the `0.15.6`
  entry both quote; `floorSweep`'s own lattice - every 23rd width from 240 and
  every 11th height from 120 - fits 14,915 viewports and solves 123 of them
  under the floor, and 14,915 is the figure that entry's **Added** section uses
  for this very case. Each figure now sits with the sweep that produces it.

### Added

- A case in `test/browser-shell.test.mjs` pinning the painting order the
  corrected comment rests on, written as the two facts it rests on rather than
  as the conclusion: `#crt` is the earlier of the two elements in the body, both
  are `position:fixed`, and no rule in the whole sheet - at-rules included -
  declares a `z-index`. It is arithmetic rather than a browser reading, which is
  what lets it run in the rig at all, and it fails the day someone gives `#crt`
  a `z-index` and makes the old sentence true.

- A case in `test/browser-wiring.test.mjs` pinning the stub resolver's at-rule
  gate, on a sheet of its own: the two rules the overlay really carries plus a
  third behind `@media (max-width:600px)` that is the later rule and weighs the
  same, so folded in it would win. Asked at `1400x800` the resolver answers the
  `13px` the top-level cascade solves rather than the gated rule's `40px`. A
  sheet of its own because `index.html` has no at-rule to exercise, which is
  exactly why the branch went unread.

### Notes

- The suite is at 972 of 972, from 970: one case in
  `test/browser-shell.test.mjs`, which takes that file to 74, and one in
  `test/browser-wiring.test.mjs`, which takes it to 33.
  `test/probes/overlay-anchor.mjs` reports what it reported before - only its
  docstring moved - and still unletters 3,581 of 682,500 fitted viewports at the
  page's own `8px`.
- `docs/development.html` gains a clause where it describes the stub DOM, since
  the at-rule gate is a constraint on `index.html` rather than on the harness:
  add the page's first `@media` rule over a control's label and the stub reports
  the rule going unread instead of a length a browser would gate.
- An override run, working the four found issues the `11-09-26` browser pass
  raised. The regular `## Current` item - the probe that would rebuild `0.15.2`'s
  60,000-run figures - was left unchecked and in place for the next run, which is
  what an override run does with the queue it is standing in front of.
- `### Create and Deploy GitHub Pages Override` stays a bare header under
  `## Current`. `README.md` is 126 lines and 8,420 characters, under both
  defaults, so the check that owns it decided nothing this run.

## [1.0.0-alpha.0.15.6] - 2026-11-09

### Fixed

- The overlay label kept shrinking past the point it said anything. `0.15.5`
  solved `#fire` and `#boost`'s label out of `--ctl`, which stopped the clip
  shearing it, and left open what the label should do once the circle is smaller
  than any size a word can be read at. It went on shrinking. Read off Chromium
  151 at `deviceScaleFactor: 1` from magnified true-pixel crops: `BOOST` at
  `8.00px` on `2560x161` is legible mostly by expectation with the two `O`s
  merged, `6.00px` on `3200x161` is an undifferentiated run of magenta blocks,
  and `3.99px` on `3840x167` is a smudge with no character distinguishable in
  it. The `#crt` scanline gradient does not reach the glyphs - `#touch` is the
  later of the two `position:fixed` boxes and the page declares no `z-index` at
  all, so the label paints over the gradient rather than under it. What the
  gradient does band is the circle's own 35%-alpha fill, so the word is read
  against a striped backdrop rather than a clean one.
  Nothing escaped the circle and nothing sheared at any of them - this was the
  new rule correctly solving to a size not worth drawing.

  So below a floor, no label. `#touch.unlettered #fire,#touch.unlettered
  #boost{font-size:0}` goes beside the rule that sizes them, and
  `syncTouchOverlay` - already the only writer of `touchLayer.hidden` - puts the
  class on from `lettersFit` above the DOM marker. A circle with no word in it
  still reads as a button: `FIRE` is the lower cyan one and `BOOST` the upper
  magenta one, and position and colour are the whole of what the label adds on a
  control a thumb covers anyway. `font-size:0` rather than `color:transparent`,
  so the glyphs cost no layout and `overflow:hidden` has nothing left to clip.

  No `@media` query can carry the condition, because it is on the resolved value
  of `--ctl` - a `min()` over `--playpx`, which the page publishes from
  `handleResize`. That leaves the decision in JavaScript, and the one figure in
  it that only a browser holds is read off the browser:
  `window.getComputedStyle(fireEl).fontSize` is the size the stylesheet solved,
  so this build carries no second copy of `--ctl`'s arithmetic to drift from the
  rule it is about. The class comes off before the size is asked for - the rule
  it carries sets `font-size:0`, so asked for with the class still on the answer
  is the `0` the class imposed, the control reads as unletterable because it is
  already unlettered, and the class never comes off again.

  `LABEL_FLOOR_PX` is `8`, because that is where the reading above stops being a
  word, and `lettersFit` is written as a floor to fall under rather than a bar
  to clear so a size the page could not read at all letters the control:
  `NaN < 8` is false where `NaN >= 8` would be too. Over the 682,500 fitted
  viewports `test/probes/overlay-anchor.mjs` walks, `8px` unletters 3,581 of
  them - 0.52% - every one between `2563px` and `3837px` wide and `160px` to
  `197px` tall, and the smallest size still lettered is `8.00px`. A floor of
  `9px` would take that to 5,491 and `10px` to 7,766, and `10px` would reach
  back to `1919px` wide, where the label is a legible `10px`.

- `CLIP_SHAPES`' docstring in `test/browser-shell.test.mjs` called `3840x200` a
  viewport on "the far side" of the shearing band and clear before the fix, and
  it was the worst-sheared of the seven. `fitGrid(3840,200)` reports
  `fits: true` on a grid of 768x20 publishing `--playpx: 150px`, `--ctl` solves
  to `31.60px`, the two `2px` borders leave a `27.60px` content box, and a
  `BOOST` fixed at `13px` is `39.01px` - `11.41px` over, against `7.04px` at the
  worst of the five the comment does call clipped (`1920x165`, `31.97px` of
  box). Height is what the band is solved out of and width is what `--ctl`'s
  `2vw` term takes away, so the widest window there is at a height that still
  holds a control is the tightest in the list rather than the loosest. It is now
  described as the far corner of the band, with the arithmetic that makes it the
  strongest case and the figure for where `3840` wide does clear - about `231px`
  tall, where the content box reaches `40.45px`. The "clear beforehand" claim
  stays on `1920x190`, which holds at `43.85px` of box against a `39.01px`
  label, and that `3840x200` sheared beforehand is named as the resolver's
  reading rather than a browser pass, since the `index.html` comment lists the
  five the before-pass covered.

- `docs/features.html` said the three touch controls "are sized out of the band
  between the HUD and the footer rather than out of the window", and on most
  devices the window is exactly what sizes them. Each size is a `min()` of three
  terms, not one, and the band is not the term that binds on most of the 16
  device shapes `test/browser-shell.test.mjs` walks: for `--ctl` the band wins
  on 8 of the 16, `24vw` on the two portrait phones and the `118px` ceiling on
  the other six; for `--stick` the band wins on 2, with `34vw` on the two
  portrait phones and `170px` on the other twelve. The bullet now says the
  smallest of three caps wins and names the band as the cap that was *missing*,
  which is what the `:root` comment it describes has always said, and keeps the
  consequence that was the half worth publishing - a short wide window gets
  smaller controls instead of controls over the shield bar. It also gains the
  floor above, since it is the one published page that describes these controls
  in that detail.

### Added

- A third reading in `test/probes/overlay-anchor.mjs`: what a floor under the
  label would unletter, counted at the page's own figure, one step under it and
  two over, over the same 682,500 fitted viewports it already walks. Both the
  floor and the label's size are read off the page - the figure out of
  `LABEL_FLOOR_PX` and the size out of the declaration it governs - so moving
  either reports as the count it moves rather than as a figure this file
  remembers. It prints the band each candidate floor reaches as well as the
  count, which is what makes choosing one a reading instead of a guess.

- `window.getComputedStyle` on the stub DOM in `test/helpers.mjs`, resolved out
  of the page's own stylesheet through `test/page-style.mjs` rather than
  answered from a table. Without it `syncTouchOverlay` could not run in Node at
  all, which is the half of the marker `loadBrowserPage` exists for. It folds
  the rules naming an element by specificity with document order breaking a tie,
  and it models the two selector shapes the overlay's rules are written in -
  `#id` and `#touch.<class> #id` - leaving anything else out rather than
  guessing at it, so a rule added in some other shape reports as a rule going
  unread rather than as a plausible length. Modelling the class is what makes
  the latch above fail a case rather than a window.

- Two cases in `test/browser-shell.test.mjs` and one in
  `test/browser-wiring.test.mjs`. The first pins the blanking rule - one rule,
  both controls, through the class the page's own `UNLETTERED` names, sizing the
  label to nothing - and then sweeps 14,915 fitted viewports asserting that at
  every one the label is either at or above the floor or not painted, with both
  halves of that disjunction asserted non-empty so the sweep cannot pass by
  never reaching the band. It also asserts the floor reaches none of the device
  shapes or the seven shearing shapes, so the fix is confined to the windows
  past them. The second pins how the size is read and that the class comes off
  before it is asked for, and that an unreadable size letters the control. The
  third drives the page: a touch on a window with room letters both controls at
  `13px` with no class, `3840x167` and `3200x161` take the word off and resolve
  the label to `0px`, and a window with room again takes the class back off -
  which is the latch, executed rather than read.

### Notes

- The suite is at 970 of 970, from 967: two cases in
  `test/browser-shell.test.mjs`, which takes that file to 73, and one in
  `test/browser-wiring.test.mjs`, which takes it to 32.
  `test/probes/overlay-anchor.mjs` still reports 0 of 682,500 fitted viewports
  misplacing a control and 0 of 1,365,000 labels sheared, and now reports what
  each candidate floor unletters beside them.
- `docs/development.html` gains a clause where it describes `overlay-anchor`,
  since the probe now reads a third thing.
- The figure the found issue quoted for the floor - 1,276 of 188,421 fitted
  viewports, 0.68% - came from the review's own sweep, at a different step over
  the two axes. `index.html` and this entry quote the probe's walk instead,
  3,581 of 682,500, which is the one the repository can rebuild - but the two
  new comments in `test/browser-shell.test.mjs` went out still carrying the
  review's pair, and the `11-09-26` browser pass queued taking them back out.
  The two sweeps agree on the band, 2560-3840px wide by 160-197px tall.
- An override run, working the three found issues the 11-08-26 browser pass
  raised. The regular `## Current` item - the probe that would rebuild
  `0.15.2`'s 60,000-run figures - was left unchecked and in place for the next
  run, which is what an override run does with the queue it is standing in
  front of.
- `### Create and Deploy GitHub Pages Override` stays a bare header under
  `## Current` and stays dormant. `README.md` is 126 lines and 8,420
  characters, under both the 300-line and 30,000-character thresholds, so the
  over-long README check decides nothing and the header is neither work nor a
  refusal.
- The agent note asking a review turn to confirm where its refill answer came
  from was left untouched, with its attempt count unspent. Its own method says
  only a review turn can answer it, and this was an override run with three
  items to work.
- Every file written this run went back LF. `.gitattributes` declares
  `text=auto eol=lf` and `git ls-files --eol` reports `w/lf` for every tracked
  text file, which is the reading taken rather than a carriage-return grep that
  returns 0 on a CRLF file as readily as on an LF one.

## [1.0.0-alpha.0.15.5] - 2026-11-08

### Fixed

- `overflow:hidden` sheared the `BOOST` label on a fitted window wider than
  about 1620px and shorter than about 190px. `0.15.4` added the declaration to
  `#fire` and `#boost` as the belt to hiding the overlay on a refused grid, and
  on a refused grid clipping is the whole point - what it clips there is a label
  painted at full size in a content box the band has solved to zero width. On a
  window the game draws on it was clipping the glyphs instead. `--ctl` subtracts
  `2vw`, so a window of a given height gives a *smaller* control the wider it
  gets: at `1920x160` a fitted grid of 480x20 publishes `--playpx: 120px`,
  `#fire` solves to 36px against a 39px `BOOST` label, and the button read
  `OOST` with the `B` and the `T` sheared off. The band is bounded and extreme -
  about 1620px and up at 160-165px tall, 2020px and up at 170-175px, 2360px and
  up at 180-185px, nothing at 150px or at 190px - and every window in it is one
  the game is drawing on. Before the declaration those same windows painted the
  whole label about 1.5px past each side of the circle, onto the tunnel, which
  cost a player nothing.

  So the label is solved out of `--ctl` the way the box already is, and shrinks
  with the circle instead of being cut by it:
  `font-size:min(13px,calc((var(--ctl) - 4px) / 3.2))`. 13px is the size the
  `#touch` rule sets and the ceiling here, so every control the band leaves room
  for is lettered exactly as it was - every device shape the suite walks still
  resolves to 13px. Under that, what has to fit is the content box, `--ctl` less
  the 2px border each side, and the widest label is `BOOST`: five characters of
  Courier New at `1229/2048` of an em each, so 3em of text, with the `3.2`
  carrying clearance for the rounding.

  Measured both ways in Chromium 151 rather than modelled. Before: `BOOST`
  painted 39.0px wide in content boxes of 35px, 32px, 32px, 35px and 35px at
  `1620x160`, `1920x160`, `1920x165`, `2020x170` and `2360x180`, and clear at
  `1920x190` and at `1920x150`, where the fitter refuses the grid. After:
  nothing clipped at any of them, at font sizes from 10px to 13px.

- The `#touch` rule's comment still said the overlay is revealed once and then
  left up. `index.html:42` introduced the rule with "The page reveals them on
  the first touchstart and then leaves them up", which held until `0.15.4` and
  is now the opposite of what the page does. What it cost is where the sentence
  sits: it was the only account of the overlay's lifecycle in the stylesheet,
  about 4,040 lines above `touchOverlayUp`'s docstring, which argues the
  opposite at length - so a reader working down the file from the top, or one
  reading the CSS section on its own, took the pre-`0.15.4` behaviour as current
  and had nothing to tell them otherwise. The release note, `docs/features.html`
  and `docs/how-it-works.html` were all brought up to date on that run; this
  sentence was the one place that was not. It now names the window rather than
  only the touch, and points at the docstring for the argument.

### Added

- A second reading in `test/probes/overlay-anchor.mjs`: how many of the fitted
  viewports it already walks shear a label, and the tightest one. It resolved
  `--ctl` per viewport already, so the cost is one more length and a label width
  read off the markup, and the figure the release note above would otherwise
  have quoted from a scratch file now comes out of the repository. Over 682,500
  fitted viewports and both labels on each, a label fixed at 13px shears 21,540
  of 1,365,000 and one solved out of `--ctl` shears none. The tightest viewport
  is the same either way, `3837x167`, where the control is 16.8px across: the
  fixed label wants 39.01px of a 12.80px box, 26.21px over, and the solved one
  wants 12.00px, 0.80px under. Confirmed in the browser at that viewport to the
  hundredth of a pixel. The historical `min(24vw,118px)` control is deliberately
  not walked for the label - it is 48px at the narrowest viewport in the walk,
  so the label always fitted, and the shearing arrived *with* the box being
  bounded by the band.

- Two cases in `test/browser-shell.test.mjs` over the label a control is drawn
  with: the label fits the content box the border leaves at every device shape
  and at the seven wide-short shapes the shearing was measured at, and a control
  the band leaves room for is still lettered at the overlay's own size. Both
  labels are read out of the markup and the border width and the font size out
  of the stylesheet, so a label renamed longer than `BOOST`, a thicker border,
  or a size written back as a constant fails here rather than being measured
  against a figure the test remembers. Pinned by reverting the fix two ways: a
  constant `13px` fails, and keeping `var(--ctl)` with the divisor at `2.5`
  fails with `#boost's BOOST is painted 39.0px wide in a 35.0px box`.

- One case in `test/browser-wiring.test.mjs` recording what happens to a control
  held while the overlay goes down. `syncTouchOverlay` writes `hidden` and
  nothing else, so a resize onto a refused grid can hide `#touch` while a thumb
  is on `BOOST`, and the `pointerup`, `pointercancel` and `pointerleave`
  listeners that would let the key go are on an element that is `display:none`
  by then. Three outcomes were open, and which one a browser gives decides
  whether this is a defect: the capture released with a boundary event, the
  capture kept and the release delivered to the hidden element, or the capture
  released silently and the key stuck.

  Settled against Chromium 151.0.7922.34, driving real pointers through CDP, as
  touch and again as mouse, with the thumb lifted both while the overlay was
  down and after it was back up, and at a coordinate inside the old control and
  at one outside the 300x60 window. Eight runs, one answer: Chromium keeps the
  capture through `display:none` and delivers the release to the hidden element,
  so the key went false on the lift every time. It stays held for the whole of
  the notice while the thumb is still down, which costs nothing - the run is not
  advancing, and a thumb still on the glass when the window comes back is a
  thumb on a control that is back under it.

  So the page is unchanged and the reading is what was left behind, because the
  answer is one browser's and the next may not give the same one. The case
  executes the half Node can - a thumb on `BOOST`, four frames of the notice
  with the overlay down, the window back, and the release - and pins that hiding
  the overlay lets go of nothing while the release lets go of everything. If an
  engine ever releases the capture without a boundary event, the fix is for
  `syncTouchOverlay` to release the controls as well as hide them:
  `releaseStick` is a hoisted declaration it can already call, while
  `holdButton`'s `release` is a closure that would have to be handed back.

### Notes

- The suite is at 967 of 967, from 964: two cases in
  `test/browser-shell.test.mjs`, which takes that file to 71, and one in
  `test/browser-wiring.test.mjs`, which takes it to 31.
  `test/probes/overlay-anchor.mjs` still reports 0 of 682,500 fitted viewports
  misplacing a control, with the smallest control drawn at 16.8px, and now
  reports the label reading beside it.
- `docs/development.html` gains a clause where it describes `overlay-anchor`,
  since the probe now reads a second thing.
- `docs/features.html` gains a clause on the touch bullet: the three controls
  are sized out of the band between the HUD and the footer rather than out of
  the window, and the lettering shrinks with the circle. It is the one published
  page that describes the controls in that detail, and nothing else on the site
  states a figure about them.
- An override run, working the three found issues the 11-07-26 browser pass
  raised. The regular `## Current` item - the probe that would rebuild
  `0.15.2`'s 60,000-run figures - was left unchecked and in place for the next
  run, which is what an override run does with the queue it is standing in
  front of.
- `### Create and Deploy GitHub Pages Override` stays a bare header under
  `## Current` and stays dormant. `README.md` is 126 lines and 8,420
  characters, under both the 300-line and 30,000-character thresholds, so the
  over-long README check decides nothing and the header is neither work nor a
  refusal.
- The agent note asking a review turn to confirm where its refill answer came
  from was left untouched, with its attempt count unspent. Its own method says
  only a review turn can answer it, and this was an override run with three
  items to work.
- Every file written this run went back LF. `.gitattributes` declares
  `text=auto eol=lf` and `git ls-files --eol` reports `w/lf` for every tracked
  text file. No file was added or removed, and `git diff --numstat` is
  line-scoped on all ten: `index.html` is 30 added and 4 changed against
  5,847, and the two docs pages are one line each because that is how a list
  item and a paragraph are written there.

## [1.0.0-alpha.0.15.4] - 2026-11-07

### Fixed

- The touch overlay stayed laid out on every window `fitGrid` refuses. Nothing
  in the overlay consulted `gridFits`: `revealTouch` set
  `touchLayer.hidden=false` on the first `touchstart` and never looked again, so
  a window below the grid floor carried three live controls on the screen the
  too-small notice owns. A browser pass on 11-06-26 swept 36 refused viewports
  from `300x60` to `1000x300` and found ink on eight of them. At `320x140` and
  `300x140` the stick ring sits on `Please resize your window.` with `FIRE` on
  the end of the same row; at `320x60` and `400x80` nothing reaches the notice
  glyphs but the labels are still painted at full size, `BOOST` reaching x
  `321.5` on a 320px-wide window.

  Not the play band's doing, and the reason is in those four shapes: the two
  that land on the notice carry `--playpx: 36px`, a positive length with
  `0.15.3`'s floor not engaged at all, so this predates that change and would
  have happened without it. What `--playpx` bounds is the box, and it does -
  at `0px` the control's content box solves to zero width and the 4px left is
  the 2px border on each side. What nothing bounded was whether the box is on
  the screen in the first place.

  `touchOverlayUp(touchSeen,gridFits)` is the reading, above the DOM marker
  beside `playBandPx` and `overlayVars` and for the same reason: both halves are
  arguments, so the answer is checkable without a browser. `touchShown` stays
  the record of whether a touch has ever happened rather than of whether the
  controls are up, so a player who has touched once and then resized gets them
  back without touching again, and a first touch on a refused window reveals
  nothing and then reveals on the first window that holds the grid.

  The write is a resize listener of its own rather than a line inside
  `handleResize`, which is where the rest of the resize reading lives. The
  element handle is a `const` in the touch section, a long way below the
  `handleResize()` call that lays the page out as the script runs, so a line up
  there would read a binding that does not exist yet on the first resize.
  Registering separately is ordered anyway: `handleResize`'s listener went on
  first, so `gridFits` is this window's answer by the time the overlay is read.

- `#fire` and `#boost` did not clip their labels. The controls are
  `display:flex` and a flex container does not clip the text inside it, so once
  `--ctl` solved the content box to zero width the two labels went on being
  painted at 31.2px and 39px wide, about 13.6px past each side of a 4px control.
  `overflow:hidden` closes it at any size rather than only on the screens the
  fix above now hides. Deliberately not added to `#stick`: `driveStick`
  translates the nub out to the ring edge and the nub is centred there, so half
  of it is outside the ring at full deflection, and overflow on a
  `border-radius:50%` box clips to the rounded edge - it would shear the nub
  exactly when the stick is reporting the most, and there is no text in the
  stick for it to buy anything.

- Two places described the stub DOM as holding "the six elements the markup
  declares", and the markup declares seven. `index.html` declares `c`, `crt`,
  `touch`, `stick`, `nub`, `fire` and `boost`; six is the number the page
  *fetches*, `#crt` being the one it never asks for because the CRT overlay is
  driven by a class on the body - `applyCrt` toggles `crt` there and
  `body.crt #crt{opacity:1}` does the rest. So the figure was right about the
  stub and wrong about where it comes from, which cost the sentence the one
  interesting thing in it: a reader extending the harness counts the markup,
  finds seven, and either adds a seventh stub nothing will ever ask for or reads
  the six as incomplete. Both `test/helpers.mjs` and `docs/development.html` now
  say "the six elements the page fetches by id", and the docstring carries the
  clause that makes the number worth knowing.

### Notes

- The suite is at 964 of 964, from 959: two cases in
  `test/browser-wiring.test.mjs`, which takes that file to 30, and three in
  `test/browser-shell.test.mjs`, which takes it to 69. The behaviour is executed
  in the first - revealed, then a resize onto a refused grid, then back without
  a second touch, and the opposite order through the same gate - and read as
  source and as stylesheet in the second, where `touchOverlayUp`'s four answers
  and the `overflow` declarations on `#fire` and `#boost` and its absence on
  `#stick` are pinned. `test/probes/overlay-anchor.mjs` is unchanged and still
  reports 0 of 682,500 fitted viewports misplacing a control.
- An override run, working two found issues: one the 11-06-26 browser pass
  raised and one the code review of the same day raised. The regular
  `## Current` item - the probe that would rebuild `0.15.2`'s 60,000-run
  figures - was left unchecked and in place for the next run, which is what an
  override run does with the queue it is standing in front of.
- `CHANGELOG.md` was left out of the stub-DOM correction on purpose. Its copy of
  the same phrase was corrected in place on 11-06-26 and already reads "the six
  elements the page fetches by id".
- `### Create and Deploy GitHub Pages Override` stays a bare header under
  `## Current` and stays dormant. `README.md` is 126 lines and 8,420 characters,
  under both the 300-line and 30,000-character thresholds, so the over-long
  README check decides nothing and the header is neither work nor a refusal.
- Every file written this run went back LF. `.gitattributes` declares
  `text=auto eol=lf` and `git ls-files --eol` reports `w/lf` for every tracked
  text file, with `.nojekyll` empty and `hero.png` binary. No file was added or
  removed, and `git diff --numstat` is line-scoped on all eleven: `index.html`
  is 64 lines added and 2 changed against 5,821, and the three docs pages are
  one line each because that is how a paragraph is written there.

## [1.0.0-alpha.0.15.3] - 2026-11-06

### Added

- `loadBrowserPage` in `test/helpers.mjs`, and `test/browser-wiring.test.mjs`
  with 28 cases over it: the page wiring below the
  `// ===== Canvas Setup & Sizing =====` marker now runs in the suite instead of
  being read as text. `loadBrowserEngine` slices the inline script at that
  marker, so the frame loop, the two `VersusRound` openings, the `versusRematch`
  call, the gamepad poll, the touch wiring and `handleResize` were covered by a
  reader and executed by nothing - and `0.13.0`, `0.13.1` and `0.13.2` were all
  defects on that side of it, `0.13.2` in the cases written to pin it. A
  browser pass on 11-05-26 drove the region and found it sound, which is what
  identified the gap: the only thing that had ever run those lines was an agent
  that runs once and leaves no check behind.

  The route is a stub DOM in Node rather than a browser driver, because nothing
  below the marker needs a rasterizer. The whole surface it reaches for is a
  window, the six elements the page fetches by id, a navigator, a clock, and an
  animation frame queue, and two of those carry the design: `measureText` is the
  only reading that decides anything, answered from Courier New's
  `1229/2048` em - the one measured input `test/probes/glyph-tuning.mjs`
  establishes as safe to restate, being a property of the font file rather than
  of a browser - so the grid is deterministic in Node; and
  `requestAnimationFrame` is a manual pump, which is what makes it quick. The
  browser pass took between thirty seconds and three minutes a round because
  both pilots had to wreck in real time. The same rounds here are 28 cases in
  185ms.

  What it asserts: the ` MUTED ` label at `screen.width - 9` on the last row at
  colour index 11 on index 0, on the title, name entry and game over screens and
  deliberately not on the debug menu, with the run footer's own copy read on the
  frame the key lands; a round opened with `V` from a muted title screen
  carrying the mute into both pilots and opening no tone and writing no pitch
  for its life, and the same of two consecutive rematches; `M` inside a round
  moving both pilots together, with the sound following it out and back; the
  on-screen `FIRE` button and a standard-layout pad's A button each reading
  `SPACE` in a live round, `ENTER` on a settled one and `ENTER` on the title
  screen, with `fireVolley` counted per pilot so "which ship fired" is a number
  rather than a bullet array that moves between two reads; `ESCAPE` dropping a
  round and cutting the hum with the title screen still standing behind it; the
  solo game neither stepped nor handed a keypress nor fed a frame time while a
  round runs; a round never jolted and a solo run jolted; and `handleResize`
  re-seating both halves and both pilots' engine grids on `versusLayout`'s own
  half, each half keeping its own top-left corner over an unbroken seam.

  Silence is counted two ways, which is the trap the file states before its
  assertions. The engine hum is opened once and held open and only its frequency
  moves, so a count of oscillators alone reads a running hum as silence on every
  frame after the first - and the counters are reset *before* the change being
  measured, never after, since a reset placed after a round opens wipes the one
  oscillator that round will ever start. That is not a hypothetical: the control
  case here failed on exactly that, because the frame which reads `ENTER` is
  also the frame which opens the hum. Every silence assertion has an unmuted
  counterpart proving the instrument can still hear, and the recording context
  reports `state: 'running'` on an advancing clock because `RetroAudio.live()`
  drops everything scheduled against anything else.

  Measured against 23 mutations of the wiring, which is the reading that says
  the cases are checks rather than company for the lines: 17 fail the new file.
  Of the six that do not, two are equivalent mutants - `versusRematch` replaced
  by its own body inlined, and the `audio.engineOff()` on the `ESCAPE` branch,
  which the next frame's `audio.frame` cuts anyway - two are already held by the
  source-text cases in `test/browser-shell.test.mjs`, one was mis-specified
  against the solo game's shake, which is `0` through a round, and the last is
  the mute carried into a `?versus` round. That one cannot be caught by any run
  of the page: nothing stores the setting across a load, so the argument is
  always `false` and no behaviour distinguishes it from its absence. It is held
  as text, by a case that counts the openings rather than matching them, and the
  two kinds of check are not substitutes.

- A case in `test/browser-shell.test.mjs` walking `overlayVars` over the grids
  `fitGrid` refuses, which is the half of its domain the existing `SHAPES` list
  never reached - every shape there reports `fits: true`. All three of
  `fitGrid`'s exits are in it: the notice grid at `300x60`, `400x80`, `240x56`
  and `1180x80`, which is the exit that returns fewer rows than the two bands
  want; the smallest grid there is at `100x20`, two rows where the footer alone
  wants two; and a refusal with room to spare at `300x110` and `348x159`, which
  sits directly under the `349x160` the fitting floor ends on. `300x100` and
  `640x96` are the boundary, at exactly `HUD_ROWS + FOOTER_ROWS` rows.

### Fixed

- `playBandPx` published a negative `--playpx` on every grid `fitGrid` refuses
  for being too short. The figure is
  `(grid.rows-HUD_ROWS-FOOTER_ROWS)*grid.cellH` and the fitter hands back grids
  with fewer rows than those five by design: when no font reaches the game's
  floor it returns the notice grid, which needs only `NOTICE_ROWS` of 3, and
  when nothing holds even the notice it returns the smallest grid there is. A
  `300x60` window gave `{cols:30,rows:3,fits:false}` and `overlayVars(grid,60)`
  then answered `{'--footerpx':'42px','--playpx':'-36px'}`.

  `handleResize` publishes the map unconditionally, before `frame()` has read
  `gridFits`, so the negative length reached the root element on any window in
  that band whether or not the game was drawing. What stopped it costing a
  player anything was circumstantial: the overlay stays `hidden` until a
  `touchstart`, and a viewport 60px tall shows the too-small notice instead of a
  game - but `revealTouch` does not consult `gridFits`, so a touch arriving
  there would size the controls against it.

  Floored at 0, in `playBandPx` where every caller gets the same answer rather
  than at the one call site. A grid with no rows between the two bands has no
  play band rather than a backwards one, and `0px` is a length a control can be
  sized against where `-36px` is not. Deferring the publish on a refused grid
  was the other candidate and is the worse one: it leaves the properties holding
  a positive length measured against a window that is gone, or never sets them
  at all on a page opened in that band.

- `loadBrowserPage`'s frame pump stepped nothing on its third call, against a
  docstring promising "one stepped frame per call". `1000/30` has no binary
  representation, so a clock advanced by it repeatedly handed the loop a gap an
  ulp short of the `FRAME_MS` the page computes the same way, and `frame()`
  returned at its own `accumulator<FRAME_MS` guard without stepping. Counted
  against the solo game's `trackFrameRate`, 500 single pumps from a fresh page
  produced 499 steps, the miss landing on call 3. Nothing asserted today was
  wrong - the 28 new cases read end states over generous frame counts rather
  than exact ones - but the rig is shared, and the next case to count frames
  exactly would have been short one without saying so. The pump now advances a
  frame plus a nanosecond, which clears the threshold every time and cannot step
  twice: the loop subtracts one `FRAME_MS` per call and zeroes a runaway
  accumulator itself. 500 pumps now give 500 steps.

- Four comments illustrated the route-dependent pad reading with
  `?mode=tunnel&versus`, which `DEBUG_MODES` rejects. `inputMode`'s docstring at
  `index.html:5000` and `index.html:5019`, and `test/browser-shell.test.mjs:722`
  and `:887` beside the cases that pin the behaviour, all argued that which seat
  a pad's A button landed in depended on the route in, "since
  `?mode=tunnel&versus` leaves the solo game at `'playing'`". `tunnel` is not a
  debug mode and never has been: the allow-list is
  `['mines','orbs','obstacleCollision','mineCollision','chaos']` and has held
  exactly those five since the first commit - `git log -S"'tunnel'"` over
  `index.html` and `src/types.ts` returns nothing at all. The page gates on
  `DEBUG_MODES.includes(explicitMode)`, so `?mode=tunnel` falls through to the
  title screen and leaves the solo game at `'menu'` - which is the state those
  passages contrast the route against, making `tunnel` the one value that cannot
  demonstrate the contrast. Confirmed by running the gate: `?mode=tunnel&versus`
  answers `'menu'`, `?mode=chaos&versus` answers `'playing'`.

  `chaos` substituted at all four sites, which reproduces every sentence as
  written. Nothing about `inputMode` changed - the reading it takes is right and
  the behaviour it describes is real, and only the worked example was impossible.
  The two copies in this file were corrected in place on 11-05-26 and are not
  touched again.

### Notes

- The suite is at 959 of 959, from 930: 28 cases in the new
  `test/browser-wiring.test.mjs` and one in `test/browser-shell.test.mjs`, which
  takes that file to 66. Four consecutive full runs came back green after this
  turn's last edit, nothing skipped.
- An override run, working three found issues: one the 11-05-26 browser pass
  raised and two the code review of the same day raised. The regular `## Current`
  item - the probe that would rebuild `0.15.2`'s 60,000-run figures - was left
  unchecked and in place for the next run, which is what an override run does
  with the queue it is standing in front of.
- `0.15.3` carries the 11-05-26 review turn as well as this one. That turn built
  nothing and applied no version: it verified the suite at 930 of 930 and wrote
  the two request flags whose findings are the three items this release closes.
- `docs/development.html` said of the region below the marker that "nothing in
  the suite can run it", which was true until this release and is not now. The two
  routes into the inline script are described there instead, with the two
  readings the stub DOM cannot take - the painted pixels and real pointer
  plumbing - named rather than faked, the way `glyph-tuning` names its
  rasterizer half. `docs/project-structure.html` names the new test file in its
  test tree, which `test/docs-site.test.mjs` holds it to.
- `### Create and Deploy GitHub Pages Override` stays a bare header under
  `## Current` and stays dormant. `README.md` is 126 lines and 8,420 characters,
  under both the 300-line and 30,000-character thresholds, so the over-long
  README check decides nothing and the header is neither work nor a refusal.
- Every file written this run went back LF. `git ls-files --eol` reports `w/lf`
  for all 71 tracked text files carrying a line ending, with `.nojekyll` empty
  and `hero.png` binary, and the one new file was written LF to match.
  `git diff --numstat` shows line-scoped diffs rather than whole-file rewrites.

## [1.0.0-alpha.0.15.2] - 2026-11-04

### Fixed

- `the walls come back with the tunnel` in `test/asteroid-field.test.mjs` failed
  about four runs in a thousand over where it read the walls, not over whether
  they came back. `wallGlyphs` locates the wall columns from `tunnelSpan`, which
  names the columns the walls are *drawn* on, and `renderGame` jolts the whole
  play area a column sideways after drawing it - `src/render.ts:56`, through
  `shiftRows`, which leaves `new[x] = old[x-dx]`. So a frame rendered while the
  ship was still shaking from a hit put the walls one column from where the
  check looked.

  What that cost was not a glyph but twelve rows of them. Of the 18 rows the
  check walks at 80x24, 12 carry a wall one character thick, and at those the
  whole wall moves off the column being read: the walk breaks on the blank it
  finds there, the row contributes nothing, and its depth band leaves the set
  entirely. The 6 near rows are two characters thick and keep their inner
  column, which is why the failure reported `actual: ["█","▓"]`, the
  two near bands alone, against the six the render before the section was drawn
  from. Zeroing `state.shake` and changing nothing else brings all six back,
  which is the reading that says neither engine was ever involved.

  Walked over 60,000 unseeded runs of that sequence per build: the terminal
  build shook 237 times and misread the walls 237 times, and those are the same
  237 runs - none shook without misreading and none misread without shaking, so
  the jolt is the whole of the cause rather than a contributor to it. The
  browser build shook at the same rate, 258 times, and misread nothing, because
  its jolt is a canvas offset applied below the
  `// ===== Canvas Setup & Sizing =====` marker instead of a shift of the grid.
  The two builds put the same shake in different places, and `shakeColumns`
  gives the reason in its own docstring: a terminal has no subpixel positioning,
  so the jolt there has to be a whole cell of the grid.

  `wallGlyphs` now reads the frame under the jolt it was rendered with, taken
  from a `shakeShift` helper that asks the build rather than the state, and
  every wall case hands it over. Seeding the case alone would have turned it
  green and left the locator wrong for whoever read it next.

- `excludedByRules` in `test/repo-files.test.mjs` read a git that never answered
  as a git that answered "no". Its own docstring gave the `got.status > 1` guard
  the purpose that "anything above that is the failure to ask rather than an
  answer", and one shape of failure to ask was not told apart: `spawnSync`
  reports `status: null` with `signal` set when the child is killed rather than
  exiting, `null > 1` is `false`, so the reading fell through to
  `got.status === 0`, came back `false`, and `false` here means "this path is
  not excluded" - which is the answer every negation in the file asserts for. A
  `check-ignore` killed mid-run therefore turned the file green instead of
  skipping it, in a file whose own header is an argument against a check that
  passes because nothing looked. The status is now required to be a number
  before it is compared, so a killed child joins exit 128 in the branch the
  docstring describes.

### Added

- `the walls come back with the tunnel through a jolt`, in both builds. The
  jolted frame is the half of the render `wallGlyphs` had to be taught to read,
  and at four runs in a thousand it was reached by accident or not at all, so it
  is now reached on purpose: a named seed whose section does put a rock into the
  ship, and an assertion that the terminal build's grid moved a column under it
  while the browser build's did not. Reverting the locator fix fails this case
  on the terminal build and leaves the browser build passing, which is that
  parity difference written as a test rather than as a comment.

- `docs: the published test tree names every test file the repository has`, in
  `test/docs-site.test.mjs`. The `test/` listing was the one census in
  `docs/project-structure.html` that nothing held against the folder, which is
  how `repo-files.test.mjs` shipped in 0.15.1 absent from a page whose own
  description is "Every file in the CMD Space Rider repository and what it
  holds" - and absent from it in the same turn that edited the page's root
  listing to name `.gitignore`. Read both directions, as the probe tree beside
  it already is: a file on disk the page does not name, and a name the page
  publishes for a file that is gone. It walks every `.mjs` rather than the
  `.test.mjs` files alone, since the listing publishes the three shared rigs
  beside the cases and a reader counting the folder counts all of them. The two
  censuses now cover both levels of the folder.

- `repo: a git that never answered is skipped, not read as a path nothing
  excludes`, which executes the guard above. No arrangement of a real git
  reaches a killed child on purpose, so `excludedByRules` takes its spawn as an
  argument for that reason and no other; without it the guard is a line nothing
  can run. The case also pins the answers git does give - 0, 1, 128, and a
  machine with no git - so what the guard refuses is the reply that never came
  rather than a category of replies.

- 930 tests in the suite from 926.

### Changed

- `docs/project-structure.html` lists `repo-files.test.mjs` in the `test/` tree,
  and `docs/development.html` adds the repository's own ignore rules to the
  sentence naming what the suite covers.

### Notes

- Sized as a patch. Three defects and no new behaviour: two were in the suite's
  own readings of a render and of a subprocess, and one was a page undercounting
  a folder. Nothing a player can reach moved, and neither engine was edited.

- The found issue that queued the flake left the engine open as a possibility
  and warned that seeding the case would bury it. It would not have, because
  there was no engine defect to bury - but seeding alone would have buried the
  locator, which is why both were done rather than either. That issue also
  described `openAsteroidField` as drawing once per rock. It draws six times:
  the depth in `openAsteroidField`, the x and y in `placeObstacle`, and the
  rotation, spin and scale in `spawnObstacle`, so a 70-rock section takes 420
  draws rather than 70. Neither correction moves where the randomness enters,
  which is where the issue pointed.

- The flake is unreachable now rather than unlikely: all three wall cases run
  under a named seed - the quiet one the placement cases above them already use
  for the two that hit nothing, and a jolted one for the case that does. Twelve
  consecutive full-suite runs after the change came back 930/930, against the
  one failure in twelve that filed the issue, which was one draw of a rate this
  entry puts nearer four in a thousand.

## [1.0.0-alpha.0.15.1] - 2026-11-03

### Fixed

- The repository's own `.gitignore` had never been committed, so every rule in
  it was true of this machine and of nowhere else. `git ls-files` returned no
  path for it and `git status --short --ignored .gitignore` answered
  `!! .gitignore`, which is the quiet half of the trap the file itself already
  documents twice over: a global excludes file names the path three times - once
  in a bare `.*` dotfile pattern and twice by name - and a bulk `git add .`
  passes over an ignored path without a word, so the file was skipped by every
  commit the repository has ever taken. The two dotfiles it rescues by name were
  both in the index, `.gitattributes` and `.nojekyll`; the file doing the
  rescuing was the one root dotfile this repository means to carry and did not.

  What that cost was the rules rather than any one file. A clone ignored
  nothing, so `out/`, `node_modules/` and `test-results/ui-ux-tester.agent/`
  all read as untracked there - and `out/` is the build `npm test` runs first,
  21 files from 7 modules, which means a fresh clone's first test run filled
  `git status` with its own compiled output. The fix is the line the file was
  missing: `!.gitignore`, carrying the same paragraph of reasoning as the two
  beside it. `git check-ignore -v .gitignore` now answers
  `.gitignore:28:!.gitignore` and `git status --short --ignored .gitignore`
  answers `?? .gitignore` - untracked rather than ignored, which is the whole of
  what the line has to do, because the ordinary bulk add carries it from there.

### Added

- `test/repo-files.test.mjs`, which reads the `!` lines out of `.gitignore` and
  asks git whether the rules alone still rescue each path they name. Two checks,
  and 926 tests in the suite from 924.

  The `--no-index` in `git check-ignore --no-index -q` is what gives the first
  one teeth, and it is the reason the check is worth running. Plain
  `check-ignore` consults the index first and reports nothing for a path git
  already tracks, so deleting `!.gitattributes` tomorrow would read as fine for
  as long as that file stayed in the index, and would strand the next clone that
  had to add it again. Asked without the index, the three negated dotfiles answer
  "not excluded" while `.tmp`, `.support` and `out/` answer "excluded", so the
  check discriminates rather than passing on everything handed to it.

  The second check is the one the first cannot make: that `.gitignore` names
  itself among its negations. The list is read off the file, so deleting
  `!.gitignore` would leave two paths that both pass while the file holding them
  went back to being invisible to every bulk add.

### Changed

- `docs/development.html` gives its Line Endings section a paragraph on the
  repository's standing answer to the dotfile trap the section already
  describes - the `!` line, the three files that carry one, and why the test
  asks with `--no-index` - and `docs/project-structure.html` lists `.gitignore`
  in the tree beside the other two root dotfiles, which it belongs in now that
  git carries it.

### Notes

- Sized as a patch. Nothing a player can reach moved: the change is one line of
  ignore rules, a test over them, and two pages of documentation. The version
  moves at all because the suite does, a new test file being code that runs, and
  a turn that had only reworded comments or pages would have moved nothing.

- Two claims in the found issue that queued this are not right, and the work was
  smaller than either. `git add -f` was not needed: a repository `.gitignore`
  outranks a global excludes file whether or not the file is tracked, so the
  negation alone took the path from `!!` to `??` and nothing had to be forced.
  And the LF pinning was never at risk - `.gitattributes` has been in the index
  throughout, and an ignore rule does not reach a file git already tracks, so the
  endings held in every clone exactly as the documentation says. What the missing
  line actually cost was every rule that names a path rather than a dotfile.

- One pre-existing flake surfaced while this was being tested, and is queued
  rather than touched. `the walls come back with the tunnel` in
  `test/asteroid-field.test.mjs` failed once in 12 full-suite runs, reporting
  two wall glyphs where the render before the section had six; the other 11 runs
  were 926/926. The sequence it walks reaches `Math.random` through
  `openAsteroidField`, and the test does not seed it, which is where the queued
  item starts looking. Nothing in this version touches the engine.

## [1.0.0-alpha.0.15.0] - 2026-11-02

### Fixed

- The mute label stopped at the title screen. `M` is answered in `Game.update`
  with no mode gate at all - the line's own comment says so, "M is a global
  setting toggle, so it works in every mode" - and the solo branch of the frame
  loop calls `game.update` unconditionally every frame, so the key works on all
  five screens. Two of them reported it: `drawFooter` writes `' MUTED '` during
  a run, and 0.14.0 gave `renderTitleScreen` the same label in the bottom
  border. `renderGameOver`, `renderNameEntry` and `renderDebugMenu` drew no
  footer and took no reading of `state.muted` at all - the word occurred in
  neither build outside those two places. The game over screen is the one that
  cost most: a player arrives there straight out of a run, so it is the
  likeliest screen in the game to press `M` on, and the reasoning the title
  screen's label was added under applies to it word for word - the setting
  outlives the screen, and there is no way to read it until another run is
  launched.

  The label now sits in one place per build rather than three. Three screens
  writing the identical six lines is the point at which it wants a function, so
  `drawMuteLabel(screen, state)` joins `drawBorder` and `drawMenuStars` among
  the menu drawing helpers in `src/menu.ts`, with the browser copy beside the
  same two above the `// ===== Canvas Setup & Sizing =====` marker so the suite
  can reach it. It holds everything the title screen's copy held - `' MUTED '`
  right aligned at `w - mute.length - 2` on `h - 1`, under the same
  `mute.length <= w - 4` width gate, in `C.BRIGHT_YELLOW` on `C.BLACK` - and
  the title screen's copy is folded into it, so none of the three states the
  offset, the gate or the colours itself.

  The debug menu is the one screen deliberately left without it, and the choice
  is pinned by a case in each build rather than left to the diff. It is reached
  only by `--debug` or `?debug`, so it is a developer's screen rather than a
  session anybody is listening to, and the repository already holds the opposite
  promise for it: `test/menu-layout.test.mjs` reads its bottom border back as
  exactly `╚` plus the rule plus `╝` across 2 widths and 25 heights, under the
  heading 'the debug menu never draws on the border or past the buffer'. Putting
  the label there would have made that heading conditional on a flag.
- The terminal build's title-screen mute gate had no case. The width gate was
  written in both builds and exercised in one:
  `test/browser-engine.test.mjs` held it at a 10-column grid, where the label is
  dropped and the corner still closes the frame, and there was no terminal
  sibling, so that build's `mute.length <= w - 4` could have been dropped or
  written as `w - 2` with the suite staying green. `test/parity.test.mjs` did
  not cover it either - it rendered both builds muted at one width wide enough
  for the label, which compares the two labels rather than the two gates. The
  footer's own indicator is checked on both sides
  (`test/terminal-engine.test.mjs` beside `test/browser-engine.test.mjs`), which
  is the convention this one departed from. Nothing failed at the time; the two
  gates agreed.

  Measured by writing the mutation the gap allowed: with `w - 4` changed to
  `w - 2` in both builds, the terminal suite failed 1 case and the browser suite
  2, where before the terminal side had nothing to fail. The 10-column pass in
  `test/parity.test.mjs` below is not a third catch for this one: it reads the
  two gates against each other, so a mutation written into both leaves them
  agreeing and passes through it. Catching a gate that moved on one side only
  is what that pass is for, and catching one that moved on both is why each
  build wants its own narrow case.

### Added

- `test/terminal-engine.test.mjs` grows the menu-screen half of its mute
  section, which is the sibling the browser build already had. It imports
  `out/menu.js` for the first time and walks the title, name entry and game over
  screens twice over: once at 80x40, where each screen must differ muted from
  unmuted and carry the word on the bottom border, and once at a 10-column grid,
  where each must drop the label and still close the frame with its corner. A
  third case holds the debug menu muted and reads its bottom border back as
  exactly the border, so the exclusion is a decision on the record. The
  starfields are cleared in every case, because they are drawn from
  `Math.random` and a buffer comparison over them would pass whatever the label
  did. 40 rows is what gives the title screen's leaderboard room to grow under
  the launch prompt without reaching the border the label sits on.
- `test/browser-engine.test.mjs` carries the same three cases over its own three
  screens, from the two it had for the title screen alone.
- `test/parity.test.mjs` reads the three screens across both builds muted, at 80
  columns and at 10. Both widths are wanted and for different reasons: 80
  compares the labels, and 10 compares the width gates, which the labels cannot
  - a grid wide enough for the label reads both gates as open whatever either
  one says, so the two could disagree about where the label is dropped and the
  roomy comparison would pass. Measured by drifting the browser label one column
  left, to `screen.width - mute.length - 3`: this case fails on it, and so does
  'both builds draw the same name entry screen and the same table' above, which
  renders the muted title screen as well - while every single-build case passes
  through, because those read the word anywhere along the border row and these
  read the column it sits in. Dropping a build's call outright is the drift its
  own build's case already catches.
- The suite is 924 cases, up from 917, with nothing skipped.

### Changed

- `docs/usage.html` names the three screens the `MUTED` indicator now appears
  on outside a run, says which of them matters most and why, and says that the
  debug scenario menu is the one screen without it and on what grounds.

### Notes

- Sized as a minor rather than a patch. Two screens report a live setting that
  they did not report before, which is behaviour a player can read rather than a
  correction to what the code already did - the same class of change as the
  title screen's own label, which shipped inside 0.14.0 - and the patches either
  side of it (0.12.1, 0.11.4) are turns where no behaviour moved at all.

## [1.0.0-alpha.0.14.0] - 2026-11-01

### Fixed

- A gamepad in a split-screen round shot for the wrong pilot. Both of the page's
  device readings asked the solo game what was being played -
  `padsKeys(navigator.getGamepads(),game.state.mode)` in the poll and
  `holdButton(fireEl,()=>touchFireKey(game.state.mode))` on the on-screen FIRE
  button - and a round leaves that game's mode at `menu`, because the game a
  round was opened from is left exactly where it stood. `touchFireKey` answers
  `SPACE` only for `'playing'`, so through a whole round the A button sent
  `ENTER`, which is pilot 2's trigger in `VERSUS_BINDINGS`. Measured through
  `test/helpers.mjs` at a 100x30 grid, one standard-layout pad with A down and
  the poll reconstructed over a fresh round stepped one frame: pilot 2 opened
  with 3 bullets and a `shot` cue, pilot 1 with none. The rest of the pad landed
  on the other seat - B sent `F` and the two triggers sent `Q` and `E`, all
  three pilot 1's - and the left stick steered nobody, since `pilotKeys` routes
  the arrows to neither pilot. So one controller held pilot 1's boost and both
  rolls, pilot 2's gun, and nobody's steering, in the one mode whose premise is
  that the two fly the same thing - and which seat the trigger landed in
  depended on the route in, since `?mode=chaos&versus` leaves the solo game at
  `'playing'` and the same button then fired pilot 1 instead.

  The answer taken is that the whole pad flies one pilot. A controller is one
  pair of hands, so there is no reading under which half of it belongs to the
  other seat, and it is the only answer that makes the boost and the two rolls
  the pad already landed on pilot 1 coherent. Two readings above the
  `// ===== Canvas Setup & Sizing =====` marker carry it, and both call sites
  now hand them over. `inputMode` answers which game owns the frame rather than
  which mode the solo game is in, which is the reading the render, the audio and
  the shake below the marker already take of a round. `padPilotKeys` puts a
  reading through a pilot's binding, so the stick steers on that pilot's own
  `W`/`A`/`S`/`D` where it used to send arrows that reach nobody, and the poll
  walks the union of both readings' names so the frame a round opens or closes
  on releases what it pressed. `ENTER` is deliberately absent from the seat:
  inside a round A resolves to `SPACE`, so the only way `ENTER` arrives is a
  press carried in from the title screen under `padFireKey`'s hold, and a key
  pressed for the screen before the round belongs to no pilot in it.

  Both readings are gated on the round still being flown rather than on there
  being one, because `ENTER` being absent from the seat is only right while
  somebody is flying. A settled round is a result panel, and the panel waits on
  the `ENTER` `versusRematch` reads exactly as the game over screen does: read
  as `'playing'` there, A resolves to a trigger that steps nobody, the seat
  answers no `ENTER` at all, and the panel is left with nothing that answers it
  - no pad sends `ESCAPE`, so the round could be neither rematched nor left. The
  gate is `settled`, which is the same one the rematch itself is behind, so the
  two agree frame for frame about when the round stopped being flown; the A
  button is pilot 1's trigger for every frame of the flight and the panel's
  confirm key from the frame it settles. The panel answers `'menu'` outright
  rather than handing back the solo game's mode, so the route in does not decide
  this either: read back, `?mode=chaos&versus` would leave a panel reading
  `'playing'` and answering A with a trigger that steps nobody, which is the
  same route-dependent answer the reading exists to remove arriving one screen
  later. The on-screen FIRE button comes back with it, on the same reading.

  The on-screen FIRE button lands on the same pilot for the same reason, which
  is what a landscape tablet wide enough for 91 columns reaches. The thumbstick
  beside it keeps the arrows, and that is a decision rather than an oversight: a
  round wants two seats and a touchscreen has no keys for the second one, so the
  only device that can open a round on glass has a keyboard beside it. What was
  worth fixing there is the button that fired the wrong pilot, not steering for
  a player who cannot be at the other seat.
- The title screen never said the page was muted. `M` works on that screen and
  nothing on it reported it: driven in chromium at 1280x800, one `M` took
  `game.state.muted` from `false` to `true` and left the 44-row grid
  byte-identical, every row including the bottom border, and no row named the
  key either. The setting is live all the same, which is what made the silence
  cost something - a round opened with `V` straight afterwards reports
  `versus.muted()` true with both pilots muted, and plays no cue and no hum - so
  a player who pressed `M` once too often, or who cannot hear whether the page
  is muted, had no way to read the state until they launched a run and saw the
  footer, where `drawFooter` has always reserved and written `' MUTED '`.
  `renderTitleScreen` now writes the same label into the bottom border of that
  screen, right aligned at the offset `drawFooter` uses. Both builds carry it in
  their own `renderTitleScreen`, because mute is a setting the engine reads
  rather than one build's - which is the opposite of the split screen's label on
  that same border, drawn outside the function because the terminal build has no
  round to name. The label is gated on the width the way `versusHintText` is, so
  a grid too narrow to hold it drops it rather than writing over the corner, and
  it never meets the centred versus hint: a round wants 91 columns and the label
  takes the last nine.

### Added

- `test/browser-shell.test.mjs` grows a section for a pad in a round. Ten
  cases walk the two new readings and the round they feed: the seat every
  control lands on, that nothing of the other pilot's is pressed, the `ENTER`
  carried in reaching neither pilot, a round stepped on a rebuilt poll with
  pilot 1 opening fire and pilot 2 silent and still, the same push steering
  nobody unseated, the release set covering both readings, and the two sides of
  the `settled` gate - a result panel handing the pad back the `ENTER` its
  rematch waits on, and a round short of that still reading A as the trigger of
  the pilot it flies. Four more pin the
  two call sites as the text of `index.html`, since neither a poll over
  `navigator.getGamepads()` nor a pointer listener is reachable from the suite -
  including one that refuses `game.state.mode` to any device reading, counted
  over both at once so a third device is a failure here rather than a round
  flown from the wrong seat. The contrast is kept as a case of its own: the same
  snapshot read off `game.state.mode` still opens the round with pilot 2's free
  volley, which is what the defect was. Measured by reverting each line, which
  is also what says the eight are not enough on their own - the behaviour cases
  rebuild the poll and stay green, while the two mode pins and the refusal fail
  on the call sites, and the seating pin fails on the seat.
- `test/browser-engine.test.mjs` holds the title screen's mute label, the
  sibling of 'the mute indicator appears only when muted' which pins the same
  word in a run: the two title buffers differ and the muted one carries the
  word, with the starfield cleared so the comparison is of the label rather than
  of `Math.random`. A second case holds the width gate at a grid narrower than
  any the game lays out, where the label is dropped and the corner still closes
  the frame. `test/parity.test.mjs` now renders both builds' title screens muted
  as well as unmuted, because a label added to one `renderTitleScreen` and not
  the other is a drift the unmuted comparison cannot see, and it asserts the two
  screens are not the same screen muted - so a day where neither build reports
  the state fails rather than agreeing.

### Changed

- `docs/usage.html` says where the `MUTED` indicator appears, which is two
  places now, and why the setting is the page's rather than a run's. Its gamepad
  paragraph, `docs/features.html`'s gamepad bullet, and the gamepad paragraph in
  both `CHEATSHEET.md` and `docs/cheatsheet.html` say what a pad does in a
  round.

### Notes

- The turn before this one built nothing: `## Current` held no workable items,
  every roadmap section was empty of work a run may take, and the one item left
  in `## Polish` says in its own text that it wants a decision rather than a
  run. What that turn wrote is two request flags under `.claude/`, which this
  repository does not track - a verbose code review over the whole repository
  rather than an empty diff, and an unattended browser pass over the page wiring
  the suite cannot execute. The browser pass is what found the two defects above
  and queued them, and the suite it ran against was 901 of 901 passing with
  nothing skipped.

## [1.0.0-alpha.0.13.2] - 2026-10-30

### Fixed

- The mute case in `test/browser-shell.test.mjs` told two openings apart by
  source line, so one line could hide an unmuted round. `wiringAt` returned
  `index.html:<line>` strings and nothing else, and the case subtracted the
  openings that read `game.state.muted` from the openings found by comparing
  those strings - so two openings sharing a line were one entry as far as
  `includes` was concerned. Measured by collapsing a second, unmuted opening
  onto `index.html:5178` beside the `?versus` one and removing the `V` key's so
  the count still read 2: the filter came back empty and 'browser: both openings
  hand the round the page's mute' reported a tick with `layout,false)` standing
  in the file, which is the one thing the case exists to refuse. A match now
  carries the offset it was found at alongside its line - the line for the
  failure text, the offset for the subtraction - and both patterns begin at the
  same `new VersusRound(`, so a match that reads the mute carries the same
  offset in both lists while two openings on one line do not. Rebuilding that
  arrangement now fails the mute case, and dropping `game.state.muted` from the
  `V` key's opening on a line of its own still fails it as before. Nothing was
  wrong in `index.html` either way: the two openings are at 5178 and 5490, a
  line apart in the only arrangement the file has had.
- The `wiring` docstring credited a `doesNotMatch` the block does not use. It
  explained slicing to the end of the file rather than to `</script>` by saying
  the wider slice "leaves the `doesNotMatch` below reading the larger region",
  and no assertion in the file reads `wiring` through `doesNotMatch` - the four
  the file holds read `html` or a data URI, so none is affected by where the
  slice ends. The case that would have been that `doesNotMatch` deliberately
  does the opposite, collecting locations and asserting `deepEqual(at, [])`, for
  the reason its own block comment gives: a regex assertion over a
  20,000-character slice prints the slice, and a failure nobody can read is a
  failure nobody acts on. So the docstring stated the design the block was
  written to replace, 993 lines above the note saying why. Rewritten around the
  reason that still holds: what the wider slice takes in is 26 characters, the
  closing script tag and `</body></html>`, none of it JavaScript, so the slice
  costs a case nothing and leaves the marker as the only index to find.

### Added

- A case holding the identity the subtraction above depends on: every match
  `wiringAt` returns has an offset of its own, and at least two of them share a
  line, which is what the offset is for. Read off a pattern the page gives
  repeats of on one line rather than a fixture, so it exercises the helper the
  cases use over the file they read. Suite comes out at 901 from 900.

## [1.0.0-alpha.0.13.1] - 2026-10-29

### Added

- `test/browser-shell.test.mjs` pins the three lines of page wiring that reach
  the split-screen arithmetic, which nothing held: the frame loop's
  `versus=versusRematch(versus,justPressed)`, and the
  `new VersusRound(versusSeed(),layout,game.state.muted)` at the `V` key and at
  the `?versus` parameter. All three are below the
  `// ===== Canvas Setup & Sizing =====` marker, so no case can execute them -
  the five cases `test/versus.test.mjs` holds over `versusRematch` and the
  round's `muted` argument construct what they test themselves, and say nothing
  about the lines that reach it. Measured by reverting the frame loop to the
  `if(versus.settled&&justPressed.ENTER)versus=versus.rematch();` it replaced:
  `test/versus.test.mjs` and `test/parity.test.mjs` came out at 76 of 76, and
  the two new rematch cases are what fail instead. What that green suite was
  hiding is the reading `TODO.md` carried over from the day the defect was
  found: the same page driven in chromium opened the rematch with pilot 2
  holding six to eight bullet cells against pilot 1's none, and a shot cue on
  the frame. Each case was then checked against the defect it pins - the direct
  call back in place of the guard, and back beside it; an opening dropping
  `game.state.muted`; a third opening path appearing; each branch losing its
  `layout.fits` gate; and the `V` key no longer opening a round at all - and
  each reports the `index.html` line it found rather than printing the
  20,000-character region it searched, so a failure names the line to go and
  read. Suite comes out at 900 from 896.

### Changed

- `test/helpers.mjs` exports `DOM_MARKER` rather than holding it privately, so
  the marker is written down once for both halves of the file it divides: the
  logic above it that `loadBrowserEngine` evaluates, and the wiring below it
  that the cases above read as text.

## [1.0.0-alpha.0.13.0] - 2026-10-28

### Fixed

- The frame a run dies on no longer keeps scoring after the score has been
  filed. `updatePlaying` ran its entity passes in a fixed order, and
  `updateObstacles` ends a run in place when the shield empties - but its
  `return` leaves that pass rather than `updatePlaying`, so every pass below the
  one that ended the run still ran on a run that was already over, and each of
  them can pay out: an orb is 500 points and ten shield, a mine 500 against the
  combo, a bolt 200 a rock and 500 a mine, and a pickup more shield still.
  `endGame` has already read `s.score` twice by then, once to set `bestScore`
  and once to ask whether the run earned a row, so both readings were stale by
  the end of the frame and `commitEntry` filed the larger number. Measured in a
  browser on a cleared profile, from a run at score 1000 with the shield one
  obstacle hit from gone and an orb on the same spot: the game over screen read
  `1505` with `Best Score: 1005` under it on the only run ever flown, the shield
  read 10 on a run that died of an empty one, and the table filed 1505 against a
  stored 1005. Both builds carried it identically - `out/game.js` and
  `loadBrowserEngine` each gave score 1506, best 1006 and shield 10 after one
  `update(1/30, {}, {})` - and it was reachable in ordinary play, an orb sitting
  at the same screen position as the obstacle that kills you. `updatePlaying`
  now reads the mode between the passes that can end a run and stops when it is
  no longer `playing`, so the number the player sees is the score at the moment
  of death, which is the reading `endGame` already files and the one the empty
  shield implies. `test/parity.test.mjs` pairs the two builds on it off a new
  `stageFatalCollisionWithOrb` helper, asserting the shield, the stored best and
  the row filed; it fails on the previous code with `10 !== 0`.
- `rematch()` is gated on the layout it would open a round on, as the `V` key
  and the `?versus` parameter already are. `versusLayout`'s docstring says
  `fits` "gates opening a round and not continuing one", and a rematch opens
  one - but it reused whatever layout the round was seated on, and
  `handleResize` re-seats a round unconditionally, so that layout could be one
  `fits` rejects. Measured off the engine: open a round at 100 columns
  (`half=49`, `fits:true`), re-seat it with `versusLayout(60,30)` the way a drag
  to 60 columns does (`half=29`, `fits:false`), then rematch, and the round that
  came back reported `fits:false` at `half=29` with the HUD row reading
  `SCORE:DIST: 0SHIELD: 100%`. The band is reachable and its own: between 60 and
  90 columns `fitGrid` still fits, so the too-small notice does not take the
  screen, while a half is 29 to 44 columns and under `VERSUS_MIN_HALF_WIDTH` 45,
  so one width was both refused and granted depending on which key reached it.
  Refused, the round standing is handed back unchanged and the result panel
  stays up reading `[ WIDEN THE WINDOW TO REMATCH` + the bullet + `ESC TO TITLE ]`
  rather than offering a key it would decline - a silent refusal leaves two
  players no way to read why.
- Mute survives opening a round and asking for a rematch. The engine's own
  comment calls `M` "a global setting toggle, so it works in every mode", and
  `startGame` resets `paused` and deliberately not `muted`, so mute survives a
  run in the solo game. A round carried it neither way: `VersusRound` built two
  `new Game()` and `createInitialState` opens every one of them with
  `muted:false`, so a round opened unmuted whatever the page was, and
  `rematch()` built a fresh pair the same way. Measured in both directions -
  mute the page, open a round, and both pilots read `muted:false`; mute a round
  so both pilots and `versusAudioState` read `muted:true`, rematch, and all
  three read `muted:false`. The sound the players turned off came back once on
  `V` and again on every `ENTER`. `VersusRound` now takes the mute as a
  constructor argument, both opening paths hand it `game.state.muted`, and
  `rematch()` hands it `VersusRound.muted()` - the `a.muted||b.muted` expression
  `versusAudioState` already reads.
- The `ENTER` that asks for a rematch is no longer also pilot 2's first shot of
  it. The frame loop read the rematch and then stepped the round it opened with
  the same keypress still in `justPressed`, which it does not clear until the
  end of the frame, and `ENTER` is pilot 2's trigger in `VERSUS_BINDINGS`.
  Measured: settle a round, rematch, then step the new round once with
  `{ENTER:true}` - pilot 2 opened with 3 bullets and a `shot` cue while pilot 1
  opened with none, so the pilot who asked for the rematch got the free volley
  in the one mode whose premise is that the two fly the same thing. The read is
  now a `versusRematch` function above the `// ===== Canvas Setup & Sizing =====`
  marker, where the suite can reach it, and it spends the keypress on the
  rematch by taking `ENTER` out of the frame's own ledger.

### Changed

- A half under its own floor shortens its HUD readings instead of writing them
  over each other. `fits` keeps a round that a window was dragged narrower
  mid-flight, accepting "two narrow halves" as the lesser cost - but `drawHUD`
  writes SCORE from the left, DIST centred and SHIELD from the right, each over
  whatever is already in the row, so the halves were not narrow below 45 columns
  but unreadable. Measured off the drawn buffer at a fresh run's figures:
  `half=44` `SCORE: 0      DIST: 0.0 km  SHIELD: 100%`, `half=40`
  `SCORE: 0    DIST: 0.0 kmSHIELD: 100%`, `half=36`
  `SCORE: 0  DIST: 0.0 SHIELD: 100%`, `half=30`
  `SCORE: DIST: 0SHIELD: 100%`, `half=24` `SCORDISTSHIELD: 100%`. By 30 columns
  the score value was gone entirely, in the one mode whose result is decided by
  score and whose panel reports both pilots' scores at the end. `drawVersus` now
  lays that row down again below `VERSUS_MIN_HALF_WIDTH`, the way it already
  lays down each half's two borders, in the fullest of five forms that clears at
  the width: the distance loses its unit, then the whole reading, then the
  shield's legend, the way `versusHintRow` already drops to shorter legends. The
  clearance test is the probe's own - no column written twice - plus one column
  of gap, because two readings that merely touch read as one token. At the
  twenty minute mark's figures the row now reads
  `SCORE: 667689 DIST: 4826.0  SHIELD: 100%` at `half=44` and
  `SCORE: 667689     SH 100%` at `half=29`, which is the narrowest half a 60
  column grid gives. The floor itself has not moved: 45 is still what
  `npm run probe -- versus-half` measures, still what a round opens on, and at
  and above it the row is `drawHUD`'s own.
- Both parameter handlers read the debug allow-list off `DEBUG_MODES` instead of
  restating it. One list of five mode names was written five times - the
  `DebugMode` union, `DEBUG_MODES` and its browser copy, and a `validModes`
  literal in each build's handler - plus a sixth in
  `test/asteroid-field.test.mjs` and a seventh in the CLI's own `--help` text,
  and only the first three were tied to anything. Name the change that broke it:
  add a sixth mode to the union and the constant in both builds and it appears
  in both debug menus and `startGame` takes it, while `--mode=<new>` exits 1
  reporting "Unknown mode" and listing only the five, and `?mode=<new>` falls
  through to the title screen with no word about why. `tsc` caught neither, the
  first because `validModes` was inferred `string[]` so
  `validModes.includes(explicitMode)` did not narrow and the call needed an
  `as any`, the second because the browser build is untyped. The lists did
  agree, so nothing failed - this was the drift being unguarded rather than
  present. The CLI now narrows with `DEBUG_MODES.find((m) => m === explicitMode)`,
  which removes the cast, and reports `DEBUG_MODES.join(', ')` in both the error
  and the help text; the browser handler reads the same constant, declared above
  it with the debug menu's own reading of it. `test/parity.test.mjs` holds it:
  the list is written down exactly twice in the repository, once per build, and
  both handlers are read as text because neither is reachable from the suite.

### Added

- `test/versus.test.mjs` reads a half under its own floor back off the drawn
  buffer, which nothing did: every grid from 90 columns down to the 60 the
  too-small notice takes over at, both halves, at the figures the probe's twenty
  minute mark reaches, with the row's own words collapsed on whitespace compared
  against the form `versusReadingRow` chose - so nothing lost, nothing
  overwritten and nothing run together, in one assertion. Beside it: the three
  colours the re-laid row restates, with a shield at 12% reading red and at 80%
  green; that a half at 45 columns is left exactly as `drawHUD` wrote it; the
  rematch refused below the floor and granted above it, with the panel's line
  read either way; mute carried both directions across an opening and a rematch,
  and read as an or over the pair; and the rematch keypress spent, with the
  defect kept beside it as the contrast - the same round stepped with the key
  the frame loop used to leave behind still opens with pilot 2 holding a volley.
  `test/parity.test.mjs` gains the dying frame paired across both builds and the
  allow-list case. The suite comes out at 896 from 884, with no existing case
  changed except the result panel's grid sweep, which now walks both forms of
  its last line at 60 columns as well.

## [1.0.0-alpha.0.12.1] - 2026-10-26

### Fixed

- `VERSUS_MIN_HALF_WIDTH`'s docstring and `docs/development.html` both said 42
  columns held "out to about ten minutes", where `npm run probe -- versus-half`
  clears 42 at the 30s, 60s, 120s and 300s marks and wants 45 from 600s on, in
  both builds. Ten minutes is the first mark 42 fails rather than the last one it
  holds, so the sentence sent anyone sizing a half off it to a width the probe
  says cannot read a ten minute round. Both now say 42 holds out to five minutes
  and 45 is what the ten and twenty minute marks want, which is the wording the
  0.12.0 release note was already corrected to - the three copies agree again.
  No measured figure moved; the floor is still 45.

### Changed

- The split screen's three drawing functions state their box glyphs as `\uXXXX`
  escapes, which is how the rest of both builds states them. `drawVersus`,
  `drawVersusResult` and `versusResultLines` carried 17 lines of literal
  non-ASCII - the frame corners and rules, the seam, and the bullet in the two
  result lines - where `drawHUD`, `drawFooter` and `nameEntryHint` next to them
  write the escape. Nothing failed on it, since the page declares
  `charset="UTF-8"` and `.gitattributes` pins the endings, so this was drift
  rather than a defect; it was total, though, and one function stating its glyphs
  a way no other function in either build does is what a later reader copies.
  `index.html` now holds no non-ASCII outside its comments again, which was the
  state before the split screen landed. The escapes evaluate to the same
  characters and the suite holds at 881, but it reads only three of the seventeen
  back off the drawn buffer - the seam and the two corners a half opens with, in
  `test/versus.test.mjs`. The result panel's frame and the bullet in its two
  lines are covered by the panel's text and by its staying on the grid, neither
  of which moves when a box glyph does, so the drawing being unchanged there
  rests on reading the escapes rather than on the suite.

### Added

- The split screen's result panel reads its own frame back off the drawn buffer,
  and so do the two border rows the shell lays down again over each half. The
  `Changed` note above restated 17 literal box glyphs in `drawVersus`,
  `drawVersusResult` and `versusResultLines` as `\uXXXX` escapes, and three of
  the seventeen were read back off a buffer - the seam and the two corners a
  half opens with - so the other fourteen rested on reading the escape rather
  than on the suite. The result panel's two existing cases could not catch one
  of them: they read its text, which carries no box glyph, and that it stays on
  the grid, which a wrong glyph of the same width does not move. Three cases in
  `test/versus.test.mjs` close that. The panel's frame is read the way
  `test/menu-layout.test.mjs` reads the screen border, the two rules whole and
  the two sides a row at a time, off a panel found by its own corners rather
  than one placed by restating the centring `drawVersusResult` does - two copies
  of that arithmetic agree with each other whatever either of them says. The
  bullet is read off the drawn row rather than off `versusResultLines`, which is
  the copy that moves with the code. And each half's tagged top row and the row
  its key list is set into are compared whole against a border built the way the
  shell builds one, label written into the rule, at three grid widths spanning
  two of the hint forms.

  Measured rather than argued. Seven single-glyph changes are what those cases
  are for: a wrong top left corner, either bullet, the `═` fill along a half's
  top row, the `╠` the hint row opens with, a panel side, and the bottom rule.
  Each was written into `index.html` in turn and the suite run on it, against
  the test file as it was and again as it now is. All seven passed before at 881
  pass, 0 fail - not only the two the issue named - and all seven fail now. `npm
  test` is 884 pass, 0 fail, with no existing case changed and nothing added to
  either build.

## [1.0.0-alpha.0.12.0] - 2026-10-24

### Added

- A split screen for two pilots at one keyboard, in the browser build. `V` on
  the title screen divides the canvas into two halves with a divider between
  them, and `index.html?versus` goes straight into a round. Pilot 1 flies the
  solo game's own seat - `W` `A` `S` `D`, `Space`, `F`, `Q` / `E` - and pilot 2
  the same shape moved to the right hand, `I` `J` `K` `L` with `Enter`, `;` and
  `U` / `O`. No key is in both maps, which is what lets two hands hold a turn at
  once. `P` pauses the round and `M` mutes it from either hand, `Enter` starts a
  rematch once both pilots are down, and `Esc` returns to the title screen the
  round was opened from. The mute key is answered for a pilot who is out as well
  as for one still flying, which is the one thing a pilot nobody steps still
  does: it is read as an or over the pair, so a wrecked pilot left holding the
  flag would have taken the sound away for the rest of the round and for the
  result panel, where nobody is stepped at all.

  It is a composition rather than a second engine, and that is the whole design.
  A round holds two ordinary `Game` instances, each drawn by the same
  `renderGame` a whole screen is drawn by into a buffer half the grid wide, and
  the two buffers are laid into the full grid through a new `ScreenBuffer.blit`.
  So every rule a pilot flies under - what a collision costs, what an orb is
  worth, when a boss arrives, what the combo pays - is the solo game's rule and
  not a second copy of it that could drift. Each half keeps its own score,
  shield, powerups, warp steps, asteroid sections and boss fight.

  Three seams are all the shell adds. The keyboard is split into two maps onto
  the names the engine already reads, so neither run knows it is one of a pair.
  The engine's one global source of randomness is pointed at a stream of that
  pilot's own for the span of their step and put back afterwards: two runs
  stepped off it in turn would each be taking the next number out of the other's
  sequence, so neither would be flying the field a seed names. And the round
  reads a pilot's own `mode` for whether they are still flying.

  Both streams come from one seed, drawn with `Math.random` when the round opens,
  which is what "the same tunnel" means here: the field `startGame` lays down is
  placed from the same draws in both halves, so the two pilots launch into the
  same rocks at the same depths. The fields drift apart from the first recycle,
  because each pilot reaches a given depth at their own speed and a pilot who
  shoots a mine spends a draw on the drop it may leave. The opening is shared and
  the flight is each pilot's own, which is what makes the two scores worth
  comparing. The seed is drawn fresh for every round, so a rematch is a tunnel
  neither player has seen.

  The round goes to the higher score rather than to the later death. Score is
  what the game already measures a run by and most of it is distance, so
  surviving is what earns it - and one number cannot disagree with itself the way
  "last alive" and "best score" can when a pilot dies late on a worse flight. A
  dead heat says so. A round never reaches the leaderboard: a qualifying score
  leaves `endGame` on the name entry screen, the round reads that as out exactly
  as it reads a plain death, and nothing is ever routed there - the table has one
  name to a row and a round has two pilots, so the round's scores are on the
  round's own panel. A pilot can still set the stored best, because a half is a
  real run flown under the ordinary rules by one player - and both pilots are
  held to one copy of it, levelled after each pilot's step. Each `Game` reads the
  stored figure when it is built and `endGame` weighs a run against that pilot's
  own copy, so a pilot who beat it would leave the other holding the number from
  before the round: over a stored 1000, pilot 1 ending a 5000 run and pilot 2
  then ending a 3000 one would file 3000 over the 5000 just written. Levelled
  inside the step rather than after it, because two pilots flying the same line
  through the same opening field strike the same rock on the same frame.

  Two of the solo game's own labels are replaced per half, and the borders they
  sit on are laid down again rather than written over: the replacement and the
  original are different lengths, so writing one straight onto the other leaves
  the longer standing either side of it, and at 100 columns the top row read
  `S PILOT 1 R`. The tag over each half answers the question a split screen
  raises - whose score a reading belongs to - and the key list along the foot of
  it answers the one it breaks, since the shared legend names `Arrows`, `Space`
  and `F` and half of a round is flown on none of them.

  A round does without the damage shake. The canvas is one object and the offset
  carries the whole of it, so a crash would shake the tunnel the other pilot is
  threading - a handicap earned by their rival's mistake, in the one mode where
  that is worth refusing. The damage flash each half already draws is what
  reports a hit there. A resize re-seats both halves, and takes its starfields
  from the page's own randomness rather than from either pilot's stream, so
  dragging a window edge cannot move a pilot's tunnel.

  The engine is untouched, and nothing was added to `Game.state`, so
  `test/parity.test.mjs` goes on comparing the two builds field for field. The
  title screen is untouched for the same reason - that test reads the two builds'
  title buffers against each other - so the label naming the key is drawn by the
  page afterwards, set into the bottom border the way the HUD sets its own title
  into the top one. It is drawn only on a window wide enough to open a round, so
  the key it names always does something while it is there.

- `test/probes/versus-half.mjs`, which measures how narrow a half the HUD can
  still be read in. The split screen's floor is not half of `MIN_WIDTH`: that is
  the width the tunnel wants, and this is the width the three readings over it
  want, placed as they are from three different edges with SCORE pinned left,
  DIST centred and SHIELD pinned right. Whether they clear each other depends on
  the width and on how many digits each has reached, and both of those are facts
  about a flight, so the probe flies one - a seeded run per build, held alive, out
  to twenty minutes, with the score and the distance read off it at six marks -
  and then sweeps half widths for the narrowest at which the readings stop
  overlapping. The overlap is counted rather than looked for: every write the
  frame makes to that row is tallied by column, and a column written twice is two
  readings on one cell, which is what keeps the probe off a copy of the three
  formats. 40 columns holds the first thirty seconds, 42 holds out to five
  minutes, and 45 is what the ten and twenty minute marks want - the figure
  `VERSUS_MIN_HALF_WIDTH` carries, and 91 columns of grid for a round. The
  tunnel's own mouth at that width, 43 columns, is printed beside it off the
  drawn wall columns, so what the floor costs the player sits next to what it
  buys them.
  Both builds, because the HUD is shared and the floor is therefore a figure
  about `drawHUD` rather than about the browser; only the browser has halves to
  apply it to.

- `test/versus.test.mjs`, 38 cases over the four seams the shell adds. The grid
  arithmetic is swept from 60 to 205 columns for the two halves and the seam
  tiling the grid exactly and for the odd column going to the seam rather than to
  a pilot, since a column of difference is a column of tunnel one pilot has and
  the other does not. The two seats are checked to share no key and to answer the
  same set of controls, a pilot is checked to be handed every name the engine
  reads and nothing from the other side of the keyboard, and the arrow keys and
  `Shift` are checked to steer nobody. The stream swap is checked to restore the
  global on the way out and on a throw, the two pilots to open on the same field
  from one seed, two rounds to be two different tunnels, and a round to leave the
  page's own randomness where it found it. The rest cover a wrecked pilot being
  frozen and silenced, a pause from either hand, the mute key still answering a
  pilot who is out and the round's own result panel, one stored best across the
  two pilots with no lower score filed over a higher one - including the frame
  both are wrecked on - the standing and the winner, the audio merge, the
  composition, and that a qualifying score never writes the table.

### Fixed

- Two of the four passages 0.11.4 reconciled stating a bound the code does not
  support, and a symbol the pass they sit in does not have. Both are comments,
  so nothing about what the game does changes and no version moves for them.

  `contacts`' paragraph closed on the drop clip leaving "a bolt still painted a
  row away from it except on the play area's top row" - one exception, where
  `drawBullets`' paragraph in the same release lists three and that release's
  changelog entry lists the same three. The two it dropped are both reachable. A
  bolt whose upper half has already left the corridor is one cell before any
  drop is involved: `tunnelSpan`'s `halfSpan` is `floor(3 + t * (center - 4))`
  with `t` climbing with the row, so the span is narrower a row up and
  `inCorridor(col, row - 1)` can fail while `inCorridor(col, row)` holds, which
  is the narrowing the two halves are tested separately for. And two drops a row
  apart in one column take both cells, a boss kill not producing that only
  because `dropBossPowerups` gives its three one `y` and one `z`. So anyone
  bounding the exposure off the hit test's own docstring - which is where a
  reader asking what the hit test counts goes - concluded a drop can never leave
  the player nothing to see off the top row, which is the one thing that
  paragraph was rewritten to bound.

  It now states the condition in full, that a bolt is still painted a row away
  unless every cell the corridor admits is one a drop took, and defers the three
  states that reach to `drawBullets`. One copy of the list, kept beside the clip
  it describes.

- `drawBullets`' paragraph naming `bScr.row - 1 < gameTop` as what "left it one
  cell to begin with", in both builds. `bScr` is `contacts`' local; the draw
  pass projects into `pos` and guards with `pos.row - 1 >= gameTop`, and `bScr`
  appeared nowhere else in `src/render.ts`. The sentence is about what is
  painted, which is that pass, so the symbol a reader was sent to look for was
  in neither the function nor the file the docstring sits in. Both builds now
  name the draw pass's own guard, `pos.row - 1 < gameTop`. 0.11.4 corrected this
  same class of drift in `contacts`' comment, `tracerLit` where both builds read
  `tracerDrawn`, and introduced it in the renderer on the same turn.

## [1.0.0-alpha.0.11.4] - 2026-10-22

### Fixed

- Four passages stating a single tracer clip as an invariant, eleven lines above
  the paragraph that introduces a second one. 0.11.3 gave `drawBullets` a drop
  clip - it paints by `inCorridor(col, row) && !onDrop(col, row)` - while
  `contacts` goes on deciding off `tracerDrawn` alone, and none of the four was
  touched: `drawBullets`' own docstring ("the hit test reads the same clip, and
  that is the whole of what it shares with this"), `tracerDrawn`'s, and
  `contacts`' in both builds ("neither a target that is not being drawn nor a
  tracer that is not being drawn can be half of a contact"). One of them
  contradicted itself inside a single comment block and three stated a property
  the code had stopped having.

  The behaviour is left alone, because it is the right one: a pickup absorbing a
  shot would be worse than the fault the drop clip was added for. What the four
  now say is which clip is shared and why the other is not. The corridor clip is
  a statement about where the shot can still be, so the hit test reads it; the
  drop clip is a statement about what the player is being asked to read in a
  cell, and says nothing about whether the bolt is in it, so reading it in the
  hit test would cost a player hits for shooting through their own drops.

  `drawBullets`' own docstring also carries how far the exposure reaches, in
  both builds, which is what bounds the "saw no bolt, the block died anyway"
  case the corridor clip was added for. `contacts` carries it in brief and
  `tracerDrawn` defers to it, since a drop's cell is a fact about the frame
  being drawn rather than about the tunnel.
  A drop's block is `max(1, floor(scale * 2))`, which is 1 at every scale under
  1 and so one cell at every depth in front of the ship, while a tracer is two -
  its own row and the row above. So a drop takes one of the two, the register can
  land on the cell it took, and a bolt is still painted a row away from it on the
  same frame. Nothing is shown at all only where every cell the corridor still
  admits is one a drop took: a bolt on the play area's top row, where
  `bScr.row - 1 < gameTop` left it one cell to begin with; a bolt whose upper
  half has already left the corridor, which is the narrowing the two halves are
  tested separately for; or two drops a row apart in one column, which a boss
  kill does not produce, since its three land side by side across the block it
  died in. One cell for as long as a drop stands on it, rather than a column for
  the rest of a shot's life.

  `index.html`'s copy of `contacts` also named `tracerLit` as what the corridor
  clip is read from, where both builds read `tracerDrawn`. Corrected in passing,
  inside the passage being reconciled.

- `drawBullets` calling 48 frames "the read window" in both builds, where
  `BOSS_DROP_HOLD` is 1.2 s and so 36 frames at 30 fps - which is how the suite
  derives it, as `Math.round(build.BOSS_DROP_HOLD * 30)` in all three of
  0.11.3's new `test/boss.test.mjs` cases. The 48 is how long the measurement
  ran, which is what 0.11.3's changelog entry already called it; the docstring
  was the one copy that merged the two figures, so anyone deriving the window
  from the constant got 36 and found a comment claiming 48.

- `test/probes/drop-clip.mjs` reaching the rig and none of the published probe
  listings. The wiring was right - `test/probes/probes.mjs` declares it and
  `test/probes.test.mjs` discovers it off its own source, so the suite ran it
  with no line added anywhere - and that is exactly why the listings were missed.
  `docs/project-structure.html` named the other nine files in `test/probes/` and
  omitted this one, publishing a directory the repository no longer had, and the
  `--count` sentences in `docs/development.html`, `CHEATSHEET.md` and its
  published page enumerated the probes that read the flag a probe short. The
  probe reads `--count` as frames per figure and `--passes` as measurements of
  the pair it times, which all three now say. The rig's own
  `test/probes.test.mjs` called `count` "not one unit across the four probes that
  read it", which has been five since 0.11.3.

  Also closed the blank line `docs/development.html` carried between the new
  `drop-clip` paragraph and the one after it - no other pair of paragraphs in
  that file had one.

### Added

- `docs: the published probe tree names every probe the repository has`, which
  reads the `test/probes/` listing out of the tree in
  `docs/project-structure.html` and compares it against the folder in both
  directions. The listing is the one place a reader goes to find out what is in
  that folder, and nothing had ever compared the two, so a probe added to the rig
  and left out of the tree drifted in silence - which is how the item above came
  to exist. Both directions for the same reason `HARNESS_EXCLUSIONS` is compared
  both ways: a name published for a file that has been deleted sends a reader to
  a probe that is not there, which is the same fault read from the other end. The
  listing is found by indent rather than by line count, so the tree can gain a
  sibling either side of the folder without the check going looking in the wrong
  place.

## [1.0.0-alpha.0.11.3] - 2026-10-21

### Fixed

- A boss's middle drop sitting under the ship's own tracer for the whole of the
  read window `BOSS_DROP_HOLD` buys. The hold shipped in 0.11.2 and does what its
  docstring claims - the three now hold three distinct cells for 43 to 48 frames
  against 1 to 15 before it - and what that uncovered is that the drift was not
  the only thing between a far kill and three readable glyphs. `dropBossPowerups`
  centres the spread on the boss's `x`, `spawnBoss` fixes that at `0`, and
  `POWERUP_KINDS` puts `rapid` in the middle, so the middle drop is always at
  exactly `x: 0`. That is the tunnel axis, and the tunnel axis is the screen
  column a bolt travels up: `updateBullets` carries a bolt's `x` forward by the
  ratio of two scales to hold the column it was fired down, and the twentieth hit
  can only have been landed from the boss's own column. `drawBullets` paints its
  bar in `C.BRIGHT_CYAN` at the bolt's cell and `C.CYAN` one row above, and it
  runs after `drawEntitiesFar`, so the middle drop's cell carried a cyan bar
  rather than its own `!` for as long as any bolt projected into it.

  Measured on the painted canvas: ten flown far kills at the 60-column floor
  across five tap rates from 15 Hz down to 3.8 Hz, every one landing far with z
  between -151 and -188, and not one reading as three glyphs inside the 1.2 s
  hold. A bolt sat on the middle drop's own cell for 31 to 47 of the 48 frames
  watched at every rate. The rate does not rescue it, for an arithmetic reason
  rather than a lucky one: one screen row at the floor is about 12 units of depth
  and `BULLET_SPEED` 60 puts a bolt every 12 units along the column at 5 Hz. Nor
  does releasing the trigger - `fireVolley` pushes three bolts on every
  `justPressed.SPACE` with no cadence gate and each lives about 103 frames, so
  letting go stops new bolts and does nothing about the column already strung the
  length of the tunnel. From the release frame the three first read as three at
  frame 69 with the pilot steering, and never inside 150 frames with the ship held
  on the axis, against a hold that ends at frame 36.

  Fixed in the renderer rather than in the placement, because the placement
  cannot be fixed. One cell is the whole of the derived gap at that depth, so the
  three sit in three adjacent cells and the bolt column is inside that run however
  the group is shifted by a column or less; `x: 0` projects to exactly `w / 2`,
  which is a cell's left edge, so half a column does not even leave the cell; and
  which direction clears it turns on the parity of the grid's width. Walked over
  60, 61, 80 and 128 columns against five depths, a half-column offset in either
  direction and a full-column offset each leave one of the three on the bolt
  column at the 60-column far end, which is the exact case the fault was reported
  at. Shifting the group clear of the run entirely would cost a point-blank kill a
  pickup, which is the thing the hold was chosen over widening to protect.

  So a drop wins its cell against a tracer. `drawEntitiesFar` now returns the
  cells it drew a dropped powerup into and `drawBullets` skips them, in both
  builds. The cells are recorded by `drawBlock` as it writes them, inside the
  same bounds test `put` applies and keyed the way the buffer indexes itself, so
  what a tracer gives way to is the set of cells actually drawn rather than a
  second copy of the footprint arithmetic. Staged with the column as full as
  twenty hits leave it - a volley every four frames for the ~103 frames a bolt
  lives - and the ship held on the axis, all three now read as their own glyph in
  their own ink inside the hold at 60x20, 80x24 and 128x45 in both builds, at
  frames 21, 14 and 1, and no tracer lands on a drop's cell on any frame of the
  window. The tracer is the right one of the two to give up: it is a repeating
  decoration with three more pushed on every press, while a drop is on screen for
  seconds and is the reward for twenty hits.

  It costs nothing worth measuring. At the FULL detail tier with 40 stars and
  about seventy bolts in the air, a whole frame renders in 6.5 to 22.4 us against
  the 33333 a 30 fps frame allows, and three held drops move that by a median of
  +0.08 to +1.97 us across the six build and grid pairs - 0.006% of a frame at
  the worst, with the spread across passes crossing zero on three of the six. A
  frame with no drop in the air costs nothing at all: the set is allocated only
  once there is a powerup to put in it, so the common case is one null check per
  tracer cell and no allocation.

- `dropBossPowerups`' own comment claiming the derived gap "is what keeps none of
  the three hidden behind another", in both builds. It was the whole story when it
  was written and is now the first of three things that had to be true: the gap
  puts the three in three different cells, `BOSS_DROP_HOLD` keeps them there, and
  the tracer clip above keeps the middle one visible. Each was measured separately
  and each was the whole of what was left, so a reader taking the sentence at face
  value would have looked for the next legibility fault in `bossDropSpread`.

- The `COMBO x8` width figure in `test/hud-row.test.mjs`' header, which called the
  counter "ten columns wide ending at column 9". `drawHUD` writes it with
  `screen.putString(2, HUD_ROWS, combo, ...)` and `COMBO x8` is eight characters,
  so it occupies columns 2 through 9 - eight columns wide, not ten. Both figures
  the paragraph derives from it are right: it does end at column 9, and
  `BANNER_FIELD`'s 20 does open at column 20 on the 60-column floor, which is the
  10 columns of gap the header claims. That file is the one place the repository
  points the next editor at to do the shared row's arithmetic, so it was the
  figure a reader would have carried into the next change to `COMBO_MAX`.

- Three mid-sentence em dashes in `test/hud-row.test.mjs`, now spaced hyphens.
  Every other `test/*.test.mjs` file carries its em dash on the title line and
  nowhere else, which is the convention, and the title line is left as it is.

### Changed

- The eight `Powerup` fixtures in `test/powerups.test.mjs` now carry `hold: 0`,
  matching the shape `dropPowerup` produces. `hold` became required in 0.11.2 and
  both of the engine's creation sites set it, but these built `{ x, y, z, kind }`
  and passed on a coercion rather than a declared value: `undefined > 0` is false,
  so the drift branch ran, and this file is the repository's whole coverage of the
  drift. The hazard is not hypothetical - an assertion of the form
  `assert.equal(p.hold, build.BOSS_DROP_HOLD)` passes vacuously while both sides
  are `undefined`. Nothing changed behaviourally and the suite stayed green.

### Added

- Three cases in `test/boss.test.mjs`, in both builds. "A far kill with the bolt
  column full still reads as three" is the one the release above needed: the
  existing "a far kill is read as three glyphs once its burst clears" passes
  because it stages the kill into a tunnel with no bolts in it, which is the one
  condition a real far kill never arrives in. The new case fills the axis column
  first, at three grids, and reads glyph and ink together - a tracer is a bar so
  the character alone would catch that one, but the kill's own burst draws `+` in
  `C.BRIGHT_RED` over the shield drop's `+`. "A tracer gives up a cell a drop is
  drawn in" pins the invariant the fix rests on directly, and asserts out loud
  that the middle drop is still on the axis and still in the column a bolt holds,
  so a later change that moves the placement has to come through it. "The clip
  gives up the drops' own cells and nothing else" is the half neither of those
  two can see: both of them only say what must not be in a drop's cell, so a
  `drawBullets` that skipped the whole column - or stopped drawing tracers at
  all - satisfies the pair completely. It renders the same state twice, once as
  it stands and once with `state.powerups` emptied, and requires the cells the
  two frames disagree on to be the cells the drops were drawn into and no
  others, with the footprint recomputed from `blockSize`'s own arithmetic rather
  than read back out of the renderer. Checked by disabling the clip in both
  builds: all six fail, and only those six.

- `test/probes/drop-clip.mjs`, the probe behind the frame-cost figure above. It
  stages the frame a boss kill arrives in and times the whole render with and
  without the three drops, rather than instrumenting the pass - an instrumented
  pass is a copy of the thing being measured, which is the rule the rig opens
  with. It is the first probe in the rig whose figure is a timing, so it is the
  first whose two builds are reported side by side and never compared: a timing
  is a property of the machine it ran on. It reports the spread across repeated
  passes because the two figures land inside each other's noise, and a negative
  delta in that spread is the honest answer rather than a fault.

## [1.0.0-alpha.0.11.2] - 2026-10-20

### Fixed

- A boss's three drops being placed three cells apart and back to two by the
  next frame at the 60-column floor. `bossDropSpread` solves for exactly one
  column of separation at the depth of the kill, and `updatePowerups` spent that
  column immediately: it pulls every drop toward the ship at `POWERUP_DRIFT`,
  0.0833 units a frame, and when the ship is on the boss's axis - where it has
  to be to have landed the twentieth hit, since `spawnBoss` puts the boss at
  `x: 0` and a bolt holds the screen column it was fired down - the middle drop
  is already at the ship's `x` and does not move while the outer two close on it
  at the full rate. One column is 1.53 units at z=-190 on a 60-column grid, so
  two frames in, an outer drop and the middle one were inside one column. Staged
  with the ship held on the axis, the three held three cells for 1 frame at
  z=-194, -192, -190 and -188, 2 at z=-185, and 9 at z=-150.

  One frame is worse than the figure looks, because it is not a frame anyone can
  see. `killBoss` raises its 20-particle burst at the boss's own position and
  `drawParticles` runs after `drawEntitiesFar`, so the drop cells are painted
  over while the burst lasts. Rendered twice a frame, once as drawn and once with
  the particles emptied, and comparing only the three cells: the burst covers at
  least one of them for 19 to 24 frames at the 60-column far end, 14 at 80
  columns and 11 at 128, the spread being the particles' own `life` of
  `rand(0.3, 0.8)` against a `maxLife` of 0.8. So the one frame the three really
  were three cells was a frame the explosion was covering, and the first frame
  the player could read them on was one they had already converged in.

  Fixed by holding the three where they were placed rather than by widening the
  gap again. A `Powerup` now carries a `hold`, the seconds left before
  `updatePowerups` starts pulling it in; `dropBossPowerups` sets it to a new
  `BOSS_DROP_HOLD` of 1.2 seconds and a mine's drop carries 0, so that one drifts
  from the frame it lands as it always has. The depth still advances for a held
  drop either way: held means not converging, not not coming. 1.2 seconds is the
  0.8 the burst can last plus 0.4 to read the result in, which is inside the
  67 ms to 1400 ms the same three took to read as three when the ship was off the
  axis and nothing was closing them. Staged again on the axis at 60x20, the three
  now hold three cells for 43 to 47 frames at every depth from z=-194 to z=-150,
  against the 19 to 24 the burst takes to clear.

  Holding rather than widening is what keeps the near end alone. The placement is
  untouched at every depth, so a point-blank kill still pays all three: walked
  from z=-1 to z=-40 at 60 and 128 columns with the shield held down so a Shield
  Regen pickup registers at all, every one of the three is collected. That is
  what widening would have cost - `BOSS_DROP_SPREAD`'s own comment records that a
  spread of 2 loses a drop on a kill inside z=-6 - and it is why the derived gap
  was left exactly as it was.

  Pinned by four new cases in `test/boss.test.mjs`: the three cells held for 30
  frames at three grids, a far kill read back off the painted canvas as three of
  their own glyphs, the near end collecting all three at z=-3, -6 and -10, and
  only a boss's drops being held while a mine's closes on the ship from its first
  frame. A flown kill with the trigger still tapping is the one case the glyph
  assertion is left out of: the three cells hold, but the player's own tracer runs
  up the column the middle drop is in, which is a consequence of firing 123 shots
  up the boss's axis rather than of anything the drops do.

- `bossDropSpread`'s docstring naming the 60-column floor as the only grid the
  derived gap ever widens on, when nine grids widen on it. Both builds closed the
  derivation paragraph with "at 80 columns and up the figure is the constant at
  every depth, and only the 60-column floor ever widens it". The "80 columns and
  up" half was right and the "only" was wrong by eight grids: the derived gap
  beats the 1.5 floor wherever `tunnelRadius / (colRange * scale)` does, which at
  the 0.15 the scale floors out at is every width below 77.11, and over the depths
  a drop is actually drawn at - where the deepest is z=-195 and the scale there is
  0.17125 - is every width from 60 to 68. Walked over 60 to 82 columns against z
  in -195..-1: 60 widens to 1.7302, 61 to 1.6987, down to 68 at 1.5069, with 69
  and up constant across the drawn range and 78 and up constant at every depth. A
  64-column terminal, which `MIN_WIDTH` 60 admits, places the three 1.611 apart at
  z=-195, and a reader who believed the sentence would have predicted 1.5 and gone
  looking for a bug in `bossDropSpread` on finding otherwise. Both builds now name
  the three ranges, and say which of the two figures the sentence already quoted
  belongs to which: 1.730 is the 60-column floor at z=-195, the drawn range's own
  far end, and 1.975 is the same grid at the 0.15 scale floor, which is past every
  depth a drop is drawn at. A case in `test/boss.test.mjs` asserts the floor at 78
  columns and above it at 60, 64 and 68 at the deepest drawn depth, and pins 69
  and 77 as the bounds between the ranges.

- `BANNER_FIELD`'s docstring measuring its clearance from the two readouts that
  share the HUD row and not from the play area the row also belongs to. The
  paragraph said the 20 "is what keeps that blanking clear of the two readouts
  that share the row" and named the gaps it leaves `COMBO x8` and `BOSS 20/20`,
  both of which check out. What it did not say is that `HUD_ROWS` is `gameTop` as
  well, and `drawHUD` runs after `drawTunnel` and `drawEntitiesFar`, so
  `drawBanner` blanks 20 cells of the play area's own top row. Both builds now
  record the trade and what it costs: the cells of the field a banner's own text
  does not cover, which is 0 for `>> ASTEROID FIELD <<` - that string is the
  field, which is why the figure comes off it - 2 for `>> WARP LEVEL 2 <<`, 7 for
  `>> WARNING <<` and 8 for `[ NEW BEST ]`. Flown for two minutes at 60x20, 80x24
  and 128x45 with the starfield at its 40 stars and the extra span read every
  frame, the worst single frame loses 3 cells at the 60-column floor and 2 at 80
  and at 128, and the mean is under a third of a cell. The floor is the worst case
  rather than the widest grid, because the top row is more crowded relative to a
  fixed 20 there. It is background for the seconds a banner is up, against the
  alternative of two banners' text interleaved on the row warnings are read off,
  so the trade is recorded rather than changed. The far tunnel mouth is named as
  the thing that is not lost: `tunnelSpan` at `gameTop` has `t = 0`, so the mouth
  is `center` plus or minus 3 with a thickness of 1 at every width, which sits
  inside even `>> WARNING <<`'s own 13 characters.

- `test/hud-row.test.mjs`' header measuring the shared row against the banner's
  own width, when the row is now blanked a fixed 20 columns wide. That file is the
  one place the row's margins are reasoned about, and its header said "the counter
  tops out at COMBO x8, ten columns wide ending at column 9, and
  `>> WARP LEVEL 2 <<` is eighteen columns centred, which starts at column 21 on
  the 60-column floor. Widen the banner or raise COMBO_MAX and the two meet". The
  1.0.0-alpha.0.11.1 release replaced every `putStringCenter` on that row with
  `drawBanner`, which blanks `BANNER_FIELD` cells before it writes, so the span
  that can reach the counter is no longer any banner's text: it opens at column 20
  rather than 21 and is 20 wide rather than 18, and it is the same 20 for
  `[ NEW BEST ]` at twelve characters as for `>> ASTEROID FIELD <<` at twenty,
  where the old code let the short banner reach only column 24. The header now
  does its arithmetic against `BANNER_FIELD`, names `drawBanner` and the four
  banners the row carries rather than three, and says that raising the field is
  the figure to watch: a field of 42 opens at column 9 on the 60-column floor and
  eats the `8` of `COMBO x8`, which checking the widest banner's text against
  column 10 would not have predicted. The file's own assertions read drawn
  characters and would have caught that; it was the arithmetic it told the next
  editor to do that was on the wrong span.

### Added

- A `bossDropSpread` case in `test/parity.test.mjs`, beside the `blockSize` one.
  The browser build is a hand port and the file exists because that is "easy to
  break by touching one file and not the other", but it pinned `BOSS_DROP_SPREAD`
  as a constant and said nothing about the function that now decides where the
  drops actually land - which is written out by hand in both `src/types.ts` and
  `index.html`. The only reader was `test/boss.test.mjs`'s "the spread only widens
  where the projection is tight", which sits inside the per-build loop and so
  asserts the same four numbers against each build separately. Those four cannot
  catch a drifted port: change `colRange` to `(screenWidth - 4) / 2` in one build
  only and the three floor assertions still return 1.5 because the floor wins at
  all three, while the fourth bound only requires `1.5 < far < 2` and the drifted
  build returns 1.905. The new case compares the two builds over a grid of four
  widths against four scales - 60, 68, 78 and 128 columns, which straddle the
  floor on both sides, at the 0.15 scale floor and the 0.17125 of the deepest
  drawn depth - and `BOSS_DROP_HOLD` is pinned beside the other boss constants.
  Checked by making that edit: the new case fails, as does the 60-column depth
  sweep in `test/boss.test.mjs`, and both pass again once it is reverted.

## [1.0.0-alpha.0.11.1] - 2026-10-19

### Fixed

- The HUD banner row keeping the ends of the banner it drew over. `drawHUD`
  centres four banners on one row and writes them in priority order - asteroid
  field, warp, boss warning, NEW BEST - with nothing clearing the row between
  two writes, so a shorter banner over a longer one covered the longer one's
  middle and left its ends standing. The row then read as one banner's shoulders
  wrapped around another banner's text: a warning inside a section rendered
  `>> >> WARNING <<D <<`, where the stray `D` is the `D` of `FIELD`, a warning
  across a warp step rendered `>>>> WARNING << <<`, a warp step inside a section
  rendered `>>> WARP LEVEL 2 <<<`, and a new best inside a section rendered
  `>> A[ NEW BEST ]D <<`. The same four strings at 60x20, 80x24 and 128x45
  alike, so it was a draw-order defect rather than a narrow-grid one.

  Two comments in `drawHUD` already described the overlap and resolved it by
  draw order, which is the part that does not work: the warp banner's paragraph
  said the asteroid banner "gives up the row" for it, and the boss warning's
  said it "beats both the banners above" and went on to name the exact frame it
  is for. The case was anticipated; only the mechanism was wrong. Every banner
  now goes through one `drawBanner`, which blanks the centred field before it
  writes, so the row carries one banner rather than the union of two and the
  order is a priority rather than a hope. The span is `BANNER_FIELD`, 20
  characters, the width of the widest banner the row can hold: measured with
  `COMBO x8` and `BOSS 20/20` up together at the 60-column floor, which is the
  tightest the row ever is, the centred field leaves 10 cells of gap on the left
  and 8 on the right, and both only widen as the grid does.

  The frame is reachable from engine state rather than only from a rig. The gate
  in `updateBossEncounter` holds a warning off while a banner is up, but it
  gates raising one and not the three seconds it then runs, and
  `updateAsteroidField` runs before it held off only by a warp flash - so a
  section coming due inside a live warning opens under it. Stepped from
  `bossTimer = BOSS_INTERVAL - FRAME / 2` and
  `asteroidTimer = ASTEROID_INTERVAL - 1.5`, both builds reach a frame carrying
  a 1.50 s warning and a 15.00 s section together, and `test/boss.test.mjs`
  flies to that frame and reads the row rather than staging the two fields.
  Each pairing is read at three grids, and the warp step inside a section is
  pinned in `test/warp.test.mjs`, which is the banner it belongs to - and the
  commonest of the four, since a section runs `ASTEROID_TIME` and a step comes
  every `WARP_INTERVAL`, so about a quarter of all sections contain one.

- Two of the three pickups a destroyed boss leaves landing in one cell at 60
  columns. `BOSS_DROP_SPREAD` is 1.5 world units and the drawn gap between two
  drops is that distance through `gameToScreen`'s column term,
  `(x / tunnelRadius) * ((w - 6) / 2) * scale`, so it narrows with depth and
  with the grid's width together. Walked a unit at a time on the painted canvas,
  killing a boss at every depth from z=-5 out, 1.5 units held at 80 and 128
  columns at every depth a drop is drawn at and collapsed at 60 from z=-189: the
  three were placed at columns 29, 30 and 30 and the row rendered `+~` where it
  should have rendered `+ ! ~`, showing two pickups for a kill that paid three.
  The window is the first 786 ms of a 14.3-second approach and a hand reaches
  it - holding the trigger from the start of the WARNING, the twentieth hit
  lands at z=-189.7 tapped at 10 Hz under Rapid Fire and at z=-192.5 tapped at
  15 Hz. `dropBossPowerups`' own comment said "none is hidden behind another",
  unconditionally.

  The gap now comes from a new `bossDropSpread`, which takes the depth's scale
  and the grid's width and returns the wider of `BOSS_DROP_SPREAD` and the world
  distance worth one drawn column, `tunnelRadius / (colRange * scale)`. `floor`
  of two columns a full column apart cannot land on one cell at any width, so
  the three hold at every depth on every grid. Reading the projection to place
  something in the world is the one thing the engine does not otherwise do, and
  it is the honest way round here, because what the constant asks for is that
  the three are "drawn as three things" - which is a property of the screen. It
  is also the only one of the three available routes with no cost at the near
  end: widening the constant to 2 loses a drop on a kill inside z=-6, where 1.5
  keeps all three to z=-3, and spreading the drops in depth puts one past the
  ship on a close kill, where it is gone before it is drawn. The constant is now
  the floor rather than the gap, and it is still the figure used at every depth
  from 78 columns up and everywhere near the ship; a narrower grid widens it at
  its far end and nowhere else - 60 to 68 columns over the range a drop is drawn
  in, and 69 to 77 only past it - to 1.730 at z=-195 on the 60-column floor,
  which is the deepest a drop is drawn at there, and 1.975 at the 0.15 the scale
  itself floors out at, both well inside the 4.5 units `placeObstacle` uses and
  the 6.5 the ship can reach.

  Pinned by a depth sweep in `test/boss.test.mjs` at 60x20 as well as at 80x24
  and 128x45. The narrow grid is the entire reason the file's 90 passing checks
  did not catch this, and the step has to be a single unit because the crossing
  was one unit wide.

- The ship's own collision boxes sizing the drawn block longhand. `blockSize`'s
  docstring stated its scope as "read twice from two different places:
  `drawEntitiesFar` draws the block, and `contacts` decides what the pulse
  cannon met", closing "so there is one function now and both ends call it".
  There were four readers of that block. The ship's obstacle and mine boxes
  still wrote `max(1, floor(scale * 2.5))` out by hand against the same drawn
  block, in both builds, and none of the four was converted. They agreed, so
  nothing was wrong on screen; what was wrong is that the docstring told a later
  reader the formula lived in one place. Change the 2.5 and both builds would
  have drawn a block of the new size that the cannon tested correctly and the
  ship collided with on the old one, which is the same see-it-but-nothing-
  registers defect the function exists to rule out, in the other direction. All
  four now call `blockSize`, and the docstring names them.

  The suite pinned `blockSize` and the cannon's agreement with it and asserted
  nothing about the ship's box, so `test/boss.test.mjs` now walks the ship in
  past an obstacle at a known depth, 121 positions a twentieth of a unit apart,
  and requires a contact to register on exactly the frames where the ship's
  drawn sprite and the obstacle's drawn block share a column. It names no
  formula, which is the point: it compares the box against the painted block
  rather than against a second copy of the arithmetic.

- Three figures in `BOSS_SIZE_MULT`'s docstring describing something other than
  what is drawn. It closed with "At 3.5 the block is 8 cells across when the
  boss reaches the ship and 1 at the edge of sight, against a mine's 2 and 1. On
  the 24-row floor the play area is 19 rows, so a close boss is about two fifths
  of the height of it". The 8 and the 2 are what `blockSize` returns and not
  what `drawBlock` draws: that function takes `half = floor(size / 2)` and loops
  `-half` to `+half` inclusive, so a size of 8 paints 9 cells across and a size
  of 2 paints 3, and rendered at z=0 in both builds the boss block measures 9 by
  9 and the mine 3 by 3. The 24 is not the floor either - both builds declare
  `MIN_HEIGHT` as 20, and the 24 beside it is the fallback for an undefined
  `stdout.rows`. And two fifths is neither grid's share: the 9 rows of a 24-row
  grid's 19 play rows is 47.4%, and at the real 20-row floor the play area is 15
  rows and the block is clipped to 8 of them, which is 53.3% - over half, the
  opposite of the reassurance the sentence was making. Nothing was wrong on
  screen; a close boss at the floor is large but legible. The docstring now says
  which figure is which, names the floor and both play areas, and gives both
  shares, and `test/boss.test.mjs` reads the drawn extent and the row share off
  the canvas at both grids with the ship parked clear of the block.

- `BOSS_INTERVAL`'s comment counting two asteroid field sections where a run has
  flown one. It closed with "Three minutes puts the first encounter after two
  asteroid field sections and three warp steps". The warp figure is right and
  the section figure was double: `asteroidTimer` only accumulates while
  `asteroidTime` is zero and `openAsteroidField` resets it, so a section's own
  clock is an interval of flying too and openings fall at 150 and then at
  150 + 15 + 150 = 315 seconds, one before three minutes rather than two - and
  no reading of the cadence gives two, since even off `gameTime` 180 / 150 is
  1.2. Flown unseeded with the shield held up, the first warning lands at
  `gameTime` 182.03, which is the 180 plus the two seconds the warp gate holds
  it for, with exactly one section and three warp steps behind it and
  `warpLevel` at 4. The claim the figure was offered for survives either way,
  since one section and three warp steps is still a tunnel the player has been
  shown; only the count was wrong. Both figures are engine state and neither was
  pinned, so `test/boss.test.mjs` now flies a run to the first warning and
  counts them. The browser build's mirror of the comment states no such figure,
  so the correction does not cross to it.

## [1.0.0-alpha.0.11.0] - 2026-10-18

### Added

- Boss encounters. Every `BOSS_INTERVAL` seconds of flying a `>> WARNING <<`
  banner holds the HUD for `BOSS_WARNING_TIME`, and then a single large mine
  appears at the far edge of sight and closes on the ship under its own power,
  firing back as it comes. It takes `BOSS_HP` pulse hits, is worth `BOSS_SCORE`
  against the combo multiplier, and leaves `BOSS_DROPS` pickups behind - one of
  each kind. Reach the ship and it rams instead, for `BOSS_RAM_DAMAGE` and no
  reward at all. The figures are 180, 3, 20, 5000, 3 and 50, and both builds
  read them from one place, pinned in `test/parity.test.mjs` alongside the
  asteroid field's three: a build carrying a different one is a build playing a
  different game on the same leaderboard.

  The encounter is three states held in two fields. `boss` non-null is a fight
  under way; `bossWarning` above zero is the banner counting down to one; both
  clear is the gap between fights, and `bossTimer` is what measures it. So the
  timer only advances while the player is flying ordinary tunnel, which is what
  makes 180 an interval of flying rather than of the whole cycle - the same
  arrangement `asteroidTimer` has, for a sharper version of the same reason.
  Read the cadence off `gameTime` instead and every encounter would open on the
  frame a warp transition did: not a fraction of them but all of them, because
  180 is a whole multiple of `WARP_INTERVAL`'s 60. The asteroid field's 150
  shares only 30 with 60 and so collides on half its openings; a number that
  divides exactly collides on every one. Countable by listing the multiples of
  180 and asking how many divide by 60.

  The timer does not buy that back on the first encounter, and the entry would
  be overselling it if it did not say so. Nothing has reset the timer by then,
  so it reads the same 180 `gameTime` does and the first warning of a run is due
  on a warp frame every time. What the timer buys is every encounter after it:
  the clock restarts when a fight ends, some seconds past a multiple of 180, so
  the second warning is due at a figure that is not a multiple of 60 and neither
  are the ones behind it. The first collision is handled by the gate instead -
  a warning is held off while a warp flash is live or an asteroid field section
  is open, with the timer left where it is rather than reset, so the hold is at
  most `WARP_FLASH_TIME` or the rest of a section and never a cancellation. The
  section is the stronger of the two cases: its banner holds that row for the
  whole fifteen seconds and is drawn before the warning, so a warning raised
  inside one would not appear at all, and a boss nobody was warned about is the
  one outcome the warning exists to prevent.

  Five decisions in it are worth recording, because each had a plausible
  alternative.

  It closes at `BOSS_CLOSE_SPEED` rather than being carried in by the tunnel's
  advance, and that difference is the encounter. Everything else in the tunnel
  arrives at whatever speed the run has reached, so the player's only choice
  about a rock is where to be when it gets there; the boss sets its own pace, so
  the clock a fight runs on is the same at the first encounter and the tenth -
  200 units at 14 a second, a little over fourteen seconds. That prices the rest
  of it: 20 hits over that approach asks for one about every three quarters of a
  second, against `FIRE_INTERVAL`'s cadence of 0.36, so the cannon can do it at
  a little over half rate and the difficulty sits where it belongs, which is
  dodging what is being fired back. `test/boss.test.mjs` pins both figures and
  flies two runs at four times the speed of each other to show the approach does
  not shorten.

  It is placed on the tunnel's axis rather than drawn out of the band a mine is
  placed in. A mine is placed anywhere in the band because finding it is part of
  dodging it, while a boss is announced three seconds ahead and then has to be
  hit twenty times, so where it is should be the one thing the player does not
  have to work out. The axis is also the column the corridor is never narrower
  than, which matters more here than anywhere else: `drawBullets` measures 6.8%
  of the placement band's points that draw into the play area as landing in a
  column outside their own row's `tunnelSpan`, where a target is drawn but
  cannot be shot. One such frame costs a mine nothing - five hits to land and
  the mine is moving - while a boss parked out there would be twenty unlandable
  hits.

  Its shots are aimed at where the ship is on the frame each one leaves, and
  nothing is led. The velocity is the direction from the boss to the ship scaled
  to `BOSS_SHOT_SPEED`, so a shot is a statement about where the ship was and
  moving is what makes it a miss. The geometry does the difficulty curve on its
  own, which is why there is no range gate on the firing: a shot sent from the
  edge of sight is four seconds in the air and the ship has the whole of that to
  leave, while one sent from close in arrives in a third of a second and has to
  be read before it is fired. All three velocity components are carried rather
  than two and a fixed depth rate, because storing a flight time and dividing by
  it works at every range but one - a shot fired from almost on top of the ship
  has a flight shorter than a frame, and the lateral rates out of that division
  throw it off the grid in the single step it gets. Checking arrival before
  firing is what makes the degenerate case unreachable rather than merely
  unlikely.

  A shot outlives the boss that sent it. A volley sent a second before the last
  hit landed is still a volley to be flown around, and retiring it with its
  owner would make the killing shot a way of deleting it.

  The drop is one of each kind at fixed offsets rather than three draws from
  `POWERUP_KINDS`, so the reward is the same every time and the kill costs the
  RNG nothing. That second part is worth more than it looks: seeded flights are
  compared against each other, and a boss kill that drew three kinds and three
  placements would make every figure quoted off a seeded flight depend on
  whether the boss happened to die. As it stands the whole system - the
  placement, the aim, the drop - draws nothing, and the only route an encounter
  reaches the RNG by is the particle bursts its hits raise, which is the route
  every kill in the game already takes. `test/boss.test.mjs` counts the draws
  through a wrapped `RNG.next` to pin it. `BOSS_DROPS` being
  `POWERUP_KINDS.length` is pinned too, since one source drops all of them and a
  fourth kind added without a thought here would leave it undroppable by the
  only thing that drops the set.

  On screen the boss is the mine it is at `BOSS_SIZE_MULT` times the size depth
  gives it: `blockSize` returns 8 when it reaches the ship and 1 at the edge of
  sight, against a mine's 2 and 1, and `drawBlock` paints that as a block 9
  cells across and then 1, against a mine's 3 and 1 - the function loops
  `-floor(size / 2)` to `+floor(size / 2)` inclusive, so an even size draws one
  cell wider than it reads. It blinks on the mines' own clock and in magenta
  against their red, so it reads as the same family running hotter rather than
  as a new kind of thing to work out mid-encounter. Its shots are drawn off the
  2 an orb and a dropped powerup use rather than the block's 2.5, because what
  matters about one is where it is. The HUD carries `BOSS <n>/20` right-aligned
  on the banner row for the whole fight - twenty hits is too many to count by
  eye, and without the readout there is no way to tell a boss two shots from
  death from one that has barely been scratched. It cannot collide with the
  debug tracker that shares that side of the row, because a boss is never placed
  in a debug scenario and the tracker is only drawn in one.

### Changed

- The block an entity is drawn as is now sized by one function, `blockSize`,
  read by the renderer and by the pulse cannon's hit test in both builds.
  `drawEntitiesFar` and `contacts` each wrote `max(1, floor(scale * 2.5))` out
  separately before this and happened to agree, which was good enough for as
  long as every target was the same size at a given depth. The boss is the first
  one that is not: it carries a size multiplier, and a hit test reading the
  unmultiplied block would have taken only the middle of a target the player can
  plainly see - twenty hits to land and most of the block inert, which is the
  shape of defect `drawBullets` and `placeObstacle` have each already carried a
  correction for. `contacts` takes the multiplier as a trailing argument
  defaulting to 1, so nothing but the boss passes one and no existing hit test
  changes. `test/parity.test.mjs` compares the two builds' answers across the
  projection, with and without the multiplier, and `test/boss.test.mjs` walks
  the ship outward until a volley stops registering to show the outer rings of
  the boss's block are live.

### Fixed

- The sentence telling a future editor what to preserve in the harness
  exclusions paragraph, which named half of what the test matches.
  `docs/development.html` closed that paragraph by saying the published pair
  "is matched by the words *are left out* closing it, which is the one part of
  the paragraph a rewrite has to keep". The regex in `publishedExclusions`
  matches a run of `<code>name</code>` spans followed by those words, so it
  needs two things kept, not one: the closing words, and the probe names
  wrapped in `<code>` immediately before them. A rewrite that kept only what
  the page asked for failed - setting the pair in plain text, "overlay-anchor
  and glyph-tuning are left out", returns no match, so the suite stops on
  "docs/development.html states no ... sentence" rather than on the pair
  comparison. The closing clause now names both halves of the shape and says
  which failure dropping either one buys. Checked both ways against the page:
  publishing a different name fails on the pair comparison with both lists in
  the message, and removing the markup fails as a page stating no such
  sentence. The docstring in `test/probes.test.mjs` had it right already, and
  so did the 0.10.2 entry below; the published copy was the one that was wrong,
  and it is the copy whoever rewrites that paragraph reads. The same sentence
  opened "The pair named in this sentence" while the pair is named two
  sentences above it, and now points there instead.

## [1.0.0-alpha.0.10.2] - 2026-10-16

### Fixed

- The third party to the harness exclusions, which was named as pinned and was
  not. `HARNESS_EXCLUSIONS`' docstring closed by saying the assertion at the
  foot of the harness test keeps the published docs, the declared list and the
  walked set from drifting apart. It kept two of the three: the assertion
  compares the probes the walk actually left out against the declared list and
  reads nothing outside `test/`, and no test read `docs/development.html` at
  all. Publishing a different pair in the docs - "`overlay-anchor` and
  `frame-rate`" - left the suite at 684 pass, 0 fail, which is the drift the
  docstring said could not happen. The published pair is now read back out of
  the page and compared to the declared list beside the walked set, so a doc
  naming a different pair fails with both lists in the message. The sentence is
  matched by its closing words rather than by position, so the paragraph can be
  rewritten around it, and a rewrite that drops the shape fails as an unreadable
  sentence rather than passing on a pair nobody found.

- The percentage attached to the wrong population in six summaries of it.
  `drawBullets` measures 49702 of the 729638 lattice points that draw into the
  play area as having their column outside their own row's `tunnelSpan`, which
  is 6.8%, and states that denominator correctly in both builds and in the
  0.10.1 entry above. The six places that summarised it did not: `placeObstacle`
  and `SHIP_MARGIN` said "6.8% of the band's points", `tracerDrawn` in both
  builds said "6.8% of the run's own band", `placeObstacle` in the browser build
  said "6.8% of its points", and the asteroid suite's placement-band case said
  "6.8% of this band". The band walked as stated - x in -4.5..4.5 and y in
  0.5..4.5 by tenths, z by whole units to -200 - is 91 x 41 x 201 = 749931
  points, of which 49702 is 6.63%, so a reader rebuilding the figure off any of
  the six got a number that did not match the one `drawBullets` publishes. All
  six now carry the denominator `drawBullets` already had: the band's points
  that draw into the play area. Countable by multiplying the three walk extents,
  with no engine and no browser.

- What the placement-band assertions say when they fail. 0.10.1 renamed the
  asteroid suite's case off "corridor" because the word read as the drawn span
  rather than the world-space band, and the two assertion messages inside it
  were left printing "an obstacle at x ... left the corridor" for a break of
  `OWN_X`, `OWN_Y_LOW` or `OWN_Y_HIGH` - the one sentence a failure actually
  prints was the last place in the case still conflating the two. Both now name
  the placement band and the bound they broke.

## [1.0.0-alpha.0.10.1] - 2026-10-15

### Fixed

- The asteroid section's cadence figure. `ASTEROID_INTERVAL`'s comment and the
  0.10.0 entry below both said that reading the cadence off `gameTime` would put
  "a fifth" of sections on a warp frame. It is a half, and the fifth belongs to
  the other side of the pairing. Coincidences fall on multiples of
  `lcm(150, 60) = 300`, so of the openings at 150, 300, 450, 600 every second
  one lands on a warp: 10 of 20 sections over the first 3000 seconds, and 10 of
  the 50 warps in that stretch. Half the sections, a fifth of the warps.
  Countable by listing multiples of 150 and asking how many divide by 60, with
  no engine and no browser. The decision the figure is offered for is unchanged
  and in fact better supported, a half being the worse collision rate.
  `index.html` stopped at "150 and 60 share 30" and stated no fraction, so the
  browser build needed no edit.

- The claim that every target sits inside the drawn span. `drawBullets` has long
  reasoned that a shot whose column has left the corridor is in a column no
  target can occupy, on the grounds that targets spawn within four and a half
  units of the axis while the walls stand at eight. That is true in world space
  and does not survive the projection: `drawEntitiesFar` takes an obstacle's
  column off the depth scale while `tunnelSpan` narrows by row, so an obstacle
  high or low in the band at a far depth lands in a column outside its own
  row's span. Walked as a lattice with no RNG - x in -4.5..4.5 and y in
  0.5..4.5 by tenths, z by whole units to -200, on an 80x24 grid - 49702 of the
  729638 points that draw into the play area have their column outside
  `tunnelSpan`, which is 6.8%, and the furthest are 3 columns out. The corner of
  the spawn band is itself one of them: x -4.5, y 0.5, z -151 draws at column 32
  of row 6, where the span is 32 to 48.

  0.10.0 added three fresh restatements of that premise, at `SHIP_MARGIN`, at
  `placeObstacle` and in the asteroid suite, each identifying the run's own
  world-space band with a claim about the drawn span. All three now say what the
  band actually is - the span `placeObstacle` draws an x and a y out of - and the
  drawn-span claim is dropped. The same correction is made where it originated,
  in `drawBullets` in both builds, with the lattice recorded as the method, and
  in the two places that restated it by deference, `tracerDrawn` and the
  section-opens-the-corridor case.

  The behaviour this exposes is pre-existing and unchanged: such a rock is drawn,
  because `drawEntitiesFar` runs after `drawTunnel` and paints over the margin,
  and the pulse cannon registers nothing against it, because `tracerDrawn` falls
  through to `tracerLit` with the tunnel up. A rock the player can see and aim at
  cannot be shot. Whether the clip should admit a target drawn outside the span
  is a gameplay change with the pulse cannon hit rates riding on it, and is left
  for a decision of its own rather than taken here.

- `the run's own field stays in the corridor` is now `the run's own field stays
  in the band it is placed in`. What it asserts is the world-space band, and the
  old name read as though it pinned the drawn span.

- The warp banner's comment in `src/render.ts` sat on the asteroid banner's
  code. `drawHUD` opened the "Warp banner." paragraph and followed it with the
  "Asteroid field banner." paragraph and then the `asteroidTime` block, leaving
  the `warpFlash` block it describes further down with nothing above it, so the
  precedence note read as though it were about the asteroid code. `index.html`
  already had the two in the other order, which is the order every other comment
  here is written in. The paragraph is moved down onto its own block; no code
  moved and no test changed.

### Changed

- The probes left out of the harness run are declared rather than inferred.
  `callsHarness` decides the exclusion by reading each probe's source, which is
  what lets a probe that starts calling the harness be covered with no line
  added - and also what lets one quietly stop. Its docstring named
  `overlay-anchor` as "the one this excludes" while `glyph-tuning`, added in
  0.9.x, imports `loadBrowserEngine` from `test/helpers.mjs` and no engagement,
  making it a second exclusion the comment denied and no assertion recorded.
  `docs/development.html` already stated the pair, so the published docs and the
  test enforcing it disagreed.

  The pair is now `HARNESS_EXCLUSIONS`, with the reason each is out, and the
  closing assertion compares the probes actually left out against that list with
  `deepEqual` instead of asserting `overlay-anchor` alone. It fails in both
  directions: a third exclusion has to be declared before the suite accepts it,
  and a probe whose harness calls stop being reached fails rather than dropping
  out of the run unnoticed. Both directions were checked by perturbation -
  undeclaring `glyph-tuning`, and giving it an engagement import - and both
  failed with the list named in the message. Nothing failed before either
  change, which was the point: the missing check was the one that would have
  fired if `glyph-tuning` later picked up an engagement import and started
  buying a full font-size walk on every suite run.

## [1.0.0-alpha.0.10.0] - 2026-10-14

### Added

- Asteroid field sections. Every `ASTEROID_INTERVAL` seconds of tunnel the walls
  come down for `ASTEROID_TIME` and `ASTEROID_COUNT` rocks arrive across the
  whole band the ship can reach, then the tunnel returns and the section's rocks
  go with it. The three figures are 150, 15 and 70, and both builds read them
  from one place, pinned in `test/parity.test.mjs`: a build carrying a different
  one is a build playing a different game on the same leaderboard.

  The whole section hangs off one state field, `asteroidTime`, and five things
  read it. `drawTunnel` returns before drawing anything. `tracerDrawn` opens the
  corridor a tracer is clipped to. `placeObstacle` puts a rock in the wide band
  rather than the corridor. `closeAsteroidField` retires the section's rocks.
  And the HUD carries a `>> ASTEROID FIELD <<` banner for the whole of it,
  rather than for a flash, because the walls being gone is a state the player is
  in and not an event they might have missed.

  The cadence is counted on `asteroidTimer`, a timer of its own, rather than off
  `gameTime` the way `updateWarpLevel` reads its interval. Read off `gameTime`
  and every opening would land on a multiple of 150, which is a multiple of
  `WARP_INTERVAL` whenever the two share a factor - and 150 and 60 share 30, so
  half of all sections would open on the frame a warp transition did, which is a
  fifth of the warps. Coincidences fall on multiples of `lcm(150, 60) = 300`, so
  every second opening lands on a warp: 10 of 20 sections over the first 3000
  seconds, and 10 of the 50 warps in that stretch. The
  timer accumulates the `dt` the run was actually stepped and holds still while
  a section is open, so the cadence is 150 seconds of tunnel between sections
  however the frames fall, and a clock jump cannot open one the run has not
  flown to. A section is also held off outright while a warp flash is live, with
  the timer left where it is rather than reset, so the hold is at most
  `WARP_FLASH_TIME` long and never a cancellation.

  Four decisions in it are worth recording, because each had a plausible
  alternative.

  The walls are absent rather than different. `drawTunnel` returns at the top
  instead of drawing something thinner, and that is what keeps
  `test/warp.test.mjs` meaning what it says: the ramp assertions walk outward
  from `tunnelSpan`'s own columns collecting whatever glyph they find, so a
  section that drew a reduced wall, or the ring ends without the walls under
  them, would put a fifth glyph on those columns - and the four-glyph set every
  figure in the glyph tuning is counted over would stop being what the walls are
  drawn from. The new suite asserts the wall columns come back empty during a
  section and carry exactly what they carried before once it closes.

  The corridor clip opens with the section. `tracerLit` is unchanged and still
  the geometry; the new `tracerDrawn` reads it through the state, and while a
  section is open it admits the whole grid instead. The clip exists because a
  shot whose column has left the span is in a column no target can occupy at
  that depth, and a section removes the premise rather than the reasoning: there
  are no walls to cross, and its rocks are placed out past the old wall line, so
  a shot into that column is a shot the player is owed. The grid bound is what
  the span used to supply - without it a shot drifting off the screen would go
  on registering against a block the renderer had clipped to the edge.
  `drawBullets` and the pulse cannon's hit test both read the one function, so
  they cannot come to state different corridors.

  The ship's clamp holds through a section, where there are no walls to be
  clamped by. The playable band is then the same band in both halves of a run,
  which is what lets `ghostRecord` and `readGhost` stay exactly as they are: a
  recorded path is a pair of coordinates with no note of what the tunnel was
  doing at the time, so a section that widened the band would make a ghost from
  one run unreachable in the next. `SHIP_MARGIN` is the clamp's own 1.5, now
  named, because a section measures its placement band off the same figure -
  every rock in one is a rock the ship could have reached.

  The section's rocks are retired the moment it closes, including the ones still
  on screen, and the pop that costs is the price of one rule rather than three.
  A rock can be sitting outside the corridor when the walls return, so leaving
  it would draw an asteroid inside a wall; it can be outside the span
  `tracerDrawn` clips to, so leaving it would need the corridor held open past
  the section it belongs to; and it would be recycled into the wide band for the
  rest of the run, which is the band the section exists to be the exception to.
  One flag switches the walls, the clip and the spawn band together.

  Two things a section deliberately does not touch. `updateObstacleScaling` now
  takes its ten percent off the run's own obstacles rather than off
  `obstacles.length`, which is the same figure in every run that never opens a
  section: a minute boundary falling inside one would otherwise take a tenth of
  the inflated population and keep it, since the section's rocks go when it
  closes but obstacles grown off the back of them are ordinary ones and stay, so
  one unlucky boundary would step the difficulty curve by about seven rather
  than by one. And no debug scenario opens a section at all - each is a fixed
  field laid out to be counted, and taking the walls away for fifteen seconds of
  it changes what is being counted.

  The rock count is not on the detail ladder, which is the one place this
  departs from how that ladder has been used so far. A section's rocks are a
  population drawn every frame for fifteen seconds, which is exactly the steady
  cost `DETAIL_TIERS` exists to hold down - but every figure on that ladder is
  presentation that carries no rule, no hit test and no score, and a rock
  carries all three: it damages the ship, it can be shot, and surviving the
  section is worth distance. Thinning it on a slow device would make the section
  easier there, and the leaderboard is persisted and compared across devices. So
  the load goes the other way: a section raises the per-frame cost, the ladder
  measures the frames and pays for it out of stars and debris, and every device
  flies the same seventy rocks.

  `test/asteroid-field.test.mjs` is 44 cases over both builds, in five groups -
  the clock, the rocks, the walls, the corridor and the banner - and three of
  them were written against behaviour that turned out to differ slightly from
  what was expected, which is why they are worth having: the frame that closes a
  section spends its `dt` on the section rather than crediting the next
  interval, a debug scenario leaves the timer untouched rather than clearing it,
  and the banner sits on `gameTop`, where `tunnelSpan` gives only three columns
  either side of centre, so the wall walk starts a row below it the way
  `wallCells` in `test/warp.test.mjs` already does.

- A probe for the figures the browser build's glyph centring quotes about
  itself: `npm run probe -- glyph-tuning`. It takes no flags - there is no grid,
  build, placement walk or pass in it - and it is the first probe in the rig
  that flies nothing and measures nothing.

  Six sets of numbers sat in the comments around `glyphInset` and `tuneText`,
  and every one of them had been read in chromium against a scratch copy of the
  page and written down, so nothing in the repository could rebuild any of them.
  The probe splits them, because they are not the same kind of figure. The
  arithmetic half needs one measured input - that Courier New advances at
  `1229/2048` em, a property of the font file rather than of any browser - and
  everything after that is a ceiling, a subtraction and a halving. The probe
  prints it from that metric and from the page's own `glyphInset`, loaded
  through the same module the tests load the engine through, rather than from a
  transcription.

  What it rebuilds, each of which it reproduces exactly: the per-size advance
  and cell table, the cells running 10, 10, 9, 8, 8, 7, 7, 6, 5, 5, 4 over the
  eleven sizes `fitGrid` walks; the inset range, 0.099px at font 13 to 0.500px
  at font 10, zero at none of them; the flat-0.6 near miss, which parts from the
  font's own metric at exactly font 15 and font 10, the two sizes where
  `0.6 * size` is a whole number and where under the real metric the slack is
  widest; the cycle of five, and the half-thousandth of drift per step that
  keeps it from being an exact repeat; the slack groups the junction reading is
  organised by, which come back as the same five the comment names; and the
  glyph-and-size pair arithmetic - 44 pairs over eleven sizes, 28 over the seven
  distinct cells the removed figure was counted against, 16 merged rather than
  covered, with the 5px cell at fonts 8 and 7 off advances of 4.801px and
  4.201px. It also walks viewports through the page's own `fitGrid` to confirm
  all eleven sizes are reachable, rather than assuming the range is the answer.

  Two things fell out of writing it. The overhang past the cell, recorded as
  eleven unexplained rasterizer numbers, is arithmetic resting on a single
  premise - that the ink box ends at `round(advance) + 1` - and that premise
  reproduces both published ends, 0.299px and 1.200px, exactly. It is fitted to
  the published range rather than read, and the probe says so where it prints
  it: what corroborates it is that the `+ 1` is separately recorded beside
  `glyphInset`, as three of the four wall glyphs reaching a whole pixel left of
  their origin, and what would settle it is reading `actualBoundingBoxRight` at
  the eleven sizes. And two sentences beside `tuneText` that look as though they
  disagree do not: the inset "runs 0.099px to 0.500px" and "can never reach half
  a pixel" are both true, because the widest is 0.49951171875 and 0.500 is that
  figure to three places. Both are now said in the comment as well as in the
  probe.

  Four figures are left unrebuildable, and that is the decision the
  `## Measurement` item asked for rather than an omission: the
  hinted-against-precise comparison over 96 pixel columns, the junction levels,
  the left bearing at the two narrowest-slack sizes, and the ink widths of the
  four wall glyphs. No browser probe lives in this repository. Every probe in
  the rig runs in node, so a chromium probe would split it into probes that run
  anywhere and probes that need a browser downloaded first, and what each of
  those readings bought was a one-off verification of a tuning decision since
  taken and recorded - two of them recorded as limits left in place on purpose -
  which nothing re-reads. So they are quoted with their method instead: the
  probe lists each one with the instrument that took it and what it concluded. A
  figure nothing can rebuild and nothing depends on is a note; one something
  depended on would be a reason to reopen this. The pad release reading from
  `1.0.0-alpha.0.8.1`, measured against a patched copy of `index.html`, is
  listed with them for the same reason.

### Changed

- The comments in `index.html` that pointed at the `## Measurement` item in
  `TODO.md` for their method now point at the probe, since that item is complete
  and archived and a comment pointing at an archived item is a dead pointer.
  Three places moved, and each says which half it is in: the inset range and the
  pair arithmetic are rebuilt, the left bearing level and the ink widths are
  not, and the overhang is reproduced off a premise. The claim that the overhang
  and the left bearing both "need a rasterizer, so they are not rebuildable from
  this repository" was true when written and is now true of one of them.

- The probe rig's own header names the two probes that load the browser alone
  rather than the one, and says why `glyph-tuning` is still reading a real
  engine despite flying nothing: arithmetic restated from a copy drifts from the
  page exactly as a staged flight drifts from the game.

## [1.0.0-alpha.0.9.5] - 2026-10-13

### Fixed

- The dark half of the band coverage reading was published as five figures for a
  ramp with four bands. `1.0.0-alpha.0.9.4` gave light as "the four bands cover
  14%, 29%, 75% and 86% of their cells" and then dark as "14%, 30%, 77%, 86% and
  88%", while `drawTunnel` cuts the play area at `t` of 0.2, 0.5 and 0.8 and
  draws the four bands those make in four glyphs. So the fifth dark figure
  belonged to nothing either sentence named, and the conclusion it was offered
  for - that the coverage is a property of the glyph and the font rather than of
  the scheme - rested on a comparison between two lists of different lengths. A
  reader could not tell which dark figure paired with light's 29%, nor what the
  extra one had measured.

  The entry now gives dark as 14%, 30%, 77% and 86%, and the item text in
  `TODO.md` that the figures came from is corrected to the same four. Those are
  the four the reading supports: against light's they are out by 0, 1, 2 and 0
  points, which is the closest pairing any four of the five admit, and both
  lists climb. The 88% is dropped rather than explained, and deliberately
  without a guess at which sample it was - re-reading it needs chromium, which
  this project has so far declined, and nothing in the repository can rebuild
  the percentages, so what it measured is not recoverable from here. What the
  figures were quoted to establish is unaffected: it turns on coverage spanning
  a factor of 8.2 against the inks' 1.33, which the four give.

- An assertion in the new band map could not fail. `each depth band of the
  tunnel is drawn in its own shade glyph` closed on
  `assert.equal(byBand.size, WALL_RAMP.length, ...)`, under a message naming "a
  band the figures count was not reached at 80x24", and by the time that line
  was evaluated the state it describes had already been rejected twice over.
  `bandOf` returns only 0 through 3, so `byBand` can hold no fifth key however
  the renderer is changed, and the `WALL_RAMP.forEach` directly above it
  requires each of those four bands to come back as exactly one glyph - which an
  absent band fails first, comparing `[]` against `[glyph]`. There was no input
  that reached the equality with anything but 4.

  The check is now read before the per-band assertions instead of after them,
  which is the only position it can fail from, and it compares the band keys it
  collected against `WALL_RAMP`'s indices rather than counting them. Ordering it
  first also puts the right name on the failure: an unreached band is now
  reported as a band that was not reached, where the per-band assertion reports
  it as a glyph that came back empty. Confirmed by making a band unreachable -
  moving the test file's own third boundary to 0.999, which no row at 80x24
  crosses - whereupon the new assertion fails in both builds with "the ramp's
  bands came back as [0,1,2] rather than all four" and the per-band message does
  not appear. A fifth band cut inside an existing one is still the per-band
  loop's to catch, where the band holding it comes back carrying two glyphs, and
  the comment says so rather than leaving the stronger reading available.

## [1.0.0-alpha.0.9.4] - 2026-10-12

### Fixed

- The ink separation floor sat a unit below the palette it fenced.
  `1.0.0-alpha.0.9.3` wrote `MIN_INK_SEPARATION` as 48 and described what 49
  does: "a floor at 48 is the smallest number that says the current palette is
  acceptable and the next one may not be tighter". The tightest pair the game
  draws is 49 - `BRIGHT_WHITE` against `DARK_BLUE` in light, which the same test
  pins by name beside dark's 75 - so a re-inking that brought any drawn pair to
  exactly 48 passed a guard whose own sentence said it may not. "Smallest"
  pointed the wrong way as well: the numbers that admit this palette run upward
  from nothing, and 49 is the largest of them rather than 48 being the smallest.

  The constant is now 49, which is the figure that makes the sentence true and
  the one the palette clears exactly: light 49, dark 75, and `NEON_MAGENTA`'s
  margins of 56 from `MAGENTA` and 55 from `BRIGHT_MAGENTA`. Every drawn ink
  also clears it against its paper by a wide margin - the quietest is `GRAY` at
  304 in light and `DARK_BLUE` at 95 in dark - so the floor binds on pairs
  rather than on the paper check beside it. `no two inks the game draws sit
  closer than MIN_INK_SEPARATION` stays green in both schemes, and one unit
  tighter now fails where before it passed.

  Two quoted figures move with the constant. The `LIGHT_INK` comment in
  `index.html` read "two steps at the 48 the separation floor asks for need 96"
  and called the result "one unit short of comfortable"; at 49 the two steps
  need 98 and the shortfall is three. The conclusion is unchanged, because
  `MAGENTA` and `BRIGHT_MAGENTA` are 95 apart either way, so no rung at the
  neighbours' own hue clears the floor on both sides at any value and `#520053`
  still buys its margin from hue. The `1.0.0-alpha.0.9.3` entry is corrected in
  place in both of the places it carried the old arithmetic.

- The site's provenance walk read one `:root` block per scheme, and claimed to
  read the stylesheet. `rootBlock` in `test/docs-site.test.mjs` resolved a
  scheme with `find`, so `docs: every site colour says whether it is the game's
  or the site's own` asserted the hex-valued properties of that single block
  against `PROVENANCE`. The sheet already carries three `:root` blocks, and
  appending a fourth defeated the walk: `:root { --edge: #ff0000; }` at the end
  of `docs/assets/style.css` left the whole suite green with a drawn colour
  re-inked to a value that is neither its recorded `BRIGHT_BLUE` nor any named
  colour at all, because the dark branch matches on a block having no at-rule
  and `find` had already returned the first such block.

  `rootBlocks` collects every block a scheme resolves and `rootBlock` merges
  them in cascade order, later blocks winning, so a scheme split in two reads
  here as it reads in a browser and a caller asking for one property gets the
  value that is painted. The completeness check runs over the union.

  The blocks neither scheme collects are now checked too, which is what makes
  the walk a statement about the stylesheet rather than about the parts of it
  the predicates happen to match. One block is in that position: the `:root`
  inside the width media query, which states the narrow layout's `--bar` and no
  colour. A width is orthogonal to a colour scheme, so it belongs to neither
  palette, and the exclusion is only honest while it carries no colour - put a
  hex colour there and the test fails naming the property. All three cases fail
  now: a drawn colour redeclared later, a new colour appended, and a colour
  moved into the width query's block. What counts as a colour is a hex literal
  in either form: six digits is the sheet's own convention and the provenance
  walk asserts it for every property in the table, but the blocks no scheme
  collects have nothing asserting it, so `--edge: #f00` dropped into the width
  query read as a length until the predicate was widened to both.

- Two places said nothing had fed a short fragment after a stall, and one had.
  The new case in `test/performance-mode.test.mjs` opened "nothing in this file
  fed a short fragment after a stall - the one case the test above tries is
  0.7s, which the band discards", and the `1.0.0-alpha.0.9.3` entry repeated it
  as the reason the hole was invisible. The test above feeds one: the band edge
  of `the partial frame on the way back from a stall is not a sample either`
  runs one stall and then 649.35ms, a thousandth under the 650ms floor, and
  asserts `frameSeen === 1` - a short fragment after a stall, fed and pinned as
  counted.

  What was missing was the step after the sample rather than the sample. No case
  carried a counted fragment on into a closed window, so nothing said what one
  costs the ladder, and that cost is the figure the 283ms boundary turns on.
  Both places now say that. The two cases the release added are the right ones
  and are unchanged.

### Added

- Which shade glyph each depth band of the tunnel is drawn in, in
  `test/warp.test.mjs` and for both builds. `drawTunnel` picks a glyph and a
  colour together, four bands deep - `░` at the far wall, then `▒`, `▓`
  and `█` at the mouth - and only the colour half was pinned. `the walls are
  drawn from the four glyphs every wall figure counts` sorts the distinct glyphs
  standing on the wall columns against a sorted `WALL_RAMP` and then counts each
  as present, so exchanging the first and fourth rows of that table left the
  distinct set unchanged, every count non-zero, every wall colour still shifting
  on a warp, and `the light warp ramp climbs the way dark's does` still passing,
  because that test walks inks. The whole suite passed with the tunnel inside
  out, in both builds.

  `each depth band of the tunnel is drawn in its own shade glyph` keys the
  collected glyphs by the band the row falls in rather than flattening them, and
  asserts each band is drawn in its own glyph alone - which is also what rejects
  a fifth band cut inside an existing one, or a glyph drawn again at a new depth,
  since a band coming back as two glyphs is not one glyph alone. `the shade ramp
  climbs far to near and never doubles back` reads the rows in draw order,
  compresses each run of one glyph to a step, and requires the four steps to
  arrive in `WALL_RAMP`'s order. It is the weaker of the two and deliberately so:
  the map cannot pass while it fails, and what it adds is which of the two to
  believe. The map keys by `BAND_BOUNDS`, the test file's own copy of the `t`
  values `drawTunnel` cuts at, so a stale copy fails it with the renderer
  untouched; the step walk consults no copy of anything and stays green on that
  failure. The band's glyph is `WALL_RAMP` at that band's index rather than a
  second copy of the table, so the set assertion and the positions cannot drift
  apart. Both new tests fail on the inside-out tunnel in both builds while the
  set test passes.

  What makes the ordering worth an assertion is that the glyph carries most of
  the effect. Read off the canvas a cell at a time in chromium under an emulated
  light scheme, with a warp held open, the four bands cover 14%, 29%, 75% and
  86% of their cells: the inks span 507 to 676 of channel distance from the
  paper, a factor of 1.33, while the cells as painted span 71 to 581, a factor
  of 8.2. Coverage carries the ramp and the ink trims it, and it was the
  coverage that was unordered. Dark mode measures 14%, 30%, 77% and 86%, which
  pairs one for one with light's four and sits within two points of each, so the
  figure is the glyph and the font rather than the scheme. Those percentages
  are recorded rather than asserted - they are a property of one browser's font
  and the cell size, and nothing in the repository can rebuild them.

  This entry first published the dark reading as five figures - "14%, 30%, 77%,
  86% and 88%" - against a ramp `drawTunnel` bands four deep and draws in four
  glyphs, so the fifth belonged to nothing either sentence named, and the
  comparison it was offered for ran between lists of different lengths with no
  way for a reader to tell which dark figure paired with light's 29%. It is
  corrected in place by `1.0.0-alpha.0.9.5` to the four that pair with light's
  four in order. The 88% is dropped rather than explained: what it measured is
  not recoverable from here, since re-reading it needs chromium, which this
  project has so far declined, and nothing in the repository can rebuild it.
  Dropping the last of the five is what the other four support - against light's
  14%, 29%, 75% and 86% they are out by 0, 1, 2 and 0 points, the closest
  pairing any of the five admits - and it is not a claim about which sample the
  88% was.

## [1.0.0-alpha.0.9.3] - 2026-10-11

### Fixed

- The post-stall discard was handing the ordinary case back the tier it was
  written to protect. `1.0.0-alpha.0.9.2` bounded the discard to a band on the
  discarded sample, at 0.65 of the whole-window cut-off, so that a loop
  alternating across the cut-off stopped losing every short frame. It did stop
  losing them, and it also counted a short return: one sample carries a window
  of thirty on its own as soon as it passes about 283ms, because twenty-nine
  frames at the target are 966.7ms against the 1250ms a 41.7ms mean needs. Fed
  three frames at the cut-off, one fragment, then thirty at the target, a
  fragment of 0.283s left the ladder where it was and one of 0.290s through
  0.640s cost a tier, in both builds - which is the outcome the discard exists
  to prevent, and before the band no fragment length could produce it.

  The premise was wrong as well as the behaviour. The band was cut from three
  fragments measured at 650ms, 750ms and 850ms and read 650ms as their floor,
  two sentences after the same comment said the return "lands anywhere in the
  interval" - and a return landing anywhere in a 1.000s interval puts a bit over
  a third of all returns under the shortest of the three.

  A single threshold cannot do both jobs, so the discard is now two tests rather
  than one. `frameStalled` becomes `frameStalls`, a count of how many samples in
  a row have just been thrown out as a stopped loop, and a run of two or more is
  read as a tab that was behind: a throttled loop delivers a run of withheld
  intervals, so the sample after a run is a fragment whatever its length. One
  long frame on its own is as likely to be the slow half of an alternating loop,
  and there the band decides alone, exactly as it did. Every assertion the band
  earned stays green, including the three patterns in `a loop stalling on every
  other frame is a slow device, not an unmeasurable one`.

  What the pair of tests leaves is narrower and is named in both builds rather
  than left to be found: one stall followed by a fragment between about 290ms
  and the band floor is still counted and still costs one tier, which the next
  healthy window hands back. That shape is a tab switch of a second or two,
  where a spell behind another window delivers the run of stalls the count
  reads. Two cases cover it in `test/performance-mode.test.mjs` - the fragment
  walked across the whole stretch after a run of stalls, and the 283ms boundary
  either side with the window that gives the tier back. This entry first
  published the reason the hole was invisible as "nothing in the suite fed a
  short fragment after a stall before", which the file contradicts: the band
  edge of `the partial frame on the way back from a stall is not a sample
  either` feeds one stall and then 649.35ms, a thousandth under the floor, and
  pins it counted. What no case did was carry a counted fragment on into a
  closed window, so the tier one costs went unmeasured - and that cost is the
  figure the 283ms boundary turns on.

- `NEON_MAGENTA` was the one drawn index the light re-inking left behind. The
  release took the six chromatic bright indices below their base ones and left
  the named neons where they were, and one neon is drawn: `WARP_WALLS` carries
  the tunnel's `BLUE` band across to `NEON_MAGENTA` for a warp, between
  `MAGENTA` at the far wall and `BRIGHT_MAGENTA` one band in. `BRIGHT_MAGENTA`
  moved and `NEON_MAGENTA` did not, so the light warp ramp read 507, 393, 602,
  602 and 676 in channel distance from the paper against dark's 340, 510, 595,
  595 and 765: the rung one step in from the far wall was 114 quieter than the
  far wall itself and 209 quieter than the rung ahead of it, where dark climbs
  the whole way.

  The light value of a drawn neon is now a rung of that ramp, and the comment
  says so. `201` becomes `#520053`, which reads 563 and makes the light ramp
  climb as dark's does. The arithmetic behind the choice is recorded with it,
  because it is three units short of comfortable: `MAGENTA` and
  `BRIGHT_MAGENTA` are 95 apart in light against 255 in dark, while two steps at
  the 49 the separation floor below asks for need 98, so no value at the
  neighbours' own hue can clear the floor on both sides. `#520053` buys the
  margin from hue instead - pure magenta with no green in it, which is what
  `#ff00ff` is in dark - reading 56 from `MAGENTA` and 55 from
  `BRIGHT_MAGENTA`. On paper it is
  12.66:1 between their 10.02:1 and 14.54:1, so contrast orders the ramp the
  same way channel distance does.

  The comment above the neons claimed each was set "to the same value as the
  base colour it echoes", which was never true of any of the five. It now says
  which one is drawn and what its value is for, and says that the other four are
  drawn nowhere in either build - nothing references `C.NEON_CYAN`,
  `C.NEON_GREEN`, `C.NEON_RED` or `C.ORANGE` - so each is left as the tint one
  step off its base that all five used to be. What a light value for one of
  those should be is a question for whatever first draws it.

- One contrast figure was a heading weight in one file and a strong-text weight
  in two others. `#00343a` at 12.10:1 is why the site stopped quoting
  `LIGHT_INK[14]`, and `docs/assets/style.css` called it "a heading weight
  rather than a rule weight" while `DESIGN_LANGUAGE.md` and this file both
  called it "a strong-text weight". The design file's own light table puts
  headings at 7.52:1 and strong text at 16.98:1, so 12.10:1 matches neither row
  and sits between them, and a reader checking either sentence against the table
  found the other contradicting it. All three now say it measured rather than
  labelled: the index is 12.10:1 against the 4.88:1 of the rule it replaced,
  which is two and a half times the weight the prose was ruled at and heavier
  than the 7.85:1 the body text is set in. The entry for `1.0.0-alpha.0.9.2` is
  corrected in place, since it is one of the three places that disagreed.

### Added

- A separation floor over every ink the game draws with, in
  `test/browser-shell.test.mjs`. `light mode keeps a bright ink louder than its
  base` compares an ink with its paper, once per pair, so nothing compared two
  inks with each other - and the re-inking closed five of light mode's six
  tightest pairs to between a half and a third of what they had been: 127 to 52,
  175 to 53, 114 to 56, 215 to 56, 152 to 58. Every one still reads and all of
  them were checked in chromium; the defect was that the next re-inking could
  close one of those margins to nothing and the suite would pass.

  `MIN_INK_SEPARATION` is 49, which admits the current palette exactly rather
  than buying margin back, and the pair that sets the floor is the reason:
  `BRIGHT_WHITE` against `DARK_BLUE` at 49, which the barrel roll puts on screen
  together when the white hull crosses a row of `DARK_BLUE` floor dots. Neither
  ink has been moved by any release, so 49 is not a margin some change spent -
  it is what this palette has always been at its tightest, on a screen that
  reads. Dark's tightest drawn pair is 75, and both figures are named rather
  than only bounded. This entry first published the floor as 48, which admitted
  a palette a unit tighter than the one it was written for; it is corrected in
  place by `1.0.0-alpha.0.9.4`, which also records why 49 is the figure.

  The set of drawn indices is derived from the page's own `C.` references rather
  than listed, so a colour a later drawing site reaches for joins the walk
  without the test being touched. Six of the twenty-four named colours go unused
  today, and they are exactly the ones the derivation leaves out. Line comments
  are stripped before the scan, which is not tidiness: the comment above the
  neons names the four nothing draws in order to say that nothing draws them, so
  a scan over the raw page reads all four as drawn.

- The warp ramp's ordering, walked in both schemes. It is the one ordering a
  base-and-bright pair cannot reach, and the reason `NEON_MAGENTA` went
  unchecked - the second rung is in no pair. `the light warp ramp climbs the way
  dark's does` reads the five rungs through `warpWallColor` and asserts each is
  louder than the one behind it, with the equal step allowed because two rungs
  are literally the same colour. The plain wall ramp is deliberately not walked:
  dark runs 95, 170, 425, 340, 595, because the depth bands are also doing hue.

- The provenance of every colour the documentation site declares, against the
  game's own palette rather than against a table of hex values. The release
  decided two things that pull against each other and asserted neither: light
  `--link` and `--rule` stop tracking the game, because the index they quoted
  would rule ten pages of prose in near-black, while `--ship-hull` and
  `--ship-wing` keep tracking it, because that drawing is a picture of the
  game's ship. `test/docs-site.test.mjs` reads the stylesheet through
  `styleSheet` and pinned a great deal of geometry with no colour assertion at
  all, so a later reader meeting `DESIGN_LANGUAGE.md`'s opening claim - "Nothing
  here was invented for the site" - could re-sync the two properties in one edit
  and the suite would pass.

  Both `:root` blocks are now walked against `loadBrowserEngine`'s `ANSI256` and
  `LIGHT_INK`: each colour either equals the named index it is quoted from, or
  is listed as one the site chose for itself and has to equal no named colour at
  all. Nothing in those two blocks escapes the table. This entry first published
  that as "a colour added to the stylesheet cannot carry an unrecorded
  provenance", which was the broader claim and was not what the walk checked -
  it resolved one block per scheme, so a colour in a later block escaped it.
  `1.0.0-alpha.0.9.4` widens the walk to every block and the broader sentence
  holds from there.

## [1.0.0-alpha.0.9.2] - 2026-10-10

### Fixed

- Every chromatic base-and-bright pair read backwards in light mode, so the
  thing a screen was marking as live was drawn fainter than the things beside
  it. A pair marks the live thing by putting it in the bright index and its
  neighbours in the base one, which works only while the bright one is the
  louder of the two against the paper it sits on. Measured off the page's own
  `themePalette('light')` and `THEME_BG` as each ink's channel distance from its
  own paper, all six chromatic pairs inverted: `CYAN`/`BRIGHT_CYAN` went from
  340/595 in dark to 547/484 in light, and `MAGENTA`/`BRIGHT_MAGENTA` from
  340/595 to 507/380. Only `WHITE` and `GRAY` against `BRIGHT_WHITE` still held,
  which are the two the `LIGHT_INK` comment says it inverts on purpose.

  The chromatic indices had been taken down to read against paper, which the
  suite already pinned, but each bright one was taken down less than its base -
  so the light palette kept the dark palette's lightness ordering and lost the
  contrast ordering the pairing is for. Two drawing sites pair them: the live
  name slot's character in `renderNameEntry`, which was the faintest of the
  three for about half of every 1.047s blink period, and the selected row's
  prefix in `renderDebugMenu`, at 380 against 507. Neither lost its cursor - the
  bar under the live name slot beats the grey rule in both phases and both
  schemes, at 484 and 676 against 304 - so this was the character reading
  backwards rather than the marked thing going missing. It was not a regression
  from the cursor blink fix in `1.0.0-alpha.0.9.1`: that change left the
  character's colour expression exactly as it was and only moved the blink onto
  the bar.

  The six bright indices are now deeper shades of their base rather than paler
  tints of it, which is the rule `LIGHT_INK` already applied to `7`, `8` and
  `15`: `9` to `#5a0909`, `10` to `#023008`, `11` to `#403200`, `12` to
  `#04116e`, `13` to `#3d0839` and `14` to `#00343a`. Every pair now orders the
  right way round - the six chromatic ones by margins of 52 to 95, and `WHITE`
  and `GRAY` against `BRIGHT_WHITE`, which never inverted, at 178 and 372 - and
  no drawing site changed: the renderer asks for a colour index and
  `themePalette` decides what it resolves to, so teaching `renderNameEntry` to
  swap two indices under light mode would have put a scheme test inside the
  thing the palette exists to keep it out of.
  Nothing in dark mode moved: `themePalette('dark')` is still the base palette
  itself.

  Nothing in the suite compared two inks with each other, which is why six
  inverted pairs shipped unnoticed - `test/browser-shell.test.mjs` pinned that
  the light palette is a copy, that it changes exactly the listed indices, that
  every `C` index is re-inked, and that each is dark enough to draw rather than
  glow, but never one ink against another. `light mode keeps a bright ink louder
  than its base` now walks all eight pairs the game draws with and asserts the
  ordering as a property rather than against a table of hex values, so re-inking
  a colour later cannot quietly put it back. It fails on the old palette, naming
  `RED`/`BRIGHT_RED` at 483 against 549.

- A loop stalling on every other frame read as a device with no measurable frame
  rate instead of as a slow one. The discard added for the frame ending a stall
  threw out the first sample after any sample at or over the cut-off, whatever
  that first sample measured - so a run whose frame times alternate one-for-one
  across the cut-off armed the flag on every long frame and spent every short
  one clearing it, and contributed no samples at all. Fed straight into
  `trackFrameRate`, 300 pairs of 1.5s and 0.2s left `frameSeen` at 0 and the
  ladder at the fullest tier in both builds; so did 1.1s and 0.6s, 1.01s and
  0.99s, and 2.0s and 0.05s. Before the discard, the short half of such a run
  was counted, and thirty 0.2s samples closed a window at a 200ms mean against
  the 41.7ms drop threshold and cost a tier.

  The discard is now bounded by a band on the sample it throws out rather than
  by a flag on that sample's predecessor. The straddling frame it was written
  for is a fragment of a withheld interval and was measured at 650ms, 750ms and
  850ms, which is most of the 1.000s cut-off, while the samples the alternation
  lost were ordinary frames at 0.05s to 0.6s - so `DETAIL_STALL_RETURN_FACTOR`,
  0.65, is the share of the cut-off a post-stall sample has to reach before it
  is read as a piece of the stall. It is the shortest fragment measured. A
  shorter sample is an ordinary frame that happens to follow a stall and is
  counted; the flag is cleared either way, because it marks one frame rather
  than a state the run sits in.

  Three of the four alternating runs now reach the floor tier in both builds.
  The fourth is the stated limit rather than an oversight: 0.99s is longer than
  any fragment measured, so a run alternating 1.01s and 0.99s still contributes
  nothing, and that device trips the whole-window cut-off on every other frame -
  which is by design read as a loop that stopped. The cut-off itself did not
  move, which is the half that cannot give: a device genuinely at two frames a
  second is a run of samples rather than one, and at 0.5s a frame it now sits
  under the band as well, so it loses none of them. A consistently slow device
  never armed the flag at all and is untouched - 60 samples at 0.9s still reach
  the floor tier.

  Nothing in the suite fed two frame lengths in turn, which is why the hole was
  invisible. `a loop stalling on every other frame is a slow device, not an
  unmeasurable one` now walks the three runs that recover, the two-short-frames
  case that always worked, the overlapping run that still cannot be read, and
  the steady slow device, in both builds. The band's edge is pinned beside the
  existing stall assertions: a sample at the floor is discarded and one just
  under it is counted.

- The comment explaining the extra frame in `a loop that stopped is not a slow
  frame` closed "so thirty frames after a stall close a window of twenty-nine",
  and a window of twenty-nine is precisely the window that does not close -
  `DETAIL_WINDOW_FRAMES` is 30 and `trackFrameRate` returns while
  `s.frameSeen < DETAIL_WINDOW_FRAMES`, so a window one sample short decides
  nothing. The sentence stated the reverse of the fact it was written to record,
  and it was the only place that extra frame was explained, so a reader
  reconciling the two was sent to the wrong conclusion about which number closes
  a window. Nothing failed: the assertion on `frameSeen === 0` is what actually
  proved the window had closed.

  The bounded discard above then removed the extra frame altogether, since a
  frame at the target is three hundredths of a second and no longer reads as a
  fragment of a stall, so the comment now says what its thirty frames do: all
  thirty are counted, and `frameSeen` back at 0 is what says the window closed
  rather than stopping one sample short of a decision. The matching comment in
  the test below it was correct and is unchanged.

### Changed

- The documentation site no longer quotes `LIGHT_INK[14]` for its link and rule
  colours. That index is now `#00343a` at 12.10:1 on paper, two and a half times
  the 4.88:1 the rule it replaced was measured at and heavier than the 7.85:1 the
  body text is set in: a page of prose whose every rule and cell border is drawn
  at 12.10:1 reads as ruled in near-black. The teal those two were measured
  against, `#00757f` at 4.88:1, is pinned on the site instead, and
  `DESIGN_LANGUAGE.md` records it as a second measured substitution beside the
  grey that cannot carry muted text. Nothing the site renders changed.

  The brand ship is the exception: `--ship-hull` and `--ship-wing` followed the
  game to `#00343a` and `#04116e`, because that drawing is a picture of the
  game's ship and tracking the indices is the whole of why it is there.

## [1.0.0-alpha.0.9.1] - 2026-10-09

### Changed

- **The version is written in its nested pre-release form.** `0.9.0-alpha`
  became `1.0.0-alpha.0.9.0`, and this entry is the patch step off it. The core
  had been doing the suffix's job: it climbed towards a release while the suffix
  said the project was not released, so one of the two numbers was moving and it
  was the wrong one. In the new form the core names the release being worked
  towards and stays where it is until the suffix is dropped, while the old core
  moves inside the suffix, where it keeps the record of how far the project has
  come. The inner triple now moves the way the core used to: a patch to
  `1.0.0-alpha.0.9.1`, a minor to `1.0.0-alpha.0.10.0`, a major to
  `1.0.0-alpha.1.0.0`.

  The switch is deliberate, and it is the only thing about the version that
  changed - the project is at the same point it was at yesterday, written
  differently. A string opening `1.0.0` invites being read as a release, so it
  is worth saying plainly that it is not one: everything after the hyphen is
  what says so, and the whole version sorts below a bare `1.0.0` for exactly
  that reason. It sorts above `0.9.0-alpha` and above all three published tags,
  so nothing already published moves order, and `v0.8.3-alpha`, `v0.8.4-alpha`
  and `v0.9.0-alpha` are left exactly as they are. Numeric pre-release
  identifiers compare as numbers rather than as text, so the step after
  `1.0.0-alpha.0.9.9` is `1.0.0-alpha.0.9.10` and it sorts above, not between
  `.0.9.1` and `.0.9.2`.

### Fixed

- The name entry cursor did not blink on a slot holding a space, which is the
  one slot it was put there for. `renderNameEntry` carried the blink on the
  character and drew the bar under it as a constant `▀` in a constant bright
  cyan, and `ScreenBuffer.render` skips a cell whose character is a space
  outright - so on an empty slot the alternating foreground painted nothing and
  the screen stopped moving entirely. Read off `ctx.getImageData` over the live
  canvas in chromium, sampling the glyph cell of the cursor and the bar cell
  beneath it every 50ms for 1.6s, which is more than one full period of
  `sin(uiTime * 6)`: a slot holding a letter produced 2 distinct paintings of
  the cell and a slot holding a space produced 1. The active slot was still
  identifiable throughout, since its bright cyan `▀` differs from the grey `─`
  under the other two, so this was a missing blink rather than a missing cursor.

  The blink now sits on the bar as well as on the character, and the bar is the
  half that matters, because it is inked whatever the slot holds. Both halves
  take the same ink, so the cursor pulses as one thing, and both phases of it -
  bright white and bright cyan - are already colours on that screen and both
  differ from the grey of the inactive rules. That is why the bar blinks its
  colour rather than blinking out: a bar that spent half the period as the
  inactive rule, or as nothing, would make the live slot look dead. The suite
  had `a space in a slot is still a slot the player can see`, which asserts the
  `▀` and the `─` are drawn and never advances the clock, so it could not see
  this. A sibling beside it now renders two `uiTime` values half a blink period
  apart and holds three things: the bar changes, the rules beside it do not, and
  neither phase reads as inactive.

- Coming back to a backgrounded tab mid-run cost a detail tier, which is the
  specific thing the stall guard in `trackFrameRate` was written to prevent.
  Verified in a headed chromium, since a headless one never withholds frames
  from a backgrounded page. Three spells away from a run at the fullest tier -
  4s, 9s and 15s - each stepped the ladder `0->1` and then back `1->0`, putting
  the grey `REDUCED` badge on the status strip for 1.00s every time.

  The guard itself was working: all 25 of the ~1016ms gaps the throttled tab
  produced were discarded by `elapsed >= DETAIL_WINDOW_FRAMES *
  TARGET_FRAME_TIME`. What it missed was the last gap. The tab is brought
  forward partway through one of the intervals its frames were being withheld
  across, so the frame straddling the return is part of an interval rather than
  a whole one - measured at 650ms, 750ms and 850ms across the three spells.
  Each is under the 1.000s cut-off and so was accepted as an ordinary sample,
  and one such sample carries a 30-frame window on its own: 650ms gives a window
  mean of 53.9ms, 750ms gives 57.2ms and 850ms gives 60.6ms, against a 41.7ms
  drop threshold. The return gap falls anywhere in the throttle interval, so
  this was near-deterministic rather than a race.

  The frame that ends a stall is now discarded along with the stall itself: a
  run remembers that the last sample was thrown out as a stopped loop and throws
  the next one out too. Discarding one sample rather than lowering the cut-off
  is what keeps the other half of this true - a device genuinely at two frames a
  second is a run of samples and not one, so it loses the first to the discard
  and is still detected by the rest. `a loop that stopped is not a slow frame`
  covered a 4s stall and a sustained 30 frames at 0.5s, and nothing between. A
  test beside it now feeds a stall, then a single 0.7s sample, then a window of
  healthy frames, and holds the tier where it was, with companions pinning that
  a second sample in the same band is still counted and that 2 frames a second
  still drops a tier.

- `readGhost` promised that a stale cursor could not give a wrong answer, and it
  could. The doc comment said the cursor "is only ever a hint: it is clamped
  into the recording and only ever moves forward, so a stale one costs a few
  comparisons rather than a wrong answer", and then that "a run starting over is
  handed back 0". Neither was true of the function. It only walked forward, so a
  cursor sitting ahead of `t` was never corrected: over a 21-sample path one
  second apart, `readGhost(path, 3, 999)` returned `{x: 20, cursor: 20}` where
  the answer at `t = 3` is `x: 3`. And it never handed back 0 for a forward
  cursor - it is `startGame` that sets `ghostCursor = 0`, which is why nothing
  in the shipped game ever reached this: the cursor only advances within a run
  and is reset before the next one reads it.

  The backward walk is added rather than the claims dropped, because a function
  that reads correctly from any cursor is a smaller surprise for the next caller
  than one that reads correctly only from a cursor the caller is trusted to have
  reset. Both claims are now true of the code: a cursor ahead of `t` walks back
  to the pair of samples `t` falls between, and a run starting over is handed
  back 0 because the backward walk follows `t` to the start line. `the cursor is
  a hint rather than an answer` exercised the exact call and asserted only that
  it was non-null with `cursor === 20`, never the position, so the suite pinned
  the behaviour the comment denied. It now pins the position as well, from a
  cursor one pair ahead, from a cursor past the end of the recording, and from a
  run starting over.

- The cheatsheet said the detail ladder is re-measured every run, and it is not.
  `CHEATSHEET.md` and `docs/cheatsheet.html` both closed with "the ladder is
  re-measured a second into every run". `startGame` clears `frameSpent` and
  `frameSeen` and deliberately leaves `detail` where it was, under a comment
  saying so, and `a dropped tier survives the run that measured it` asserts
  exactly that - feed one slow window, call `startGame`, and `detail` is still
  1. The 0.9.0-alpha entry below had it right with "every session", so the same
  release published the lifetime two ways and the cheatsheet was the wrong one.
  Both copies now say the ladder survives the run that measured it and is
  re-measured a second into every session. The figure table above it was correct
  and is unchanged.

- The quarter-second terminal write was named as a sample the stall guard
  discards, and the guard does not reach it. The comment on the guard in
  `trackFrameRate` listed three examples of "a loop that stopped", the third
  being "a terminal write blocks for a quarter of a second at a time on a
  console that cannot keep up", and concluded "None of those says anything
  about how fast the device draws". The guard is `elapsed >=
  DETAIL_WINDOW_FRAMES * TARGET_FRAME_TIME`, which is 30 * (1/30) = 1.000s
  exactly, so a 0.250s frame was never discarded - it was averaged in, and two
  of them in one window take the mean to 47.8ms against the 41.7ms drop
  threshold and cost a tier. The same sentence was published in the 0.9.0-alpha
  entry below. The copy of the comment in `index.html` named only the
  backgrounded tab and the sleeping laptop, so the browser build never carried
  the error.

  Nothing was wrong at runtime: a console blocking that long arguably should
  drop a tier. What was wrong was the claim that the guard covered it, so the
  example is dropped from the list of what the guard discards and the behaviour
  is stated instead - a write that blocks under a second is counted, and is
  meant to be, which is what the cut-off being a whole window buys. The cut-off
  is not lowered: `a loop that stopped is not a slow frame` pins that a device
  at 2 frames a second still has to be detected.

- The frame-rate figure for the ghost counted a repeated interval and named the
  wrong longest frame. The 0.9.0-alpha entry below published the parity of the
  ghost as flown "at five frame lengths from a sixtieth of a second to a
  twentieth". The test it cites, `the same recording is raced identically at
  every frame rate`, flew a base of `FRAME` and then `[1/60, 1/20, 1/12,
  0.05]` - and `0.05` is `1/20`, the same frame length twice, so the five
  entries were four distinct lengths: a sixtieth, a thirtieth, a twentieth and a
  twelfth. The count was one high, the stated upper end was wrong in the
  direction that understated the test, and one of the five slots re-checked a
  rate already covered. The duplicate is replaced with a tenth of a second,
  which the test did not fly and which is also the frame length that matches the
  sample spacing of the recording, so the list now holds five distinct lengths
  from a sixtieth to a tenth and the sentence is corrected to that. `samples go
  down a fixed tenth of a second apart` in the same file carries four distinct
  values already and is unchanged.

- The name entry hint was published as 52 columns and is 39. The doc comment on
  `nameEntryHint` opened "The long form is 52 columns, which clears the
  documented 60-column minimum with room to spare", in both builds. The string
  is `[ ↑↓ LETTER • ←→ SLOT • ENTER CONFIRM ]`, which is 39 characters. The
  conclusion held and holds harder - 39 clears the 56 columns of interior a
  60-column grid leaves by more than the figure claimed - but the number was
  wrong in both copies, and the one assertion near it, `the hint is the long
  form at every supported width`, bounded the length at 56 rather than pinning
  it, so nothing would have caught the figure drifting again. The figure is
  corrected in both builds and the assertion is tightened to the exact length,
  so the comment and the suite now hold each other up.

## [0.9.0-alpha] - 2026-10-08

### Added

- **A leaderboard, and a three-character name for the runs that earn a row on
  it.** A run that makes the top ten stops at a name entry screen on its way to
  the game over screen: three slots two columns apart, up and down walking the
  character under the cursor through `A-Z`, the digits and a space, left and
  right moving between the slots, `Enter` filing the score. A bar sits under the
  slot being edited, which is what makes a space spellable - a slot holding one
  draws no glyph, and without the bar there is nothing to say the slot is there.

  `Esc` files the score too, under whatever name is showing. The score was
  earned before the screen came up, so backing out of the screen is a choice
  about the name and not a reason to lose the row; the mode it leaves behind is
  `dead`, which is what both shells already read as "go to the title screen", so
  neither shell needed a line for it.

  The table is drawn on the title screen in the band under the launch prompt, in
  two columns, as many rows as there is room for. Under the prompt rather than
  above it for two reasons that pull the same way: that band is the one part of
  the screen that grows with the grid, since everything above it is placed off
  the title art, and the prompt keeps the row it has always had, so a player
  with no scores yet sees the screen exactly as it was. An empty table draws
  nothing at all, not even the heading. Measured against the title screen's own
  placement, the band is empty below 24 rows, holds the heading and one row of
  two at 24, and holds all ten from 29 rows up.

  Qualifying is making the table rather than beating the best score, which is
  the stricter reading of the same idea and the one that cannot fill a table: a
  run named only when it takes first place leaves the other nine rows with no
  name to put on them. Every new best qualifies under the looser rule as well.
  A score level with one already on the table ranks below it, because the table
  is sorted stably after the entry is appended, so the run that set the figure
  first keeps the row. A debug scenario never earns one, on the same rule that
  already holds them back from the best score and from a powerup drop.

  The browser build stores the table in `localStorage` beside the best score and
  the CRT choice, behind the same guards. The stored value is JSON rather than a
  number, so it has a second way to be unreadable and both land on an empty
  table: storage that refuses the read, and a read that returns something that
  is not a table. A row that is not an entry is dropped on its own rather than
  condemning the nine good scores beside it, and a row with no name at all is
  the one case repaired instead of dropped, since the score is the part worth
  keeping. A score has to be a positive whole number once the table has made it
  one, which is tested against that whole number rather than against the figure
  in storage - a hand-edited `0.5` is a row scoring zero, and a zero row is the
  one the rule exists to keep off the table. The terminal build keeps the table
  for the session, which is what it already does with the best score.

- **A replay ghost: the run you just flew, flying beside the one you are
  flying.** Drawn as a hollow grey ship at the position yours held at the same
  point of its own flight, which lines the two runs up by how long each had been
  flying. Two rows rather than three, with the engines and their glow left off -
  a glow pulsing off the world clock would be the one part of the ghost not read
  from the recording - and drawn before the live ship, so the ship wins any cell
  the two of them share. Fly past the moment the recorded run ended and the
  ghost disappears, which is the screen saying you have outlasted it.

  What is recorded is where the ship went rather than which keys were held, and
  that is the one deliberate departure from how this was asked for. A key is
  held for some number of frames, and how far it carries the ship depends on how
  long those frames were, so replaying the keys on a run whose frames fall
  differently flies a different path - which is the one thing the ghost exists
  not to do. Sampling the position reproduces the path actually flown at any
  frame rate, including a run recorded on a machine that was dropping frames and
  replayed on one that is not; `test/parity.test.mjs` and
  `test/replay-ghost.test.mjs` both pin that, the second by flying one recording
  at five frame lengths from a sixtieth of a second to a tenth.

  Ten samples a second, taken on the run's own clock rather than per frame, with
  the timer carrying its overshoot so the samples do not drift later and later.
  A recording stops at ten minutes of flying, because it is held in memory for
  the session and nothing trims it. The recording is promoted to the ghost at
  the end of a run rather than at the start of the next one, so the ghost is
  always a run that was flown to its end: a flight backed out of to the title
  screen stops recording wherever the player lost interest, and the run before
  it is the better race. Normal runs only, both for recording and for drawing,
  and a debug scenario leaves the last normal run's ghost untouched.

- **Performance mode: a detail ladder a slow device walks down on its own.**
  Every second of a run is measured, and the mean frame time of a window of
  thirty decides. Past 41.7ms - 24 frames a second - the ladder steps down a
  tier; inside 36.7ms, or 27.3 frames a second, it steps back up. The gap
  between the two is hysteresis and it is there in both directions: set too near
  each other, a device between them climbs and falls once a second with the
  starfield visibly breathing, and set too near the target, the ordinary jitter
  of a `setInterval` or an accumulator becomes a ceiling and a device that
  recovered never climbs out of the tier one bad stretch cost it.

  Three tiers, and the top one is the game exactly as it was: forty stars and
  every particle a burst asks for. Below it the starfield goes to twenty-four
  stars and then twelve, and a burst keeps 60% and then 30% of its debris, never
  fewer than one particle - a kill that threw no debris reads as a shot that
  missed, and the hit is paid for by then. Those two are what scale with nothing
  else in the game: the starfield is a fixed population redrawn every frame
  whatever is happening, and a burst's debris is the only thing in the tunnel
  whose count the player never chose. Nothing a run is scored on moves, which
  `test/performance-mode.test.mjs` pins field by field.

  The starfield is trimmed and topped up rather than rebuilt, so a tier change
  does not reshuffle the stars already on screen: the field is parallax
  background, and the whole of it jumping is a more obvious event than the third
  of it going out. The tier names itself in the footer status strip while it is
  below the fullest one, in grey beside the cyan speed and the yellow mute flag,
  and on the same room rule as the powerup badges and drawn after them - so a
  narrow grid carrying two pickups drops the notice rather than a pickup. The
  fullest tier draws nothing rather than a badge reading FULL, because a strip
  that always carried one would be a permanent reminder of a mechanism that has
  not done anything. The tier survives the run that measured it, since it is a
  reading of the device rather than of the run, and is not stored: it is
  re-measured a second into every session.

  Three things are not measured, and each of them would otherwise argue for the
  wrong move. A window is only counted during a live, unpaused run, because the
  title screen and a paused run draw a fraction of what a run draws and a window
  of them would read as headroom just as the player resumes into the load that
  cost them the tier. A zero, a negative or a `NaN` is a clock the shell could
  not read rather than a fast frame. And a sample longer than the whole window
  is a loop that stopped rather than a slow frame - a backgrounded tab has its
  frames withheld, a laptop sleeps - so it is dropped rather than averaged in,
  which is what keeps the starfield from thinning out as a reward for coming
  back to the tab. A device genuinely at two frames a second is still well
  inside the window and still drops a tier, and so is a console whose writes
  block for a quarter of a second at a time: that is under the cut-off, so it
  is counted, which is what the cut-off being a whole window buys.

  The real frame time is fed in by each shell rather than read by the engine,
  because neither shell hands the engine that figure as it is: the terminal loop
  caps `dt` so a stalled frame cannot throw the physics, and the browser loop
  steps a fixed `dt` off an accumulator and so steps less often rather than
  further when it cannot keep up. The browser shell therefore times the gap
  between two stepped frames rather than between two calls of its own loop.

### Changed

- The engagement harness asks whether a run ended rather than which screen it
  landed on. `test/engagement.mjs` read a finished flight off `mode === 'dead'`
  at three places, and a run that makes the table now reaches the game over
  screen through the name entry screen - so a flight whose score qualified would
  have been read as still flying. Every verdict it returns is unchanged, since
  nothing before this could end a run anywhere but `dead`, and the probes'
  published figures are unaffected.

- `initStars` builds the field one star at a time through a `makeStar` helper, in
  both builds, so a tier change can top the field up without rebuilding it. The
  five draws per star are in the same order they have always been in, which is
  what keeps a seeded starfield identical to the one the same seed drew before -
  `test/parity.test.mjs` compares the two builds' fields off one seed.

## [0.8.4-alpha] - 2026-10-07

### Fixed

- The "three shade blocks" that reach a whole pixel left of the origin they are
  drawn at are not the three shade blocks. Read off `actualBoundingBoxLeft` in
  chromium at every size `fitGrid` can settle on, the light shade `░` reads
  0.0000 at all eleven sizes while `▒`, `▓` and the full block `█` read 1.0000
  at all eleven - so the set of three that reach left is `▒ ▓ █`, and the
  sentence both named a glyph that does not qualify and left out the one outside
  its category that does.

  Corroborated off the grid rather than only off the font metrics: rendering
  four inked cells with an empty cell either side inks the column left of the
  run at font 13 and font 8 only, and there only for `▒`, `▓` and `█`, never for
  `░` at any size - the same two-size limit the `glyphInset` doc comment already
  records. That comment was the worst of the places this was written, because
  the sentence after it cites "a run of the full block" as the case that bleeds,
  contradicting the category its own paragraph opened with. Three of the five
  places now name the glyphs rather than the category: the file comment above
  `glyphInset`, `glyphInset`'s own doc comment, and the 0.8.2-alpha `Internal`
  entry below. The other two - the 0.8.3-alpha entry above and the first
  0.8.2-alpha entry below - carry no left-bearing sentence any more: the next
  fix in this entry replaced it with the overhang, so there is nothing left in
  either one to name a glyph in.

  The two shipped 0.8.2-alpha entries are corrected in place rather than left as
  the record of what was believed then, following the precedent 0.8.3-alpha set
  when it removed the 28-pair count from one of them.

- "One to two pixels right of the advance" held at neither end. Measured through
  the page's own `measureCell` and `tuneText` at every size,
  `actualBoundingBoxRight - advance` runs 1.3984, 0.9985, 0.5986, 1.1987,
  0.7988, 1.3989, 0.9990, 0.5991, 1.1992, 0.7993 and 1.3994 for fonts 16 down to
  6: a range of 0.5986px to 1.3994px, which reaches one pixel at five of the
  eleven sizes and two at none of them. No other reading rescues it -
  `right - cell` is 0 at six sizes and never 2, and the whole ink width past the
  advance exceeds 2px at five.

  The clause is replaced by the figure that is stable and that the conclusion
  actually rests on: `actualBoundingBoxRight` is a whole number at every size
  and never less than the cell, so all four wall glyphs end their ink box at or
  past the right edge of the cell they are laid out on, and once the inset is
  counted that overhang runs 0.299px to 1.200px across all 44 glyph-and-size
  pairs. Two adjacent cells overlap at every size, which is what the sentence
  was for. `glyphInset` is unchanged and was never wrong.

  The figure had gone into a third place the item that found it did not name -
  the 0.8.2-alpha entry, where it read "at every size", more emphatic than the
  0.8.3-alpha copy. All three carry the replacement, and the "at every size" the
  other two never had is dropped. Both readings are recorded in the comment as
  chromium measurements that need a rasterizer, and the overhang joins the
  `## Measurement` item in `TODO.md` as a sixth set of figures the repository
  cannot rebuild, beside the junction levels and the left bearing.

- The assertion added in 0.8.3-alpha to stop `NARROWED` widening the probe walk
  checked for `undefined` while the probes it guards read with `??`. The file
  imports `node:assert/strict`, where `notEqual` is `notStrictEqual`, so `null`
  satisfied it - and `count ?? FREE_FRAMES` and `passes ?? FREE_SEEDS.length`
  treat `null` exactly as absent. Writing `passes: null`, the natural way to
  spell "nothing narrows this one yet", passed both of the new assertions and
  silently restored the full walk at every seed in `FREE_SEEDS`, which is the
  outcome the assertion exists to prevent. The key-set `deepEqual` above it does
  not help: the key is present. The guard is now
  `assert.ok(NARROWED[prop] != null)`, which covers both nullish values in one
  check, with a line in the comment saying it is nullish because `??` is.

- Reflowing the probe paragraph in the 0.8.2-alpha entry left "report; and the
  `column`" on a line of its own, 26 characters in a file that wraps at 80. That
  paragraph and the two others this entry rewords are reflowed to the file's
  width, with no wording change.

### Added

- Nothing in the suite pinned the four glyphs every wall figure is counted from.
  The figures in the `glyphInset` comment are all built on the walls being drawn
  from four characters - 44 glyph-and-size pairs is four by eleven, and the left
  bearing and the overhang are both stated per glyph - but `drawTunnel` picks
  that character from a four-branch depth ramp and nothing asserted the ramp has
  four branches. Two copies of a `WALL_CHARS` set name the characters, in
  `test/warp.test.mjs` and in `test/engagement.mjs`, and both are deliberately
  wider than the ramp, carrying the two ring ends as well. One of them is read
  as an assertion rather than as a filter - `a tracer never eats the wall it is
  clipped against` in `test/pulse-cannon.test.mjs` requires every wall-span cell
  to hold a member of it - so a ramp glyph from outside that set does fail the
  suite, and always did. What nothing pinned is the set being exactly the four:
  substitute one ramp glyph for another, or drop a band, and every assertion
  passes while four figures in a published comment become wrong with nothing
  saying so.

  One assertion now drives a quiet tunnel at 80x24 - tall enough that `t`
  crosses all four of the ramp's bands - and collects the distinct glyphs
  standing on the wall columns, which are located from `tunnelSpan` and walked
  outward through the thickness rather than matched against a list of
  characters. Collecting by position is the whole point: a list of characters
  handed to a check in advance settles in advance what it can notice. The set
  has to be exactly `░ ▒ ▓ █`, and every band has to have been reached. It runs
  in both builds, since `drawTunnel` is shared. Checked against both mutations -
  a fifth band drawn with a glyph the ramp has never held, and the dark shade
  band substituted with the medium one - and each fails in both builds; the
  substitution is the one only this assertion catches, the other failing the
  tracer check as well. A fifth band drawn with a glyph the ramp already holds
  is the case still open, since it leaves the distinct set alone. `WALL_CHARS`
  is left exactly as it was, in both copies.

## [0.8.3-alpha] - 2026-10-06

### Fixed

- "Of the 28 glyph-and-size pairs the walls are drawn from, 24 ink wider than
  their cell and four ink exactly it" counted pairs the walls are not drawn
  from. `drawTunnel` picks its wall glyph from four characters, and `fitGrid`
  settles on eleven font sizes between `FONT_SIZE` and `MIN_FONT_SIZE`, which is
  44 glyph-and-size pairs. 28 is those four glyphs against the seven distinct
  cell widths the eleven sizes produce: `ceil(1229/2048 * size)` runs 10, 10, 9,
  8, 8, 7, 7, 6, 5, 5, 4, so four of the sizes share a cell with a larger one
  and the reading merged them.

  Grouping by cell is the wrong grouping for this question, because ink width
  follows the advance and the cell is the ceiling of it. Two sizes sharing a
  cell can differ by most of a pixel of advance - fonts 8 and 7 share a 5px cell
  off 4.801px and 4.201px - so a reading taken at one of them says nothing about
  the other, and sixteen of the 44 pairs went unmeasured rather than covered.

  Re-taking the ink widths needs a rasterizer, which this repository has so far
  declined, so the count is removed from both places that published it rather
  than corrected: the comment above `glyphInset` in `index.html` and the
  0.8.2-alpha entry below. What those two keep is the part the conclusion
  actually rests on, which was read at every size and not at every cell: all
  four wall glyphs end their ink box on the same whole pixel at a given size,
  at or past the right edge of the cell they are laid out on, 0.299px to
  1.200px past it once the inset is counted, so two adjacent cells overlap and
  what the inset moves is where the soft edge of that overlap falls. The
  overlap claim is unchanged and so is `glyphInset`. The unrebuilt figure joins
  the browser-only half of the `## Measurement` item in `TODO.md`, beside the
  junction levels and the left bearing.

- The narrowed workload `test/probes.test.mjs` runs each probe on was described
  as "one grid, one build and one placement" in four places - `NARROWED`'s own
  doc comment, `CHEATSHEET.md`, `docs/cheatsheet.html` and
  `docs/development.html` - and a placement is not what `count` narrows in every
  probe. It is the placement walk in `column`, `frame-rate` and
  `seen-versus-kill`; `free-flight` reads the same flag as frames, so `count: 1`
  flies one frame there, and a single frame fires nothing, so that probe's
  flight rows come back with no volleys and no kills. What actually reaches the
  harness for it is the rate walk at `FREE_RATE_FRAMES` and the dark walk,
  neither of which `count` or `passes` narrows - `--grid` and `--build` do,
  cutting both from six build-and-grid pairs to one. The coverage was never in
  doubt; the sentence was wrong for a quarter of the probes it covered, in two
  published pages.

  The four now name the workload by its flags - one grid, one build, and the
  smallest `--count` and `--passes` the rig takes - and say what `count` narrows
  per probe rather than claiming a unit three of the four happen to share.

### Added

- An assertion that `NARROWED` carries a value for every property `FLAG_ARG`
  maps, beside the check that `FLAG_ARG` matches the rig's `parseArgs`.
  `narrowedArgs` resolves a probe's flags through `FLAG_ARG` into `NARROWED`,
  and the two checks already in the file pinned the links either side of that
  one: the table against `parseArgs`, and the table against each `run()`.
  Nothing pinned `NARROWED` itself. A flag added to all three - the shape this
  rig has grown twice - would have handed its probe `undefined`, which a probe
  reads as the flag not having been passed and answers with its own default, the
  full walk, with every assertion still passing and the workload quietly no
  longer narrow. `free-flight` is where that costs most: its `passes` default is
  every seed in `FREE_SEEDS`. Checked by adding a fourth entry to `FLAG_ARG`
  without one in `NARROWED`, which fails the new assertion. 539 tests pass.

## [0.8.2-alpha] - 2026-10-05

### Fixed

- The paragraph 0.8.1-alpha added to `tuneText`'s doc comment gave the inset's
  range and named two sizes where it is zero, and all three of its figures were
  derived rather than measured, from an advance of 0.6 em Courier New does not
  have. The font advances at `1229/2048` em, which is 0.6000977: read through
  the page's own `measureCell` in chromium, the measurement matches
  `1229/2048 * size` at all eleven sizes `fitGrid` can settle on to within half
  a thousandth of a pixel, and matches `0.6 * size` at none of them.

  Four ten-thousandths of an em would be beneath notice except that `cellW` is
  the ceiling of the advance, and a ceiling is at its most sensitive a
  ten-thousandth either side of an integer. `0.6 * size` is a whole number at
  exactly size 10 and size 15, so those are the two sizes the near-miss decides:
  at font 10 an advance of 6.001 ceils to 7 where 6.000 would ceil to 6, and at
  font 15 9.001 ceils to 10 where 9.000 would ceil to 9. So the two sizes the
  comment recorded as having no inset at all carry the largest insets in the
  range, 0.500px and 0.499px, and no size in the range has an inset of zero. The
  range itself is 0.099px to 0.500px rather than 0.100px to 0.400px, and the
  insets repeat in a cycle of five because `1229/2048` is so nearly three fifths.

  What the paragraph had right is kept: `cellW` is the ceiling of the advance at
  every size, the inset is exactly half the slack at every size, and it never
  reaches half a pixel. The arithmetic was never at fault - `glyphInset`,
  `tuneText`, `fitGrid` and `measureCell` all do what they are written to do, and
  the suite's assertions about them hold. `test/menu-layout.test.mjs` is
  untouched: its `modelCell` takes `Math.ceil(size * 0.6)`, which is the
  assumption corrected here, but it is a stand-in cell for testing `fitGrid`'s
  walk rather than a claim about Courier New, and no test in it asserts a zero
  inset at any size. The 0.8.1-alpha entry below is corrected in place.

- "Centred, the seam between two of them is halved" claimed a uniform effect the
  raster does not show, in four places: the comment on the placement in
  `index.html`, the 0.8.0-alpha entry below, the comment above
  `a glyph is centred in the slack its cell has over the advance` in
  `test/menu-layout.test.mjs`, and the published sentence in
  `docs/how-it-works.html`.

  Measured at the junction between two tiling wall glyphs by repainting the live
  buffer twice in one synchronous pass, once through `ScreenBuffer.render` with
  the page's own `cellAdvance` and once with `advance = cellW`, which is the
  left-packed grid the centring replaced. Taking the darkest of the two pixel
  columns either side of a junction, as a level out of 255: at an inset of 0.5px,
  fonts 15 and 10, it rises 41.7 to 68.7 and the spread across the junction falls
  82.3 to 23.3. At 0.4px, fonts 12 and 7, it rises 55.3 to 72.0 and the spread
  falls 68.7 to 36.3, which is the halving as it was described. At 0.3px, fonts
  14 and 9, the reading is mirrored exactly: 97.0/124.0 becomes 124.0/97.0, the
  deficit swapping sides with the darkest column and the spread unchanged to a
  tenth of a level. At 0.1px, fonts 13 and 8, nothing moves. At 0.2px, fonts 16,
  11 and 6, it goes the wrong way - the darkest column falls 111.7 to 102.0 and
  the spread widens 12.7 to 31.3, because left-packed was already nearly even
  there and the inset tips it past centre.

  So the four now say what the measurement supports: the centring lifts the seam
  most where the slack is widest, which is where it read worst, and does nothing
  or a little harm where the slack is narrow. The feature is worth having on
  those numbers - the worst seam in the build is at fonts 15 and 10, and that is
  where it helps most - and `docs/how-it-works.html`'s "a fifth of a pixel
  nobody sees" is right as it stands, since the inset at font 16 is 0.199px. The
  comment in `index.html` also records that there is no gap between two of these
  glyphs to close in the first place: all four wall glyphs end their ink box on
  a whole pixel at or past the right edge of the cell they are laid out on, so
  two adjacent cells overlap and what the inset moves is where the soft edge of
  that overlap falls. This entry carried a count beside that - 24 of 28
  glyph-and-size pairs inking wider than their cell and four inking exactly it -
  which 0.8.3-alpha removed from both copies as a figure answering a different
  question; the overlap itself is unaffected.

- The `column` probe's call into the engagement harness was run by nothing in
  `npm test`. `ghostFlight` gained a leading `build` parameter in 0.8.1-alpha and
  `creep` in `test/probes/column.mjs` was updated to pass it, correctly, but the
  suite globs `test/*.test.mjs`, so a probe is reached only by `npm run probe`,
  and `test/probes.test.mjs` imported each probe to read what its `run()`
  destructures without ever calling it. `ghostFlight`'s own side of the move is
  watched - `the harness steps a bolt at the engine's speed, not a figure of its
  own` in `test/pulse-cannon.test.mjs` calls it at two speeds and fails if the
  parameter goes away - so what nothing reached was the call in the probe. Left
  on its old two-argument form, `creep` would have taken the whole probe down
  with a `TypeError` on the first staged target, with 536 tests passing and
  `npm test` green, because the only thing that runs a probe is `npm run probe`:
  nothing failed, because nothing looked.

  Two assertions now reach past the flag table. Every probe that imports
  `test/engagement.mjs` is run on the smallest workload the rig can describe -
  one grid, one build, and the smallest `--count` and `--passes` it takes - with
  what it prints collected rather than printed, and has to come back with a
  report; and the `column` probe's two creep rows have to carry a column figure
  at each of the four distances rather than a dash. Which probes are run is read
  off their own source, so a probe that starts calling the harness is covered
  without a line being added, and `overlay-anchor` is the one left out: it
  imports no harness to reach and reads no flags to be narrowed by. Checked
  against both mispairings, and both are throws rather than dashes: the old
  two-argument call leaves `ghostFlight`'s third parameter undefined and it
  cannot destructure `x` out of it, and the swapped argument list reads `state`
  off the build. Either one fails both assertions, since running the probe at
  all is what meets them. The dash the second assertion reads for is the other
  way a creep row goes wrong - `ghostFlight` finding no contact in its 400
  frames - which is the one the rig prints and exits zero on.

### Internal

- The limit the centring does not cover is recorded beside `glyphInset` rather
  than fixed. `▒`, `▓` and `█` each reach a whole pixel left of the origin they
  are drawn at, at every font size, read off `actualBoundingBoxLeft`, and the
  light shade `░` reaches nothing left of it at any size. The inset normally
  covers that bearing and at nine of the eleven sizes nothing is drawn left of a
  run's first cell, but at font 13, inset 0.099px, and font 8, inset 0.100px, a
  tenth of a pixel is not enough: a run of the full block with an empty cell to
  its left inks the column left of that cell at level 39 of 255, which is the
  level the left-packed grid put there too. The centring neither caused it nor
  was expected to clear it. Flooring the inset so it always cleared the bearing
  would cost the placement its symmetry, which `the inset never pushes a glyph
  out of its own cell` pins, and would buy that at the cost of a defect nobody
  has reported seeing on two of eleven sizes, so the arithmetic is left alone
  and the bleed is written down where the next person to touch the placement
  will read it.

## [0.8.1-alpha] - 2026-10-04

### Fixed

- The rationale for `geometricPrecision` claimed a mechanism this engine does
  not have, in four places: the doc comment on `tuneText` in `index.html`, the
  0.8.0-alpha entry below, the name and comment of `test/menu-layout.test.mjs`'s
  `the grid is drawn with hinted rounding off`, and the published sentence in
  `docs/how-it-works.html`. All four said the centring was only worth having
  with the request set, on the ground that a canvas left to itself rounds a
  glyph's position to a whole pixel and snaps the inset back to zero.

  It does not, here. A six-glyph run drawn at the page's own `FONT` and `cellW`
  came back byte-identical under `textRendering: 'auto'` and under
  `geometricPrecision` with kerning off, for `░ ▒ ▓ █ ╣ M` at 16, 8, 7 and 6
  pixels, left-packed and centred, in both colour schemes - 96 comparisons in
  chromium with no pixel column differing by one level. The fractional position
  is honoured either way, so the centring stands up on its own and the request
  is insurance against an engine that would round it.

  Both settings and both capability checks stay: nothing measured argues for
  removing them, and the case they cover is real in another engine. What changed
  is the four claims. The test's assertions were correct and are untouched -
  `textRendering`, `fontKerning` and `textBaseline` are all genuinely set - so
  only its name and the comment above it moved, and what it pins is that the
  page asks, which is the part a renderer can lose.

  The comment now also carries what the centring has to work with, which none of
  the four said. `cellW` is the ceiling of the advance, so the slack is always
  under a pixel and the inset, being half of it, can never reach half a pixel:
  across the 6 to 16 font range it runs 0.099px to 0.500px, and it is never zero.
  The three figures this paragraph first carried were derived from an advance of
  0.6 em the font does not have, and are corrected in the 0.8.2-alpha entry
  above.

- The gamepad entry below recorded its release rule as verified by a `D` held on
  the keyboard. `D` is not one of the nine names `PAD_CONTROL_KEYS` holds -
  `LEFT`, `RIGHT`, `UP`, `DOWN`, `SPACE`, `ENTER`, `F`, `Q` and `E` - so the
  poll's release loop never visits it, and that reading would have come back the
  same with the rule deleted. Re-run on an arrow, which is a collision the
  rule exists for: `ArrowLeft` held for half a second against a resting stubbed
  pad stayed down and carried the ship 4.27 units left, and with
  `padWasHeld?.[k]` dropped from the release branch so every reported up is fed
  straight through, the same reading came back with the key cleared and the ship
  unmoved. A `D` survives both pages. The rule itself was never in doubt - it is
  pinned at the seam the suite can reach by `the page polls the pad once a frame
  and releases only what it pressed` - and what is corrected is the sentence
  saying how it was checked live.

### Internal

- The engagement harness steps a bolt at the engine's speed rather than a figure
  of its own. `BULLET_SPEED` arrived in both builds in 0.8.0-alpha and `BUILDS`
  has carried it for each since, but three sites in `test/engagement.mjs` still
  wrote the travel out as `60 * dt`, in `ghostFlight`, `watchEngagement` and
  `flyFreely`. Nothing failed, because 60 is what the constant holds; the cost
  was that the rebuilt frame those three compute is what every reach, band and
  pairing reading is measured against, so moving `BULLET_SPEED` would have left
  the harness measuring the old cannon while the parity check on the pair still
  passed. All three read `build.BULLET_SPEED` now, the way `volleyLife` already
  reads the life off `build.BULLET_LIFE_SLACK`. `ghostFlight` takes the build to
  do it, and `creep` in `test/probes/column.mjs` passes it through.

  The `advance` 60 beside each one is a different figure - units of depth per
  unit of speed, the engine's own literal in `updateObstacles`, read against
  `s.speed` - and is left alone, with a word at each site saying which figure it
  is.

  Pinned two ways, because one site flown is not three sites covered. A walk
  flown with the speed doubled has to meet its target before it closes as far,
  which fails on the written-out figure and passes on the constant; and the
  harness is read as source for a bare `60 * dt` on any line, which reaches all
  three at once.

## [0.8.0-alpha] - 2026-10-03

### Added

- A standard-layout gamepad is the browser build's third way in, beside the
  keyboard and the touch controls. The left stick steers, `A` fires during a run
  and confirms everywhere else, `B` boosts, and the two triggers roll left and
  right. It feeds the same two key maps the other two feed, so nothing
  downstream knows which one is flying a run.

  Read by position in the standard layout, and only from a pad that reports
  that layout: a wheel or a flight stick read by the same indices would steer on
  whatever axis happened to come first, which is worse for the player than a
  controller the game ignores. The stick goes through the on-screen
  thumbstick's own reading at a radius of 1, so one dead zone and one set of
  eight even sectors govern a thumb on glass and a thumb on a controller, and a
  change to either tuning moves both or neither. `A` picks its key through the
  same function the on-screen `FIRE` button asks, because the title screen, the
  debug menu and the game over screen all wait on an `ENTER` a pad has no other
  way to send.

  Polled once a frame rather than listened to, since the Gamepad API has no
  button events - it hands out a snapshot when asked and nothing else. The poll
  releases only the keys it pressed: a controller reports everything it is not
  holding as up, and feeding those straight through would have a pad left on a
  desk clearing the keyboard's keys sixty times a second. Every slot is read
  together rather than one being chosen, because which slot a controller lands
  in is not the player's business - browsers leave gaps, fill a different slot
  after a reconnect, and some drivers report one physical pad twice.

  `A` also keeps the key it went down on until it comes up, which a poll needs
  and a listener does not: the mode it reads against changes under a button
  nobody moved. A run ending with fire held was the case that mattered - the
  poll after the death read the same unmoved button as the `ENTER` the game over
  screen waits on, so the screen was confirmed one frame after it appeared and
  the score was never there to read. On a flight with `A` held throughout, the
  run died on frame 2089 with 8425 points and was already back at zero on frame
  2090. `holdButton` has never had the problem, because it resolves the
  on-screen `FIRE` button's key once at the pointerdown and holds it to the
  release, and this is the same rule for a button that is polled. It errs the
  same way too: a hold carried across a mode change sends the key it was pressed
  for, so the next thing has to be pressed for rather than fallen into.

  Verified in a chromium window against a stubbed `navigator.getGamepads`: the
  stick moved the ship and let go of it, `A` raised a volley of three, `B` set
  the boost and cleared it, the left trigger rolled to `rollDir -1`, and an
  arrow held on the keyboard survived a resting pad. An arrow is a collision the
  release rule exists for, since `PAD_CONTROL_KEYS` is `LEFT`, `RIGHT`, `UP`,
  `DOWN`, `SPACE`, `ENTER`, `F`, `Q` and `E` - the keys the release loop visits,
  and `mapKey` reaches all nine, the four directions through the arrows rather
  than through `WASD`. `ArrowLeft` held for half a second against a resting pad
  stayed down and carried the ship 4.27 units left; with `padWasHeld?.[k]`
  dropped from the release branch so every reported up is fed straight through,
  the same reading came back with the key cleared and the ship unmoved. A `D`
  survives both pages, which is why it is not the key this is checked on.

### Changed

- A bolt now reaches the whole depth the tunnel is drawn to. Its life was a flat
  two seconds and it travels sixty units a second, so about 120 units of travel
  plus whatever the target closed in that time put the furthest reach a little
  over 150; `maxViewZ` is 200. Flown dead ahead at every ten units from 30, this
  landed to 170 and missed from 180 up at 80x24 in both builds - the outer fifth
  of what the player could see, with nothing on screen saying why.

  The life is read off the draw distance now rather than written down as a
  figure, so the two cannot drift apart again, and the reach itself is enforced
  where it belongs: `updateBullets` retires a bolt that was already out past
  `maxViewZ` when the frame opened. Out there it has nothing left to register
  against - `contacts` drops every target drawn beyond that depth - and the
  projection clamps, so carrying it on would leave it frozen at the vanishing
  point still taking contacts against whatever shared its column. Read before
  the step rather than after it, so the frame that carried a bolt across is
  taken in full first: that is the frame a target parked at the far edge dies
  on. It also keeps the exit exclusive with a kill, which is what lets the free
  flight tell a bolt that was spent from one that simply ran out of reach.

  Every range from 30 to 200 now lands dead ahead, single shot and volley, in
  both builds at all three grids. The placement walk out at 140 to 200 lands
  52/58, 60/60 and 47/60 with the volley, which is the band pinned beside the
  existing ones in `test/pulse-cannon.test.mjs`.

- Characters are drawn centred in their cells rather than packed against the
  left edge. A cell is a whole number of pixels wide, because a grid laid out on
  fractional columns accumulates the fraction across the row and loses its last
  column off the canvas, so every cell carries the difference between its width
  and the advance the font draws at - all of which used to sit in one gap on the
  glyph's right. Measured live at font 16 the advance is 9.60 in a 10-pixel
  cell, and at the small end 6.60 in a 7-pixel cell: a fifth of a pixel either
  way, which is a real share of a cell at `MIN_FONT_SIZE` and matters most to
  the box characters the tunnel walls are built from, since those are drawn to
  tile edge to edge. Centred, the seam between two of them reads best where that
  difference is widest, which is where it read worst left-packed; where the
  difference is narrow the centring does nothing, or a little harm. The figures
  are in the comment on the placement in `index.html` and in the 0.8.2-alpha
  entry above, which is where the uniform claim this sentence used to make was
  narrowed.

  The canvas is asked for `geometricPrecision` text and no kerning. That is
  insurance rather than what makes the centring worth having: chromium honours
  the fractional position either way, so an engine that rounded a glyph's
  position to a whole pixel - and snapped the inset back to zero - is the case
  the request covers rather than the case this build is in. The cell is measured
  under the same tuning it is drawn under, or the figure would be the hinted
  width while the drawing used the precise one. Both properties are set behind a
  capability check and neither has a fallback, because neither has anything to
  fall back to: a context without them draws the grid exactly as this build drew
  it before.

### Fixed

- The free flight's kill pairing read a contact as a tracer nothing drew when
  the frame's two ends had failed for opposite reasons. `unlit` says a block was
  drawn with no tracer on it and `hidden` says there was no block drawn to read,
  and one of each means both halves of the pair were drawn during the frame and
  never in the same reading - out at the far end of the tunnel, where a frame's
  travel is worth several rows, a tracer can climb out of the play area as the
  block it met comes up into it. The contact the sweep took sits on a step
  between the two ends, so neither end speaks for it; the ranking preferred
  `unlit` and reported the frame as a kill with no bolt behind it. It abstains
  now, which is what `hidden` already meant for a shot raised inside the frame
  that resolved it.

### Internal

- The page's re-seating of a run on a new grid is a function of its own,
  `seatGrid`, lifted out of `handleResize` the way `fitGrid` already was and
  exported through `test/helpers.mjs`. What is left in the handler is the
  window's business - the canvas, the font string, the CSS variables - while the
  one place a resize reaches into a live run is now somewhere the suite can
  reach. Both it and the `frame()` branch that draws the too-small notice sat
  below the `// ===== Canvas Setup & Sizing =====` marker, so a browser was the
  only thing that had ever checked either.

  Pinned at both ends and across the round trip: re-seating a playing run at a
  grid under the floor and again at one above it leaves `mode`, `score` and
  `distance` untouched and leaves the buffer at the new grid's size, the
  starfield is re-laid inside every grid it is seated on, the handler is read as
  source to confirm it still routes through the lift, and the notice branch is
  read to confirm it returns before the run is advanced. Confirmed live in a
  chromium window: a run at 900x600 taken down to 200x120 and back came up on
  the same run, score 701 both ways down and `fits` false in between.

  Browser only. A terminal cannot be made smaller than the grid it is showing,
  so the CLI build has no equivalent and `test/parity.test.mjs` has nothing to
  pair any of it with.

- `BULLET_SPEED` and `BULLET_LIFE_SLACK` are named constants in both builds, and
  `test/parity.test.mjs` holds them to the same figures along with the draw
  distance they are sized against.
