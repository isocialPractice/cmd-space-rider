// src/render.ts — Terminal renderer: tunnel, ship, entities, HUD, effects

import { ScreenBuffer } from './screen';
import {
  GameState, C, DEBUG_MODE_NAMES, BASE_SPEED_START, SHAKE_TIME, ROLL_TIME,
  tunnelSpan, tracerDrawn, POWERUP_GLYPHS, detailTier,
  blockSize, BOSS_HP, BOSS_SIZE_MULT, TUNNEL_PULSE_RATE,
} from './types';

// The tunnel's geometry moved to types.ts, where the hit test can read the same
// corridor this draws in. Re-exported from its old home so the drawing tests,
// which ask the renderer for the span they check a tracer against, go on
// reading it off the module that draws with it.
export { tunnelSpan };

const { sin, cos, floor, round, max, min, abs, sqrt } = Math;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number): number => max(lo, min(hi, v));

const HUD_ROWS = 3;
const FOOTER_ROWS = 2;

/** Map game 3D coordinates to screen position with perspective */
function gameToScreen(
  gx: number, gy: number, gz: number,
  sw: number, sh: number,
  gameTop: number, gameBottom: number,
  tunnelRadius: number, maxZ: number
): { col: number; row: number; scale: number } {
  const gameH = gameBottom - gameTop;
  const t = clamp((gz + maxZ) / maxZ, 0, 1); // 0=far(top), 1=near(bottom)
  const scale = 0.15 + t * 0.85;
  const baseRow = gameTop + t * (gameH - 2);
  const colRange = (sw - 6) / 2;
  const col = sw / 2 + (gx / tunnelRadius) * colRange * scale;
  const rowOffset = -(gy / tunnelRadius) * (gameH * 0.4) * scale;
  const row = baseRow + rowOffset;
  return { col: floor(col), row: floor(row), scale };
}

export function renderGame(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;
  const gameTop = HUD_ROWS;
  const gameBottom = h - FOOTER_ROWS;

  screen.clear(C.BLACK);
  drawStarfield(screen, state, gameTop, gameBottom);
  drawTunnel(screen, state, gameTop, gameBottom);
  const dropCells = drawEntitiesFar(screen, state, gameTop, gameBottom);
  drawBullets(screen, state, gameTop, gameBottom, dropCells);
  drawParticles(screen, state, gameTop, gameBottom);
  drawGhost(screen, state, gameTop, gameBottom);
  drawShip(screen, state, gameTop, gameBottom);
  // Jolt the play area only, so the HUD and border stay anchored.
  screen.shiftRows(gameTop, gameBottom, shakeColumns(state));
  drawHUD(screen, state);
  drawFooter(screen, state);
  drawEffects(screen, state);
  if (state.paused) drawPauseOverlay(screen, state);
}

/**
 * Damage screen shake as a whole-column offset. The terminal has no subpixel
 * positioning, so the jolt is one character cell either way, fading with the
 * shake timer.
 */
export function shakeColumns(state: GameState): number {
  if (state.shake <= 0) return 0;
  const strength = state.shake / SHAKE_TIME;
  return round(sin(state.uiTime * 40) * 1.5 * strength);
}

/**
 * What each wall colour becomes while a warp transition is running.
 *
 * The tunnel is blue at the far end and cyan at the near one, and a warp
 * carries the whole ramp across to magenta and out to white at the mouth. It
 * is a lookup rather than an arithmetic shift because the palette is ANSI 256
 * indices and there is no arithmetic between two of them that means anything:
 * the five colours drawTunnel can pick are listed, and a colour not in the
 * list is left as it was.
 */
const WARP_WALLS: Record<number, number> = {
  [C.DARK_BLUE]: C.MAGENTA,
  [C.BLUE]: C.NEON_MAGENTA,
  [C.BRIGHT_BLUE]: C.BRIGHT_MAGENTA,
  [C.CYAN]: C.BRIGHT_MAGENTA,
  [C.BRIGHT_CYAN]: C.BRIGHT_WHITE,
};

/**
 * A wall colour as the warp transition leaves it, which is the colour itself
 * whenever no transition is running.
 */
export function warpWallColor(color: number, state: GameState): number {
  if (state.warpFlash <= 0) return color;
  const shifted = WARP_WALLS[color];
  return shifted === undefined ? color : shifted;
}

/**
 * The ship's wings a quarter of a roll apart. The sprite is three cells wide,
 * so the roll is told by the wings alone: the nose and body stay where they
 * are, which is what a roll about the long axis actually does.
 */
const ROLL_WINGS = [['<', '>'], ['\\', '/'], ['-', '-'], ['/', '\\']];

/**
 * The wing pair for the roll the ship is in, level when it is in none. E reads
 * the table forwards and Q reads it backwards, which mirrors the spin.
 */
export function rollWings(state: GameState): string[] {
  if (state.shipRoll <= 0) return ROLL_WINGS[0];
  const turns = ROLL_WINGS.length;
  const elapsed = (ROLL_TIME - state.shipRoll) / ROLL_TIME;
  const step = min(turns - 1, max(0, floor(elapsed * turns)));
  return state.rollDir < 0 ? ROLL_WINGS[(turns - step) % turns] : ROLL_WINGS[step];
}

function drawStarfield(screen: ScreenBuffer, state: GameState, gameTop: number, gameBottom: number): void {
  const h = screen.height;
  const w = screen.width;
  for (const star of state.stars) {
    const sy = star.y % h;
    const y = sy < 0 ? sy + h : sy;
    if (y >= gameTop && y < gameBottom) {
      screen.put(floor(star.x) % w, floor(y), star.char, star.color, C.BLACK);
    }
  }
}

/**
 * The tunnel: two walls, the ring ends on them and the floor dots between.
 *
 * An asteroid field section draws none of it. Returning here rather than
 * reaching into the loop is what keeps the ramp assertions in
 * test/warp.test.mjs meaning what they say: they walk outward from
 * `tunnelSpan`'s own columns collecting whatever glyph they find, so a section
 * that drew some thinner wall, or drew the rings without them, would put a
 * fifth glyph on those columns and the four-glyph set the index.html figures
 * are counted over would no longer be what the walls are drawn from. A section
 * is the walls being absent, not the walls being different.
 *
 * What is left is the starfield, drawn before this, which is the backdrop the
 * open stretch reads against.
 */
function drawTunnel(screen: ScreenBuffer, state: GameState, gameTop: number, gameBottom: number): void {
  if (state.asteroidTime > 0) return;

  const w = screen.width;
  const gameH = gameBottom - gameTop;
  const ringSpacing = 4;
  const ringOffset = floor(state.distance * 0.3) % ringSpacing;

  for (let row = gameTop; row < gameBottom; row++) {
    const t = (row - gameTop) / gameH; // 0=far(top), 1=near(bottom)
    const { left: leftWall, right: rightWall } = tunnelSpan(row, gameTop, gameBottom, w);

    // Wall thickness, which is a two-tier cue rather than the three it reads
    // like. `t` is `(row - gameTop) / gameH` over `row < gameBottom`, so it
    // never reaches 1 and `floor(t * 3)` never reaches 3: `max(1, floor(t * 3))`
    // gave 0, 1 and 2 with the first two folded together, which is one step at
    // t = 2/3 and not two. Counted over 150 frames of the browser build at
    // 1400x900, which is a 140x50 grid - `gameBottom` is 48 there, so 47 is the
    // last row of the play area - every row from 3 to 32 drew 1 cell per side
    // and every row from 33 to 47 drew 2, with no row anywhere drawing 3.
    // Written below as the two tiers it is, drawing exactly what it drew before
    // - `2 / 3` rather than 0.667 because the fraction is where the old
    // expression stepped and a rounded decimal moves the step by a row.
    //
    // Two tiers were kept rather than repaired into three. `1 + floor(t * 3)` is
    // the three-tier form and steps at 1/3 and 2/3, neither of which is one of
    // the glyph ramp's own boundaries at 0.2, 0.5 and 0.8 either, so the choice
    // is between two tiers and three steps that still disagree with the ramp -
    // and a third cell per side takes two more columns out of the visible
    // corridor at the mouth, which wants eyes on a screen rather than a figure.
    // Nothing here touches `tunnelSpan`, which is what the ship is held between;
    // this is the drawing outside it. test/warp.test.mjs pins the two tiers and
    // the row the step lands on, in both builds, and pins the row ranges above
    // at the 140x50 grid they are counted at.
    const thickness = t < 2 / 3 ? 1 : 2;

    // Wall character and color based on depth
    let wallChar: string;
    let wallColor: number;
    // The rate is TUNNEL_PULSE_RATE rather than a 3 written here, because the 3
    // was written here and in index.html and asserted nowhere: put to 6 in both
    // it left the whole suite green. types.ts says what the number is and which
    // case pins it; the 0.15 is the per-row phase skew that makes the pulse
    // travel down the corridor instead of flashing it all at once.
    const pulse = sin(state.time * TUNNEL_PULSE_RATE + row * 0.15) * 0.3 + 0.7;

    // The depth ramp, and the one thing it deliberately does not do: the two far
    // bands are separated by coverage alone, and the pair is left that way.
    // These four branches are not four bands a player can count.
    //
    // Every ratio below is the browser build's, and is written here because the
    // ramp is shared. Read as WCAG ratios off the glyph's own coverage over the
    // unpainted black behind it - a quarter for U+2591, a half for U+2592, three
    // quarters for U+2593, all of it for U+2588 - the bands come out against the
    // backdrop at 1.01:1 to 1.03:1, 1.13:1 to 1.76:1, 2.70:1 to 4.40:1 and
    // 7.33:1 to 17.13:1, each range being the two inks the pulse picks between.
    // Far to near that is 182x to 1223x of linear luminance, and a browser
    // reading the band means off a real canvas at 1400x900 got 221x, inside the
    // range. A terminal resolves these same indices through its emulator, so
    // what the figures describe here is the shape of the ramp and not a reading
    // of this build's screen.
    //
    // Band against band is where it is thin, because the pulse overlaps the ramp
    // by one rung: band 1 takes DARK_BLUE or BLUE and band 2 takes BLUE or
    // BRIGHT_BLUE, so the two carry the same ink whenever band 1 is on its
    // brighter half and band 2 on its dimmer one. They are then separated by
    // coverage alone, a quarter against a half, which is 1.0930:1 - the tightest
    // the ramp ever gets. The same browser pass read 1.04:1 off the band means
    // and found 8 frames in 30 whose weakest neighbouring pair sat under 1.1:1.
    // What carries the depth is the near end, at 2.70:1 and up.
    //
    // Two sentences stood here until 0.16.12 and both were arguments wearing a
    // reading's clothes - that the far pair is below the contrast at which a
    // difference can be seen, and that the far end fades into the dark, which is
    // what aerial perspective looks like. They are written out rather than
    // trimmed, because a reader who met them took them for observations. Taken
    // off a frozen browser frame at 1400x900, neither holds: with both bands on
    // BLUE, so that only coverage separates them, the whole-cell mean goes
    // 0,0,23.5 for U+2591's quarter to 0,0,48.9 for U+2592's half - the blue
    // channel doubles, at dE76 20.43 - while WCAG's 1.0311:1 for the same pair
    // is a hundredth, because its own +0.05 flare term is a hundred times the
    // light being compared. And the far end does not fade: every row of band 1
    // reads the same mean, dE76 0.00 end to end, and what it meets at the top of
    // the corridor is the HUD shield bar at dE76 127 - on two cells. The
    // corridor's own top row carries 2 wall cells on that build's 140-column
    // grid, because `tunnelSpan` tapers the walls from 7 columns at the far end
    // to 135 at the mouth and `thickness` is 1 per side up there; over 134 of the
    // other 138 columns the same height is the shield bar's own bottom edge
    // against the unpainted backdrop at mean dE76 84, drawn whether or not a
    // corridor is under it. 134 rather than all 138, because `barWidth` is
    // `w - 4` drawn from `barStart` 2, so the bar runs columns 2 to 137 while the
    // HUD puts a border cell at 0 and 139 and leaves 1 and 138 undrawn. Neither
    // of the corridor's own two wall cells up there can be seen in the scheme
    // `index.html` publishes - each reads 1.07:1 within its own cell - so the
    // apex a screenshot shows at the top of the corridor is not something a
    // dark-mode player meets. index.html carries the readings in full, including
    // the CRT overlay's half of them, which this build has no counterpart for.
    //
    // Recorded rather than repaired, and the three repairs are recorded with it
    // because the next reader will reach for one. Inks the two far bands cannot
    // both land on would move the pulse inside a band instead of across the
    // boundary between two; lifting the far end off black would separate band 1
    // from the backdrop at the cost of the corridor reading as dark at all; and
    // the far band's own termination against the shield bar is what a player
    // meets at the top of the corridor, so a decision about the far end is
    // partly a decision about that boundary - and it is 2 cells of 140 wide, per
    // the taper above, neither of which can be seen in the scheme `index.html`
    // publishes. That is a smaller argument for moving the far end than a line
    // across the screen would be, and smaller again than a two-cell meeting a
    // player could actually make out. All three change how the tunnel
    // reads and want eyes on the screen rather than a figure. Neither of the
    // first two is free to pick a fifth glyph: test/warp.test.mjs walks outward
    // from `tunnelSpan` over this exact set of four, in both builds.
    //
    // test/palette-contrast.test.mjs holds the arithmetic above - the four band
    // ranges, the tightest band-to-band pair and the far-to-near span - against
    // `themePalette` in `index.html`, which is the only palette of hex values
    // this repository has. No hex of this build's is weighed there or anywhere
    // else in the suite, and none can be: they are the emulator's. What is
    // weighed of this build is which `C` index an instruction may be drawn in,
    // which is a rule about the index rather than a reading of a colour - see
    // the control legends case at the foot of that file, and drawFooter's own
    // comment above this build's hint row. A wall is not an instruction, so the
    // ramp below sits outside that floor; what weighs it here is
    // test/warp.test.mjs, over the glyphs, their far-to-near order and the two
    // inks the apex pulses between, which are indices in the same way.
    if (t < 0.2) {
      wallChar = '\u2591'; // ░
      wallColor = pulse > 0.6 ? C.DARK_BLUE : C.BLUE;
    } else if (t < 0.5) {
      wallChar = '\u2592'; // ▒
      wallColor = pulse > 0.6 ? C.BLUE : C.BRIGHT_BLUE;
    } else if (t < 0.8) {
      wallChar = '\u2593'; // ▓
      wallColor = pulse > 0.6 ? C.BRIGHT_BLUE : C.CYAN;
    } else {
      wallChar = '\u2588'; // █
      wallColor = pulse > 0.6 ? C.CYAN : C.BRIGHT_CYAN;
    }
    // The ramp is picked first and shifted after, so the depth banding and the
    // pulse both survive the warp rather than being flattened by it.
    wallColor = warpWallColor(wallColor, state);

    // Draw left wall
    for (let dx = 0; dx < thickness; dx++) {
      screen.put(leftWall - dx, row, wallChar, wallColor, C.BLACK);
    }
    // Draw right wall
    for (let dx = 0; dx < thickness; dx++) {
      screen.put(rightWall + dx, row, wallChar, wallColor, C.BLACK);
    }

    // Neon ring lines at intervals (scrolling with distance)
    const isRing = (row - gameTop + ringOffset) % ringSpacing === 0;
    if (isRing && t > 0.1) {
      const ringColor = warpWallColor(t > 0.5 ? C.BRIGHT_CYAN : C.CYAN, state);
      screen.put(leftWall, row, '\u2563', ringColor, C.BLACK); // ╣
      screen.put(rightWall, row, '\u2560', ringColor, C.BLACK); // ╠

      // Subtle floor dots between walls. They are drawn in a wall colour
      // and shift with the walls, or a warp leaves a row of blue dots
      // strung between two magenta walls. Shifted once for the row rather
      // than once per dot, since every dot on it takes the same colour.
      if (t > 0.3) {
        const dotColor = warpWallColor(C.DARK_BLUE, state);
        for (let x = leftWall + 2; x < rightWall; x += 4) {
          screen.put(x, row, '\u00B7', dotColor, C.BLACK); // ·
        }
      }
    }
  }
}

function drawEntitiesFar(
  screen: ScreenBuffer, state: GameState, gameTop: number, gameBottom: number
): Set<number> | null {
  const w = screen.width;
  const h = screen.height;

  // Draw obstacles (sorted back-to-front implicitly by draw order)
  for (const o of state.obstacles) {
    if (o.z < -state.maxViewZ || o.z > 5) continue;
    const pos = gameToScreen(o.x, o.y, o.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row < gameTop || pos.row >= gameBottom) continue;
    const size = blockSize(pos.scale);
    const glow = sin(state.time * 3 + o.z) * 0.3 + 0.5;
    const color = glow > 0.5 ? C.BRIGHT_RED : C.RED;
    const ch = size >= 2 ? '\u2593' : '\u25A0'; // ▓ or ■
    drawBlock(screen, pos.col, pos.row, size, ch, color, gameTop, gameBottom);
  }

  // Draw mines
  for (const m of state.mines) {
    if (m.z < -state.maxViewZ || m.z > 5) continue;
    const pos = gameToScreen(m.x, m.y, m.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row < gameTop || pos.row >= gameBottom) continue;
    const size = blockSize(pos.scale);
    // Blink between red and dark
    const blink = sin(state.time * 8) > 0;
    const color = blink ? C.BRIGHT_RED : C.GRAY;
    const ch = blink ? '\u25C8' : '\u25A0'; // ◈ or ■
    drawBlock(screen, pos.col, pos.row, size, ch, color, gameTop, gameBottom);
  }

  // Draw the boss, as the mine it is at BOSS_SIZE_MULT times the size depth
  // gives it. The size comes from `blockSize`, which is the function the pulse
  // cannon's hit test reads as well, so what is drawn and what can be shot are
  // one block by construction rather than by two formulas agreeing.
  //
  // It blinks on the mines' own clock and in its own colours - magenta against
  // their red - so it reads as the same family running hotter rather than as a
  // new kind of thing to work out mid-encounter.
  const boss = state.boss;
  if (boss !== null && boss.z >= -state.maxViewZ && boss.z <= 5) {
    const pos = gameToScreen(boss.x, boss.y, boss.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row >= gameTop && pos.row < gameBottom) {
      const blink = sin(state.time * 8) > 0;
      drawBlock(screen, pos.col, pos.row, blockSize(pos.scale, BOSS_SIZE_MULT),
        blink ? '\u25C9' : '\u25CE', // ◉ or ◎
        blink ? C.BRIGHT_MAGENTA : C.MAGENTA,
        gameTop, gameBottom);
    }
  }

  // Draw the boss's shots. Drawn off a 2 rather than the block's 2.5, the way
  // an orb and a dropped powerup are, because what matters about one is where
  // it is rather than how much of the screen it covers - and the hit test that
  // decides whether it reached the ship reads the same 2.
  for (const p of state.bossShots) {
    if (p.z < -state.maxViewZ || p.z > 5) continue;
    const pos = gameToScreen(p.x, p.y, p.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row < gameTop || pos.row >= gameBottom) continue;
    const size = max(1, floor(pos.scale * 2));
    const pulse = sin(state.time * 10 + p.z) > 0;
    drawBlock(screen, pos.col, pos.row, size, '\u25BC', // ▼
      pulse ? C.BRIGHT_MAGENTA : C.BRIGHT_RED, gameTop, gameBottom);
  }

  // Draw orbs
  for (const o of state.orbs) {
    if (o.collected || o.z < -state.maxViewZ || o.z > 5) continue;
    const pos = gameToScreen(o.x, o.y + sin(state.time * 4 + o.x) * 0.3, o.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row < gameTop || pos.row >= gameBottom) continue;
    const size = max(1, floor(pos.scale * 2));
    const pulse = sin(state.time * 5) * 0.3 + 0.7;
    const color = pulse > 0.6 ? C.BRIGHT_GREEN : C.GREEN;
    const ch = size >= 2 ? '\u25C6' : '\u2666'; // ◆ or ♦
    drawBlock(screen, pos.col, pos.row, size, ch, color, gameTop, gameBottom);
  }

  // Draw dropped powerups. Each is one glyph in its own colour rather than a
  // shaded block, because what it does is the only thing worth reading off it
  // at a glance and there are three of them to tell apart: + restores shield,
  // ! is rapid fire, ~ is slow motion. The pulse is offset by depth, so a pair
  // of drops in the air together does not blink in unison.
  let dropCells: Set<number> | null = null;
  for (const p of state.powerups) {
    if (p.z < -state.maxViewZ || p.z > 5) continue;
    const pos = gameToScreen(p.x, p.y, p.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row < gameTop || pos.row >= gameBottom) continue;
    const size = max(1, floor(pos.scale * 2));
    const spec = POWERUP_GLYPHS[p.kind];
    const pulse = sin(state.time * 6 + p.z) * 0.3 + 0.7;
    const color = pulse > 0.6 ? spec.bright : spec.dim;
    if (dropCells === null) dropCells = new Set<number>();
    drawBlock(screen, pos.col, pos.row, size, spec.char, color, gameTop, gameBottom, dropCells);
  }
  return dropCells;
}

function drawBlock(
  screen: ScreenBuffer, cx: number, cy: number, size: number,
  ch: string, color: number, gameTop: number, gameBottom: number,
  record: Set<number> | null = null
): void {
  const half = floor(size / 2);
  for (let dy = -half; dy <= half; dy++) {
    for (let dx = -half; dx <= half; dx++) {
      const y = cy + dy;
      if (y >= gameTop && y < gameBottom) {
        screen.put(cx + dx, y, ch, color, C.BLACK);
        // Keyed the way the buffer indexes itself, and recorded inside the same
        // bounds test `put` applies, so what is recorded is the set of cells
        // this call actually wrote rather than the set it was asked to write.
        // A second copy of the footprint arithmetic is the thing being avoided
        // here: the caller that reads these cells back is deciding what may
        // paint over them, and a footprint that drifted from the one drawn
        // would protect cells that are empty and leave covered ones open.
        const x = floor(cx + dx);
        if (record !== null && x >= 0 && x < screen.width) {
          record.add(y * screen.width + x);
        }
      }
    }
  }
}

/**
 * The tracer, drawn only while it is still inside the corridor.
 *
 * A shot holds the screen column it was fired down - updateBullets says why
 * the aim depends on that - while the drawn tunnel converges on the vanishing
 * point, so a shot fired from near a wall crosses that wall partway up, and
 * the rest of the flight would otherwise be drawn out in the black margin
 * with the tunnel some distance to one side.
 *
 * The corridor is what the walls enclose, not the walls themselves: drawTunnel
 * lays its glyph on tunnelSpan's own two columns and thickens outward from
 * there, so the corridor runs from left + 1 to right - 1. Admitting the wall
 * columns punched a hole in the wall instead of stopping the shot at it, since
 * drawBullets runs after drawTunnel and the wall is one cell thick over the top
 * two thirds of the screen: a tracer landing on one replaced the block glyph
 * with a bar, and the hole travelled up the wall with the shot.
 *
 * Crossing the wall is also where the shot stops being able to hit all but a
 * fraction of what is out there. Targets spawn within four and a half units of
 * the axis and the walls stand at eight, so in world space a target is well
 * inside the tunnel at every depth - but the clip is applied in drawn columns,
 * and the projection is not the identity. `drawEntitiesFar` takes an
 * obstacle's column off the depth scale while `tunnelSpan` narrows by row, so
 * an obstacle high or low in the band at a far depth lands in a column outside
 * its own row's span. Walked as a lattice over the band with no RNG - x in
 * -4.5..4.5 and y in 0.5..4.5 by tenths, z by whole units to -200, on an 80x24
 * grid - 49702 of the 729638 points that draw into the play area have their
 * column outside `tunnelSpan`: 6.8%, and the furthest are 3 columns out. The
 * corner of the spawn band is itself one of them, at x -4.5, y 0.5, z -151,
 * which draws at column 32 of row 6 where the span is 32 to 48.
 *
 * So the honest version of the premise is "a shot whose column has left the
 * span is in a column almost no target can occupy at that depth, and stays
 * there for the rest of its life", and stopping the tracer short of the wall
 * says that. Clamping it back into the corridor instead would keep drawing a
 * shot that can hit next to nothing in there, and would put back the column
 * drift the aiming fix removed.
 *
 * The 6.8% is a gap and not a rounding error: such a rock is drawn, because
 * this runs after `drawTunnel` and paints over the margin, and the pulse
 * cannon registers nothing against it, because `tracerDrawn` falls through to
 * `tracerLit` with the tunnel up. A rock the player can see and aim at cannot
 * be shot. That is pre-existing and deliberate in its mechanism; whether the
 * clip should admit a target drawn outside the span is a gameplay change with
 * the pulse cannon hit rates riding on it, and is not settled here.
 *
 * A left-hand shot goes dark a few frames before its mirror on the right, and
 * that is quantisation rather than a second fault. tunnelSpan is symmetric
 * about floor(w / 2) while gameToScreen floors a continuous column, so a shot
 * at -x lands ceil cells out and one at +x floor cells out - the left side
 * reaches the wall a column sooner. Rounding the column instead makes the two
 * agree exactly, and costs real hits: measured over the suite's own long-range
 * sweep it took the centre bullet from 44/58 to 37/60, under the 65% the band
 * is pinned at, because SHOT_SLACK_COLS is tuned against the floor. Drawing
 * rounded while registering floored is worse again - the glyph the player aims
 * by would sit a column off what the hit test reads, on half of all positions.
 *
 * An asteroid field section opens the clip to the whole grid, because the
 * premise above is the walls and a section has none - `tracerDrawn` says why.
 *
 * The hit test reads this corridor clip, and that is the whole of what it
 * shares with this pass: a frame whose tracer the corridor clips registers
 * nothing on that frame. There is a second clip further down that the hit test
 * does not read, deliberately, and that paragraph says why. The flight itself
 * is not cut short. The span the walls are drawn on runs a little
 * narrower than the tunnel radius projects to, so culling the bullet outright
 * when it crosses would cost real hits at the far end - the shot goes dark, and
 * lights again if the corridor widens back around its column. Measured across
 * every band the suite pins, at all three grids and in both builds, matching
 * the two cost nothing: every rate came back on the figure it had.
 *
 * Each half is tested on its own row, because the span narrows going up and the
 * dim upper half leaves the corridor first.
 *
 * There is a second clip, and it is a pickup rather than a wall. `dropCells`
 * holds the cells `drawEntitiesFar` just drew a dropped powerup into, and a
 * tracer skips them. The corridor clip above is about where a shot can still
 * hit something; this one is about what the player is being asked to read.
 *
 * The hit test does not read this one. `contacts` goes on deciding off
 * `tracerDrawn` alone, and that is the intended split rather than an oversight:
 * the corridor clip says the shot has left the columns a target can be hit in,
 * while this one says nothing about where the shot is - the bolt is in the
 * cell, and the cell is being spent on the drop instead. Clipping the register
 * here too would take hits off a player for having shot through their own
 * pickups, which is the opposite of what this clip is for.
 *
 * How far that reaches is bounded by how much of a tracer one drop can take. A
 * drop's block is `max(1, floor(scale * 2))`, which is 1 at every scale under 1
 * and so one cell at every depth in front of the ship, while a tracer is two -
 * its own row and the row above. So a drop takes one of the two, the register
 * can land on the cell it took, and a bolt is still painted a row away from it
 * on the same frame. For the player to be shown nothing at all, every cell the
 * corridor still admits has to be a cell a drop took: a bolt on the play area's
 * own top row, where `pos.row - 1 < gameTop` left it one cell to begin with; a
 * bolt whose upper half has already left the corridor, which is the narrowing
 * the two halves are tested separately for; or two drops a row apart in one
 * column, which a boss kill does not produce, since its three land side by side
 * across the block it died in. That is the "saw no bolt, the block died anyway"
 * case the corridor clip was added for, and here it is one cell for as long as
 * a drop stands on it rather than a column for the rest of a shot's life.
 *
 * It is here because of what the tunnel axis is. `spawnBoss` fixes the boss at
 * `x: 0`, `dropBossPowerups` centres the three drops on the boss's own x, and
 * POWERUP_KINDS puts `rapid` in the middle - so the middle drop lands at
 * exactly `x: 0`. That is the axis, and the axis is the screen column a bolt
 * travels up: `updateBullets` carries a bolt's x forward by the ratio of two
 * scales to hold the column it was fired down, and the twentieth hit can only
 * have been landed from the boss's own column. So the cell the middle drop
 * wants is the cell the player's own tracer is in, and this pass runs after
 * `drawEntitiesFar`. Measured on the painted canvas at the 60-column floor, a
 * bolt sat on that cell for 31 to 47 of the 48 frames watched at every tap
 * rate from 15 Hz down to 3.8 Hz, and a kill that paid three drops read as two
 * glyphs. The 48 is how long the measurement ran, not the window it was taken
 * over: `BOSS_DROP_HOLD` is 1.2 s, which is the 36 frames at 30 fps that the
 * suite derives it as.
 *
 * Moving the drops instead was measured and does not work. One cell is the
 * whole of the derived gap at that depth - see `bossDropSpread` - so the three
 * sit in three adjacent cells and the bolt column is inside that run however
 * the group is shifted by a column or less. `x: 0` projects to exactly `w / 2`,
 * which is a cell's left edge, so half a column does not even leave the cell,
 * and which direction clears it turns on the parity of the grid's width.
 * Shifting the group clear of the run entirely would cost the near end a
 * pickup, which is the thing BOSS_DROP_HOLD was chosen over widening to
 * protect.
 *
 * The tracer is the right one of the two to give up. It is a repeating
 * decoration with about 103 frames of life and three more pushed on every
 * press, while a drop is on screen for seconds and is the reward for twenty
 * hits. Releasing the trigger is not a substitute: `fireVolley` has no cadence
 * gate, so a trigger tapped enough to land twenty hits leaves a column of bolts
 * strung the length of the tunnel, and letting go stops new ones without
 * clearing those - measured from the release frame, the three first read as
 * three at frame 69 with the pilot steering and never inside 150 frames with
 * the ship held on the axis, against a hold that ends at frame 36.
 *
 * The lookup is in the bullet loop, which is the one pass whose length a
 * player sets - a trigger tapped hard enough to kill a boss leaves about
 * seventy bolts in the air - so it was measured before it was taken, by
 * `npm run probe -- drop-clip`. At the FULL detail tier, 40 stars and the axis
 * column full, a whole frame renders in 6.5 to 22.4 us against the 33333 a 30
 * fps frame allows, and three held drops move that by a median of +0.08 to
 * +1.97 us across the six build and grid pairs - 0.006% of a frame at the
 * worst, with the spread across passes crossing zero on three of the six. It is
 * below what the rig can measure.
 *
 * It costs nothing at all on a frame with no drop in the air, which is almost
 * every frame: `drawEntitiesFar` allocates the set only once it has a powerup
 * to put in it and hands back null otherwise, so the common case is one null
 * check per tracer cell and no allocation.
 */
function drawBullets(
  screen: ScreenBuffer, state: GameState, gameTop: number, gameBottom: number,
  dropCells: Set<number> | null = null
): void {
  const w = screen.width;
  const h = screen.height;
  const inCorridor = (col: number, row: number): boolean =>
    tracerDrawn(state, col, row, gameTop, gameBottom, w);
  // Keyed the way the buffer indexes itself, which is how `drawBlock` recorded
  // them. A drop's own cell is the one place a tracer gives way.
  const onDrop = (col: number, row: number): boolean =>
    dropCells !== null && dropCells.has(row * w + col);
  const paints = (col: number, row: number): boolean =>
    inCorridor(col, row) && !onDrop(col, row);
  for (const b of state.bullets) {
    const pos = gameToScreen(b.x, b.y, b.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row < gameTop || pos.row >= gameBottom) continue;
    if (paints(pos.col, pos.row)) {
      screen.put(pos.col, pos.row, '\u2502', C.BRIGHT_CYAN, C.BLACK); // │
    }
    if (pos.row - 1 >= gameTop && paints(pos.col, pos.row - 1)) {
      screen.put(pos.col, pos.row - 1, '\u2502', C.CYAN, C.BLACK);
    }
  }
}

function drawParticles(screen: ScreenBuffer, state: GameState, gameTop: number, gameBottom: number): void {
  const w = screen.width;
  const h = screen.height;
  const particleChars = ['*', '+', '\u00B7', '.'];
  for (const p of state.particles) {
    const pos = gameToScreen(p.x, p.y, p.z, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
    if (pos.row >= gameTop && pos.row < gameBottom && pos.col >= 0 && pos.col < w) {
      const fade = p.life / p.maxLife;
      const ch = particleChars[floor((1 - fade) * (particleChars.length - 1))];
      const color = fade > 0.5 ? p.color : C.GRAY;
      screen.put(pos.col, pos.row, ch, color, C.BLACK);
    }
  }
}

/**
 * The ship from the run being raced, where it was at this point of that run.
 *
 * Hollow where the live ship is solid, and grey where it is cyan, so the two
 * are never mistaken for each other on a frame where they overlap - which is
 * the frame the ghost exists for, because it is the one that says the player is
 * level with their own best flight.
 *
 * Two rows rather than three. The engines and their glow are left off: a glow
 * pulsing off the world clock would be the one part of the ghost not read from
 * the recording, and a trace of a flight is not burning anything.
 *
 * Drawn before the live ship so that where they share a cell, the ship wins.
 */
function drawGhost(screen: ScreenBuffer, state: GameState, gameTop: number, gameBottom: number): void {
  const ghost = state.ghostShip;
  if (ghost === null) return;

  const w = screen.width;
  const h = screen.height;
  const pos = gameToScreen(ghost.x, ghost.y, 0, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);
  const cx = pos.col;
  const cy = pos.row;
  if (cy - 1 < gameTop || cy >= gameBottom) return;

  screen.put(cx, cy - 1, '\u25B3', C.GRAY, C.BLACK);  // △ hollow nose
  screen.put(cx - 1, cy, '<', C.GRAY, C.BLACK);
  screen.put(cx, cy, '\u2591', C.GRAY, C.BLACK);      // ░ the body, faded
  screen.put(cx + 1, cy, '>', C.GRAY, C.BLACK);
}

function drawShip(screen: ScreenBuffer, state: GameState, gameTop: number, gameBottom: number): void {
  const w = screen.width;
  const h = screen.height;
  const pos = gameToScreen(state.shipX, state.shipY, 0, w, h, gameTop, gameBottom, state.tunnelRadius, state.maxViewZ);

  // Ship sprite (3 rows x 5 cols)
  //   ▲
  //  <█>
  //  ╨ ╨
  const cx = pos.col;
  const cy = pos.row;

  // Mid-roll the wings turn and the hull goes white, so the invincibility the
  // roll grants is visible rather than something the player has to remember.
  const rolling = state.shipRoll > 0;
  const [leftWing, rightWing] = rollWings(state);
  const hullColor = rolling ? C.BRIGHT_WHITE : C.BRIGHT_CYAN;
  const wingColor = rolling ? C.BRIGHT_MAGENTA : C.BRIGHT_BLUE;

  if (cy - 1 >= gameTop && cy + 1 < gameBottom) {
    screen.put(cx, cy - 1, '\u25B2', hullColor, C.BLACK);  // ▲ nose
    screen.put(cx - 1, cy, leftWing, wingColor, C.BLACK);  // left wing, turns
    screen.put(cx, cy, '\u2588', hullColor, C.BLACK);      // █ body
    screen.put(cx + 1, cy, rightWing, wingColor, C.BLACK); // right wing, turns
    screen.put(cx - 1, cy + 1, '\u2568', C.CYAN, C.BLACK); // ╨ left engine
    screen.put(cx + 1, cy + 1, '\u2568', C.CYAN, C.BLACK); // ╨ right engine

    // Engine glow
    const engineGlow = sin(state.time * 20) > 0;
    const glowColor = state.boosting ? C.BRIGHT_MAGENTA : C.BRIGHT_BLUE;
    if (engineGlow && cy + 2 < gameBottom) {
      screen.put(cx - 1, cy + 2, '\u2502', glowColor, C.BLACK);    // │
      screen.put(cx + 1, cy + 2, '\u2502', glowColor, C.BLACK);    // │
    }
  }
}

/**
 * The widest banner HUD_ROWS can carry: `>> ASTEROID FIELD <<`, at 20
 * characters.
 *
 * Named because it is the span `drawBanner` blanks rather than the length of
 * any one banner, and because it is what keeps that blanking clear of the two
 * readouts that share the row. Measured with `COMBO x8` and `BOSS 20/20` up
 * together at the 60-column floor, which is the tightest the row ever is: the
 * centred 20 leaves 10 cells of gap on the left and 8 on the right, and both
 * gaps only widen as the grid does.
 *
 * The readouts are not the only thing it reaches, and the other end is a cost
 * rather than a clearance. HUD_ROWS is `gameTop` as well, and `drawHUD` runs
 * after `drawTunnel` and `drawEntitiesFar`, so the field is blanked out of the
 * play area's own top row: whatever the tunnel drew there goes with it for as
 * long as the banner is up. What it costs is the cells of the field a banner's
 * own text does not cover, which is 0 for `>> ASTEROID FIELD <<` - that string
 * is the field, which is why it is the one the figure comes off - 2 for
 * `>> WARP LEVEL 2 <<`, 7 for `>> WARNING <<` and 8 for `[ NEW BEST ]`. Flown
 * for two minutes at three grids with the starfield at its 40 stars and the
 * extra span read every frame, the worst single frame loses 3 cells at the
 * 60-column floor and 2 at 80 and at 128, and the mean is under a third of a
 * cell. The floor is the worst case rather than the widest grid, because the
 * top row is more crowded relative to a fixed 20 there.
 *
 * Accepted at that price: it is background - a far wall cell or a star, never
 * the ship, and a far entity only at 128 columns - it lasts the seconds a
 * banner is up, and the alternative is the defect the blanking exists to fix,
 * which is two banners' text interleaved on the row the player reads warnings
 * off. Note that the far tunnel mouth is not what is lost. `tunnelSpan` at
 * `gameTop` has `t = 0`, so the mouth is `center ± 3` with a thickness of 1 at
 * every width, which is inside even `>> WARNING <<`'s own 13 characters.
 */
const BANNER_FIELD = 20;

/**
 * One banner, centred on HUD_ROWS, with the field blanked before it is written.
 *
 * Every banner this row carries goes through here, and the blanking is the
 * whole reason it exists. Four of them are written in order on one row -
 * asteroid field, warp, boss warning, NEW BEST - and ordering alone does not
 * resolve two that are live together: `putStringCenter` centres each one, so a
 * shorter banner written over a longer one covers the longer one's middle and
 * leaves its ends standing. The row then reads as one banner's shoulders
 * wrapped around another banner's text - `>> >> WARNING <<D <<` for a warning
 * inside a section, where the stray `D` is the `D` of `FIELD`, and
 * `>>>> WARNING << <<` for a warning across a warp step. Both at every width,
 * so it is a draw-order defect and not a narrow-grid one.
 *
 * Clearing first makes the row carry one banner instead of the union of two,
 * and makes the order below a priority rather than a hope: whichever banner is
 * written last is the only one on the row. The span is BANNER_FIELD wide rather
 * than the text's own width, so a short banner cannot leave a long one's ends
 * behind however the two are ordered, and it is widened to the text only if a
 * banner ever outgrows the field - at which point the text is what has to fit,
 * not the field.
 *
 * It blanks with C.WHITE on C.BLACK, which is what `clear` leaves a cell as, so
 * a blanked cell is indistinguishable from an untouched one.
 */
function drawBanner(screen: ScreenBuffer, text: string, color: number): void {
  const field = max(BANNER_FIELD, text.length);
  const x = floor((screen.width - field) / 2);
  screen.hLine(x, HUD_ROWS, field, ' ', C.WHITE, C.BLACK);
  screen.putStringCenter(HUD_ROWS, text, color, C.BLACK);
}

function drawHUD(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;

  // Top border
  screen.put(0, 0, '\u2554', C.CYAN, C.BLACK); // ╔
  screen.hLine(1, 0, w - 2, '\u2550', C.CYAN, C.BLACK); // ═
  screen.put(w - 1, 0, '\u2557', C.CYAN, C.BLACK); // ╗

  // Title in top border
  const title = ' SPACE RIDER ';
  const titleX = floor((w - title.length) / 2);
  screen.putString(titleX, 0, title, C.BRIGHT_CYAN, C.BLACK);

  // HUD row
  screen.put(0, 1, '\u2551', C.CYAN, C.BLACK); // ║
  screen.put(w - 1, 1, '\u2551', C.CYAN, C.BLACK);

  const scoreStr = state.debugMode === 'obstacleCollision' || state.debugMode === 'mineCollision'
    ? 'SCORE: ---'
    : `SCORE: ${state.score}`;
  const distStr = `DIST: ${(state.distance / 10).toFixed(1)} km`;
  const shieldStr = `SHIELD: ${Math.round(state.shield)}%`;

  screen.putString(2, 1, scoreStr, C.BRIGHT_CYAN, C.BLACK);
  screen.putStringCenter(1, distStr, C.BRIGHT_MAGENTA, C.BLACK);
  screen.putString(w - shieldStr.length - 2, 1, shieldStr,
    state.shield < 30 ? C.BRIGHT_RED : C.BRIGHT_GREEN, C.BLACK);

  // Shield bar
  screen.put(0, 2, '\u2551', C.CYAN, C.BLACK);
  screen.put(w - 1, 2, '\u2551', C.CYAN, C.BLACK);
  const barWidth = w - 4;
  const barStart = 2;
  const filled = floor(barWidth * state.shield / 100);
  const barColor = state.shield < 30 ? C.BRIGHT_RED : C.BRIGHT_GREEN;
  for (let i = 0; i < barWidth; i++) {
    if (i < filled) {
      screen.put(barStart + i, 2, '\u2588', barColor, C.BLACK); // █
    } else {
      screen.put(barStart + i, 2, '\u2591', C.GRAY, C.BLACK); // ░
    }
  }

  // Combo counter, left-aligned on the row the debug label and the NEW BEST
  // banner centre themselves on, so the three never collide. A lone kill is
  // worth its face value and puts nothing on screen; the chain starts at x2.
  if (state.combo >= 2) {
    const combo = `COMBO x${state.combo}`;
    const comboColor = state.combo >= 6 ? C.BRIGHT_MAGENTA
      : state.combo >= 4 ? C.BRIGHT_YELLOW
      : C.BRIGHT_CYAN;
    screen.putString(2, HUD_ROWS, combo, comboColor, C.BLACK);
  }

  // Debug mode indicator
  if (state.debugMode && state.mode === 'playing') {
    const label = `[ DEBUG: ${DEBUG_MODE_NAMES[state.debugMode]} ]`;
    screen.putStringCenter(HUD_ROWS, label, C.BRIGHT_MAGENTA, C.BLACK);

    // Tracker display for collision/chaos modes
    if (state.debugMode === 'obstacleCollision' || state.debugMode === 'mineCollision') {
      const tracker = `Collisions: ${state.trackerCount}`;
      screen.putString(w - tracker.length - 2, HUD_ROWS, tracker, C.BRIGHT_GREEN, C.BLACK);
    } else if (state.debugMode === 'chaos') {
      const tracker = `Destruction: ${state.trackerCount}`;
      screen.putString(w - tracker.length - 2, HUD_ROWS, tracker, C.BRIGHT_GREEN, C.BLACK);
    }
  }

  // Asteroid field banner. It holds the row for the whole section rather than
  // for a flash, because the walls being gone is a state the player is in and
  // not an event they missed, and it is drawn in the rocks' own colours so the
  // line and what it is about read as one thing.
  //
  // Written first of the four and held back from a debug run, so it is the
  // banner every other one on this row replaces. That is a real ordering now
  // rather than a hope about one: `drawBanner` blanks the field before it
  // writes, so a later banner takes the row outright instead of covering this
  // one's middle. The two cannot normally coincide with a warp flash, since
  // updateAsteroidField holds a section off while a flash is live, but a
  // section opened just under fifteen seconds before an interval crossing is
  // still running when the flash arrives. The flash is two seconds of the
  // fifteen and is the newer news, so it wins the row for them.
  if (state.asteroidTime > 0 && state.debugMode === null) {
    const blink = sin(state.uiTime * 6) > 0;
    drawBanner(screen, '>> ASTEROID FIELD <<', blink ? C.BRIGHT_RED : C.RED);
  }

  // Warp banner. It shares the centre of this row with the debug label, the
  // asteroid field banner and the NEW BEST banner. It loses to the first and
  // the last and beats the middle one: a debug run has its label up for the
  // whole run, so the banner is held back rather than blinking over it for two
  // seconds; NEW BEST is written after this and takes the row on the rare frame
  // the two coincide; and the asteroid banner is written before it and gives up
  // the row for the two seconds this is live. It gives up the whole of it rather
  // than the middle of it, because `drawBanner` blanks the field first - before
  // that, a section plus a flash rendered `>>> WARP LEVEL 2 <<<`, the section's
  // own shoulders around this banner's text. The level counts from 1, so the
  // first one a run ever shows reads WARP LEVEL 2.
  if (state.warpFlash > 0 && state.debugMode === null) {
    const blink = sin(state.uiTime * 8) > 0;
    drawBanner(screen, `>> WARP LEVEL ${state.warpLevel} <<`,
      blink ? C.BRIGHT_WHITE : C.BRIGHT_MAGENTA);
  }

  // Boss warning banner. It owns this row for the three seconds before the
  // boss is placed, and it beats both the banners above because it is the only
  // one of the three asking the player to do something: a warp step and an open
  // section are states that have already arrived, while this is the last notice
  // before something that shoots back does. It loses to NEW BEST below, which
  // is already drawn last for the same kind of reason.
  //
  // `updateBossEncounter` holds a warning off while either of the other two is
  // live rather than relying on this order, so the overlap this resolves is one
  // the engine is trying not to produce. It does not manage it in every frame:
  // the gate holds a warning back from being raised and not for the three
  // seconds it then runs, and updateAsteroidField runs before it held off only
  // by a warp flash, so a section coming due inside a live warning opens under
  // one. That frame is reachable from `bossTimer = BOSS_INTERVAL - FRAME / 2`
  // and `asteroidTimer = ASTEROID_INTERVAL - 1.5`, which both builds step to a
  // frame carrying a 1.50 s warning and a 15.00 s section together. It used to
  // render `>> >> WARNING <<D <<`; with the field blanked it renders the
  // warning alone, which is what being written after the other two is supposed
  // to mean.
  if (state.bossWarning > 0 && state.debugMode === null) {
    const blink = sin(state.uiTime * 12) > 0;
    drawBanner(screen, '>> WARNING <<', blink ? C.BRIGHT_RED : C.BRIGHT_YELLOW);
  }

  // The boss's remaining hit points, right-aligned on this row while a fight is
  // under way. Twenty hits is too many to count by eye, and without a readout
  // the player has no way to tell a boss two shots from death from one they
  // have barely scratched.
  //
  // It shares the right of this row with the debug tracker and cannot collide
  // with it: a boss is never placed in a debug scenario, and the tracker is
  // only drawn in one.
  if (state.boss !== null && state.debugMode === null) {
    const label = `BOSS ${state.boss.hp}/${BOSS_HP}`;
    screen.putString(w - label.length - 2, HUD_ROWS, label,
      state.boss.hp <= BOSS_HP / 4 ? C.BRIGHT_YELLOW : C.BRIGHT_MAGENTA, C.BLACK);
  }

  // NEW BEST banner. It only fires on normal runs, so it never shares this row
  // with the debug label above. Written last, so it takes the row from every
  // banner above it: before the field was blanked a new best inside a section
  // rendered `>> A[ NEW BEST ]D <<`, which is the same defect the warning had.
  if (state.newBestFlash > 0) {
    const blink = sin(state.uiTime * 10) > 0;
    drawBanner(screen, '[ NEW BEST ]', blink ? C.BRIGHT_YELLOW : C.BRIGHT_WHITE);
  }
}

function drawFooter(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;
  const footerY = h - FOOTER_ROWS;

  // Bottom border
  screen.put(0, footerY, '\u2560', C.CYAN, C.BLACK); // ╠
  screen.hLine(1, footerY, w - 2, '\u2550', C.CYAN, C.BLACK); // ═
  screen.put(w - 1, footerY, '\u2563', C.CYAN, C.BLACK); // ╣

  // Controls hint
  screen.put(0, footerY + 1, '\u255A', C.CYAN, C.BLACK); // ╚
  screen.hLine(1, footerY + 1, w - 2, '\u2550', C.CYAN, C.BLACK);
  screen.put(w - 1, footerY + 1, '\u255D', C.CYAN, C.BLACK); // ╝

  // Fall back to the compact hint list on a narrow terminal so it never runs
  // into the border corners.
  const hintsFull = 'Arrows:Move  SPACE:Fire  F:Boost  P:Pause  M:Mute  ESC:Quit';
  const hintsShort = 'Move  Fire  Boost  P:Pause  M:Mute  ESC';
  const hints = hintsFull.length <= w - 4 ? hintsFull : hintsShort;
  const hintX = floor((w - hints.length) / 2);
  // WHITE rather than GRAY, and the figures are why. This row is the text that
  // tells a player which keys to press, so it is the last row on screen that
  // should be the quietest.
  //
  // Every figure here is the browser build's, where an ANSI index resolves to a
  // hex this repository holds. GRAY is index 8, which `themePalette` in
  // `index.html` resolves to #555555 on the #000000 the renderer leaves
  // unpainted behind it: 2.82:1, under the 3:1 a large-text minimum asks for,
  // before anything is laid over it. That build's CRT overlay, on by default,
  // takes it to 2.38:1 on average and 2.12:1 at the worst cell; its light scheme
  // puts GRAY at 3.06:1, clearing the floor by a hundredth. WHITE is 9.04:1 dark
  // and 7.85:1 light. **A terminal is none of that**: these indices resolve
  // through the emulator, 2.82:1 is a ceiling rather than a reading here, and
  // there is no light scheme and no overlay in this build at all. What carries
  // over is the ordering - GRAY is the quietest ink either renderer has - and
  // that is the whole of why this row moved in both.
  //
  // DESIGN_LANGUAGE.md had both figures and both verdicts before this row did.
  // It rules GRAY out of carrying text on the documentation site at 2.82:1, and
  // LIGHT_INK[8] out at 3.06:1, and picks WHITE at 9.04:1 for body text there.
  // The site held to that and the game did not; this is the game catching up.
  //
  // The two indices are both theme indices, so the browser build's themePalette
  // re-inks them together and nothing structural moves. What is given up is the
  // hierarchy - this row used to be deliberately fainter than the HUD above
  // it - and that was the trade: a hint nobody can read is quieter than intended
  // rather than quiet by design.
  //
  // What the trade cost was then measured on the browser build's screen, and
  // index.html carries those readings in full. The short of it: in dark the HUD
  // is still the louder of the two, 7.45:1 against this row's 6.38:1 with the
  // overlay up; on paper the order inverts, 7.48:1 against 7.62:1, and it is the
  // overlay's vignette that does it rather than the palette, keeping 67% of a
  // centred row's ink against 24.5% of a corner-set one's. Neither is under a
  // floor, so it was recorded rather than re-inked. A terminal has no vignette
  // and no light scheme, so none of that reaches this build; the ordering it
  // leaves standing is the one written above.
  //
  // GRAY carries no instruction anywhere now, which took two more sites than
  // this row and the pause overlay. 0.16.12 moved the title screen's key list,
  // where the half of each line saying what the key does was GRAY while the key
  // names were BRIGHT_CYAN, in `src/menu.ts` here and in the browser build; and
  // that build's versus halves, which this one has no counterpart for. What GRAY
  // is left on is quiet by design, and this is the set rather than a sample of
  // it: the spent cells of the shield bar, the fading end of a particle, the
  // ghost ship, the mine's dim blink phase, the rule drawn under an inactive
  // name-entry slot in `src/menu.ts`, an unselected debug-menu row beside a cyan
  // selected one, the detail-tier badge. That is every `C.GRAY` either file
  // here draws; the starfield reaches the same ink by its index instead, two of
  // the five colours `makeStar` picks between being 8. Written as the set
  // because a sample is what drifted - the list stood at five for two versions
  // with the mine and the name-entry rule missing the whole time, and index.html
  // carries the same sentence for its own sites.
  //
  // test/palette-contrast.test.mjs holds the figures above - GRAY's two, WHITE's
  // two, and every other ink either renderer writes text in - against
  // `themePalette` in `index.html`, in both of that build's schemes. Those
  // figures are that build's and none of them can be this one's: a terminal's
  // colours belong to its emulator, so nothing in that file reads a hex out of
  // `src/` or `out/`. That is the whole of what does not carry over, and it is
  // the split the file's own header draws rather than a reason to send a reader
  // of this build to a case about the other.
  //
  // What carries over is which `C` index an instruction may be drawn in, which
  // is a rule and not a reading. `test/parity.test.mjs` asserts the two builds'
  // `C` maps name the same number for every colour, so a floor stated against
  // an index holds on both sides of it - and since 0.16.14 that floor walks
  // this exact line. The control legends case at the foot of the file loads
  // this build beside the browser one, finds this row by the `P:Pause` both of
  // its forms carry, and holds every lettered cell of it to the 3:1 a
  // large-text minimum asks for. Put the line below back to `C.GRAY` and it
  // fails as "terminal, dark: drawFooter's control hint row in a run is drawn
  // in C.GRAY at column 20", where until 0.16.14 the whole suite stayed green:
  // this row was the one control legend in the repository with no assertion of
  // any kind on its ink.
  screen.putString(hintX, footerY, hints, C.WHITE, C.BLACK);

  // Status strip set into the bottom border: speed multiplier and mute state.
  const spd = ` SPD: ${(state.speed / BASE_SPEED_START).toFixed(1)}x `;
  screen.putString(2, footerY + 1, spd,
    state.boosting ? C.BRIGHT_MAGENTA : C.BRIGHT_CYAN, C.BLACK);

  // Active powerups count themselves down beside the speed, which is the other
  // number on this strip that moves while a run is under way. Each badge is
  // drawn only where there is room for it before the mute slot at the right,
  // so the narrowest supported grid drops a badge rather than overwriting the
  // border - the same rule the hint list above follows.
  const muteRoom = state.muted ? ' MUTED '.length : 0;
  let badgeX = 2 + spd.length;
  for (const badge of powerupBadges(state)) {
    if (badgeX + badge.text.length > w - 2 - muteRoom) break;
    screen.putString(badgeX, footerY + 1, badge.text, badge.color, C.BLACK);
    badgeX += badge.text.length;
  }

  // The detail tier, once the ladder has stepped off the fullest one. On the
  // same room rule as the badges above and drawn after them, so a narrow grid
  // carrying two pickups drops this rather than a pickup: a pickup is counting
  // down something the player is spending, and this is a notice.
  const detail = detailBadge(state);
  if (detail !== null && badgeX + detail.text.length <= w - 2 - muteRoom) {
    screen.putString(badgeX, footerY + 1, detail.text, detail.color, C.BLACK);
  }

  if (state.muted) {
    const mute = ' MUTED ';
    screen.putString(w - mute.length - 2, footerY + 1, mute, C.BRIGHT_YELLOW, C.BLACK);
  }
}

/**
 * The countdown badges for whatever powerups are running, left to right in a
 * fixed order so two of them on screen together do not swap places between
 * frames.
 *
 * Exported because it is the whole of what the status strip says about a
 * pickup, and a test reading the finished row cannot tell a badge dropped for
 * want of room from one the engine never raised.
 */
export function powerupBadges(state: GameState): { text: string; color: number }[] {
  const out: { text: string; color: number }[] = [];
  if (state.rapidFire > 0) {
    out.push({
      text: ` ${POWERUP_GLYPHS.rapid.label} ${state.rapidFire.toFixed(1)}s `,
      color: POWERUP_GLYPHS.rapid.bright,
    });
  }
  if (state.slowMotion > 0) {
    out.push({
      text: ` ${POWERUP_GLYPHS.slow.label} ${state.slowMotion.toFixed(1)}s `,
      color: POWERUP_GLYPHS.slow.bright,
    });
  }
  return out;
}

/**
 * What the status strip says about the detail ladder, or null at the fullest
 * tier - which is every run on a device that keeps up, and is why nothing is
 * drawn there rather than a badge reading FULL. A strip that always carried one
 * would be a permanent reminder of a mechanism that has not done anything.
 *
 * Grey, beside the cyan speed and the yellow mute flag. The player did not ask
 * for this and cannot act on it, so it is a note about what the game is doing
 * and not a warning: a device that cannot hold 30 frames is a fact about the
 * device, and colouring it like a fault would read as the game having broken.
 */
export function detailBadge(state: GameState): { text: string; color: number } | null {
  if (state.detail <= 0) return null;
  return { text: ` ${detailTier(state.detail).name} `, color: C.GRAY };
}

function drawPauseOverlay(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;
  const label = '[ PAUSED ]';
  const hint = 'P to resume';
  const boxW = max(label.length, hint.length) + 6;
  const boxX = floor((w - boxW) / 2);
  const boxY = floor(h / 2) - 2;

  screen.fillRect(boxX, boxY, boxW, 5, ' ', C.WHITE, C.BLACK);
  screen.put(boxX, boxY, '\u250C', C.BRIGHT_CYAN, C.BLACK);                  // ┌
  screen.hLine(boxX + 1, boxY, boxW - 2, '\u2500', C.BRIGHT_CYAN, C.BLACK);  // ─
  screen.put(boxX + boxW - 1, boxY, '\u2510', C.BRIGHT_CYAN, C.BLACK);       // ┐
  screen.vLine(boxX, boxY + 1, 3, '\u2502', C.BRIGHT_CYAN, C.BLACK);         // │
  screen.vLine(boxX + boxW - 1, boxY + 1, 3, '\u2502', C.BRIGHT_CYAN, C.BLACK);
  screen.put(boxX, boxY + 4, '\u2514', C.BRIGHT_CYAN, C.BLACK);              // └
  screen.hLine(boxX + 1, boxY + 4, boxW - 2, '\u2500', C.BRIGHT_CYAN, C.BLACK);
  screen.put(boxX + boxW - 1, boxY + 4, '\u2518', C.BRIGHT_CYAN, C.BLACK);   // ┘

  // The sine's own phase, 0 to 1. It is not the label's brightness and the label
  // does not fade along it: the line at the foot of this comment is a threshold,
  // so what the phase decides is which of two inks a frame carries. Named for
  // that and not `pulse`, which is what it was called through 0.16.16 - the
  // paragraph beginning "It is an alternation" below is why.
  const phase = sin(state.uiTime * 3) * 0.5 + 0.5;
  // The label outranks its hint on both of its rungs, which took a second
  // change after 0.16.11 moved the hint off GRAY. The pair was BRIGHT_YELLOW and
  // YELLOW, at 19.69:1 and 4.01:1 against the dark backdrop as the browser build
  // resolves them, against a hint that had just gone to WHITE at 9.04:1 - so for
  // the dim half of every period the hint was the louder of the two, and on that
  // build's screen it measured 2.18x the label's stroke contrast over 37.5% of
  // the cycle in unbroken spans of 0.77s. GRAY's 2.82:1 had been under YELLOW's
  // dim rung, so the ordering held across both rungs until the hint moved.
  //
  // So the dim rung moved, which was the cheaper of the two ends - YELLOW was the
  // only thing in the box under the hint. BRIGHT_WHITE at 21:1 takes it, which
  // was taken at the time as keeping a pulse rather than flattening the label to
  // one ink; measuring it found otherwise, below. Yellow stays the label's colour
  // for 63.1% of the cycle, since `phase > 0.3` is the longer half.
  //
  // `[ NEW BEST ]` carries the same pair, and the rate is written beside it here
  // because the pair on its own sends the next reader to the wrong reading. That
  // banner blinks on `sin(uiTime * 10) > 0` and this label alternates on the line
  // above, and neither share is a count: each is the share its own sine has.
  // `sin(x) > 0` holds over exactly half of every period, so the banner is 50% to
  // 50% in unbroken spans of about 0.31s each, its two holds the same length by
  // construction; the label's is the 63.1% above, which off the browser build's
  // painted frames came back as 1.34s and 0.75s at 64.3% to 35.8%. So the label
  // holds its white rung 2.5x as long as the banner holds its own. The banner's
  // figures were hand counted before 0.16.14 and read 0.33s and 0.30s at 55.6% to
  // 44.4%, a lopsided answer for a blink that is symmetric by construction: three
  // cycles will not divide into an even share, and the window's arithmetic
  // produced the asymmetry rather than anything on screen.
  // test/browser-engine.test.mjs now counts both duties off painted buffers and
  // holds the ratio between 2x and 3x.
  //
  // It is an alternation and not a pulse, which corrects what this comment said
  // through 0.16.16. `phase > 0.3` is a threshold rather than a fade, so the
  // label switches outright between two inks every 2.0944s - 63.1% of each
  // period on BRIGHT_YELLOW and 36.9% on BRIGHT_WHITE, which over that period is
  // 1.32s and 0.77s, the sine's own shares beside the 1.34s and 0.75s counted
  // off frames above. Measured off painted frames at 1400x900 with the overlay
  // up, the swing between the two rungs is 1.070x of luminance over the label's
  // own cells: 1.047:1 rung to rung, stroke contrast 19.69:1 to 21.00:1, a
  // factor of 1.067, against a mean dE76 of 56.27 over the pixels carrying ink
  // and 79.76 at the most. Driven through the same frames, the BRIGHT_YELLOW and
  // YELLOW pair this replaced in 0.16.12 swung 8.713x of luminance, 2.442:1 rung
  // to rung and 4.911x of stroke contrast, at a comparable dE76 of 60.45. So the
  // colour step did not move and the brightness amplitude fell by a factor of
  // 8.1 - and brightness is what read as breathing. What is on the screen now is
  // two inks swapping places, and the hierarchy the change was made for does
  // hold: the label outranks its hint on both rungs in both schemes - in dark,
  // 19.69:1 and 21.00:1 of stroke contrast against the hint's 9.04:1, so 2.18x
  // and 2.32x, with the overlay up. The 2.18x in the first paragraph of this
  // comment is the same quantity the other way round and from before the change;
  // these two are the label over the hint, and that one was the hint over the
  // label.
  //
  // Accepted rather than repaired, and the rate stays. Repairing it means a dim
  // rung darker rather than a different hue, which is YELLOW again at 4.01:1 -
  // and the hint is WHITE at 9.04:1, so the ordering this box was rebuilt for in
  // 0.16.12 then only holds if the hint itself comes down to between 3:1 and
  // 4.01:1. Nothing in the palette sits in that window: GRAY is 2.82:1, under
  // the floor, and is where the hint came from. So the route is a new ink or a
  // re-ink of index 7, derived in both schemes and against MIN_INK_SEPARATION,
  // to buy back a cue on a box that is only up while the game is stopped. That
  // is a question for a person at a screen rather than a figure.
  //
  // What the rate buys is the hold, and the hold is real: the box is the only
  // thing moving on a stopped screen and it never changes its position or its
  // text, so 0.77s on the other ink reads as the label taking its time rather
  // than as the label reporting. `sin(uiTime * 3)` is this function's own and
  // nothing else reads it, so the rate was the free lever and was left alone on
  // purpose - a faster alternation on a paused screen is a different kind of
  // attention from a slow one. What the hold does not buy is one thing
  // breathing; do not write that back.
  //
  // The browser build's own screen says the ordering is the stroke's alone on
  // paper: on that scheme the label out-reads its hint 17.43:1 and 12.97:1 to
  // 8.93:1 by stroke and only 1.06x and 1.02x by ink per cell, where dark gives
  // 2.72x and 2.54x. index.html carries that reading in full. A terminal has no
  // light scheme and no overlay, so none of it reaches this build; the ordering it
  // leaves standing is the one above.
  //
  // The ratios are the browser build's, as every ratio in this file is - a
  // terminal resolves these indices through its emulator - but the ordering they
  // name is the drawing, and the drawing is shared. Index 3 is now drawn nowhere
  // in either build. test/palette-contrast.test.mjs walks both rungs against the
  // hint, and that is the case this change was made to pass.
  screen.putStringCenter(boxY + 1, label, phase > 0.3 ? C.BRIGHT_YELLOW : C.BRIGHT_WHITE, C.BLACK);
  // WHITE for the same reason drawFooter's hint row is - it is the other place
  // the game tells a player which key to press, and GRAY put it at 2.82:1
  // against the backdrop dark. The figures are above the footer row; WHITE is
  // 9.04:1 dark and 7.85:1 light, and the label above is held above both of those
  // on either rung.
  screen.putStringCenter(boxY + 3, hint, C.WHITE, C.BLACK);
}

function drawEffects(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;

  // Damage flash: tint border red
  if (state.damageFlash > 0.1) {
    const color = C.BRIGHT_RED;
    screen.hLine(1, 0, w - 2, '\u2550', color, C.BLACK);
    screen.put(0, 0, '\u2554', color, C.BLACK);
    screen.put(w - 1, 0, '\u2557', color, C.BLACK);
  }

  // Collect flash: tint border green
  if (state.collectFlash > 0.1) {
    const color = C.BRIGHT_GREEN;
    screen.hLine(1, 0, w - 2, '\u2550', color, C.BLACK);
    screen.put(0, 0, '\u2554', color, C.BLACK);
    screen.put(w - 1, 0, '\u2557', color, C.BLACK);
  }

  // Speed lines, down both margins. Boosting draws them every third row in
  // magenta; a warp transition draws them every second row, twice as fast and
  // in white, with a second line one column further in. That is what
  // intensifying comes to on a character grid: there is no brightness to turn
  // up, only more of the thing and a hotter colour.
  //
  // A boost through a warp draws the warp's pattern rather than both at once.
  // Laying the two over each other lights so many rows that neither reads as
  // motion any more.
  if (state.boosting || state.warpFlash > 0) {
    const warping = state.warpFlash > 0;
    const step = warping ? 2 : 3;
    const rate = warping ? 60 : 30;
    const color = warping ? C.BRIGHT_WHITE : C.BRIGHT_MAGENTA;
    for (let row = HUD_ROWS + 1; row < h - FOOTER_ROWS; row += step) {
      const offset = floor(state.time * rate + row) % 5;
      if (offset !== 0) continue;
      screen.put(1, row, '\u2502', color, C.BLACK); // |
      screen.put(w - 2, row, '\u2502', color, C.BLACK);
      if (warping) {
        screen.put(2, row, '\u2502', C.BRIGHT_MAGENTA, C.BLACK);
        screen.put(w - 3, row, '\u2502', C.BRIGHT_MAGENTA, C.BLACK);
      }
    }
  }
}
