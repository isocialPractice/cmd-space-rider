// test/warp.test.mjs — The warp transition: the run's difficulty steps every
// WARP_INTERVAL seconds, and that crossing is announced rather than left to be
// noticed from the field thickening a few seconds later.
//
// The effect is three things at once and each is checked on its own, because
// each can fail without the others: the counter that steps, the walls that
// shift colour, the banner that names the level, and the speed lines that
// thicken down both margins.
//
// Runs against the compiled output in out/, so `npm run build` comes first.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

import { REPO_ROOT, loadBrowserEngine, fakeStorage, rowText, FRAME } from './helpers.mjs';

const require = createRequire(import.meta.url);
const terminal = {
  name: 'terminal',
  ...require(join(REPO_ROOT, 'out', 'game.js')),
  ...require(join(REPO_ROOT, 'out', 'screen.js')),
  ...require(join(REPO_ROOT, 'out', 'render.js')),
  ...require(join(REPO_ROOT, 'out', 'types.js')),
};
const browser = { name: 'browser', ...loadBrowserEngine(fakeStorage()) };

const BUILDS = [terminal, browser];

const HUD_ROWS = 3;
const FOOTER_ROWS = 2;
const BAR = '│';

/** Everything drawTunnel is allowed to leave on a wall column. */
const WALL_CHARS = new Set(['░', '▒', '▓', '█', '╣', '╠']);

/** The floor dot drawTunnel strings between the walls on a near ring row. */
const FLOOR_DOT = '·';

/**
 * The tunnel's own cells, keyed by where they are. Taken below the first row of
 * the play area, which the HUD banners write over, and away from the margin
 * columns the speed lines use.
 */
function wallCells(screen) {
  const out = [];
  for (let y = HUD_ROWS + 1; y < screen.height - FOOTER_ROWS; y++) {
    const row = rowText(screen, y);
    for (let x = 4; x < screen.width - 4; x++) {
      if (!WALL_CHARS.has(row[x])) continue;
      out.push({ at: `${x},${y}`, char: row[x], fg: screen.fg[y * screen.width + x] });
    }
  }
  return out;
}

/** A run with nothing in the tunnel, so only the effect under test draws. */
function quietRun(build, width = 80, height = 24) {
  const game = new build.Game();
  game.startGame();
  const s = game.state;
  s.screenWidth = width;
  s.screenHeight = height;
  s.stars = [];
  s.obstacles = [];
  s.orbs = [];
  s.mines = [];
  s.bullets = [];
  s.particles = [];
  return game;
}

// ----- The counter -----

for (const build of BUILDS) {
  test(`${build.name}: a run opens on warp level 1 with nothing flashing`, () => {
    const s = quietRun(build).state;
    assert.equal(s.warpLevel, 1);
    assert.equal(s.warpFlash, 0);
  });

  test(`${build.name}: crossing the interval steps the level and raises the flash`, () => {
    const game = quietRun(build);
    const s = game.state;

    // Parked a frame short of the boundary, so the next frame is the crossing
    // and nothing before it is.
    s.gameTime = build.WARP_INTERVAL - FRAME / 2;
    game.update(FRAME, {}, {});

    assert.equal(s.warpLevel, 2, 'the first crossing a run ever sees is level 2');
    assert.equal(s.warpFlash, build.WARP_FLASH_TIME, 'the flash opens at its full length');
  });

  test(`${build.name}: the level holds between crossings`, () => {
    const game = quietRun(build);
    const s = game.state;
    s.gameTime = build.WARP_INTERVAL + 5;

    for (let i = 0; i < 30; i++) game.update(FRAME, {}, {});

    assert.equal(s.warpLevel, 2, 'one crossing, one step');
  });

  test(`${build.name}: each further interval steps it again`, () => {
    const game = quietRun(build);
    const s = game.state;

    for (const expected of [2, 3, 4]) {
      s.gameTime = build.WARP_INTERVAL * (expected - 1) - FRAME / 2;
      game.update(FRAME, {}, {});
      assert.equal(s.warpLevel, expected);
      assert.equal(s.warpFlash, build.WARP_FLASH_TIME);
    }
  });

  test(`${build.name}: the flash decays and the pause does not stop it`, () => {
    const game = quietRun(build);
    const s = game.state;
    s.warpFlash = build.WARP_FLASH_TIME;
    s.paused = true;

    game.update(FRAME, {}, {});

    // It decays on the presentation clock the other banners use, so a flash
    // caught by a pause finishes rather than freezing on screen for as long as
    // the player leaves the game sitting there.
    assert.ok(s.warpFlash < build.WARP_FLASH_TIME);
    assert.ok(s.warpFlash > 0);
  });

  test(`${build.name}: a paused run does not cross an interval`, () => {
    const game = quietRun(build);
    const s = game.state;
    s.gameTime = build.WARP_INTERVAL - FRAME / 2;
    s.paused = true;

    for (let i = 0; i < 10; i++) game.update(FRAME, {}, {});

    assert.equal(s.warpLevel, 1, 'the world clock is what crosses, and it is stopped');
  });
}

// ----- The walls -----

for (const build of BUILDS) {
  test(`${build.name}: no transition leaves every wall colour as it was`, () => {
    const state = { warpFlash: 0 };
    for (const color of Object.values(build.C)) {
      assert.equal(build.warpWallColor(color, state), color);
    }
  });

  test(`${build.name}: a transition shifts the whole wall ramp and nothing else`, () => {
    const state = { warpFlash: 1 };
    const walls = [build.C.DARK_BLUE, build.C.BLUE, build.C.BRIGHT_BLUE, build.C.CYAN, build.C.BRIGHT_CYAN];

    for (const color of walls) {
      assert.notEqual(build.warpWallColor(color, state), color, `wall colour ${color} should shift`);
    }
    // The ramp still runs from darkest to brightest after the shift, which is
    // what keeps the tunnel reading as depth rather than as a flat wash.
    const shifted = walls.map((c) => build.warpWallColor(c, state));
    assert.equal(new Set(shifted).size >= 4, true, 'the shifted ramp keeps its steps');

    for (const color of [build.C.RED, build.C.BRIGHT_GREEN, build.C.ORANGE, build.C.GRAY]) {
      assert.equal(build.warpWallColor(color, state), color, `colour ${color} is not a wall`);
    }
  });

  test(`${build.name}: the drawn tunnel is re-coloured and not redrawn`, () => {
    const game = quietRun(build);
    const s = game.state;
    const screen = new build.ScreenBuffer(80, 24);

    build.renderGame(screen, s);
    const before = wallCells(screen);

    s.warpFlash = 1;
    build.renderGame(screen, s);
    const after = wallCells(screen);

    // Read the wall cells alone. The banner takes the top row of the play area
    // and the speed lines take the two columns either side, and both of those
    // are the transition too - they are simply not what this is about.
    assert.deepEqual(after.map((c) => c.at), before.map((c) => c.at),
      'the walls should stand exactly where they stood');
    assert.deepEqual(after.map((c) => c.char), before.map((c) => c.char),
      'and be drawn with the same glyphs');
    assert.notDeepEqual(after.map((c) => c.fg), before.map((c) => c.fg),
      'in different colours');
  });
}

for (const build of BUILDS) {
  test(`${build.name}: the floor dots shift with the walls they run between`, () => {
    // They are drawn in a wall colour rather than a colour of their own, so a
    // transition that shifted the walls and left them alone would string a row
    // of blue dots between two magenta walls. The starfield and the particles
    // draw the same glyph, so the run is emptied of both first.
    const game = quietRun(build);
    const s = game.state;
    const screen = new build.ScreenBuffer(80, 24);

    const dotColors = () => {
      build.renderGame(screen, s);
      const out = new Set();
      for (let y = HUD_ROWS; y < screen.height - FOOTER_ROWS; y++) {
        const row = rowText(screen, y);
        for (let x = 0; x < screen.width; x++) {
          if (row[x] === FLOOR_DOT) out.add(screen.fg[y * screen.width + x]);
        }
      }
      return [...out];
    };

    const before = dotColors();
    assert.deepEqual(before, [build.C.DARK_BLUE], 'the dots are a wall colour to begin with');

    s.warpFlash = 1;
    assert.deepEqual(dotColors(), [build.warpWallColor(build.C.DARK_BLUE, s)],
      'and take that colour where the transition leaves it');
  });
}

// ----- The ramp the figures are counted from -----

/**
 * The four depths drawTunnel ramps its wall glyph through, far to near.
 *
 * Every wall figure in the `glyphInset` comment in `index.html` is counted from
 * this set being exactly these four: 44 glyph-and-size pairs is four glyphs by
 * the eleven sizes `fitGrid` settles on, and the left bearing and the overhang
 * past the cell are each stated per glyph. Nothing asserted the set itself, so
 * one ramp glyph substituted for another, or a band dropped, left four
 * published figures counting a ramp that had moved with the suite still green.
 *
 * A glyph from outside the ramp was already caught, by `a tracer never eats the
 * wall it is clipped against` in test/pulse-cannon.test.mjs, which requires
 * every wall-span cell to be a member of the WALL_CHARS exported from
 * test/engagement.mjs. What a set handed to a check in advance cannot see is a
 * swap inside it, which is what this adds. A fifth band drawn with a glyph the
 * ramp already holds is uncovered here too, since it leaves the distinct set
 * alone.
 *
 * Not WALL_CHARS, which is deliberately wider - it carries the ring ends so the
 * warp checks above can collect a whole wall column's colours. Widening this to
 * match it would defeat the check.
 */
const WALL_RAMP = ['░', '▒', '▓', '█'];

/** What else drawTunnel lays on or between the walls, and is not the ramp. */
const NOT_RAMP = new Set(['╣', '╠', FLOOR_DOT]);

/**
 * The distinct glyphs standing on the wall columns, counted per glyph.
 *
 * The columns are located from `tunnelSpan` and walked outward through the
 * thickness until the row goes blank, rather than collected by matching against
 * a set of characters. That is the point: a glyph this file does not know about
 * is collected rather than filtered away, which is the failure a character
 * filter cannot see.
 */
function rampGlyphs(build, screen) {
  const gameTop = HUD_ROWS;
  const gameBottom = screen.height - FOOTER_ROWS;
  const found = new Map();
  for (let row = gameTop; row < gameBottom; row++) {
    const text = rowText(screen, row);
    const { left, right } = build.tunnelSpan(row, gameTop, gameBottom, screen.width);
    for (const [from, step] of [[left, -1], [right, 1]]) {
      for (let x = from; x >= 0 && x < screen.width; x += step) {
        const char = text[x];
        if (char === ' ' || char === undefined) break;
        if (NOT_RAMP.has(char)) continue;
        found.set(char, (found.get(char) ?? 0) + 1);
      }
    }
  }
  return found;
}

for (const build of BUILDS) {
  test(`${build.name}: the walls are drawn from the four glyphs every wall figure counts`, () => {
    // A 24-row play area crosses all four of the ramp's bands - t runs 0 to
    // 0.95 over 19 rows against boundaries at 0.2, 0.5 and 0.8 - so one quiet
    // render reaches every branch. Checked by the counts below being non-zero
    // rather than by trusting the arithmetic.
    const game = quietRun(build);
    const screen = new build.ScreenBuffer(80, 24);
    build.renderGame(screen, game.state);

    const found = rampGlyphs(build, screen);

    assert.deepEqual(
      [...found.keys()].sort(), [...WALL_RAMP].sort(),
      'drawTunnel left ' + JSON.stringify([...found.keys()]) + ' on the wall columns rather than'
      + ' the four the figures in index.html count - 44 glyph-and-size pairs, the left bearing'
      + ' and the overhang past the cell are all four-by-eleven, and a ramp of any other size'
      + ' makes every one of them wrong'
    );
    for (const glyph of WALL_RAMP) {
      assert.ok(found.get(glyph) > 0, `the ramp's ${glyph} band was not reached at 80x24`);
    }
  });
}

/**
 * The `t` boundaries drawTunnel bands the play area at, far to near.
 *
 * `t` is `(row - gameTop) / (gameBottom - gameTop)`, so the bands these cut are
 * WALL_RAMP's four entries in order: below 0.2 is the far wall, and from 0.8 on
 * is the mouth. The glyph for a band is WALL_RAMP at that band's index rather
 * than a second copy of the table, so the set above and the positions below
 * cannot drift apart.
 */
const BAND_BOUNDS = [0.2, 0.5, 0.8];

/** Which band a row's `t` falls in, as an index into WALL_RAMP. */
function bandOf(t) {
  let band = 0;
  while (band < BAND_BOUNDS.length && t >= BAND_BOUNDS[band]) band++;
  return band;
}

/** A band's half-open `t` range, for naming it in a failure. */
function bandRange(band) {
  if (band === 0) return `t below ${BAND_BOUNDS[0]}`;
  if (band === BAND_BOUNDS.length) return `t from ${BAND_BOUNDS[band - 1]} on`;
  return `t from ${BAND_BOUNDS[band - 1]} to ${BAND_BOUNDS[band]}`;
}

/**
 * The wall glyphs of one rendered frame, kept in the shape the bands are in:
 * one entry per row of the play area, far to near, carrying the band the row
 * falls in and the distinct glyphs standing on its wall columns.
 *
 * Collected the way rampGlyphs does - located from `tunnelSpan` and walked
 * outward through the thickness - and for the same reason, so a glyph this file
 * does not know about arrives rather than being filtered away. What it does not
 * do is flatten the rows together, which is the whole difference: the set is
 * already pinned, and where each member of it belongs is not.
 *
 * A row can legitimately carry no glyph at all. The ring ends overwrite the
 * wall at `tunnelSpan`'s own two columns, so a ring row one cell thick has its
 * only wall cell taken, and at 80x24 three rows come back empty that way - the
 * same three in both builds, since the ring spacing and the thickness ramp are
 * the same arithmetic in each.
 */
function rampRows(build, screen) {
  const gameTop = HUD_ROWS;
  const gameBottom = screen.height - FOOTER_ROWS;
  const out = [];
  for (let row = gameTop; row < gameBottom; row++) {
    const text = rowText(screen, row);
    const { left, right } = build.tunnelSpan(row, gameTop, gameBottom, screen.width);
    const glyphs = new Set();
    for (const [from, step] of [[left, -1], [right, 1]]) {
      for (let x = from; x >= 0 && x < screen.width; x += step) {
        const char = text[x];
        if (char === ' ' || char === undefined) break;
        if (NOT_RAMP.has(char)) continue;
        glyphs.add(char);
      }
    }
    const t = (row - gameTop) / (gameBottom - gameTop);
    out.push({ row, t, band: bandOf(t), glyphs: [...glyphs] });
  }
  return out;
}

for (const build of BUILDS) {
  test(`${build.name}: each depth band of the tunnel is drawn in its own shade glyph`, () => {
    // The glyph is most of what makes the tunnel recede, and until this test the
    // ink was the only half pinned. Read off the canvas a cell at a time under an
    // emulated light scheme, with a warp held open, the four bands cover 14%,
    // 29%, 75% and 86% of their cells: the inks span 507 to 676 of channel
    // distance from the paper, a factor of 1.33, while the cells as painted span
    // 71 to 581, a factor of 8.2. Coverage carries the ramp and the ink trims it.
    // Those percentages are not asserted anywhere - they are a property of one
    // browser's font and nothing here can rebuild them - but they are why the
    // ordering is worth an assertion rather than a comment.
    const game = quietRun(build);
    const screen = new build.ScreenBuffer(80, 24);
    build.renderGame(screen, game.state);

    const byBand = new Map();
    for (const { band, glyphs } of rampRows(build, screen)) {
      for (const glyph of glyphs) {
        if (!byBand.has(band)) byBand.set(band, new Set());
        byBand.get(band).add(glyph);
      }
    }

    // Whether all four bands were reached at all, read before the per-band
    // assertions rather than after them. Order is the whole of what makes this
    // assertable: a band that no row reached leaves its key absent, so read
    // first it fails here and says so, while read last it cannot fail at all -
    // the loop below has by then rejected every missing band by comparing `[]`
    // against `[glyph]`, which reports the glyph choice rather than the band
    // never arriving.
    //
    // A fifth band is not what this catches, and cannot be: `bandOf` returns
    // only 0 through 3, so there is no fifth key to find. One cut inside an
    // existing band is the loop's to report, where that band comes back
    // carrying two glyphs.
    assert.deepEqual(
      [...byBand.keys()].sort((a, b) => a - b),
      WALL_RAMP.map((_, band) => band),
      `the ramp's bands came back as ${JSON.stringify([...byBand.keys()])} rather than all four,`
      + ' so a band the figures count was not reached at 80x24');

    WALL_RAMP.forEach((glyph, band) => {
      assert.deepEqual(
        [...(byBand.get(band) ?? [])], [glyph],
        `band ${band + 1} of the tunnel - ${bandRange(band)} - should be drawn`
        + ` in ${glyph} alone, and came back as`
        + ` ${JSON.stringify([...(byBand.get(band) ?? [])])}. The set test above passes with the`
        + ` tunnel inside out: exchange the far wall's row of drawTunnel's table with the mouth's`
        + ` and the distinct glyphs are unchanged, every count stays non-zero, and both warp ramp`
        + ` tests still pass because they walk inks`
      );
    });
  });

  test(`${build.name}: the shade ramp climbs far to near and never doubles back`, () => {
    // The same statement, derived without BAND_BOUNDS, and that is the whole of
    // what it adds. The map above is the stronger assertion - it cannot pass
    // while this fails, since a band holding one glyph alone makes the compressed
    // draw order WALL_RAMP by itself - so this is not a second net under it. A
    // fifth band cut inside an existing one is caught there rather than here:
    // cut 0.65 to 0.7 out of the third band and draw it in ▒ and `each depth
    // band of the tunnel is drawn in its own shade glyph` is what reports it,
    // because a band coming back as two glyphs is not one glyph alone.
    //
    // What this is for is which of the two to believe. The map keys the glyphs it
    // collects by BAND_BOUNDS, this file's own copy of the t values drawTunnel
    // cuts at, so it answers for the bands as this file has them; a stale copy
    // fails it with the renderer untouched. This reads nothing but draw order -
    // the rows as they are painted, each run of one glyph compressed to a single
    // step, the four steps required to arrive in WALL_RAMP's order - so it stays
    // green on that failure and red when the tunnel really is drawn out of order.
    const game = quietRun(build);
    const screen = new build.ScreenBuffer(80, 24);
    build.renderGame(screen, game.state);

    const steps = [];
    for (const { row, glyphs } of rampRows(build, screen)) {
      assert.ok(glyphs.length <= 1,
        `row ${row} carries ${JSON.stringify(glyphs)}, so one row spans two bands and the ramp`
        + ' has no single depth there');
      const [glyph] = glyphs;
      if (glyph !== undefined && glyph !== steps[steps.length - 1]) steps.push(glyph);
    }

    assert.deepEqual(steps, WALL_RAMP,
      `the tunnel ramps through ${JSON.stringify(steps)} from the far wall to the mouth rather`
      + ` than ${JSON.stringify(WALL_RAMP)}. Read as steps rather than as a set, so a repeat at a`
      + ' new depth is a step of its own and the lightest-to-heaviest order is what carries the'
      + ' depth');
  });

  test(`${build.name}: the wall's thickness cue has two tiers, stepping at t = 2/3`, () => {
    // The glyph ramp above is one of the cues the depth is carried by and the
    // wall's thickness is another, and the thickness had two tiers while reading
    // like three. `max(1, floor(t * 3))` was the expression: `t` is
    // `(row - gameTop) / gameH` over `row < gameBottom`, so it never reaches 1,
    // `floor(t * 3)` never reaches 3, and `max(1, ...)` folded 0 and 1 together -
    // 1 over the first two thirds and 2 over the last, one step at t = 2/3. A
    // browser pass counted it over 150 frames at 1400x900, which is a 140x50 grid
    // - `gameBottom` is 48 there, so 47 is the last row of the play area: every
    // row from 3 to 32 drew 1 cell per side, every row from 33 to 47 drew 2, and
    // no row anywhere drew 3. 0.16.12 wrote the expression as the two tiers it
    // is, which draws the same cells, and this is what holds it there. The case
    // below pins those two ranges at the grid they are counted at; this one holds
    // the rule they come from, at the 80x24 buffer every other case here uses.
    //
    // Pinned rather than repaired into three tiers. The three-tier form steps at
    // 1/3 and 2/3, neither of which is one of the glyph ramp's own boundaries at
    // 0.2, 0.5 and 0.8 either, and a third cell per side takes two more columns
    // out of the visible corridor at the mouth - a decision wanting eyes on a
    // screen. So what this case is for is the next reader who meets the
    // expression and takes the step count off its arithmetic: a tier arriving or
    // leaving fails here and says which.
    //
    // Counted by walking outward from `tunnelSpan` the way `rampGlyphs` does,
    // over WALL_CHARS rather than the four ramp glyphs alone - a ring row has its
    // one wall cell taken by the ring end at `tunnelSpan`'s own column, which is
    // the wall still being drawn there and not a thinner wall.
    const game = quietRun(build);
    const screen = new build.ScreenBuffer(80, 24);
    build.renderGame(screen, game.state);

    const gameTop = HUD_ROWS;
    const gameBottom = screen.height - FOOTER_ROWS;
    const rows = [];
    for (let row = gameTop; row < gameBottom; row++) {
      const text = rowText(screen, row);
      const { left, right } = build.tunnelSpan(row, gameTop, gameBottom, screen.width);
      const sides = [[left, -1], [right, 1]].map(([from, step]) => {
        let cells = 0;
        for (let x = from; x >= 0 && x < screen.width; x += step) {
          if (!WALL_CHARS.has(text[x])) break;
          cells++;
        }
        return cells;
      });
      assert.equal(sides[0], sides[1],
        `row ${row} drew ${sides[0]} wall cells to the left of the corridor and ${sides[1]} to`
        + ' the right, so the two walls are no longer the same thickness at one depth');
      rows.push({ row, t: (row - gameTop) / (gameBottom - gameTop), cells: sides[0] });
    }

    assert.deepEqual(
      [...new Set(rows.map(({ cells }) => cells))].sort((a, b) => a - b), [1, 2],
      'the walls came back '
      + JSON.stringify(rows.map(({ row, cells }) => `${row}:${cells}`))
      + ' - the thickness cue has two tiers, 1 cell per side and 2, and a third would take two'
      + ' more columns out of the corridor at the mouth'
    );

    for (const { row, t, cells } of rows) {
      const want = t < 2 / 3 ? 1 : 2;
      assert.equal(cells, want,
        `row ${row} is at t = ${t.toFixed(4)} and drew ${cells} cells per side where the one`
        + ` step in the cue puts it at ${want} - the step is at t = 2/3, which is where`
        + " `max(1, floor(t * 3))` put it, and a rounded 0.667 in its place moves it by a row");
    }
  });

  test(`${build.name}: the two tiers fall on rows 3-32 and 33-47 at a 140x50 grid`, () => {
    // The row ranges the thickness comment quotes, pinned at the grid they are
    // quoted at. The case above holds the rule - 1 cell per side under t = 2/3
    // and 2 at or over it - at an 80x24 buffer, which is the rule's statement
    // and not the count: three places - `src/render.ts`, `index.html` and the
    // case above - quote the row ranges of a browser pass over 150 frames at
    // 1400x900, and that is a 140x50 grid, where `gameBottom` is 48 and the last
    // row of the play area is 47.
    //
    // Through 0.16.16 all three gave the second tier as rows 33 to 46, which was
    // a reading of a window nothing in the suite opened and one row short at its
    // near end: at 140x50 the second tier is rows 33 to 47, fifteen rows, and row
    // 47 draws 2 cells per side like the fourteen above it. This case was what
    // established that, and the three comments were corrected to 33 to 47 - and
    // told which grid the ranges belong to - in the version after. Pinned here
    // rather than left to the prose, because a count quoted in three files and
    // asserted in none is the state this repository has spent several versions
    // walking back.
    //
    // Counted the way the case above counts, outward from `tunnelSpan` over
    // WALL_CHARS, so a ring row's own column reads as the wall still being
    // drawn there. The grid is the only thing that moves between the two cases.
    const game = quietRun(build, 140, 50);
    const screen = new build.ScreenBuffer(140, 50);
    build.renderGame(screen, game.state);

    const gameTop = HUD_ROWS;
    const gameBottom = 50 - FOOTER_ROWS;
    const tiers = new Map();
    for (let row = gameTop; row < gameBottom; row++) {
      const text = rowText(screen, row);
      const { left, right } = build.tunnelSpan(row, gameTop, gameBottom, screen.width);
      const sides = [[left, -1], [right, 1]].map(([from, step]) => {
        let cells = 0;
        for (let x = from; x >= 0 && x < screen.width; x += step) {
          if (!WALL_CHARS.has(text[x])) break;
          cells++;
        }
        return cells;
      });
      assert.equal(sides[0], sides[1],
        `row ${row} drew ${sides[0]} wall cells to the left of the corridor and ${sides[1]} to`
        + ' the right, so the two walls are no longer the same thickness at one depth');
      if (!tiers.has(sides[0])) tiers.set(sides[0], []);
      tiers.get(sides[0]).push(row);
    }

    const span = (cells) => {
      const rows = tiers.get(cells) ?? [];
      return rows.length ? [rows[0], rows[rows.length - 1], rows.length] : null;
    };
    assert.deepEqual([...tiers.keys()].sort((a, b) => a - b), [1, 2],
      'the walls came back at thicknesses '
      + JSON.stringify([...tiers.keys()].sort((a, b) => a - b))
      + ' - the cue has two tiers at this grid as it does at every other');
    assert.deepEqual(span(1), [3, 32, 30],
      'the first tier should run rows 3 to 32, thirty rows, which is the half of the quoted'
      + ` count that holds; it came back as ${JSON.stringify(span(1))}`);
    assert.deepEqual(span(2), [33, 47, 15],
      'the second tier should run rows 33 to 47, fifteen rows - `gameBottom` is 48 here, so 47'
      + ' is the last row of the play area and draws 2 cells per side, which is what the three'
      + ` comments quoting this range say; it came back as ${JSON.stringify(span(2))}`);
  });

  test(`${build.name}: the corridor's apex is two cells on one ink, 60.8% of the pulse apart`, () => {
    // `drawTunnel`'s comment in index.html says of the two wall cells at the top
    // of the corridor that they are DARK_BLUE over 60.8% of the pulse and BLUE
    // over the other 39.2%, and that the two of them always carry the same ink
    // as each other. Both halves were prose until this case, and the second had
    // already been got wrong the other way - the comment said "each is
    // DARK_BLUE" through 0.16.14, which names one of the two inks the band it
    // belongs to pulses between.
    //
    // Neither half needs a canvas. `pulse` is
    // `sin(time * TUNNEL_PULSE_RATE + row * 0.15) * 0.3 + 0.7`, which carries
    // no column term, so the two cells of one row are at one phase of it and
    // cannot disagree; and `pulse > 0.6` is `sin(...) > -1/3`, which holds over
    // `1 - (PI - 2 * asin(1/3)) / (2 * PI)` of a period - 60.82%. Counted off
    // painted buffers rather than asserted against the expression, so a re-tune
    // of the threshold moves this case rather than passing under it: put
    // `pulse > 0.6` to `pulse > 0.7` and it fails naming 50.00%.
    //
    // The rate is the one thing in that expression this case does not hold, and
    // it cannot: the share is a property of the threshold alone, so the count
    // is the same whatever the sine runs at. `state.time * 3` put to `* 6` read
    // the same 438 of 720 readings and left the whole suite green in both
    // builds, which is what the case below this one now answers - and the
    // window here is read off the same `TUNNEL_PULSE_RATE` it times, so a
    // retune moves both and this case cannot drift off the drawing. Reading
    // the window off a 3 written here is what would make a legitimate retune
    // fail this case: the window would be a fractional number of periods and
    // the count would slide off the figure while the share it describes stayed
    // true of the drawing.
    //
    // Read at 140x45, which is the grid every figure in that comment is counted
    // over: `tunnelSpan` puts the apex at columns 67 and 73 there, and the row
    // is the first of the play area, where `thickness` is 1 per side.
    const game = quietRun(build, 140, 45);
    const screen = new build.ScreenBuffer(140, 45);
    const gameTop = HUD_ROWS;
    const gameBottom = 45 - FOOTER_ROWS;
    const { left, right } = build.tunnelSpan(gameTop, gameTop, gameBottom, 140);

    // One period of the wall pulse, sampled finely enough that the share is the
    // sine's rather than the sampling's: 720 readings put the band below within
    // a seventh of a percent of the closed form. Read off the constant the
    // drawing runs on, which is 2.0944 seconds at its own rate of 3.
    const PERIOD = (2 * Math.PI) / build.TUNNEL_PULSE_RATE;
    const READINGS = 720;
    const inks = [];
    for (let i = 0; i < READINGS; i++) {
      game.state.time = (i / READINGS) * PERIOD;
      build.renderGame(screen, game.state);
      const pair = [left, right].map((x) => screen.fg[gameTop * screen.width + x]);
      assert.equal(pair[0], pair[1],
        `at time ${game.state.time.toFixed(4)} the apex drew ${pair[0]} at column ${left} and `
        + `${pair[1]} at column ${right} - \`pulse\` has no column term, so a row's two wall `
        + 'cells are one ink, and a disagreement means the phase is being taken per column');
      inks.push(pair[0]);
    }

    assert.deepEqual([...new Set(inks)].sort((a, b) => a - b),
      [build.C.DARK_BLUE, build.C.BLUE].sort((a, b) => a - b),
      "the apex should be drawn in band 1's own two inks and nothing else, and came back as "
      + JSON.stringify([...new Set(inks)]));

    const share = inks.filter((ink) => ink === build.C.DARK_BLUE).length / inks.length;
    assert.ok(Math.abs(share - 0.6082) <= 0.01,
      '`pulse > 0.6` is `sin(...) > -1/3`, which holds over 60.82% of every period, so the '
      + `apex's DARK_BLUE share should be that; counted ${(100 * share).toFixed(2)}%`);
  });

  test(`${build.name}: the apex times one pulse period at 2 * PI / TUNNEL_PULSE_RATE`, () => {
    // The rate the walls pulse at, held off the drawing rather than off the
    // expression that draws with it. Until 0.16.16 it was the literal 3 written
    // into `src/render.ts` and `index.html` and asserted nowhere: put to `* 6`
    // in both files, with `tsc` rerun, all 996 cases stayed green - the apex
    // case above included, because that case reads a *share* of a period and a
    // share is a property of the threshold alone. The rate was quoted in prose
    // in both renderers' comments and in test/palette-contrast.test.mjs, which
    // is the state four versions went on for the hint row's ink.
    //
    // What separates one rate from another is the length of a period, and the
    // apex's own ink is a reading of it. Band 1 is DARK_BLUE wherever
    // `pulse > 0.6` and BLUE below it, so the reading at which it falls from the
    // first to the second comes once per period and two successive falls are one
    // period apart: 2.0944 seconds at a rate of 3, 1.0472 at 6, 1.5708 at 4.
    //
    // Timed rather than counted, which is the trap to avoid here - a count of
    // the transitions does not separate every rate. Over a window of
    // `2 * PI / 3` a rate of 4 flips twice, exactly as 3 does, so a case built
    // on the count would pass at 4 and report the rate held. What a count reads
    // is the number of crossings of `sin(...) = -1/3` the window spans, and
    // that moves at some wrong rates and not at others: counted from the apex's
    // own phase of `row * 0.15` at row 3, a rate of 6 flips four times and 5
    // flips three, while 3.5 and 4 flip twice, exactly as 3 does. Whole periods
    // in the window are not what decides it - 5 holds one of them, the same as
    // 3 and 4 - so a count separates some wrong rates and misses the one
    // nearest the constant, which is why the gap is timed instead.
    //
    // The window is read off `TUNNEL_PULSE_RATE`, so a deliberate retune moves
    // this case with it rather than failing it. What that leaves the case
    // holding is the drawing against the constant: a 6 written back into either
    // `pulse` line under a constant still reading 3 halves every gap below and
    // fails here, which is the whole of what nothing held before.
    const RATE = build.TUNNEL_PULSE_RATE;
    const PERIOD = (2 * Math.PI) / RATE;
    // Three declared periods, so two successive falls are inside the window
    // whatever phase it opens on - two would be enough at the declared rate and
    // not at half of it, where the window holds one and a half periods and can
    // catch a single fall. 360 readings to a declared period, so a gap is
    // resolved to 0.28% of one, against a miss of 25.0% at the nearer of the
    // two rates this case is built to catch: a rate of 4 holds a period of
    // 1.5708s against the declared 2.0944s, a quarter of the declared figure,
    // and 6 misses by half of it. That is the margin to size a re-sampling
    // against, and not a floor over every wrong rate - one arbitrarily close to
    // 3 misses by arbitrarily little, and what catches it is the assertion's own
    // tolerance of one `STEP` below rather than any figure quoted here.
    const WINDOW = 3 * PERIOD;
    const READINGS = 1080;
    const STEP = WINDOW / READINGS;

    // Read at 140x45 on the corridor's first row, as the apex case above is,
    // and off the left cell alone - that the right one agrees with it is what
    // the case above walks, over the same grid and the same row.
    const game = quietRun(build, 140, 45);
    const screen = new build.ScreenBuffer(140, 45);
    const gameTop = HUD_ROWS;
    const gameBottom = 45 - FOOTER_ROWS;
    const { left } = build.tunnelSpan(gameTop, gameTop, gameBottom, 140);

    // Each fall is timed at the midpoint of the two readings that straddle it,
    // which puts it within half a step of where the sine crossed.
    const falls = [];
    let prev = null;
    for (let i = 0; i < READINGS; i++) {
      game.state.time = i * STEP;
      build.renderGame(screen, game.state);
      const ink = screen.fg[gameTop * screen.width + left];
      if (prev === build.C.DARK_BLUE && ink === build.C.BLUE) {
        falls.push(i * STEP - STEP / 2);
      }
      prev = ink;
    }

    assert.ok(falls.length >= 2,
      `the apex fell from DARK_BLUE to BLUE ${falls.length} time(s) over ${WINDOW.toFixed(4)}s, `
      + `which is three periods of the declared rate of ${RATE} - a window that holds fewer `
      + 'than two falls is a pulse running slower than the constant says, so there is no gap '
      + 'to time');

    for (let i = 1; i < falls.length; i++) {
      const gap = falls[i] - falls[i - 1];
      assert.ok(Math.abs(gap - PERIOD) <= STEP,
        `two successive DARK_BLUE-to-BLUE falls at the apex were ${gap.toFixed(4)}s apart, `
        + `and one period of \`sin(time * ${RATE})\` is ${PERIOD.toFixed(4)}s - the pulse is `
        + `being drawn at a rate of ${(((2 * Math.PI) / gap)).toFixed(4)} rather than the `
        + `${RATE} TUNNEL_PULSE_RATE declares, so the drawing and the constant have drifted `
        + `apart (timed to ${STEP.toFixed(4)}s, one sampling step)`);
    }
  });
}

// ----- The banner -----

for (const build of BUILDS) {
  test(`${build.name}: the banner names the level while the flash is live`, () => {
    const game = quietRun(build);
    const s = game.state;
    s.warpLevel = 3;
    s.warpFlash = 1;
    const screen = new build.ScreenBuffer(80, 24);

    build.renderGame(screen, s);
    assert.match(rowText(screen, HUD_ROWS), />> WARP LEVEL 3 <</);
  });

  test(`${build.name}: no flash, no banner`, () => {
    const game = quietRun(build);
    game.state.warpLevel = 3;
    const screen = new build.ScreenBuffer(80, 24);

    build.renderGame(screen, game.state);
    assert.doesNotMatch(rowText(screen, HUD_ROWS), /WARP LEVEL/);
  });

  test(`${build.name}: the debug label keeps the row it already owns`, () => {
    const game = quietRun(build);
    const s = game.state;
    s.debugMode = 'chaos';
    s.warpLevel = 2;
    s.warpFlash = 1;
    const screen = new build.ScreenBuffer(80, 24);

    build.renderGame(screen, s);
    const row = rowText(screen, HUD_ROWS);

    // A debug run carries its label for the whole run, so a banner blinking
    // over it for two seconds would take away the one thing that says which
    // scenario is being flown.
    assert.match(row, /DEBUG: CHAOS PROTOCOL/);
    assert.doesNotMatch(row, /WARP LEVEL/);
  });

  for (const [width, height] of [[60, 20], [80, 24], [128, 45]]) {
    test(`${build.name}: a flash inside a section is the warp banner alone, ${width}x${height}`, () => {
      // The oldest of the three overlaps on this row, and the one a quarter of
      // all sections contain: a section runs ASTEROID_TIME and a step comes
      // every WARP_INTERVAL. The banner that wins here was already the right
      // one - it is written after the section's - but writing it was not enough.
      // `putStringCenter` centres both, so this banner's 18 characters covered
      // the middle of the section's 20 and left its ends standing, and the row
      // rendered `>>> WARP LEVEL 2 <<<`: the section's own shoulders around
      // this banner's text. `drawBanner` blanks the field first, so the row
      // carries one banner rather than the union of two.
      const game = quietRun(build, width, height);
      const s = game.state;
      s.warpLevel = 2;
      s.warpFlash = build.WARP_FLASH_TIME;
      s.asteroidTime = build.ASTEROID_TIME;
      const screen = new build.ScreenBuffer(width, height);

      build.renderGame(screen, s);
      assert.equal(rowText(screen, HUD_ROWS).trim(), '>> WARP LEVEL 2 <<');
    });
  }

  test(`${build.name}: the NEW BEST banner wins the row when the two coincide`, () => {
    const game = quietRun(build);
    const s = game.state;
    s.warpLevel = 2;
    s.warpFlash = 1;
    s.newBestFlash = 1;
    const screen = new build.ScreenBuffer(80, 24);

    build.renderGame(screen, s);
    const row = rowText(screen, HUD_ROWS);

    assert.match(row, /\[ NEW BEST \]/, 'the rarer banner is the one to keep');
    assert.doesNotMatch(row, /WARP LEVEL 2/);
  });
}

// ----- The speed lines -----

/** Margin cells carrying a speed line, summed over a sweep of the world clock. */
function marginLines(build, game, screen, column) {
  const s = game.state;
  let lit = 0;
  for (let step = 0; step < 40; step++) {
    s.time = step * 0.05;
    build.renderGame(screen, s);
    for (let row = HUD_ROWS + 1; row < screen.height - FOOTER_ROWS; row++) {
      if (rowText(screen, row)[column] === BAR) lit++;
    }
  }
  return lit;
}

for (const build of BUILDS) {
  test(`${build.name}: a warp draws more speed lines than a boost does`, () => {
    const game = quietRun(build);
    const s = game.state;
    const screen = new build.ScreenBuffer(80, 24);

    s.boosting = true;
    const boosting = marginLines(build, game, screen, 1);

    s.boosting = false;
    s.warpFlash = 1;
    const warping = marginLines(build, game, screen, 1);

    assert.ok(boosting > 0, 'a boost draws lines at all');
    assert.ok(warping > boosting, `warp ${warping} should beat boost ${boosting}`);
  });

  test(`${build.name}: only a warp reaches the second column in`, () => {
    const game = quietRun(build);
    const s = game.state;
    const screen = new build.ScreenBuffer(80, 24);

    s.boosting = true;
    assert.equal(marginLines(build, game, screen, 2), 0, 'a boost stays on one column');

    s.boosting = false;
    s.warpFlash = 1;
    assert.ok(marginLines(build, game, screen, 2) > 0, 'a warp lays a second one beside it');
  });

  test(`${build.name}: a boost through a warp draws the warp's pattern`, () => {
    const game = quietRun(build);
    const s = game.state;
    const screen = new build.ScreenBuffer(80, 24);

    s.warpFlash = 1;
    s.boosting = false;
    const warpAlone = marginLines(build, game, screen, 1);

    s.boosting = true;
    const both = marginLines(build, game, screen, 1);

    assert.equal(both, warpAlone, 'the two do not stack');
  });

  test(`${build.name}: neither draws anything with the run level and unwarped`, () => {
    const game = quietRun(build);
    const screen = new build.ScreenBuffer(80, 24);
    assert.equal(marginLines(build, game, screen, 1), 0);
  });
}
