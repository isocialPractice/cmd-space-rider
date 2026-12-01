// src/menu.ts — Title screen, debug menu, and game over screen rendering

import { ScreenBuffer } from './screen';
import {
  GameState, C, DEBUG_MODES, DEBUG_MODE_NAMES, DEBUG_MODE_DESCS,
  LeaderEntry, NAME_LENGTH,
} from './types';

const { sin, floor, min, max } = Math;

const TITLE_ART = [
  ' ___  ___   _   ___ ___   ___ ___ ___  ___ ___ ',
  '/ __|/ _ \\ / \\ / __| __| | _ \\_ _|   \\| __| _ \\',
  '\\__ \\ ___// _ \\ (_| _|  |   /| || |) | _||   /',
  '|___/|_| /_/ \\_\\___|___| |_|_\\___|___/|___|_|_\\',
];

/**
 * One way of laying the debug menu out vertically. The fullest form needs 25
 * rows and the documented minimum screen is 20, so the parts that can be given
 * up are listed in the order they are given up: the blank row between entries
 * first, then the per-mode description, then the title art. The five modes and
 * the navigation hint are what the screen is for, and are never dropped.
 */
interface DebugMenuVariant {
  /** Whether there is room for the title art above the subtitle. */
  art: boolean;
  /** Rows from one mode entry to the next. */
  stride: number;
  /** Whether each mode gets its description row. */
  desc: boolean;
  /** The rule drawn one row above the selected entry. Needs a stride of 3. */
  bracket: boolean;
}

const DEBUG_MENU_VARIANTS: DebugMenuVariant[] = [
  { art: true, stride: 3, desc: true, bracket: true },
  { art: true, stride: 2, desc: true, bracket: false },
  { art: true, stride: 1, desc: false, bracket: false },
  { art: false, stride: 2, desc: true, bracket: false },
  { art: false, stride: 1, desc: false, bracket: false },
];

interface DebugMenuLayout extends DebugMenuVariant {
  artY: number;
  subY: number;
  menuY: number;
  navY: number;
}

/** Rows a variant occupies, from its first drawn row to its last list row. */
function debugMenuBlockRows(variant: DebugMenuVariant): number {
  const head = variant.art ? TITLE_ART.length + 1 : 0; // art plus the blank under it
  const gap = variant.bracket ? 2 : 1;                 // blank rows under the subtitle
  const list = (DEBUG_MODES.length - 1) * variant.stride + (variant.desc ? 2 : 1);
  return head + 1 + gap + list;                        // + the subtitle row
}

/**
 * Pick the fullest layout that fits between the borders, then place it. Every
 * row the menu draws is derived from the result, so nothing lands past the
 * bottom border to be silently dropped by ScreenBuffer.put.
 */
function debugMenuLayout(h: number): DebugMenuLayout {
  const top = 1;
  const bottom = h - 2;

  let variant = DEBUG_MENU_VARIANTS[DEBUG_MENU_VARIANTS.length - 1];
  let blockRows = debugMenuBlockRows(variant);
  for (const candidate of DEBUG_MENU_VARIANTS) {
    variant = candidate;
    blockRows = debugMenuBlockRows(candidate);
    if (blockRows <= bottom - top) break;
  }

  // Keep the familiar placement while there is room for it, and slide the block
  // up against the top border once there is not.
  const artY = max(top, min(floor(h * 0.12), bottom - blockRows));
  const subY = artY + (variant.art ? TITLE_ART.length + 1 : 0);
  const menuY = subY + 1 + (variant.bracket ? 2 : 1);
  // The hint keeps its usual row below the list, clamped to the last row inside
  // the border so a short screen shortens the gap rather than losing the line.
  const navY = min(menuY + DEBUG_MODES.length * variant.stride + 1, bottom);

  return { ...variant, artY, subY, menuY, navY };
}

/** True when a row is inside the border and may be drawn on. */
function insideBorder(y: number, h: number): boolean {
  return y >= 1 && y <= h - 2;
}

/** The heading the title screen's table is drawn under. */
export const LEADERBOARD_HEAD = '-- TOP PILOTS --';

/** Columns between two columns of entries. */
const LEADERBOARD_GAP = 4;

/** One row of the table, as the title screen draws it. */
export function leaderText(rank: number, entry: LeaderEntry): string {
  return `${String(rank).padStart(2)}. ${entry.name}  ${entry.score}`;
}

/** Where the title screen's table goes, and how much of it there is room for. */
export interface LeaderboardLayout {
  /** Row the heading sits on. */
  headY: number;
  /** Entry rows there is room for under it. */
  rows: number;
  /** Columns the entries are dealt into. */
  columns: number;
  /** Entries actually drawn, which is what those rows and columns hold. */
  shown: number;
  /** Columns one entry is given, which every entry is padded out to. */
  width: number;
}

/**
 * Fit the table into what the title screen has left, under the launch prompt.
 *
 * Under the prompt rather than above it, for two reasons that pull the same
 * way. The band below the prompt is the one part of the screen that grows with
 * the terminal - everything above it is placed off the title art, which is a
 * fixed number of rows - so this is the only placement where a tall window
 * shows the whole table. And the prompt keeps the row it has always had, so a
 * player with no scores yet sees the screen exactly as it was.
 *
 * Two columns where the grid is wide enough for them, which is every supported
 * width at any ordinary score, because rows are the scarce thing and not
 * columns: ten entries down one column needs ten rows that an 80x24 terminal
 * does not have, and the same ten in two columns of five needs five.
 *
 * What does not fit is not drawn, and on a short screen that is the whole
 * table. Measured against the title screen's own placement, the band under the
 * prompt is empty below 24 rows, holds the heading and one row of two at 24,
 * and holds all ten from 29 rows up. The documented 20-row minimum therefore
 * shows no table at all, which is the honest answer on a screen already
 * carrying the title art, the subtitle, four lines of controls and the prompt:
 * the alternative is dropping one of those to make room for scores the player
 * has not set yet.
 */
export function leaderboardLayout(
  w: number, h: number, promptY: number, entries: LeaderEntry[]
): LeaderboardLayout {
  const headY = promptY + 2;
  const rows = max(0, (h - 2) - headY);

  // Every entry is padded to the widest of them, so the second column lines up
  // under its own heading rather than under whatever the longest score was.
  let width = LEADERBOARD_HEAD.length;
  for (let i = 0; i < entries.length; i++) {
    width = max(width, leaderText(i + 1, entries[i]).length);
  }

  const columns = width * 2 + LEADERBOARD_GAP <= w - 4 ? 2 : 1;
  const shown = min(entries.length, rows * columns);
  return { headY, rows, columns, shown, width };
}

/**
 * The table on the title screen, drawn only when there is something on it.
 *
 * An empty table draws nothing at all - not the heading either. The terminal
 * build keeps the table for the session it was set in and starts every session
 * with an empty one, so a heading over no rows is what a player would see most
 * of the time.
 */
function drawLeaderboard(screen: ScreenBuffer, state: GameState, promptY: number): void {
  const w = screen.width;
  const h = screen.height;
  const entries = state.leaderboard;
  if (entries.length === 0) return;

  const layout = leaderboardLayout(w, h, promptY, entries);
  if (layout.shown === 0) return;

  const blockW = layout.columns * layout.width + (layout.columns - 1) * LEADERBOARD_GAP;
  const blockX = floor((w - blockW) / 2);

  if (insideBorder(layout.headY, h)) {
    screen.putStringCenter(layout.headY, LEADERBOARD_HEAD, C.BRIGHT_MAGENTA, C.BLACK);
  }

  for (let i = 0; i < layout.shown; i++) {
    // Down the first column before across to the second, so the ranking reads
    // in the order the cabinets printed it.
    const column = floor(i / layout.rows);
    const y = layout.headY + 1 + (i % layout.rows);
    if (!insideBorder(y, h)) continue;
    const x = blockX + column * (layout.width + LEADERBOARD_GAP);
    screen.putString(x, y, leaderText(i + 1, entries[i]),
      i === 0 ? C.BRIGHT_YELLOW : C.CYAN, C.BLACK);
  }
}

/**
 * The hint under the three characters, in the fullest form that fits.
 *
 * The long form is 39 columns, which clears the 56 columns of interior the
 * documented 60-column minimum leaves with room to spare, so the short one is
 * for a grid narrower than the game supports rather than for any supported
 * size. Both name the same three controls, which are the whole of what this
 * screen does.
 */
export function nameEntryHint(w: number): string {
  const full = '[ \u2191\u2193 LETTER \u2022 \u2190\u2192 SLOT \u2022 ENTER CONFIRM ]';
  const short = '[ \u2191\u2193 \u2022 \u2190\u2192 \u2022 ENTER ]';
  return full.length <= w - 4 ? full : short;
}

/**
 * The name entry screen: a score that made the table, and the three characters
 * it is about to be filed under.
 *
 * Three cells two columns apart, with a bar under the one being edited. The
 * bar is what makes a space spellable - a slot holding one draws no glyph at
 * all, and without something under it the player cannot tell an empty slot from
 * a slot that is not there. It is also what carries the blink, for the same
 * reason: see the comment on `ink` below.
 */
export function renderNameEntry(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;
  screen.clear(C.BLACK);

  // Starfield background, drawn first so the entry sits on top of it
  drawMenuStars(screen, state, w, h);
  drawBorder(screen, w, h);

  const titleY = floor(h * 0.2);
  screen.putStringCenter(titleY, 'N E W   H I G H   S C O R E', C.BRIGHT_YELLOW, C.BLACK);
  screen.putStringCenter(titleY + 2, `${state.score}`, C.BRIGHT_MAGENTA, C.BLACK);
  screen.putStringCenter(titleY + 3, 'ENTER YOUR CALLSIGN', C.BRIGHT_CYAN, C.BLACK);

  // The three slots, clamped so the bar under them stays inside the border on
  // the shortest supported screen.
  const slotsY = min(titleY + 6, h - 4);
  const stride = 2;
  const nameX = floor((w - (NAME_LENGTH * stride - 1)) / 2);
  const blink = sin(state.uiTime * 6) > 0;
  // One ink for both halves of the cursor, so the glyph and the bar under it
  // pulse together. The bar is the half that has to carry it: a slot holding a
  // space draws no glyph at all, because ScreenBuffer.render skips a space
  // outright, so a blink on the character alone paints nothing and the screen
  // stops moving at exactly the moment the player is spelling a callsign
  // shorter than three characters. The bar is always inked, so it always
  // blinks.
  //
  // Both phases are colours already on this screen, and both read as the
  // cursor: either one against the grey rule under the inactive slots says
  // which slot is live, so the active slot stays identifiable whichever half of
  // the period it is caught in. That is why the bar blinks its colour rather
  // than its glyph - a bar that spent half the period as the inactive rule, or
  // as nothing, would make the live slot look dead.
  const ink = blink ? C.BRIGHT_WHITE : C.BRIGHT_CYAN;
  for (let i = 0; i < NAME_LENGTH; i++) {
    const active = i === state.entrySlot;
    const x = nameX + i * stride;
    screen.put(x, slotsY, state.entryName[i] || ' ', active ? ink : C.CYAN, C.BLACK);
    screen.put(x, slotsY + 1, active ? '\u2580' : '\u2500',
      active ? ink : C.GRAY, C.BLACK);
  }

  const hintY = min(slotsY + 3, h - 2);
  const pulse = sin(state.time * 3) * 0.5 + 0.5;
  screen.putStringCenter(hintY, nameEntryHint(w),
    pulse > 0.3 ? C.BRIGHT_GREEN : C.GREEN, C.BLACK);

  // The page's mute, in the bottom border. See drawMuteLabel.
  drawMuteLabel(screen, state);
}

export function renderTitleScreen(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;
  screen.clear(C.BLACK);

  // Starfield background, drawn first so the text sits on top of it
  drawMenuStars(screen, state, w, h);

  // Draw border
  drawBorder(screen, w, h);

  // Title art
  const artY = floor(h * 0.15);
  for (let i = 0; i < TITLE_ART.length; i++) {
    const line = TITLE_ART[i];
    if (line.length < w - 4) {
      const pulse = sin(state.time * 2 + i * 0.3) * 0.5 + 0.5;
      const color = pulse > 0.5 ? C.BRIGHT_CYAN : C.CYAN;
      screen.putStringCenter(artY + i, line, color, C.BLACK);
    }
  }

  // Subtitle
  const subY = artY + TITLE_ART.length + 2;
  const subtitle = 'WARP TUNNEL PROTOCOL v2.7';
  const subPulse = sin(state.time * 1.5) * 0.5 + 0.5;
  screen.putStringCenter(subY, subtitle, subPulse > 0.5 ? C.BRIGHT_MAGENTA : C.MAGENTA, C.BLACK);

  // Instructions
  const instY = subY + 3;
  const instructions = [
    ['WASD', ' or ', 'ARROWS', ' \u2014 steer ship'],
    ['F', ' \u2014 boost  |  ', 'SPACE', ' \u2014 fire pulse cannon'],
    ['Q / E', ' \u2014 barrel roll'],
    ['', 'Dodge obstacles \u2022 Collect energy orbs \u2022 Survive!', '', ''],
  ];

  // The key names in BRIGHT_CYAN and what each key does in WHITE, which is the
  // hierarchy the row was always drawing and the second ink it was not. The
  // descriptions were GRAY until 0.16.12, which is the quietest ink either
  // renderer has, on the one screen a player meets before pressing anything. As
  // the browser build resolves the indices that is 2.82:1 against the 3:1 a
  // large-text minimum asks for; a terminal has whatever the emulator does, and
  // the ordering is the same either way.
  //
  // Which half of a row moved is the rule above and not a list: every even part
  // is a key name and every odd one is prose, so the array three lines up says
  // exactly what moved. An enumeration stood here instead and named three of the
  // five odd fragments, missing ` or ` and the whole description of the Q / E
  // row - a restatement nobody re-reads against the code, which is the third
  // version this one decision has spent on one. drawFooter in `src/render.ts`
  // says where the figures come from and what GRAY is left on. The keys stay the
  // louder half of each line, so the row still reads as keys first.
  for (let i = 0; i < instructions.length; i++) {
    const parts = instructions[i];
    let line = '';
    for (const p of parts) line += p;
    const x = floor((w - line.length) / 2);
    let cx = x;
    for (let j = 0; j < parts.length; j++) {
      const color = j % 2 === 0 && parts[j].length > 0 ? C.BRIGHT_CYAN : C.WHITE;
      screen.putString(cx, instY + i, parts[j], color, C.BLACK);
      cx += parts[j].length;
    }
  }

  // Start prompt (pulsing), clamped to the last row inside the border: at the
  // documented 60x20 minimum its usual row is the bottom border itself.
  const promptY = min(instY + instructions.length + 3, h - 2);
  const prompt = '[ PRESS ENTER TO LAUNCH ]';
  const promptPulse = sin(state.time * 3) * 0.5 + 0.5;
  const promptColor = promptPulse > 0.3 ? C.BRIGHT_GREEN : C.GREEN;
  screen.putStringCenter(promptY, prompt, promptColor, C.BLACK);

  // The top scores, in whatever room is left under the prompt.
  drawLeaderboard(screen, state, promptY);

  // The page's mute, in the bottom border. See drawMuteLabel.
  drawMuteLabel(screen, state);
}

export function renderDebugMenu(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;
  screen.clear(C.BLACK);

  // Starfield background, drawn first so the text sits on top of it
  drawMenuStars(screen, state, w, h);
  drawBorder(screen, w, h);

  const layout = debugMenuLayout(h);

  // Title
  if (layout.art) {
    for (let i = 0; i < TITLE_ART.length; i++) {
      const y = layout.artY + i;
      if (TITLE_ART[i].length < w - 4 && insideBorder(y, h)) {
        screen.putStringCenter(y, TITLE_ART[i], C.BRIGHT_CYAN, C.BLACK);
      }
    }
  }

  // Subtitle
  if (insideBorder(layout.subY, h)) {
    screen.putStringCenter(layout.subY, 'DEBUG PROTOCOL v0.1', C.BRIGHT_MAGENTA, C.BLACK);
  }

  // Menu items
  for (let i = 0; i < DEBUG_MODES.length; i++) {
    const mode = DEBUG_MODES[i];
    const selected = i === state.debugMenuSelected;
    const prefix = `[${i + 1}] `;
    const name = DEBUG_MODE_NAMES[mode];
    const desc = `    ${DEBUG_MODE_DESCS[mode]}`;

    const y = layout.menuY + i * layout.stride;
    const x = floor((w - 40) / 2);
    if (!insideBorder(y, h)) continue;

    if (selected) {
      // Selection indicator
      screen.putString(x - 3, y, '\u25B6', C.BRIGHT_CYAN, C.BLACK); // ▶
    }
    screen.putString(x, y, prefix, selected ? C.BRIGHT_MAGENTA : C.MAGENTA, C.BLACK);
    screen.putString(x + prefix.length, y, name, selected ? C.BRIGHT_CYAN : C.GRAY, C.BLACK);

    if (layout.desc && insideBorder(y + 1, h)) {
      screen.putString(x, y + 1, desc, selected ? C.CYAN : C.GRAY, C.BLACK);
    }

    if (selected && layout.bracket && insideBorder(y - 1, h)) {
      // Border highlight
      const bw = 42;
      const bx = x - 2;
      screen.put(bx, y - 1, '\u250C', C.CYAN, C.BLACK);
      screen.hLine(bx + 1, y - 1, bw, '\u2500', C.CYAN, C.BLACK);
      screen.put(bx + bw + 1, y - 1, '\u2510', C.CYAN, C.BLACK);
    }
  }

  // Navigation hint
  if (insideBorder(layout.navY, h)) {
    const navPulse = sin(state.time * 3) * 0.5 + 0.5;
    screen.putStringCenter(layout.navY, '[ \u2191\u2193 SELECT \u2022 ENTER LAUNCH ]',
      navPulse > 0.3 ? C.BRIGHT_GREEN : C.GREEN, C.BLACK);
  }
}

export function renderGameOver(screen: ScreenBuffer, state: GameState): void {
  const w = screen.width;
  const h = screen.height;
  screen.clear(C.BLACK);

  // Starfield background, drawn first so the stats sit on top of it
  drawMenuStars(screen, state, w, h);
  drawBorder(screen, w, h);

  // Title
  const titleY = floor(h * 0.2);
  screen.putStringCenter(titleY, 'W A R P   F A I L E D', C.BRIGHT_RED, C.BLACK);
  screen.putStringCenter(titleY + 2, 'SHIP INTEGRITY COMPROMISED', C.BRIGHT_MAGENTA, C.BLACK);

  // Stats
  const statsY = titleY + 5;

  if (state.debugMode === 'obstacleCollision' || state.debugMode === 'mineCollision') {
    const countStr = `${state.trackerCount}`;
    screen.putStringCenter(statsY, countStr, C.BRIGHT_MAGENTA, C.BLACK);
    screen.putStringCenter(statsY + 2, `Collisions Detected: ${state.trackerCount}`, C.BRIGHT_CYAN, C.BLACK);
    screen.putStringCenter(statsY + 3, `Distance: ${(state.distance / 10).toFixed(1)} km`, C.BRIGHT_CYAN, C.BLACK);
  } else if (state.debugMode === 'chaos') {
    screen.putStringCenter(statsY, `${state.score}`, C.BRIGHT_MAGENTA, C.BLACK);
    screen.putStringCenter(statsY + 2, `Total Destruction: ${state.trackerCount}`, C.BRIGHT_CYAN, C.BLACK);
    screen.putStringCenter(statsY + 3, `Score: ${state.score}`, C.BRIGHT_CYAN, C.BLACK);
    screen.putStringCenter(statsY + 4, `Distance: ${(state.distance / 10).toFixed(1)} km`, C.BRIGHT_CYAN, C.BLACK);
  } else {
    screen.putStringCenter(statsY, `${state.score}`, C.BRIGHT_MAGENTA, C.BLACK);
    screen.putStringCenter(statsY + 2, `Distance: ${(state.distance / 10).toFixed(1)} km`, C.BRIGHT_CYAN, C.BLACK);
    screen.putStringCenter(statsY + 3, `Best Score: ${state.bestScore}`, C.BRIGHT_CYAN, C.BLACK);
  }

  // Restart prompt, clamped to the last row inside the border
  const promptY = min(statsY + 7, h - 2);
  const pulse = sin(state.time * 3) * 0.5 + 0.5;
  screen.putStringCenter(promptY, '[ PRESS ENTER TO RELAUNCH ]',
    pulse > 0.3 ? C.BRIGHT_GREEN : C.GREEN, C.BLACK);

  // The page's mute, in the bottom border. See drawMuteLabel. This is the
  // screen that most wants it: a player arrives here straight out of a run, so
  // it is the likeliest screen to press M on.
  drawMuteLabel(screen, state);
}

/**
 * The mute setting, reported where drawFooter reports it in a run: ' MUTED '
 * set into the bottom border two columns off the right edge.
 *
 * M is answered in Game.update with no mode gate at all, so the key works on
 * every screen, and the setting outlives the screen it was pressed on - a run
 * launched afterwards starts muted and plays no cue. A player who pressed M
 * once too often on a menu had no way to read the state until they launched
 * that run and saw the footer. That is the reason the title screen grew the
 * label, and it holds word for word for the game over screen, which is where a
 * player arrives straight out of a run and so the likeliest screen to press M
 * on, and for the name entry screen between them.
 *
 * The debug menu is the one screen deliberately left without it. It is reached
 * only by `--debug`, so it is a developer's screen rather than a session
 * anybody is listening to, and the repository already holds the opposite
 * promise for it: test/menu-layout.test.mjs reads its bottom border back as
 * exactly the border, under the heading 'the debug menu never draws on the
 * border or past the buffer'.
 *
 * The browser build carries the same helper, in its own copy: mute is a setting
 * the engine reads, so it is not one build's. The split screen's label shares
 * this border there and is drawn outside renderTitleScreen for the opposite
 * reason - test/parity.test.mjs reads the two title screens against each other,
 * and the terminal has no round to label.
 *
 * Gated on the width, so a grid too narrow to hold the label drops it rather
 * than writing over the corner.
 */
function drawMuteLabel(screen: ScreenBuffer, state: GameState): void {
  if (!state.muted) return;
  const mute = ' MUTED ';
  if (mute.length > screen.width - 4) return;
  screen.putString(screen.width - mute.length - 2, screen.height - 1, mute,
    C.BRIGHT_YELLOW, C.BLACK);
}

function drawBorder(screen: ScreenBuffer, w: number, h: number): void {
  screen.put(0, 0, '\u2554', C.CYAN, C.BLACK);
  screen.hLine(1, 0, w - 2, '\u2550', C.CYAN, C.BLACK);
  screen.put(w - 1, 0, '\u2557', C.CYAN, C.BLACK);

  for (let y = 1; y < h - 1; y++) {
    screen.put(0, y, '\u2551', C.CYAN, C.BLACK);
    screen.put(w - 1, y, '\u2551', C.CYAN, C.BLACK);
  }

  screen.put(0, h - 1, '\u255A', C.CYAN, C.BLACK);
  screen.hLine(1, h - 1, w - 2, '\u2550', C.CYAN, C.BLACK);
  screen.put(w - 1, h - 1, '\u255D', C.CYAN, C.BLACK);
}

function drawMenuStars(screen: ScreenBuffer, state: GameState, w: number, h: number): void {
  for (const star of state.stars) {
    const sy = star.y % h;
    const y = floor(sy < 0 ? sy + h : sy);
    const x = floor(star.x) % w;
    if (y > 0 && y < h - 1 && x > 0 && x < w - 1) {
      screen.put(x, y, star.char, star.color, C.BLACK);
    }
  }
}
