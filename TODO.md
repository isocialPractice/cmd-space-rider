# TODO — CMD Space Rider

## Current

The work queued for the next run, moved from the roadmap sections below.
Each item keeps a nested `From:` line recording the section it came from, so
its origin survives archiving into `## Complete`.

### Create and Deploy GitHub Pages Override

### Code Review Override - the new refusal cases' comment says the suite was blind to a rewrite it was already catching

#### Found Issues

- [ ] The comment over the refusal block says the rewrite passed every case here
  - **Issue**: the comment this turn wrote over the refusal loop,
    `test/docs-site.test.mjs:1332-1340`, closes "so the one rewrite this bargain
    exists to stop, a `borderWidth` that found the first length-looking token
    rather than the first token, would have answered 2px for a 1px border in
    silence and passed every case here". It would not have passed every case
    here, and the `TODO` item this turn worked said so in as many words: "The
    existing refusal does catch the likeliest rewrite ... `framing` would throw
    its own 'does not resolve' message against that case's `/cannot resolve/`".
    Verified by making the rewrite. Taken literally - the first token matching a
    number and a unit - it fails earlier still, at `BORDER_FORMS`' `{ border:
    'var(--s2) solid red' }`, which is 16px through a token no length pattern
    matches; so the form the claim has to be tested against also takes a `var()`
    and `thin`/`medium`/`thick`, and with that one `BORDER_FORMS` passes whole.
    The test then fails at `test/docs-site.test.mjs:1342`, the width-less
    `{ 'border-top': 'solid red' }` the block already held: the rewrite leaves
    that side no width of any kind, so `framing` throws its own "does not
    resolve" where the case matches `/cannot resolve/`, and `assert.throws`
    fails on the message. The two new entries never run at all - they sit behind
    the width-less one in the same loop, and the runner stops a test at its
    first failed assertion. With that entry dropped, both do answer 2 for a 1px
    border in silence, which is the half of the claim that holds. So the comment
    tells a later reader the suite before 0.16.27 said nothing about this
    rewrite, when what it said was the right failure under a misleading name,
    and it credits the two cases with reporting a failure they are behind.
  - **Goal**: say what the cases hold and what they report, which are not the
    same thing here. The comment should state that the rewrite was already
    failing the width-less refusal by a message mismatch - a failure that names
    the `border-style` route rather than the shorthand now answering 2px - and
    that the two new entries pin the inputs both readers' comments cite rather
    than being what a run would see fail. Weigh the ordering while it is open:
    the two out-of-order entries ahead of the width-less one would make the
    motivating rewrite report the input it is actually about, and no figure
    moves either way, since all three throw today and the suite is 1005 green
    before and after. `BORDER_FORMS`, the `/cannot resolve/` match and the
    `borderWidth` docstring all stay as they are - the docstring's claim that
    the refusal cases "pin the path all three take" is true as written. The
    `CHANGELOG` entry for 0.16.27 carried the same claim and has already been
    corrected, so this is the one place left stating it.
  - From: Code Review Override - the new refusal cases' comment says the suite was blind to a rewrite it was already catching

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

> 284 earlier items in `TODO-archive.md`, newest last.

- [x] **Border Style Gate**: A `border-top` or `border-bottom` is drawn height `framing` does not count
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
- [x] Border Style Gate 1
  - **Issue**: `framing` at `test/docs-site.test.mjs:937-965` now reads a border
    width from four routes, and counts every one of them whether or not the box
    states a style that draws it. `border-style`'s initial is `none`, and a side
    whose style is `none` or `hidden` is drawn at nothing however wide it is
    stated. So `.nav-bar { border-width: 8px 0 }` with no style beside it draws no
    border at all, and the wide walk reports 76px against the 60px `--bar`
    declares; `.nav-bar { border-top-width: 8px }` is the same reading by the
    per-side route, at 68px. Both are introduced by 0.16.25: until it, `framing`
    read `borderWidth(decl.border ?? '0')` and nothing else, so a `border-width`
    with no `border` key answered 0, which is what a browser draws. The forms that
    state a style in the shorthand - `border: 1px solid red`, `border-top: 8px
    solid red` - are right as they stand, and so is the whole of the sheet the
    repository ships, which states a style wherever it states a width. This
    direction fails loudly rather than quietly, which is why it was queued rather
    than fixed in the review turn: `docs: the bar draws the height --bar declares,
    and the offsets clear it` asserts the drawn height equals `--bar`, so a border
    nobody can see reads as a taller bar and sends a reader to the wrong term. The
    other half of the same gate - a style stated with no width, drawn at the 3px
    `medium` initial and read as 0 - was the quiet direction and was fixed in that
    turn, by refusing it.
  - **Goal**: read the side's style beside its width and return 0 for a side whose
    style is absent, `none` or `hidden`, so `framing` answers the width a browser
    uses rather than the width the sheet states. The style comes off the same four
    routes the width does, in the same preference order - `border-${side}-style`,
    then the style token of `border-${side}`, then `border-style` by the
    one-to-four order, then the style token of `border` - which needs a
    `borderStyle` helper beside `borderWidth`, matching the nine style keywords
    rather than taking a token by position, since a shorthand may write the three
    components in any order. This is queued rather than done because it is not a
    local edit: it changes what the helper means, from the widths the sheet states
    to the widths a browser draws, and three of the twelve sets in `BORDER_FORMS`
    assert the stated figure today and have to move with it - `border-width: 8px 0`
    from 16 to 0, `border-width: 1px 2px 3px 4px` from 4 and 6 to 0 and 0, and
    `border-width: 1px` beside `border-top: 8px solid red` from 9 to 8, since only
    the side that names a style draws. The refusal added in 0.16.25 for a style
    with no width stays as it is and is the case to read first; keep the three sets
    beside it that pin `none`, `hidden` and a width the style answers for. No
    figure any geometry case asserts today may move: every border in
    `docs/assets/style.css` states a style wherever it states a width, which is
    what makes this a latent reading rather than a wrong figure on the site.
  - From: Code Review Override - the border longhand framing does not take
- [x] The fold's refusal names neither the sheet nor the rule it was reading
  - **Issue**: `foldDeclaration` at `test/page-style.mjs:144-159` throws naming the
    two property names of the pairing it cannot hold and nothing else. It runs at
    two depths, and at the first of them - inside `declarations`, as `parseRules`
    walks every rule in the sheet - a single rule anywhere in a 400-line stylesheet
    refuses the whole sheet, so `styleSheet` throws before any caller has named a
    selector. Add `border-width: 1px` under an existing `border-top` in
    `docs/assets/style.css` and the message is "border-width replaces part of
    border-top and leaves the rest standing...", with no file, no selector and no
    line - and every test that reads that sheet fails with it at once, which is 24
    cases in `test/docs-site.test.mjs` plus the resolver's own. The sheet-wide
    guard above it in the same file is the comparison: it names each offending
    selector in its message, for exactly this reason.
  - **Goal**: carry the selector into the message. `declarations` is called from
    `parseRules` with the rule's body and already has the prelude in hand, and
    `foldDeclarations` is called from `declarationsFor` and from `declIn` with the
    rule whose declarations it is folding, so both depths can pass a `what` the way
    `lengthPx` already takes one. The pairing itself and the decision to refuse it
    are right and do not change; this is the message a future author of the sheet
    reads when they hit the one path the guard exists to catch.
  - From: Code Review Override - the style that decides whether a stated border width is drawn
- [x] The two border readers disagree in comment about where a width sits
  - **Issue**: `borderStyle`'s comment at `test/docs-site.test.mjs:783-788` justifies
    `borderWidth` taking the leading token with two clauses its own examples refute.
    It names `border: solid 1px red` and `border: red 1px solid` as the same
    declaration and then says "only the width is reliably first", when the width is
    the second token in both of them; and it says "a shorthand that leads with
    something else states no width at all", when `border: solid 1px red` leads with
    a style and states a width of 1px. The clause after those two is the true reason
    and is the one the code actually rests on - `px` refuses the non-length token
    `borderWidth` hands back, so `framing({ border: 'solid 1px red' })` throws
    rather than answering 2px, and the existing refusal case for
    `{ 'border-top': 'solid red' }` pins exactly that. No input makes the code
    wrong, which is why this is a comment finding and not a fix: the cost is that
    the next author to extend `borderWidth` to read an out-of-order shorthand is
    told there is nothing there to extend. `borderWidth`'s own comment at 761-763
    says the same untrue thing more plainly - "The width out of a border shorthand,
    which leads with it" - and 0.16.26 left it standing beside a new comment that
    correctly says the three components may be written in any order, so the file now
    holds two adjacent comments contradicting each other about the one fact the pair
    of readers is built on.
  - **Goal**: say the true property in both comments. No component of a border
    shorthand is reliably first; `borderWidth` takes the leading token anyway
    because an out-of-order shorthand hands it something that is not a length and
    `px` refuses it loudly, which is the module's standing bargain rather than a
    claim about where the width sits. `borderWidth`'s "which leads with it" moves
    with it; the rest of that sentence - "the all-sides `border` and a per-side
    `border-top` alike, since both are the same three components in the same order"
    - is about the two shorthands carrying the same components as each other and is
    right as it stands. Settle the two "one place" claims while there: 783 calls
    keyword matching "the one place this differs from `borderWidth` above" and
    `framing`'s last paragraph at 976-980 calls the side shorthand's `?? 'none'`
    reset "the one place the two halves read their routes differently", and both
    cannot be the one place. The reset is not in fact a difference between the two
    halves - the width half never falls through a present `border-<side>` either,
    since `borderWidth` returns a token for any value a key holds - so the matching
    strategy is the difference and the reset is the same behaviour reached a
    different way. Nothing about a figure changes: `BORDER_FORMS` and the refusals
    after it stay exactly as they are, and a style in the leading position is
    already pinned by the `{ 'border-top': 'solid red' }` case, which a positional
    reader taking the second token would fail.
  - From: Code Review Override - the width reader's comment says a border shorthand leads with its width
- [x] No case pins the refusal the width reader's bargain rests on
  - **Issue**: the two comments rewritten this turn rest `borderWidth` on a
    bargain rather than on position, and both name the input that bargain is
    paid in. `test/docs-site.test.mjs:765-775` says `border: solid 1px red`
    hands the style back and `border: red 1px solid` hands back the colour, and
    791-800 says `framing({ border: 'solid 1px red' })` "throws out of `px`
    rather than answering 2px for a 1px border". Neither input is in the suite.
    `BORDER_FORMS` at 1194-1282 states every form the sheet may write, and the
    refusals after it cover `{ 'border-top': 'solid red' }` at 1329-1333 and the
    three `border-style` routes at 1343-1353 - every one of them width-first or
    width-less, and not one of them out of order. So the claim the pair of
    readers is now built on is the claim nothing holds them to. The existing
    refusal does catch the likeliest rewrite: a `borderWidth` that found the
    first length-looking token instead of the first token would hand back
    undefined for `solid red`, and `framing` would throw its own "does not
    resolve" message against that case's `/cannot resolve/`. It says nothing
    about `border: solid 1px red`, which the same rewrite would answer 2px for
    in silence - the comment's own counter-example passing as an improvement.
    Verified against the readers as they stand: both shorthands throw `carries a
    length this resolver cannot resolve`, on `solid` and on `red` respectively.
  - **Goal**: add the two out-of-order shorthands to the refusal block after
    `BORDER_FORMS`, beside `{ 'border-top': 'solid red' }` and on the same
    `/cannot resolve/` match, so the bargain is held to the inputs the comments
    cite rather than only to the width-less ones: `{ border: 'solid 1px red' }`
    for a style in the leading position and `{ border: 'red 1px solid' }` for a
    colour in it. Nothing else moves. `BORDER_FORMS` stays exactly as it is,
    since neither input is a form either sheet writes and neither answers with a
    figure, and the comments need no further edit - this is the case that makes
    them true of the suite as well as of the code.
  - From: Code Review Override - the refusal the width reader's bargain rests on is pinned by nothing
