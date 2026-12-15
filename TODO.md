# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### Code Review Override - the border longhand framing does not take

#### Found Issues

- [ ] A `border-top` or `border-bottom` is drawn height `framing` does not count
  - **Issue**: `framing` at `test/docs-site.test.mjs:873-878` reads padding
    through the longhand where one is stated and the shorthand otherwise, and
    reads the border through `borderWidth(decl.border ?? '0')` and nothing else.
    So a `border-top` or `border-bottom` longhand is drawn height no box read
    through `framing` counts, which is every box in the bar's height sum: the
    bar's own, each of the three children, each control, and the menu's list
    item. The walk already knows this for one box and works around it by hand -
    `barIn` reads the nav's own `border-bottom` through `borderWidth` at
    1533-1538 with the comment "a longhand `framing` does not take" - and nothing
    covers the rest. Verified on an otherwise unchanged sheet, each alone, all 23
    cases in `test/docs-site.test.mjs` green: `.nav-bar { border-top: 8px solid
    red }` leaves the wide walk reporting 60px against the 60px `--bar` declares
    while `.nav` draws 68px, exactly the 68px `--clear` resolves to, so the `--s2`
    gap picked to sit under the bar is gone and an anchored heading lands flush
    against it; `.menu a { border-top: 8px solid red }` takes the entry to a 50px
    box and the bar to the same 68px; `.brand { border-bottom: 20px solid red }`
    makes the brand the tallest child at 44px against the menu's 42px and draws
    62px; and `.menu > li { border-top: 2px solid red }` is the one form of the
    list item's box that 0.16.24 did not close, for this reason. `border-width` is
    the same hole by a second route - it sets no `border` key at all, so the
    `?? '0'` answers for it - and
    `.nav-bar { border-width: 8px 0; border-style: solid }` draws 16px of bar
    nothing counts with the same 23 cases green.
  - **Goal**: read the block and inline border of a box the way its padding is
    already read - the per-side longhand where one is stated, then `border-width`,
    then the `border` shorthand - so `framing` answers for the same set of forms
    on both halves of what it sums. The shared helper is the place, since the
    nav's hand-read `border-bottom` exists only because the helper could not take
    it and should collapse back into it once it can. One thing has to be settled
    first and is why this is not a one-line change: `declIn` and
    `declarationsFor` fold declarations with `Object.assign`, which keeps a
    longhand key and a shorthand key side by side, so a sheet stating `border-top:
    8px` in one rule and `border: 1px solid` in a later one leaves a reader that
    prefers the longhand answering 8px where a browser answers 1px. Decide whether
    the resolver models a shorthand resetting the longhands it writes - which is
    `test/page-style.mjs`, pinned by `test/page-style.test.mjs` - or whether
    `framing` refuses a decl carrying both, and say which in the comment. The
    figures every case asserts must not move: no box in the sheet states a border
    longhand on the block axis today, and the nav's `border-bottom` is the one
    longhand read at all.
  - From: Code Review Override - the border longhand framing does not take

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

> 279 earlier items in `TODO-archive.md`, newest last.

- [x] The bar's block margin is the height premise nothing reads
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
- [x] The bar's own box is read in one cascade and spent on both layouts
  - **Issue**: `around` at `test/docs-site.test.mjs:1428-1430` and the block
    margin 0.16.22 added beside it at 1462-1474 both read
    `style.declarationsFor('.nav-bar')` and `style.declarationsFor('.nav')`,
    which `test/page-style.mjs` answers out of the top-level cascade with every
    at-rule left out. `barIn` at 1476 then adds that one figure to each layout's
    tallest child and compares the sum with that layout's own `--bar`, so the
    narrow bar is measured with the wide bar's padding, the wide nav's border
    and the wide margin. Every child in the same walk is read with
    `declIn(layout, selector)`, which folds the width blocks that side of the
    boundary in, so the bar's own box is the one term of the sum that does not
    follow the layout. Verified: with
    `@media (max-width: 950px) { .nav-bar { margin-top: 16px; } }` added to
    `docs/assets/style.css:353` and nothing else touched, all 23 cases in
    `test/docs-site.test.mjs` pass and the narrow walk goes on reporting 50px
    against the 50px that layout's `--bar` declares, while `.nav` draws 66px -
    past the 58px `--clear` resolves to there, so every in-page anchor and the
    top of the page frame land under the narrow bar with the case green. Narrow
    `.nav-bar { padding-top: 24px }` takes it the same way, and `--bar`'s own
    narrow term is four `--s2` of which two are that padding, so this is the
    half of the narrow figure the sheet is most likely to restate.
  - **Goal**: read the bar's own box in the layout being walked - `declIn(layout,
    '.nav-bar')` for the padding and the block margin and `declIn(layout, '.nav')`
    for the border - so `around` and the margin pair are computed inside `barIn`
    per layout rather than once above it. The two assertion messages should name
    the layout the way the `--bar` comparison below them already does, since the
    same stated length can be right in one layout and wrong in the other. The
    figures the case asserts today do not change: `.nav-bar` and `.nav` are
    stated only at the top level, so both layouts resolve to what is read now,
    and the suite must stay green on an unchanged sheet. The inline pair at
    1344-1356 already reads `declIn('wide', '.nav-bar')` and answers for the wide
    row alone, so it is right as it stands and does not move.
  - From: Code Review Override - the bar height premises the per-layout walk does not reach
- [x] A child's block margin is bar height nothing counts
  - **Issue**: `framing` at `test/docs-site.test.mjs:838-843` takes padding and
    border and no margin, and it is what `barIn` adds to each child's content
    height. The zero-margin walk at 1404-1411 stops a margin reaching `.menu`,
    `.sub` and `.menu li`, which is the prose rhythm arriving at the lists;
    `.brand` and `.nav-toggle` are the bar's other two children, both named in
    `BAR_CHILDREN` at 928-945, and neither is in that walk. `.nav-bar` is
    `display: flex` with `align-items: center`, so a flex item's cross-axis
    margin is part of its outer hypothetical size and the line's cross size is
    the largest of those: a block margin on either child is drawn bar height.
    0.16.22 closed the bar's own block margin and its comment at 1443-1444 says
    plainly that a child's is `framing`'s to answer, which nothing answers.
    Verified: with `.brand { margin-top: 24px }` added at
    `docs/assets/style.css:121` and nothing else touched, all 23 cases pass and
    the wide walk goes on reporting 60px against the 60px `--bar` declares, while
    the brand's outer box is 48px against the menu entry's 42px and `.nav` draws
    66px - past the 68px `--clear` by less than the `--s2` gap it was picked for,
    and past it outright at 32px of margin. Narrow
    `.nav-toggle { margin-top: 16px }` is the same reading on the layout whose
    bar that button decides.
  - **Goal**: hold each bar child's block margin to nothing where the bar's own
    is now held - `auto`, which adds nothing to the line's cross size because an
    auto cross-axis margin is resolved only after that size is known, or a zero
    length - walked over `barChildren` rather than listed, so a fourth child
    added to the bar is covered the way the `BAR_CHILDREN` comparison at
    1422-1425 already covers it.
    Read per layout with `declIn`, since `.nav-toggle` is `display: none` in the
    wide layout and in flow in the narrow one. `framing` itself does not gain a
    margin term: it is read by `docs: the caret button draws the same box as the
    link beside it` and by the dropdown room walk, where a margin is not part of
    the box either is comparing, so the check belongs beside the bar's own pair
    and not inside the shared helper. `.menu`, `.sub` and `.menu li` keep the
    walk they have - it asserts a `margin` is declared at all, which is the
    prose-rhythm premise and not this one.
  - From: Code Review Override - the bar height premises the per-layout walk does not reach
- [x] The narrow bar's documented formula is one the sheet stopped writing
  - **Issue**: `DESIGN_LANGUAGE.md:212-215` gives the narrow bar as "the MENU
    button instead and comes to `--s7` plus 2px, 50px", and closes the bullet
    with "Every term is a token the thing itself uses, so the declared height and
    the drawn one move together". The sheet declares
    `--bar: calc(14px + 4 * var(--s2) + 4px)` at `docs/assets/style.css:352`, and
    the comment above it at 344-351 records that it was rewritten out of `--s7`
    on purpose, because "`--s7` folded the button's own box together with the
    bar's padding into one token that named neither, so a change to `--s2` moved
    the wide `--bar` above and left this one declaring a height nothing drew".
    So the document still states the formula the change replaced, directly before
    the sentence the change was made to make true, and `--s7` appears nowhere in
    the narrow block. The sum is right - `--s7` is 48px and 48 + 2 is the same
    50px - so a reader checking the figure finds it and a reader checking the
    terms finds a different three. The wide half of the same bullet is exact and
    matches `--bar: calc(var(--s5) + 4 * var(--s2) + 4px)` term for term, which
    is what the narrow half was rewritten to match.
  - **Goal**: give the narrow bar in the terms the sheet writes - the MENU
    button's 14px line box with `--s2` above and below it inside a 1px border,
    in the bar's own `--s2` padding, under the nav's 2px border, 50px - so the
    bullet's closing sentence is true of both layouts and the two halves are
    read the same way. The 50px figure, the wide half and the rest of the bullet
    are right as they stand and do not move. Nothing in `docs/assets/style.css`
    changes: the sheet is the side that is correct.
  - From: Code Review Override - the bar height premises the per-layout walk does not reach
- [x] A control's block margin inside a bar child is bar height nothing counts
  - **Issue**: 0.16.23 holds every direct child of `.nav-bar` to a zero block
    margin at `test/docs-site.test.mjs:1540-1548`, which closes the margin on
    `.brand`, `.nav-toggle` and `.menu`. The box each of those children is
    measured as is not its own, though: `BAR_CHILDREN` at 928-945 reads
    `.brand svg` for the mark, and `controlHeight` at 881 for `.menu a`,
    `.has-sub > button` and `.has-sub > .sub-toggle`, and `controlHeight` is the
    line box plus `framing` - padding and border, and no margin, its own comment
    at 876-880 naming the three things it takes. So a margin stated on a control
    inside a bar child is drawn bar height that no walk reads: `.menu > li` is a
    flex item of `.menu` and its height is the entry's margin box, and the mark
    and the text in `.brand` are flex items of the brand. Verified: with
    `.menu a { margin-top: 8px }` added to `docs/assets/style.css` and nothing
    else touched, all 23 cases in `test/docs-site.test.mjs` pass and the wide
    walk goes on reporting 60px against the 60px `--bar` declares, while the
    entry's margin box is 50px and `.nav` draws 68px - exactly the 68px `--clear`
    resolves to, so the `--s2` gap picked to sit under the bar is gone and an
    anchored heading lands flush against it, and at 16px of margin the bar is
    76px and the heading is under it. `.has-sub > button { margin-top: 8px }`
    takes it the same way on the caret, and `.brand svg { margin-top: 24px }`
    takes the brand to a 48px line and the bar to 66px with the same 23 cases
    green.
  - **Goal**: hold the block margin of every selector a bar child's height is
    read from to nothing, where that height is read, so the term is closed at the
    same depth the sum is built at. Derive the selectors rather than listing them
    beside `BAR_CHILDREN` - the table already states the children and the walk
    at 1424-1428 already asserts it names exactly the ones the markup holds, so a
    second hand-written list would be the thing that drifts. Read per layout with
    `declIn` the way the children's own pair is, and keep `framing` free of a
    margin term for the reason 0.16.23 recorded: the caret-box case and the
    dropdown room walk both read it to compare boxes a margin is no part of.
    `auto` stays allowed on the same reading as the children's - it adds nothing
    to a flex line's cross size - and the figures the case asserts today must not
    move, since no control in the sheet states a block margin.
  - From: Code Review Override - the margin a bar child's own control carries
