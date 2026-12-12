# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### Code Review Override - the bar's own margin in the axis the room test does not use

#### Found Issues

- [ ] The bar's block margin is the height premise nothing reads
  - **Issue**: 0.16.21 read `.nav-bar`'s inline margin at
    `test/docs-site.test.mjs:1344-1356`, which closes the premise `docs: no
    dropdown entry is written past the room its panel has` rests on. The other
    axis of that same `margin: 0 auto` lands in a different premise, in `docs:
    the bar draws the height --bar declares, and the offsets clear it`, and
    nothing reads it. `around` at 1423-1426 is the bar's `padding-top`, its
    `padding-bottom` and `.nav`'s `border-bottom` width, and `framing` at
    728-733 takes padding and border and no margin at all, so neither the bar's
    own block margin nor any child's reaches the figure the walk compares with
    `--bar`. The zero-margin walk at the top of the same case stops it for
    `.menu`, `.sub` and `.menu li`, which is the prose rhythm reaching the
    lists, and not for the bar. `.nav` is `position: fixed`, so it is a block
    formatting context and a child's block margin cannot collapse out of it -
    it is drawn height. Verified: with `.nav-bar` at `margin: 8px auto` and
    nothing else touched, all 23 cases in `test/docs-site.test.mjs` pass and
    the walk goes on reporting 60px against the 60px wide `--bar` declares,
    while a browser draws `.nav` 76px tall. `--clear` is `calc(var(--bar) +
    var(--s2))`, 68px, so `assert.ok(clear > drawn)` at 1463 compares 68
    against the walk's 60 and passes while the real bar is 8px taller than the
    offset meant to clear it; `html { scroll-padding-top }` and `.wrap`'s
    `padding-top` both read `--clear`, so every in-page anchor and the top of
    the page frame land under the bar. That is the same failure
    `TODO-archive.md:1235` recorded as "The fixed bar is 83px on a desktop, not
    the 50px `--bar` declares", at 8px instead of 33px and with the suite
    green. The narrow layout's 50px `--bar` and 58px `--clear` take it the same
    way.
  - **Goal**: read the bar's own block margin where `around` reads its padding,
    and hold it to nothing - `auto`, which is zero on this axis for a box that
    is not absolutely positioned, or a zero length - so a stated top or bottom
    length fails here rather than leaving `--bar` and `--clear` describing a bar
    the site stopped drawing. Follow the shape the inline pair already uses at
    1344-1356: the longhand where one is stated, otherwise the side out of the
    `margin` shorthand by `side`'s one-to-four order, and the assertion message
    naming the side and the length. `around` and every figure in the case are
    right as they stand and do not move, and the comment above the zero-margin
    walk should say that the three selectors it lists are the prose rhythm
    reaching the lists and that the bar's own margin is read separately. This
    is the bar's own box only; a child's margin is `framing`'s to answer and
    `framing` is read by other cases, so leave it alone.
  - From: Code Review Override - the bar's own margin in the axis the room test does not use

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

> 274 earlier items in `TODO-archive.md`, newest last.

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
- [x] The counted panel start assumes a row as wide as the viewport, and the bar caps itself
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
- [x] The budget's own comment counts four terms where the case rests on five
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
- [x] The bar's own horizontal margin is the half of the shared-origin premise nothing reads
  - **Issue**: 0.16.20 closed the cap half of the premise at
    `test/docs-site.test.mjs:1304-1328` - `bounds[0] + 1 <= capped`, so a cap
    narrowed under the row now fails. The premise the comment beside the brand
    states at 1232-1234 has a second half in the same line of the sheet: "the
    row is under the 1100px `.nav-bar` caps itself to, so `margin: 0 auto` adds
    nothing". The cap is read; the `margin` beside it is not, and nothing else
    in the suite reads it - the zero-margin walk in `docs: the bar draws the
    height --bar declares, and the offsets clear it` lists `.menu`, `.sub` and
    `.menu li`, and not the bar. A stated horizontal margin moves the bar's
    content-box origin off the row's origin while leaving both terms of
    `ROOM = bounds[0] + 1 - start` exactly where they are, which is the same
    shape of failure the cap had. Verified: with `.nav-bar` at `margin: 0 40px`
    and the 1100px cap left alone, all 1,002 tests pass and the case still
    reports 701.37px of start and 249.63px of room for a budget of 24, while a
    browser draws the bar from x=40 - the Development panel starts at 741.37px
    with 209.63px to the 951px row's right edge, a real budget of 19. The
    longest entry written is the 22-character `Contrast as arithmetic`, which
    the sheet then draws to 972.84px: 21.84px past an edge nothing can scroll
    to, and 61.84px past the bar's own right edge at 911px. `margin-left: 40px`
    or a `width` stated under the row does the same thing.
  - **Goal**: read the bar's inline margin where the cap is now read, and hold
    it to what the premise needs - `auto`, which resolves to nothing once the
    cap assertion above has passed, or a zero length; any other stated length
    makes the premise false. The cap assertion and every figure in the case are
    right as they stand and do not move, and the comment at 1304 should say
    which of the two halves it covers once both are read.
  - From: Code Review Override - the other half of the counted row's origin
