// test/palette-contrast.test.mjs — The contrast figures this repository quotes,
// taken as arithmetic rather than off a canvas.
//
// Two readings found something on 11-27-26, and both were taken in a browser:
// the tunnel's two far depth bands sitting a hundredth of black apart, and the
// GRAY the footer's control hints were drawn in sitting under the 3:1 a
// large-text minimum asks for. A browser is the one place neither will be taken
// again - it needs an agent with a Chromium, which visits when it visits - and
// neither actually needs one.
//
// A glyph the renderer draws is one `PALETTE` hex over another at a coverage the
// glyph fixes. U+2591 is a quarter, U+2592 a half, U+2593 three quarters, U+2588
// all of it. Relative luminance and the WCAG ratio are closed-form from there,
// so every figure in those two readings is arithmetic over `themePalette` and
// runs on every change instead of when an agent passes through.
//
// **What is asserted here is mostly a pinning, and the one floor is about where
// an ink may be drawn rather than about what it measures.** Two of the inks the
// renderer writes text in sit under 3:1 against the dark backdrop, and both are
// deliberate - see TEXT_CONTRAST below, which says which and why. So a figure
// that moves is what fails, and a re-inking that takes an ink somewhere nobody
// meant is named with both numbers rather than passing because it is still above
// some threshold.
//
// Three cases are not pinnings. Two of them are orderings, written as ramps for
// the same reason a floor would be useless there: the depth ramp climbs far to
// near over every arrangement of the pulse, and the pause overlay's label
// outranks its own hint on both rungs of its pulse. Each reports which pair or
// which rung collapsed, and a threshold either could have been written against
// would have admitted the state it was written to reject.
//
// The third is the control legends, and it is the one place a floor is the right
// shape. The claim there is not about a figure at all: it is that no row telling
// a player which keys to press may be drawn under 3:1, which has to hold across
// any re-ink rather than pin whichever ink holds it today. Four versions went on
// that one decision, stated in prose in up to four places at a time and asserted
// nowhere, which is what the floor closes.
//
// What the file holds, in one list, because two comments in the page used to
// claim more than this and one claimed it of the wrong build: the four depth
// bands against the backdrop and their ordering, the tightest band-to-band pair,
// the far-to-near span, every ink the renderer writes text in against the paper
// of each scheme, the pause overlay's two rows against each other, every row of
// control text against the 3:1 floor - the title screen's key list, drawFooter's
// hint row and each versus half's own legend - and the CRT overlay's two alphas
// and its period. The bands are weighed in dark alone, which is the scheme
// index.html publishes them in; the text inks, the pause rows and the legends
// are weighed in both.
//
// **The CRT overlay's composite is out of scope, and that is a finding rather
// than a gap.** `#crt` is CSS over the canvas, so the two alphas are read off
// the stylesheet below and pinned - but the composite is not asserted, because
// the arithmetic does not reproduce what the browser measured. Multiplying GRAY
// by the scanline's `1 - .26` gives 1.99:1 where the browser pass read 1.64:1 on
// a scanlined pixel row, and the untouched rows came back at 2.38:1 where the
// arithmetic says they are untouched and so still 2.82:1. A 1px band in a
// repeating gradient is sampled at whatever device pixel ratio the display has,
// which is a reading no closed form here owns. Putting the composite in would
// put a second figure for one thing into the suite, disagreeing with the figure
// in index.html's own comment - which is the shape of defect this repository has
// spent four versions on. The alphas are the half that is pinnable from text: a
// change to either fails here and sends the next reader back to take the
// composite in a browser again.
//
// Nothing here pairs with test/parity.test.mjs. `themePalette` and the light
// scheme are the browser build's alone, and a terminal's colours belong to its
// emulator.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { REPO_ROOT, loadBrowserEngine, fakeStorage, rowText } from './helpers.mjs';
import { pageStyle } from './page-style.mjs';

const browser = loadBrowserEngine(fakeStorage());
const html = readFileSync(join(REPO_ROOT, 'index.html'), 'utf8');

/**
 * The page with its line comments taken off, so a name can only be a usage.
 *
 * The same reader test/browser-shell.test.mjs uses on the same file and for the
 * same reason: the comments above the ramp and above the footer's hint row both
 * name inks in order to say something about them, and a scan over the raw page
 * reads every one of those as a drawing site.
 *
 * The first `//` that is not the tail of a scheme - the page carries two
 * `https://` links, and a stripper that took those for comments would silently
 * shorten the lines they sit on.
 */
function pageCode() {
  return html.split('\n').map((line) => {
    const at = line.search(/(^|[^:/])\/\//);
    if (at < 0) return line;
    return line.slice(0, at === 0 ? 0 : at + 1);
  }).join('\n');
}

// ----- The arithmetic -----

/**
 * One channel's share of relative luminance, sRGB's own transfer curve.
 *
 * Written out rather than approximated, because the whole point of this file is
 * that the browser's figures are rebuildable: a gamma of 2.2 instead of the
 * piecewise curve moves the far bands in the third decimal, which is exactly
 * where the depth ramp's interesting figure lives.
 */
const channel = (value) => {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** Relative luminance of a hex colour, 0 for black and 1 for white. */
function relativeLuminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255)
    + 0.7152 * channel((n >> 8) & 255)
    + 0.0722 * channel(n & 255);
}

/** The WCAG contrast ratio between two hex colours, lighter over darker. */
function contrast(a, b) {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/**
 * A glyph's cell as one colour: `ink` laid over `paper` at the coverage the
 * glyph fixes.
 *
 * Mixed in channel values rather than in luminance, which is the one step that
 * cannot be taken the other way round. Luminance is not linear in the channel,
 * so averaging two luminances at a coverage answers a different number from
 * averaging the channels and taking the luminance of the result - and the second
 * is what a screen does.
 *
 * This is a model of the glyph as flat coverage and not of a rasterizer. Read
 * back off a real canvas a cell at a time, the four wall bands cover 14%, 29%,
 * 75% and 86% of their cells rather than the quarter, half, three quarters and
 * all the glyphs specify, because a shade glyph is a dither pattern and a font
 * draws it at whatever size the cell is. test/warp.test.mjs says the same thing
 * about the same four percentages and declines to assert them, for the same
 * reason: they belong to one browser's font. What the coverage below is, is what
 * the ramp was picked against.
 */
function over(ink, paper, coverage) {
  const front = parseInt(ink.slice(1), 16);
  const back = parseInt(paper.slice(1), 16);
  let out = 0;
  for (let shift = 16; shift >= 0; shift -= 8) {
    const mixed = Math.round(
      ((front >> shift) & 255) * coverage + ((back >> shift) & 255) * (1 - coverage)
    );
    out = (out << 8) | mixed;
  }
  return `#${out.toString(16).padStart(6, '0')}`;
}

// ----- The depth ramp -----

/**
 * The share of its cell each shade glyph inks.
 *
 * A property of Unicode rather than of this page, which is why it is written
 * here and the bands are read off the page: U+2591 LIGHT SHADE is a quarter,
 * U+2592 MEDIUM SHADE a half, U+2593 DARK SHADE three quarters, U+2588 FULL
 * BLOCK all of it. A fifth glyph, or one of these swapped for something else,
 * fails `tunnelBands` below rather than being weighed at a coverage somebody
 * guessed at.
 */
const GLYPH_COVERAGE = {
  2591: 0.25,
  2592: 0.5,
  2593: 0.75,
  2588: 1,
};

/**
 * `drawTunnel`'s four depth bands, read off the page's own source, far end
 * first: the glyph each is drawn in and the two inks its pulse picks between.
 *
 * Read rather than restated, because a restated ramp is a ramp that goes on
 * reporting about a tunnel the page no longer draws. The four lines it matches
 * are one `if`/`else if`/`else` chain written in exactly this shape; a rewrite
 * that keeps the behaviour and changes the shape fails the count below, which is
 * the right outcome - the figures want re-taking either way.
 */
function tunnelBands() {
  const read = [...pageCode().matchAll(
    /wallChar='\\u([0-9a-f]{4})';wallColor=pulse>[\d.]+\?C\.([A-Z_]+):C\.([A-Z_]+)/gi
  )];
  assert.equal(read.length, 4,
    `drawTunnel's ramp reads as ${read.length} depth bands rather than four - the figures `
    + 'above those lines in index.html are counted over four, so a fifth band or a rewritten '
    + 'chain wants them taken again rather than carried over');
  return read.map(([, glyph, bright, dim]) => {
    const coverage = GLYPH_COVERAGE[glyph.toLowerCase()];
    assert.ok(coverage !== undefined,
      `the ramp draws a band in U+${glyph.toUpperCase()}, whose share of a cell this file does `
      + 'not know - the four shade glyphs are the set every wall figure is counted over');
    // `pulse > 0.6` takes the first of the pair and the rest of the sine takes
    // the second, so `bright` is the branch the page writes first and is the
    // dimmer of the two at the far end. Named for position in the source rather
    // than for lightness, which the assertions below are what settle.
    return { coverage, inks: [bright, dim] };
  });
}

/**
 * Every ink the four bands can be on at one instant: one of each band's pair,
 * independently, which is 16 arrangements and not 2.
 *
 * Independent because `pulse` is a function of the row - `sin(time*3 +
 * row*0.15)` - so two rows in two bands are at different phases of it on the
 * same frame. That is the whole mechanism behind the far pair: band 1 takes
 * DARK_BLUE or BLUE and band 2 takes BLUE or BRIGHT_BLUE, and a frame holding a
 * band-1 row below the threshold and a band-2 row above it has both bands
 * carrying BLUE at once.
 */
function arrangements(bands) {
  const out = [];
  for (let mask = 0; mask < 2 ** bands.length; mask++) {
    out.push(bands.map((band, at) => ({
      coverage: band.coverage,
      ink: band.inks[(mask >> at) & 1],
    })));
  }
  return out;
}

/**
 * The tightest the ramp ever gets, band against band, and where.
 *
 * Stated as the expected value rather than as a floor to clear, because the
 * answer is 1.0930:1 and no floor worth writing admits it. index.html's comment
 * above the ramp is where the decision to accept that lives; this is what makes
 * it a figure rather than a recollection, and what fails when a re-inking moves
 * it in either direction.
 *
 * Bands 1 and 2 are where it sits for the reason that comment gives: the pulse
 * overlaps the ramp by one rung, so the two can carry the same ink and be
 * separated by coverage alone, a quarter of a cell against a half.
 *
 * The browser pass that found this read 1.04:1 instead, off the mean luminance
 * of 300 wall cells per band over 30 frames. That is a different measurement of
 * the same thing and not a disagreement: a mean mixes the two branches and the
 * font's own antialiasing, and at a level this close to black the antialiasing
 * is most of what is being averaged. Both figures are below anything a reader
 * can see, which is the finding either way.
 */
const TIGHTEST_RAMP_PAIR = { ratio: 1.093, bands: '1/2' };

/**
 * Far wall to near wall, as a factor of linear luminance, over every
 * arrangement.
 *
 * The browser pass put this at 221x, re-derived from its own four band means
 * after it published 167x - which was the count of `#00005f` readings in band 1
 * and not a ratio at all. 221x sits inside the range below, which is the whole
 * of what this file can say about a figure measured off means it cannot rebuild.
 */
const FAR_TO_NEAR = { low: 181.5, high: 1223.3 };

/**
 * Each band against the backdrop, as the range its own two inks span.
 *
 * index.html's comment above the ramp publishes these four ranges, and until
 * 0.16.12 nothing held them. The two figures above are the tightest band-to-band
 * pair and the far-to-near span, so six of the eight numbers that comment states
 * about the bands were asserted nowhere - while the comment closed by saying
 * this file held all of it. They cost the same `over()` and `contrast()` the rest
 * of the file is built from, so they are pinned rather than the sentence being
 * narrowed.
 *
 * Pinning them moved one figure. Band 1's brighter ink is BLUE at a quarter of a
 * cell, which is 1.0349:1 and reads 1.03 at two places, where the comment
 * published 1.04 - the same 1.04:1 the browser pass read off the band means
 * three sentences later in the same comment. Two figures about two different
 * things, one of them rounded into the other.
 *
 * Dark only, because dark is what the comment publishes. The light scheme's
 * bands cannot be weighed by the assertion above at all: the paper is light, so
 * a nearer band is darker rather than brighter, and every figure the ramp is
 * read for would have to be inverted first.
 */
const BAND_BACKDROP = [
  { low: 1.01, high: 1.03 },
  { low: 1.13, high: 1.76 },
  { low: 2.7, high: 4.4 },
  { low: 7.33, high: 17.13 },
];

test('the tunnel depth ramp climbs far to near on every pulse arrangement', () => {
  // The ordering is what the ramp is for, and it holds on all sixteen: the
  // dimmest a band can be is still brighter than the brightest the band behind
  // it can be. Asserted over the arrangements rather than over the pairs the
  // page writes, because a player sees one row of each band at once and the
  // rows are at different phases of the same sine.
  const palette = browser.themePalette('dark');
  const paper = browser.THEME_BG.dark;
  const bands = tunnelBands();

  let tightest = { ratio: Infinity, bands: '' };
  let span = { low: Infinity, high: 0 };

  for (const arrangement of arrangements(bands)) {
    const cells = arrangement.map(({ ink, coverage }) => {
      const hex = palette[browser.C[ink]];
      assert.ok(hex, `the ramp draws in C.${ink}, which the palette has no entry for`);
      return { ink, hex: over(hex, paper, coverage) };
    });
    const read = cells.map(({ hex }) => relativeLuminance(hex));
    const named = arrangement.map(({ ink }) => ink).join(' -> ');

    for (let at = 0; at + 1 < read.length; at++) {
      assert.ok(read[at + 1] > read[at],
        `${named}: band ${at + 2} is at ${read[at + 1].toFixed(5)} of luminance behind band `
        + `${at + 1} at ${read[at].toFixed(5)}, so the tunnel dips where it should climb`);
      const ratio = (read[at + 1] + 0.05) / (read[at] + 0.05);
      if (ratio < tightest.ratio) tightest = { ratio, bands: `${at + 1}/${at + 2}` };
    }

    const factor = read[read.length - 1] / read[0];
    span = { low: Math.min(span.low, factor), high: Math.max(span.high, factor) };
  }

  assert.deepEqual(
    { ratio: Number(tightest.ratio.toFixed(4)), bands: tightest.bands },
    { ratio: TIGHTEST_RAMP_PAIR.ratio, bands: TIGHTEST_RAMP_PAIR.bands },
    `the tightest the ramp gets is now ${tightest.ratio.toFixed(4)}:1 between bands `
    + `${tightest.bands}, where index.html's comment above the ramp states `
    + `${TIGHTEST_RAMP_PAIR.ratio}:1 between bands ${TIGHTEST_RAMP_PAIR.bands} - whichever `
    + 'moved, the comment and this figure are one decision written in two places'
  );

  assert.deepEqual(
    { low: Number(span.low.toFixed(1)), high: Number(span.high.toFixed(1)) },
    FAR_TO_NEAR,
    `far wall to near wall now spans ${span.low.toFixed(1)}x to ${span.high.toFixed(1)}x of `
    + `linear luminance against the ${FAR_TO_NEAR.low}x to ${FAR_TO_NEAR.high}x index.html `
    + 'publishes above the ramp'
  );

  // And the browser's own figure, re-derived from its band means, is inside that
  // range - which is the only thing this file can check about it.
  assert.ok(221 > span.low && 221 < span.high,
    `the 221x the browser pass re-derived from its band means sits outside ${span.low} to `
    + `${span.high}, so one of the two readings is of something other than this ramp`);

  // Then each band against the backdrop, as the range its own two inks span.
  // Read off the pairs the page writes rather than off the sixteen arrangements:
  // a band's range is a property of that band, and an arrangement only ever
  // carries one of its two inks. Asserted band by band so the message names the
  // one that moved rather than printing four ranges and leaving the reader to
  // find it.
  bands.forEach(({ coverage, inks }, at) => {
    const read = inks.map((ink) => contrast(over(palette[browser.C[ink]], paper, coverage), paper));
    const range = {
      low: Number(Math.min(...read).toFixed(2)),
      high: Number(Math.max(...read).toFixed(2)),
    };
    assert.deepEqual(range, BAND_BACKDROP[at],
      `band ${at + 1}, drawn in ${inks.join(' or ')} at ${coverage} of a cell, now runs `
      + `${range.low}:1 to ${range.high}:1 against the ${paper} backdrop, where index.html's `
      + `comment above the ramp publishes ${BAND_BACKDROP[at].low}:1 to `
      + `${BAND_BACKDROP[at].high}:1 - the comment and this range are one reading written in `
      + 'two places');
  });
});

// ----- The text inks -----

/**
 * The three calls that put text on the character grid, read for the ink each
 * names.
 *
 * `drawBanner` is here because it takes its ink from the caller, so a call site
 * is where the ink is actually chosen - the `C.WHITE` inside it blanks the
 * banner's field with spaces and is paper rather than text. `hLine`, `vLine`,
 * `fillRect` and `put` are out for the opposite reason: they draw a glyph or a
 * run of one, which is a drawing and not a reading.
 *
 * What this cannot see is a second wrapper of the same shape. `drawBanner` is
 * the only one the page has today, checked by reading every call that reaches
 * `putString` with an ink it did not name itself, and a new one wants adding
 * here - the set assertion below is what makes that loud, since a wrapper's own
 * call sites would take their inks out of the set.
 */
const TEXT_CALLS = ['putStringCenter', 'putString', 'drawBanner'];

/** Every ink the renderer writes text in, read off the page's own calls. */
function textInks() {
  const code = pageCode();
  const found = new Set();
  for (const call of TEXT_CALLS) {
    let at = 0;
    while ((at = code.indexOf(`${call}(`, at)) >= 0) {
      let depth = 0;
      let end = at + call.length;
      for (; end < code.length; end++) {
        if (code[end] === '(') depth++;
        else if (code[end] === ')') {
          depth--;
          if (depth === 0) break;
        }
      }
      // The argument list, paren-matched rather than read to the end of the
      // line: the page writes eight of these calls across two lines, with the
      // ink on the second, and a line-wise reader misses every one of them.
      const args = code.slice(at + call.length + 1, end);
      for (const [, name] of args.matchAll(/\bC\.([A-Z_]+)\b/g)) found.add(name);
      at = end;
    }
  }
  // BLACK is the background argument of nearly every one of those calls, and
  // the page a cell is left unpainted against. It is the second operand below,
  // not a text ink.
  found.delete('BLACK');
  return [...found].sort();
}

/**
 * Every ink the renderer writes text in, against the paper of each scheme.
 *
 * Pinned rather than bounded, and the two figures under 3:1 are why. A floor
 * would have to be written at 2.7 to admit the table as it stands, which admits
 * every re-inking anyone would make by accident; the figures catch one and name
 * both numbers.
 *
 * **GRAY at 2.82:1 dark is deliberate, and narrower than it was.** 0.16.11 took
 * the footer's control hint row and the pause overlay's `P to resume` off it, to
 * WHITE at 9.04:1 dark and 7.85:1 light, and said in four places that those were
 * all the screen text telling a player which keys to press. Two more sites were:
 * each versus half's own key legend row, which `drawVersus` lays down itself
 * rather than calling `drawFooter`, and the title screen's key list, where
 * `BRIGHT_CYAN` carried the key names and `GRAY` carried the half of each line
 * saying what the key does. 0.16.12 moved both, in both builds. **Now** GRAY
 * carries no instruction, and what it draws is quiet by design. This is the set
 * rather than a sample of it: the spent cells of the shield bar, the fading end
 * of a particle, the ghost ship, the mine's dim blink phase, the rule drawn under
 * an inactive name-entry slot, an unselected debug-menu row beside a cyan
 * selected one, the detail-tier badge, an eliminated pilot's name in the versus
 * standings. That is every `C.GRAY` in index.html; the starfield reaches the
 * same ink by its index instead, two of the five colours `makeStar` picks
 * between being 8. The list stood at six here and in both builds' copies of it
 * for two versions, with the mine and the name-entry rule missing the whole
 * time, which is why it is now written as a set and not as an opening. Light
 * mode's 3.06:1 clears the floor by a hundredth.
 *
 * **Which ink each of those rows is drawn in is now asserted, not just stated.**
 * The control legends case at the foot of this file walks the three rows off a
 * drawn buffer and holds every lettered cell to 3:1, so a row going back to GRAY
 * fails by name rather than being caught by a reader of this docstring.
 *
 * **YELLOW has no row here, because nothing writes text in it.** It drew the
 * pause label's dim rung at 4.01:1 until 0.16.12, against a hint that had gone
 * to WHITE at 9.04:1 the version before - so for 37.5% of every pulse the hint
 * outshouted the label it belongs to. The rung moved to BRIGHT_WHITE, index 3 is
 * drawn nowhere in either build now, and its figure went with it rather than
 * being left standing for a drawing site that is gone. The set assertion below
 * is what makes that a decision rather than a drift.
 *
 * DESIGN_LANGUAGE.md reached both of those figures first, for the documentation
 * site: it rules GRAY out of carrying text there at 2.82:1 and LIGHT_INK[8] out
 * at 3.06:1, and picks WHITE at 9.04:1 for the site's body text. The site held
 * to that and the game did not, which is what 0.16.11 closed and what the two
 * figures below are now read against on every change.
 *
 * **RED at 2.71:1 dark is one phase of a blink.** Its single text site is
 * `drawBanner(screen, '>> ASTEROID FIELD <<', blink ? C.BRIGHT_RED : C.RED)`, so
 * the banner alternates with BRIGHT_RED at 6.68:1 and is never held at 2.71:1 -
 * a reader of this table should not take the figure for a static one. Nothing
 * was changed about it.
 *
 * Every other ink clears 3:1 in both schemes, and the quietest of them is
 * MAGENTA at 3.29:1 dark.
 */
const TEXT_CONTRAST = {
  dark: {
    BRIGHT_CYAN: 17.13,
    BRIGHT_GREEN: 15.82,
    BRIGHT_MAGENTA: 8,
    BRIGHT_RED: 6.68,
    BRIGHT_WHITE: 21,
    BRIGHT_YELLOW: 19.69,
    CYAN: 7.33,
    GRAY: 2.82,
    GREEN: 6.75,
    MAGENTA: 3.29,
    RED: 2.71,
    WHITE: 9.04,
  },
  light: {
    BRIGHT_CYAN: 12.1,
    BRIGHT_GREEN: 13.15,
    BRIGHT_MAGENTA: 14.54,
    BRIGHT_RED: 12.71,
    BRIGHT_WHITE: 16.98,
    BRIGHT_YELLOW: 11.22,
    CYAN: 7.52,
    GRAY: 3.06,
    GREEN: 6.06,
    MAGENTA: 10.02,
    RED: 8.3,
    WHITE: 7.85,
  },
};

test('every ink the renderer writes text in is held to its own contrast figure', () => {
  // The set first, in both directions. An ink that joins the text inks without
  // a figure beside it is the half that matters - a new drawing site in a colour
  // nobody weighed - and an ink that leaves takes a figure with it that is then
  // about nothing.
  assert.deepEqual(
    textInks(), Object.keys(TEXT_CONTRAST.dark).sort(),
    'the inks index.html writes text in and the inks this table holds figures for have come '
    + 'apart - a new text ink wants its two figures taken, and a retired one wants its row '
    + 'removed rather than left standing for a drawing site that is gone'
  );

  for (const scheme of ['dark', 'light']) {
    const palette = browser.themePalette(scheme);
    const paper = browser.THEME_BG[scheme];
    for (const [name, published] of Object.entries(TEXT_CONTRAST[scheme])) {
      const hex = palette[browser.C[name]];
      const read = contrast(hex, paper);
      assert.equal(
        Number(read.toFixed(2)), published,
        `${scheme}: ${name} at ${hex} reads ${read.toFixed(2)}:1 against the ${paper} paper, `
        + `where this file publishes ${published}:1 - a re-inking moved it, and GRAY's and `
        + "WHITE's figures are quoted in index.html, src/render.ts and DESIGN_LANGUAGE.md "
        + 'as well as here'
      );
    }
  }
});

// ----- The pause overlay's two rows -----

/**
 * The pause overlay's label and its hint, read off the two calls that draw them:
 * the two inks the label's pulse picks between, and the one ink the hint is
 * written in.
 *
 * Read rather than restated, for the reason `tunnelBands` is. The figures below
 * are about a relationship between two drawing sites, so a re-ink at either site
 * is the thing this case exists to catch, and a restated ink would go on
 * reporting about a box the page no longer draws.
 */
function pauseRows() {
  const code = pageCode();
  const label = code.match(
    /putStringCenter\(boxY\+1,label,pulse>[\d.]+\?C\.([A-Z_]+):C\.([A-Z_]+),C\.BLACK\)/
  );
  assert.ok(label,
    "drawPauseOverlay no longer writes its label as one putStringCenter picking between two "
    + 'inks on the pulse, so the two rungs this case walks are not there to walk - the figures '
    + 'want taking again against whatever shape replaced it');
  const hint = code.match(/putStringCenter\(boxY\+3,hint,C\.([A-Z_]+),C\.BLACK\)/);
  assert.ok(hint,
    'drawPauseOverlay no longer writes its hint as one putStringCenter in a named ink, so '
    + 'there is nothing for the label to be ranked against');
  return { rungs: [label[1], label[2]], hint: hint[1] };
}

/**
 * The label outranks its hint on both rungs of the pulse, which is a ramp rather
 * than a floor.
 *
 * This is the half of 0.16.11 that was left inverted. Moving the hint off GRAY
 * at 2.82:1 to WHITE at 9.04:1 put it above the label's own dim rung - YELLOW at
 * 4.01:1 - so the label was the quieter of the two for the part of every pulse
 * that `sin(uiTime * 3) * 0.5 + 0.5 > 0.3` is false over. A browser pass counted
 * that off painted frames rather than taking it from the sine: 150 of 400 frames
 * at 60.1fps, 37.5% of the cycle in unbroken spans of 0.77s, against the sine's
 * own 36.9%. In the dim half the hint read 2.18x the label's stroke contrast and
 * 2.54x its light per cell, and light mode inverted the same way and narrower,
 * 8.40:1 against 8.93:1.
 *
 * Written as a ramp because that is what the relationship is: the label is meant
 * to be the louder of the two, and both rungs clearing the hint is the whole
 * claim. A floor would admit the state this case was written to reject, since
 * YELLOW's 4.01:1 clears every floor worth writing. 0.16.12 moved the dim rung
 * to BRIGHT_WHITE, which is the pair `[ NEW BEST ]` already blinks on.
 *
 * Both schemes, because the inversion was in both. What is not asserted is the
 * box's BRIGHT_CYAN border: it still frames the pair rather than being outshone,
 * 16.52:1 dark and 11.51:1 light as the browser composited it and the most total
 * ink of the three either way, but that is a reading of a drawn box and not a
 * ratio between two inks.
 */
test("the pause overlay's label outranks its hint on both rungs of the pulse", () => {
  const { rungs, hint } = pauseRows();

  for (const scheme of ['dark', 'light']) {
    const palette = browser.themePalette(scheme);
    const paper = browser.THEME_BG[scheme];

    const hintHex = palette[browser.C[hint]];
    assert.ok(hintHex, `the hint is drawn in C.${hint}, which the palette has no entry for`);
    const floor = contrast(hintHex, paper);

    for (const rung of rungs) {
      const hex = palette[browser.C[rung]];
      assert.ok(hex, `the label is drawn in C.${rung}, which the palette has no entry for`);
      const read = contrast(hex, paper);
      assert.ok(read >= floor,
        `${scheme}: the label's ${rung} rung reads ${read.toFixed(2)}:1 against the ${paper} `
        + `paper where its own hint in ${hint} reads ${floor.toFixed(2)}:1, so for the part of `
        + 'every pulse that rung is up the hint is the louder of the two - the label is the '
        + 'louder by design, and whichever ink moved, one of the two wants moving back');
    }
  }
});

// ----- The control legends -----

/**
 * The title screen's key list, read off the page's own array: one string per
 * row, with the parts joined the way the drawing joins them.
 *
 * Read rather than restated, for the reason `tunnelBands` and `pauseRows` are.
 * What the case below weighs is which ink a row is drawn in and never what the
 * row says, so a reworded key description should move the walk rather than
 * break it - and a restated list would go on walking rows the title screen has
 * stopped drawing.
 *
 * `JSON.parse` does the unescaping because the parts are JavaScript string
 * literals whose only escape is a Unicode one, which JSON reads the same way. A
 * part carrying a double quote would not survive that round trip, so it is
 * checked rather than assumed.
 */
function instructionRows() {
  const block = pageCode().match(/const instructions=\[([\s\S]*?)\];/);
  assert.ok(block,
    'renderTitleScreen no longer builds its key list as one `const instructions` array of '
    + 'arrays, so the rows this case walks are not there to find - the walk wants pointing at '
    + 'whatever shape replaced it rather than quietly passing on nothing');
  const rows = [...block[1].matchAll(/\[([^\]]*)\]/g)].map(([, parts]) =>
    [...parts.matchAll(/'([^']*)'/g)].map(([, part]) => {
      assert.ok(!part.includes('"'),
        `the key list holds a part carrying a double quote, ${part} - this reader unescapes a `
        + 'part through JSON and cannot read one');
      return JSON.parse(`"${part}"`);
    }).join(''));
  assert.ok(rows.length > 0,
    'the key list reads as no rows at all, so there is nothing for this case to walk');
  return rows;
}

/**
 * Index to name, so an ink can be read back off a drawn buffer.
 *
 * A buffer stores `C`'s own numbers, which is what makes this case a reading of
 * the drawing rather than of the source: a re-ink anywhere upstream of the row -
 * in the function, in a wrapper it calls, in a constant either reads - arrives
 * here as a different number.
 */
const INK_NAMES = Object.fromEntries(
  Object.entries(browser.C).map(([name, index]) => [index, name])
);

/**
 * The ink of every cell in a row that carries a letter, and the first column
 * each was found at.
 *
 * A letter rather than a cell, because every row below is text laid into a
 * border: the rule around it is CYAN, a blanked field is WHITE paper, and the
 * title screen's starfield puts a period, a middle dot, an asterisk and a plus
 * in GRAY across every row it reaches. None of those is something a player
 * reads, and a walk over cells would weigh all of them.
 */
function rowInks(screen, y) {
  const found = new Map();
  for (let x = 0; x < screen.width; x++) {
    const at = y * screen.width + x;
    if (!/\p{L}/u.test(screen.chars[at])) continue;
    const name = INK_NAMES[screen.fg[at]];
    assert.ok(name,
      `row ${y} column ${x} is drawn in colour ${screen.fg[at]}, which C has no name for - an `
      + 'ink this file cannot name is an ink it cannot weigh');
    if (!found.has(name)) found.set(name, x);
  }
  return found;
}

/** The first row of a buffer carrying a given string, or -1. */
function rowWith(screen, text) {
  for (let y = 0; y < screen.height; y++) {
    if (rowText(screen, y).includes(text)) return y;
  }
  return -1;
}

/** A grid with room for the longest legend any of these three screens draws. */
const LEGEND_GRID = { cols: 100, rows: 30 };

/** A game at LEGEND_GRID with its starfield seeded, which every screen wants. */
function legendGame() {
  const game = new browser.Game();
  game.state.screenWidth = LEGEND_GRID.cols;
  game.state.screenHeight = LEGEND_GRID.rows;
  game.initStars(LEGEND_GRID.cols, LEGEND_GRID.rows);
  return game;
}

/** A buffer at LEGEND_GRID. */
const legendScreen = () => new browser.ScreenBuffer(LEGEND_GRID.cols, LEGEND_GRID.rows);

/**
 * The floor a row of control text has to clear, and the one figure in this file
 * that is a floor rather than a pinning.
 *
 * A floor is right here and wrong everywhere above, and the difference is what
 * the assertion is for. The figures above are readings, so a figure that moves
 * is the finding; this is a rule about where an instruction may be drawn, so the
 * rule is what has to hold and the ink is free to change under it. 3:1 is WCAG's
 * large-text minimum, which is the floor DESIGN_LANGUAGE.md already rules GRAY
 * and LIGHT_INK[8] out against for the documentation site.
 */
const LEGEND_FLOOR = 3;

/**
 * Every row of screen text that tells a player which keys to press, read off a
 * drawn buffer and held to the floor.
 *
 * **This is the case that was missing while four versions went on one decision.**
 * 0.16.11 moved drawFooter's hint row and drawPauseOverlay's hint off GRAY and
 * said in four places that it had moved all the control text; 0.16.12 found two
 * more sites and moved those. Nothing in the suite could tell either time.
 * `TEXT_CONTRAST` above holds what each ink measures and says nothing about
 * which ink a row is drawn in, and test/menu-layout.test.mjs and
 * test/versus.test.mjs read these same buffers for layout and never for colour.
 * So the title screen's key descriptions and each versus half's legend could go
 * back to GRAY at 2.82:1 with 990 cases staying green, which is exactly how both
 * were missed in the first place.
 *
 * Written as a walk of the drawing rather than as a list of expected inks, and
 * that is the point of it: it fails on GRAY by name without naming WHITE, so a
 * later re-ink of any of these rows to a third legible colour passes unchanged.
 * The negative control at the end is what keeps that honest - a floor no ink in
 * the table falls under would pass on every arrangement, including the one this
 * case exists to reject.
 *
 * Three sites, which is the set 0.16.11 and 0.16.12 moved between them, pinned
 * together instead of one at a time. drawPauseOverlay's hint is the fourth and
 * is held by the case above, against the label it sits under, which is a tighter
 * claim than this floor.
 */
test('every row that tells a player which keys to press clears 3:1 in both schemes', () => {
  const rows = [];

  // The title screen's key list, on the one screen a player meets before
  // pressing anything. Each row is found by its own text, so a row the title
  // screen has stopped drawing fails here rather than being walked at whatever
  // row the layout now puts something else on.
  const title = legendScreen();
  browser.renderTitleScreen(title, legendGame().state);
  for (const line of instructionRows()) {
    const y = rowWith(title, line);
    assert.ok(y >= 0,
      `the title screen's key list holds "${line}", which no row of the drawn screen carries - `
      + 'either the row is being clipped at this width or it is not reaching the buffer at all');
    rows.push({ where: `the title screen's key list, "${line}"`, screen: title, y });
  }

  // drawFooter's own hint row, in a run. Located by FOOTER_ROWS, which is the
  // constant that function places it with, rather than by its text: the row has
  // two forms and which one is drawn is a function of the width.
  const run = legendGame();
  run.startGame();
  const playing = legendScreen();
  browser.renderGame(playing, run.state);
  const footerY = LEGEND_GRID.rows - browser.FOOTER_ROWS;
  rows.push({ where: "drawFooter's control hint row in a run", screen: playing, y: footerY });

  // And each versus half's own legend row, which drawVersus lays down itself
  // rather than calling drawFooter - the site 0.16.11 missed, in the one mode
  // where it is the only key legend on screen. Both halves write to one row, so
  // both are checked for before the row is walked.
  const layout = browser.versusLayout(LEGEND_GRID.cols, LEGEND_GRID.rows);
  const versus = legendScreen();
  new browser.VersusRound(4242, layout).render(versus);
  for (let pilot = 0; pilot < 2; pilot++) {
    const hint = browser.versusHintRow(pilot, layout.half);
    assert.equal(rowWith(versus, hint), footerY,
      `pilot ${pilot + 1}'s legend reads "${hint}" and is not on row ${footerY} of the drawn `
      + 'round, where drawVersus puts it - a legend somewhere else, or nowhere, is a legend '
      + 'this case is not weighing');
  }
  rows.push({ where: "each versus half's own key legend row", screen: versus, y: footerY });

  for (const { where, screen, y } of rows) {
    const inks = rowInks(screen, y);
    assert.ok(inks.size > 0,
      `${where} carries no lettered cell on row ${y}, so this case is weighing an empty row - `
      + 'the row moved, or it is being drawn off the buffer');

    for (const [ink, x] of inks) {
      for (const scheme of ['dark', 'light']) {
        const published = TEXT_CONTRAST[scheme][ink];
        assert.ok(published !== undefined,
          `${where} is drawn in C.${ink} at column ${x}, which TEXT_CONTRAST above has no `
          + 'figure for - an ink nobody weighed is carrying an instruction');
        assert.ok(published >= LEGEND_FLOOR,
          `${scheme}: ${where} is drawn in C.${ink} at column ${x}, which reads `
          + `${published}:1 against the paper of that scheme - under the ${LEGEND_FLOOR}:1 a `
          + 'large-text minimum asks for, on text a player has to read to play at all');
      }
    }
  }

  // The negative control. GRAY is where all three of these rows were, and RED is
  // the other figure in the table under the floor, so a floor admitting either
  // would admit the state 0.16.11 and 0.16.12 were written to leave behind.
  for (const quiet of ['GRAY', 'RED']) {
    assert.ok(TEXT_CONTRAST.dark[quiet] < LEGEND_FLOOR,
      `${quiet} reads ${TEXT_CONTRAST.dark[quiet]}:1 dark, which clears the `
      + `${LEGEND_FLOOR}:1 this case holds the control rows to - so the floor no longer `
      + 'rejects the ink those rows were drawn in, and the walk above passes on nothing');
  }
});

// ----- The CRT overlay -----

/**
 * The two alphas `#crt` lays over the canvas, read off the page's own
 * stylesheet.
 *
 * Read rather than restated for the reason test/page-style.mjs exists: a second
 * copy of a length is a copy that drifts, and these two are quoted in
 * index.html's comment above the footer's hint row as the reason that row's
 * figures fall where they do. The scanline is a 1px band of `rgba(0,0,0,.26)`
 * in a 3px repeat; the vignette runs from transparent at 55% of the ellipse to
 * `rgba(0,0,0,.55)` at its edge.
 *
 * The composite is not asserted - see this file's header. The arithmetic gives
 * 1.99:1 for GRAY on a scanlined row where the browser read 1.64:1, and says the
 * untouched rows are untouched where the browser read 2.38:1 against their
 * unoverlaid 2.82:1, because a 1px band in a repeating gradient is sampled at
 * the display's device pixel ratio. So what is held here is the premise: change
 * either alpha and this fails, which is the signal to take the composite in a
 * browser again rather than to carry the old figures forward.
 */
const CRT_ALPHAS = { scanline: 0.26, vignette: 0.55 };

test('the CRT overlay lays down the two alphas the hint-row figures were read under', () => {
  const sheet = pageStyle(html);
  const background = sheet.declarationsFor('#crt').background;
  assert.ok(background, '#crt resolves no background, so the overlay this pins is not there');

  // Every alpha the declaration names, in the order it writes them, with the
  // transparent stops dropped - those are the gaps between the bands rather
  // than a level anything is darkened by.
  const laid = [...String(background).matchAll(/rgba\(0,\s*0,\s*0,\s*([\d.]+)\)/g)]
    .map(([, alpha]) => Number(alpha))
    .filter((alpha) => alpha > 0);

  assert.deepEqual(
    [...new Set(laid)], [CRT_ALPHAS.scanline, CRT_ALPHAS.vignette],
    `#crt now lays down ${laid.join(', ')} where the figures above the footer's hint row in `
    + `index.html were read under ${CRT_ALPHAS.scanline} and ${CRT_ALPHAS.vignette} - those `
    + 'figures want taking again in a browser rather than carrying over'
  );

  // And the scanline is one row in three, which is the other half of what makes
  // the overlay a period rather than a flat wash. Read off the same declaration,
  // since the two stops are what the repeat is built from.
  const stops = [...String(background).matchAll(/(\d+)px/g)].map(([, px]) => Number(px));
  assert.deepEqual(
    [...new Set(stops)], [1, 3],
    `#crt's scanline band and repeat now read ${stops.join(', ')}px where the hint-row `
    + "figures were read under a 1px band in a 3px repeat - the browser pass confirmed that "
    + 'period on a glyph\'s own pixel rows, and a different one is a different measurement'
  );
});
