// test/hud-row.test.mjs — The row under the shield bar is shared. The combo
// counter is left-aligned on it, and the debug label and four banners are
// centred on it - the asteroid field banner, the warp banner, the boss warning
// and NEW BEST - so none of them may overwrite another.
//
// All four banners go through one `drawBanner` in both builds, which is worth
// knowing before reading the margins below: it blanks a centred field and then
// writes the text into it, so what can reach the counter is the field rather
// than any banner's string.
//
// The counter against the debug label is covered where the chaining is tested,
// and the centred banners against each other and against the label are covered
// in test/warp.test.mjs. This file covers the pairings only a normal run can
// produce, which is why they are easy to miss: NEW BEST fires once, on the
// first crossing of the stored best, and a chain has to already be running at
// that moment for the two to meet. Driving a real run until they coincided took
// over a minute of firing and never landed on its own.
//
// The counter against a banner is the same kind of pairing and the margin
// between them is arithmetic rather than a check. Do that arithmetic against
// the span `drawBanner` clears, which is `max(BANNER_FIELD, text.length)` in
// both builds - `src/render.ts` and `index.html` - and not against a banner's
// own text alone. The field is a floor of 20 cells centred, so it opens at
// column 20 on the 60-column floor, and the counter tops out at COMBO x8, eight
// columns wide ending at column 9 - which leaves the counter 10 columns of gap.
// Being a floor is what makes that gap the same for `[ NEW BEST ]` at twelve
// characters as for `>> ASTEROID FIELD <<` at twenty: a banner shorter than the
// field still reaches the field's own column.
//
// So the field opens two ways and the figure to watch is whichever of them
// moves. Raising BANNER_FIELD is one: a field of 42 opens at column 9 on the
// 60-column floor and eats the `8` of `COMBO x8`. A banner's own string growing
// past 20 is the other, and reaches the same columns by the same arithmetic -
// `>> WARP LEVEL <n> <<` is 20 at a three-digit level and 21 at four, which
// opens the field at column 19. `drawBanner`'s own docstring is the wording to
// follow: the span "is widened to the text only if a banner ever outgrows the
// field - at which point the text is what has to fit, not the field". Raising
// COMBO_MAX closes the gap from the other side again.
//
// What the cases below walk is every width from 60 to 120 against chains of 2,
// 12 and 99, with the strings this row carries today - the widest of them
// `>> ASTEROID FIELD <<` at exactly 20, and the warp banner at a one- and a
// two-digit level. Neither lever is moved in a case, because moving one is a
// change to the renderer rather than a state a run can reach, which is why the
// arithmetic for both is written out here instead.
//
// The row above is here too, and for a reason of the same shape. `drawTunnel`
// in both builds quotes a count off the shield bar's own row - how many of the
// columns beside the corridor's two far wall cells carry the bar's bottom edge
// above them - and until 0.16.14 both said 138, which is every column that is
// not a wall cell. The bar is `w - 4` wide from column 2, so four columns at the
// frame carry no bar at all and the figure is 134. Nothing in the suite could
// tell: test/parity.test.mjs reads the two builds' buffers against each other,
// so a span wrong in both agrees with itself, and no case anywhere asserted
// where the bar starts or stops. The last case below is that assertion.
//
// Runs against the compiled output in out/, so `npm run build` comes first.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

import { REPO_ROOT, loadBrowserEngine, fakeStorage, rowText } from './helpers.mjs';

const require = createRequire(import.meta.url);
const { Game: TerminalGame } = require(join(REPO_ROOT, 'out', 'game.js'));
const { ScreenBuffer: TerminalScreen } = require(join(REPO_ROOT, 'out', 'screen.js'));
const { renderGame: terminalRender } = require(join(REPO_ROOT, 'out', 'render.js'));

const browser = loadBrowserEngine(fakeStorage());

const BUILDS = [
  { name: 'terminal', Game: TerminalGame, ScreenBuffer: TerminalScreen, renderGame: terminalRender },
  { name: 'browser', Game: browser.Game, ScreenBuffer: browser.ScreenBuffer, renderGame: browser.renderGame },
];

const HUD_ROWS = 3;
const BANNER = '[ NEW BEST ]';
const COUNTER = /COMBO x\d+/;
const WARP = />> WARP LEVEL \d+ <</;

/** The shield bar's own row, which is the one above the shared row. */
const SHIELD_ROW = 2;
/** A filled cell of the bar, a spent one, and the HUD's vertical frame. */
const BAR_FULL = '█';
const BAR_SPENT = '░';
const FRAME = '║';
/** The grid both builds' comments quote the count on. */
const QUOTED_GRID = { cols: 140, rows: 50 };
/** The count `drawTunnel` names in both builds, and the set it is taken from. */
const QUOTED_BAR_COLUMNS = 134;
const QUOTED_NON_WALL_COLUMNS = 138;

/**
 * A normal run with an empty world, showing whichever tenants of the shared row
 * are asked for. The flags are set directly rather than flown to, for the
 * reason in the header: two of these coinciding is a once-a-run event.
 */
function stageScreen(build, width, height, { combo = 0, newBest = 0, warp = 0, warpLevel = 2 } = {}) {
  const game = new build.Game();
  game.startGame();
  const s = game.state;
  s.obstacles = [];
  s.orbs = [];
  s.mines = [];
  s.bullets = [];
  s.particles = [];
  s.stars = [];
  s.screenWidth = width;
  s.screenHeight = height;
  s.combo = combo;
  s.newBestFlash = newBest;
  s.warpFlash = warp;
  s.warpLevel = warpLevel;
  const screen = new build.ScreenBuffer(width, height);
  build.renderGame(screen, s);
  return screen;
}

/** The same staging, read back as the shared row alone. */
const stageRow = (build, width, height, staging) =>
  rowText(stageScreen(build, width, height, staging), HUD_ROWS);

/** The counter beside the NEW BEST banner, which is the pairing this file opened on. */
const stageBoth = (build, width, height, combo) =>
  stageRow(build, width, height, { combo, newBest: 1 });

for (const build of BUILDS) {
  test(`${build.name}: the combo counter and the NEW BEST banner share the HUD row`, () => {
    const row = stageBoth(build, 80, 24, 3);
    assert.ok(row.startsWith('  COMBO x3'), `the counter should open the row, saw ${JSON.stringify(row)}`);
    assert.ok(row.includes(BANNER), `and the banner should be whole, saw ${JSON.stringify(row)}`);
  });

  test(`${build.name}: neither overwrites the other at any supported width`, () => {
    for (let width = 60; width <= 120; width += 1) {
      for (const combo of [2, 12, 99]) {
        const row = stageBoth(build, width, 24, combo);
        const counter = COUNTER.exec(row);
        assert.ok(counter, `${width} columns, x${combo}: no counter, saw ${JSON.stringify(row)}`);
        const at = row.indexOf(BANNER);
        assert.ok(at >= 0, `${width} columns, x${combo}: no banner, saw ${JSON.stringify(row)}`);
        assert.ok(
          counter.index + counter[0].length <= at,
          `${width} columns, x${combo}: the counter runs into the banner, saw ${JSON.stringify(row)}`
        );
        assert.ok(
          at + BANNER.length <= width,
          `${width} columns, x${combo}: the banner runs off the buffer, saw ${JSON.stringify(row)}`
        );
      }
    }
  });

  test(`${build.name}: a lone kill leaves the banner the only thing on the row`, () => {
    const row = stageBoth(build, 80, 24, 1);
    assert.ok(!row.includes('COMBO'), `x1 is not a chain, saw ${JSON.stringify(row)}`);
    assert.ok(row.includes(BANNER), `the banner still stands alone, saw ${JSON.stringify(row)}`);
  });

  test(`${build.name}: the combo counter and the warp banner share the HUD row`, () => {
    const row = stageRow(build, 80, 24, { combo: 3, warp: 1 });
    assert.ok(row.startsWith('  COMBO x3'), `the counter should open the row, saw ${JSON.stringify(row)}`);
    assert.match(row, WARP, `and the banner should be whole, saw ${JSON.stringify(row)}`);
  });

  test(`${build.name}: the counter and the warp banner never overwrite each other`, () => {
    // Two warp levels, because the banner's width grows with the number and
    // the counter's with the chain: a one-digit level is the first a run ever
    // shows and a two-digit one is the widest the banner gets in practice.
    for (let width = 60; width <= 120; width += 1) {
      for (const combo of [2, 12, 99]) {
        for (const warpLevel of [2, 12]) {
          const row = stageRow(build, width, 24, { combo, warp: 1, warpLevel });
          const where = `${width} columns, x${combo}, warp ${warpLevel}`;
          const counter = COUNTER.exec(row);
          const banner = WARP.exec(row);
          assert.ok(counter, `${where}: no counter, saw ${JSON.stringify(row)}`);
          assert.ok(banner, `${where}: no banner, saw ${JSON.stringify(row)}`);
          assert.ok(
            counter.index + counter[0].length <= banner.index,
            `${where}: the counter runs into the banner, saw ${JSON.stringify(row)}`
          );
          assert.ok(
            banner.index + banner[0].length <= width,
            `${where}: the banner runs off the buffer, saw ${JSON.stringify(row)}`
          );
        }
      }
    }
  });

  test(`${build.name}: NEW BEST covers the warp banner and still clears the counter`, () => {
    // The renderer draws NEW BEST after the warp banner precisely so it wins,
    // and the counter has to survive whichever of the two is on top.
    const row = stageRow(build, 80, 24, { combo: 8, warp: 1, newBest: 1 });
    assert.ok(row.startsWith('  COMBO x8'), `the counter should open the row, saw ${JSON.stringify(row)}`);
    assert.ok(row.includes(BANNER), `NEW BEST is the one to keep, saw ${JSON.stringify(row)}`);
    assert.doesNotMatch(row, WARP, `and it covers the warp banner, saw ${JSON.stringify(row)}`);
  });

  /**
   * Where the shield bar starts and stops, and the count both builds' tunnel
   * comments take off it.
   *
   * The span is the assertion and the count is what it is for. `barWidth` is
   * `w - 4` drawn from `barStart` 2, so the bar is not the row: the HUD's frame
   * takes column 0 and column w-1, nothing is drawn at 1 and w-2, and the bar
   * fills the w-4 between. Written as the four columns rather than as the
   * width, because `w - 4` is the expression under test and restating it would
   * pass on any inset that happened to spend four columns - two at one end, say,
   * which is a bar that no longer lines up with the HUD text above it.
   *
   * The quoted grid is walked last because that is the figure that was wrong:
   * 136 columns carry the bar on a 140-column grid, the corridor's own top row
   * puts 2 wall cells inside that span, and 134 is what is left - against the
   * 138 both comments claimed until 0.16.14, which is every column that is not
   * a wall cell whether a bar reaches it or not. The 2 is the taper's, and
   * test/warp.test.mjs walks `tunnelSpan` outward from it in both builds; it is
   * counted here rather than restated so that a taper that stopped giving 2
   * fails as a changed premise instead of quietly shifting the count.
   */
  test(`${build.name}: the shield bar fills every column but the four at the frame`, () => {
    for (const width of [60, 80, QUOTED_GRID.cols]) {
      const row = rowText(stageScreen(build, width, QUOTED_GRID.rows), SHIELD_ROW);
      const where = `${width} columns`;
      assert.equal(row[0], FRAME, `${where}: the HUD's frame should hold column 0, saw ${JSON.stringify(row.slice(0, 4))}`);
      assert.equal(row[width - 1], FRAME,
        `${where}: and column ${width - 1}, saw ${JSON.stringify(row.slice(-4))}`);
      assert.equal(row[1], ' ',
        `${where}: column 1 is the gutter between the frame and the bar and should be undrawn, `
        + `saw ${JSON.stringify(row.slice(0, 4))}`);
      assert.equal(row[width - 2], ' ',
        `${where}: and so is column ${width - 2}, saw ${JSON.stringify(row.slice(-4))}`);
      const bar = [...row].flatMap((ch, x) => (ch === BAR_FULL || ch === BAR_SPENT ? [x] : []));
      assert.deepEqual([bar[0], bar[bar.length - 1]], [2, width - 3],
        `${where}: the bar should run from column 2 to column ${width - 3}`);
      assert.equal(bar.length, width - 4,
        `${where}: barWidth is w - 4, so ${width - 4} columns should carry the bar`);
    }

    // And the count the comments quote, on the grid they quote it on.
    const screen = stageScreen(build, QUOTED_GRID.cols, QUOTED_GRID.rows);
    const barRow = rowText(screen, SHIELD_ROW);
    const corridor = rowText(screen, HUD_ROWS);
    const walls = [...corridor].flatMap((ch, x) => (ch === BAR_SPENT ? [x] : []));
    assert.equal(walls.length, QUOTED_GRID.cols - QUOTED_NON_WALL_COLUMNS,
      `the corridor's own top row should carry ${QUOTED_GRID.cols - QUOTED_NON_WALL_COLUMNS} wall `
      + `cells at this width, which is the premise the quoted count rests on, saw `
      + `${JSON.stringify(walls)}`);
    const carried = [...barRow].filter((ch, x) => (ch === BAR_FULL || ch === BAR_SPENT) && !walls.includes(x));
    assert.equal(carried.length, QUOTED_BAR_COLUMNS,
      `drawTunnel says the bar's bottom edge is above ${QUOTED_BAR_COLUMNS} of the other `
      + `${QUOTED_NON_WALL_COLUMNS} columns on a ${QUOTED_GRID.cols}-column grid - the figure that `
      + `read ${QUOTED_NON_WALL_COLUMNS} in both builds until 0.16.14`);
  });
}

test('both builds lay the shared row out identically', () => {
  const STAGINGS = [
    { combo: 7, newBest: 1 },
    { combo: 7, warp: 1 },
    { combo: 7, warp: 1, newBest: 1 },
  ];
  for (const width of [60, 80, 100]) {
    for (const staging of STAGINGS) {
      const rows = BUILDS.map((build) => stageRow(build, width, 24, staging));
      assert.equal(rows[1], rows[0], `${width} columns, ${JSON.stringify(staging)}`);
    }
  }
});
