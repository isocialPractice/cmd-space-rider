// src/types.ts — Type definitions for CMD Space Rider

export type GameMode = 'menu' | 'playing' | 'nameEntry' | 'dead' | 'debugMenu';
export type DebugMode = 'mines' | 'orbs' | 'obstacleCollision' | 'mineCollision' | 'chaos';

export const DEBUG_MODES: DebugMode[] = [
  'mines', 'orbs', 'obstacleCollision', 'mineCollision', 'chaos'
];

export const DEBUG_MODE_NAMES: Record<DebugMode, string> = {
  mines: 'MINE FIELD',
  orbs: 'ORB HARVEST',
  obstacleCollision: 'COLLISION COURSE',
  mineCollision: 'MINE SWEEPER',
  chaos: 'CHAOS PROTOCOL',
};

export const DEBUG_MODE_DESCS: Record<DebugMode, string> = {
  mines: 'Only mines. Pure evasion.',
  orbs: 'Only orbs. Collect them all.',
  obstacleCollision: 'Hit obstacles. Track every impact.',
  mineCollision: 'Ram mines. Log collisions.',
  chaos: 'Everything. Everywhere. All at once.',
};

export interface Obstacle {
  x: number; y: number; z: number;
  rot: number; rotSpeed: number; scale: number;
  /**
   * Set on the rocks an asteroid field section brought in, and absent on the
   * run's own field.
   *
   * It is what makes the section reversible. The field's rocks are placed
   * across the whole band the ship can reach rather than inside the corridor,
   * so when the walls come back one of them can be sitting where a wall is
   * about to be drawn - and the flag is how `closeAsteroidField` finds them
   * again to take them out, how the recycler knows which band to put one back
   * in, and how `updateObstacleScaling` keeps its ten percent off a population
   * that is about to shrink.
   *
   * Carried by every obstacle rather than only by a section's, because
   * `test/parity.test.mjs` compares the two builds' opening worlds with a deep
   * equality: a key one build leaves off and the other sets to false is two
   * different objects to that assertion.
   */
  field: boolean;
}

export interface Orb {
  x: number; y: number; z: number;
  collected: boolean;
}

export interface Mine {
  x: number; y: number; z: number;
  rot: number; rotSpeed: number; scale: number;
  hp: number;
}

/**
 * The boss encounter's one adversary: a mine grown large enough to take a
 * sustained beating, bearing down the tunnel under its own power.
 *
 * A single nullable field on the state rather than an array, because there is
 * never more than one. The encounter is one fight, and `updateBossEncounter`
 * opens the next only once this one has ended, so nothing here has to decide
 * which of two bosses a shot met or which one the HUD is counting down.
 *
 * It carries no `scale` of its own, unlike a mine. Every boss is drawn at
 * BOSS_SIZE_MULT times the size depth already gives it, and a per-boss figure
 * would be a second size for the hit test to get wrong - which is the defect
 * `blockSize` exists to make impossible.
 */
export interface Boss {
  x: number; y: number; z: number;
  /** Pulse hits left before it comes apart. Opens at BOSS_HP. */
  hp: number;
  /** Seconds since its last shot, counting toward BOSS_FIRE_INTERVAL. */
  fireTimer: number;
}

/**
 * One shot the boss has sent back, in flight toward where the ship was when it
 * was fired.
 *
 * The aim is baked into the velocity at the moment of firing rather than
 * recomputed per frame, so a shot is dodged by moving after it leaves rather
 * than by outrunning something that follows. The far end of an encounter is
 * where that matters: a shot fired from the edge of sight is seconds in the
 * air and the ship has the whole of that to leave, while one fired from close
 * in arrives in a third of a second and has to be read before it is sent.
 * Nothing about the rule changes between the two - only the geometry does,
 * which is why there is no range gate on the firing.
 *
 * All three components are carried rather than the two lateral ones and a
 * fixed depth rate, because the velocity is one direction scaled to
 * BOSS_SHOT_SPEED. Storing a flight time instead and dividing by it works at
 * every range but one: a shot fired from almost on top of the ship has a
 * flight shorter than a frame, and the lateral rates that come out of that
 * division are large enough to throw the shot off the grid in the single step
 * it gets. A direction has no such case.
 */
export interface BossShot {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
}

export interface Bullet {
  x: number; y: number; z: number;
  life: number;
}

export interface Particle {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number; maxLife: number; color: number;
}

export interface Star {
  x: number; y: number; speed: number; char: string; color: number;
}

/** What a dropped powerup gives the ship that picks it up. */
export type PowerupKind = 'shield' | 'rapid' | 'slow';

/** The three kinds, in the order a drop draws from. */
export const POWERUP_KINDS: PowerupKind[] = ['shield', 'rapid', 'slow'];

export interface Powerup {
  x: number; y: number; z: number;
  kind: PowerupKind;
  /**
   * Seconds left before `updatePowerups` starts pulling this one toward the
   * ship. Zero for a mine's drop, BOSS_DROP_HOLD for a boss's - see that
   * constant for why only one of the two needs holding still.
   */
  hold: number;
}

/** Speed a run starts at. The HUD speed readout is a multiple of this. */
export const BASE_SPEED_START = 0.3;

/** Seconds the screen shake lasts after the ship takes damage. */
export const SHAKE_TIME = 0.2;

/** Seconds the "NEW BEST" HUD banner stays on screen. */
export const NEW_BEST_FLASH_TIME = 2;

/** Seconds a barrel roll takes to carry the ship all the way round. */
export const ROLL_TIME = 0.5;

/**
 * Seconds from the start of one barrel roll to the earliest next one. Longer
 * than the roll itself, so there is a beat of level flight between two of them
 * and the invincibility the roll grants cannot be held open indefinitely.
 */
export const ROLL_COOLDOWN = 1.2;

/**
 * Columns of slack the pulse cannon's hit test allows either side of a target's
 * drawn block, at the 80-column grid every figure in this repository was first
 * measured on. `shotSlackCols` below is what the hit test reads.
 *
 * Past about 47 units out a target's block is a single character, so without
 * slack a shot has to land on one exact column. Two things go wrong with that.
 * Both positions are floored to a cell, so a shot dead on in world terms still
 * reads as one column adrift whenever the two fall either side of a cell
 * boundary. And a target's own column creeps outward while the shot is in
 * flight, which over a long one comes to about a column of lead the player has
 * no way to measure.
 *
 * One column covers both at 80 wide: the shot registers where it passes through
 * the target's block or immediately beside it. Two was measured as well and
 * buys little past what the three-shot volley's own spread already covers, at
 * the cost of counting a shot that visibly clears the target by a character.
 */
export const SHOT_SLACK_COLS = 1;

/** The grid width SHOT_SLACK_COLS was measured at. */
export const SLACK_REF_WIDTH = 80;

/**
 * The slack that constant is worth at the grid actually being played.
 *
 * Both of the faults it answers are measured in columns and both grow with the
 * grid. A target's outward creep over a long flight scales with `colRange`,
 * which is 37 columns at 80 wide and 99.5 at 205, so the same flight that ends
 * a column out at 80 ends nearly three columns out on a full-screen browser
 * window. A fixed column of slack is therefore a wide slack on a narrow screen
 * and no slack at all on a wide one, and the long band fell from 98% to 83%
 * across exactly that change of grid.
 *
 * Scaling it by `colRange` holds the slack at a constant share of the tunnel's
 * width instead, which is the thing the creep is a share of. It never falls
 * below the one column a narrow grid needs for the flooring alone.
 */
export function shotSlackCols(screenWidth: number): number {
  const scaled = SHOT_SLACK_COLS * ((screenWidth - 6) / (SLACK_REF_WIDTH - 6));
  return Math.max(SHOT_SLACK_COLS, Math.round(scaled));
}

/**
 * How far inside the tunnel radius the ship is held, in world units.
 *
 * Read twice and in both builds: it is the clamp `updatePlaying` keeps the ship
 * inside, and it is therefore also the band an asteroid field section places
 * its rocks across - a section with no walls still wants every rock in it to be
 * one the ship could have reached, or the field is denser than it is dodgeable.
 *
 * The run's own obstacles do not read it. They are held at four and a half
 * units whatever the radius is, and that figure is a world-space band: it is
 * the span `placeObstacle` draws an x and a y out of, not a statement about
 * which columns the band projects into. The two are not the same thing, and
 * `drawBullets` records the gap - of the band's points that draw into the play
 * area, 6.8% land in a column outside their own row's `tunnelSpan` - so a
 * section is the exception to the placement band rather than to anything about
 * the drawn span.
 */
export const SHIP_MARGIN = 1.5;

/**
 * The side of the square block an entity is drawn as, at a given perspective
 * scale and size multiplier.
 *
 * Named because every reader of that block goes through it, and there are four
 * of them: `drawEntitiesFar` draws it, `contacts` decides what the pulse cannon
 * met, and `updateObstacles` and `updateMines` size the box the ship collides
 * with. Any two of those disagreeing is this repository's most expensive class
 * of defect - a target the player can see and aim at that nothing registers
 * against - and until the boss arrived the formula was simply written out at
 * each end and happened to match. A size multiplier is what makes "happened to
 * match" stop being good enough, so there is one function now and all four
 * call it: change the 2.5 and the drawn block, the cannon's hit test and both
 * ship-collision boxes move together.
 *
 * The 2.5 is the obstacle and mine block the game was tuned on, and 1 is the
 * floor: past about 47 units out the block is a single character, which is
 * what SHOT_SLACK_COLS' slack is sized for. Orbs and dropped powerups are
 * drawn off a 2 rather than this 2.5 and are not shot at, so they are not
 * callers.
 *
 * What it returns is the side of the block, not the number of cells painted.
 * `drawBlock` takes `half = floor(size / 2)` and loops `-half` to `+half`
 * inclusive, so an odd size paints that many columns and an even one paints a
 * column more: a size of 2 is drawn 3 cells across and a size of 8 is drawn 9.
 * Every figure quoted off this function says which of the two it is.
 */
export function blockSize(scale: number, sizeMul = 1): number {
  return Math.max(1, Math.floor(scale * 2.5 * sizeMul));
}

/**
 * Radians of the wall pulse per second of game time: the rate `drawTunnel`'s
 * `pulse` runs its sine at, which is what makes the corridor's ink breathe.
 *
 * Named because until 0.16.16 it was the literal 3 written into one expression
 * per build and held by nothing. `pulse` is
 * `sin(time * TUNNEL_PULSE_RATE + row * 0.15) * 0.3 + 0.7` and every band of
 * the ramp picks its ink off `pulse > 0.6`, so the rate decides how fast the
 * whole corridor cycles - and put to `* 6` in both builds it left all 996
 * cases green, because the one case that reads the pulse at all reads a share
 * of a period rather than the period. One number per build, compared across
 * the two by test/parity.test.mjs.
 *
 * What pins the number itself is test/warp.test.mjs, off the drawing rather
 * than off this line: the corridor's apex is DARK_BLUE wherever
 * `pulse > 0.6`, so its DARK_BLUE-to-BLUE transitions are one period apart,
 * and timing two successive ones gives `2 * PI / 3` = 2.0944 seconds here and
 * a different figure at any other rate. Counting those transitions instead of
 * timing them does not separate every rate - over a window of `2 * PI / 3` a
 * rate of 4 flips twice, exactly as 3 does - which is why the case measures
 * the gap.
 *
 * Not the only 3 in the renderers. The orb glow at `drawEntitiesFar` and the
 * menu's four UI pulses run their own sines at the same number for their own
 * reasons; they are not read off this and retuning the walls is not meant to
 * move them.
 */
export const TUNNEL_PULSE_RATE = 3;

/**
 * The two columns the tunnel's walls are drawn on for a given row.
 *
 * Three things read it, and that is why it lives here rather than in the
 * renderer: drawTunnel lays the walls down from it, drawBullets reads it back
 * to decide whether a tracer is still inside the corridor, and the pulse
 * cannon's hit test reads it to decide whether that tracer was drawn at all.
 * The corridor the player sees, the corridor a shot is drawn in and the
 * corridor a shot can register in are then one corridor and cannot drift
 * apart.
 */
export function tunnelSpan(
  row: number, gameTop: number, gameBottom: number, w: number
): { left: number; right: number } {
  const center = Math.floor(w / 2);
  const t = (row - gameTop) / (gameBottom - gameTop); // 0=far(top), 1=near(bottom)
  const halfSpan = Math.floor(3 + t * (center - 4));
  return { left: center - halfSpan, right: center + halfSpan };
}

/**
 * Whether a tracer at this column and row is inside the corridor, which is
 * what drawBullets draws it in.
 *
 * The corridor is what the walls enclose and not the walls themselves:
 * drawTunnel lays its glyph on tunnelSpan's own two columns and thickens
 * outward from there, so the corridor runs from left + 1 to right - 1.
 */
export function tracerLit(
  col: number, row: number, gameTop: number, gameBottom: number, w: number
): boolean {
  const span = tunnelSpan(row, gameTop, gameBottom, w);
  return col > span.left && col < span.right;
}

/**
 * Whether a tracer at this column and row is drawn, which is the corridor
 * above while the tunnel is up and the whole play area while an asteroid field
 * section is open.
 *
 * The clip exists because a shot whose column has left the span is in a column
 * almost no target can occupy at that depth - `drawBullets` says why at length,
 * and measures the "almost" at 6.8% of the run's own band's points that draw
 * into the play area. A section removes the premise rather than the reasoning:
 * there are no walls to cross, and its rocks are placed across the whole band
 * the ship can reach, so a column out by the old wall line is a column a rock
 * is in and a shot into it is a shot the player is owed.
 *
 * The grid bound is what the span used to supply. Without it a shot drifting
 * off the screen would go on registering against anything whose own block the
 * renderer had clipped to the edge.
 *
 * Read by `drawBullets` and by the pulse cannon's hit test, which is the whole
 * reason it is one function: a frame whose tracer this clips registers nothing
 * on that frame, and the two deciding that separately is how they come to state
 * different corridors.
 *
 * It is the corridor and nothing else. `drawBullets` carries a second clip of
 * its own, for the cells a dropped powerup was just drawn into, and the hit
 * test does not read that one - so a tracer this function admits can still go
 * unpainted, and `drawBullets` says why that split is the one wanted. Nothing
 * about it belongs in here: a drop's cell is a fact about the frame being
 * drawn, while this is a fact about the tunnel.
 */
export function tracerDrawn(
  state: GameState,
  col: number, row: number, gameTop: number, gameBottom: number, w: number
): boolean {
  if (state.asteroidTime > 0) return col >= 0 && col < w;
  return tracerLit(col, row, gameTop, gameBottom, w);
}

/**
 * The engine's source of randomness, and the one place it can be pinned.
 *
 * Every draw either build makes comes through `RNG.next` - the obstacle and
 * orb field a run opens with, the mine timers, the starfield, the debris a
 * burst is thrown in - so seeding this seeds the whole run. Unseeded it is
 * `Math.random`, which is what the game plays on: a run nobody can predict is
 * the point of the game.
 *
 * Seeding exists for the checks and the probes. A figure taken off an unseeded
 * run is a sample rather than a measurement, and this repository quotes those
 * figures in test comments, in probe tables and in the changelog, where a
 * sample stops being reproducible the moment it is written down. A seeded run
 * flies the same sixty obstacles every time, so the figure off it is
 * arithmetic and a reader can rebuild it.
 *
 * It is `mulberry32`, chosen because it is short enough to restate exactly in
 * the browser build's single file and uses only `imul` and shifts, so both
 * builds step through the same 32-bit arithmetic and draw the same sequence
 * from the same seed. `test/parity.test.mjs` pins that.
 */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return (): number => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The draw the engine reads. Swapped by `seedRng`, and nothing else. */
export const RNG: { next: () => number } = { next: Math.random };

/** Pin the engine's draws to a seed, or hand them back to `Math.random`. */
export function seedRng(seed: number | null): void {
  RNG.next = seed === null ? Math.random : seededRandom(seed);
}

/** Seconds a combo chain survives without a kill before it drops to nothing. */
export const COMBO_TIME = 2;

/**
 * The highest multiplier a chain can reach. Without a ceiling the chain barely
 * ever breaks - obstacle density rises with difficulty, so two seconds is
 * longer than the gap between kills - and an ordinary run runs into the
 * millions while a best score set by one long chain is one ordinary play can
 * never approach again.
 *
 * The counter reads the cap rather than counting past it, so the number on the
 * HUD is always the multiplier actually being paid. Eight clears the top HUD
 * colour tier at 6, so every tier is still reachable, and holds a mine kill at
 * 4000 rather than the 68,600 the 343rd kill of an uncapped chain was worth.
 */
export const COMBO_MAX = 8;

/**
 * Seconds of game time between one difficulty step and the next.
 *
 * `updateObstacleScaling` has counted in whole minutes since it was written -
 * it thickens the field every time `floor(gameTime / 60)` moves on - and the
 * warp transition is that same crossing made visible. Naming the number once
 * is what keeps the effect on the step it announces: a warp flash a few
 * seconds out from the obstacles arriving would read as a second event.
 */
export const WARP_INTERVAL = 60;

/**
 * Seconds the warp transition runs for: the banner in the HUD, the shifted
 * tunnel walls, and the denser speed lines down both margins.
 *
 * Two seconds is the NEW_BEST_FLASH_TIME the other HUD banner already uses,
 * which is long enough to read a three-word line and short enough that the
 * walls are back to their own colours well before the thickened field reaches
 * the ship.
 */
export const WARP_FLASH_TIME = 2;

/**
 * Seconds of a run between asteroid field sections: the stretch where the
 * tunnel walls come down and the rocks arrive across the whole screen.
 *
 * Counted on a timer of its own rather than off `gameTime` the way
 * `updateWarpLevel` is, and the difference is the point. A section is "every
 * few minutes of flying", which a timer says exactly: it accumulates the
 * `dt` the run was actually stepped and stops while a section is open, so the
 * cadence is this interval plus ASTEROID_TIME however the frames fall. Read off
 * `gameTime` instead and every opening would land on a multiple of this number,
 * which is a multiple of WARP_INTERVAL whenever the two share a factor - and
 * 150 and 60 share 30, so half the sections would open on the frame a warp
 * transition did. Coincidences fall on multiples of lcm(150, 60) = 300, so of
 * the openings at 150, 300, 450, 600 every second one lands on a warp: over
 * the first 3000 seconds that is 10 of 20 sections and 10 of 50 warps. Half
 * the sections, a fifth of the warps - countable by listing multiples of 150
 * and asking how many divide by 60, with no engine and no browser.
 *
 * Two and a half minutes also puts the first section after the run has had
 * two warp steps and the first mines, so a player meets the open stretch
 * already knowing what the tunnel is.
 */
export const ASTEROID_INTERVAL = 150;

/**
 * Seconds an asteroid field section stays open before the tunnel returns.
 *
 * Fifteen is long enough to cross at the speed the section opens at - the
 * rocks are placed out to RECYCLE_Z and carried in at the run's own speed, so
 * a player flies through most of a field's depth rather than watching it
 * arrive - and short enough that the walls coming back is read as the section
 * ending rather than as a new one starting.
 */
export const ASTEROID_TIME = 15;

/**
 * Rocks a section brings in.
 *
 * Added to the run's own field rather than replacing it, so the section is
 * denser than the run around it by this count whenever it opens, whatever
 * `updateObstacleScaling` has grown the run's own field to by then.
 *
 * Not on the detail ladder, and that is the one decision here worth stating.
 * A section's rocks are a population drawn every frame for ASTEROID_TIME
 * seconds, which is exactly the steady cost DETAIL_TIERS exists to hold down -
 * but the ladder only ever cuts presentation. Every figure on it is something
 * that "carries no rule, no hit test and no score", as the ladder's own comment
 * puts it, and a rock carries all three: it damages the ship, it can be shot,
 * and surviving the section is worth distance. Thinning it on a slow device
 * would make the section easier there, and `leaderboard` is persisted and
 * compared across devices.
 *
 * So the load goes the other way. A section raises the per-frame cost, the
 * ladder measures the frames and pays for it out of stars and debris, and every
 * device flies the same seventy rocks. That is the ladder working rather than
 * the ladder being bypassed.
 */
export const ASTEROID_COUNT = 70;

/**
 * Seconds of a run between boss encounters: the stretch where a single large
 * mine bears down the tunnel, shooting back.
 *
 * Counted on a timer of its own, the way ASTEROID_INTERVAL is and for a
 * sharper version of the same reason. Read the cadence off `gameTime` instead
 * and every encounter would open on the frame a warp transition did - not a
 * fraction of them but all of them, because 180 is a whole multiple of
 * WARP_INTERVAL's 60. The asteroid field's 150 shares only 30 with 60 and so
 * collides on half its openings; a number that divides exactly collides on
 * every one. Countable with no engine and no browser: list the multiples of
 * 180 and ask how many divide by 60.
 *
 * The timer does not buy that back on the first encounter, and this comment
 * would be overselling itself if it did not say so. Nothing has reset the
 * timer by then, so it reads the same 180 `gameTime` does and the first
 * warning is due on a warp frame every time. What the timer buys is every
 * encounter after it: the clock restarts when a fight ends, which is some
 * seconds past a multiple of 180, so the second warning is due at a figure
 * that is not a multiple of 60 and neither are the ones behind it. The first
 * collision is handled instead by the gate in `updateBossEncounter`, which
 * holds a warning back until the row is free.
 *
 * A timer also says what "every three minutes" means when an encounter itself
 * takes time. It accumulates the `dt` the run was actually stepped and is held
 * still while a boss is on the board, so the gap between two fights is this
 * interval of flying rather than this interval minus however long the last one
 * ran.
 *
 * Three minutes puts the first encounter after one asteroid field section and
 * three warp steps, so a player meets it already knowing what the tunnel does
 * on its own. One section rather than two, because a section's own clock is
 * also an interval of flying: `asteroidTimer` only accumulates while
 * `asteroidTime` is zero and `openAsteroidField` resets it, so sections open at
 * 150 and then at 150 + ASTEROID_TIME + 150 = 315 seconds of flying, against an
 * encounter due at 180. Flown unseeded with the shield held up, the first
 * warning lands at `gameTime` 182.03 - the 180 plus the two seconds the warp
 * gate below holds it for, which is the first-collision case above working -
 * with that one section behind it and `warpLevel` at 4.
 */
export const BOSS_INTERVAL = 180;

/**
 * Seconds the WARNING banner runs before the boss is placed.
 *
 * Longer than WARP_FLASH_TIME's two seconds, because this banner is a demand
 * rather than news: a warp step has already happened by the time it is
 * announced, while this one is asking the player to stop collecting and get
 * ready. Three seconds at the speed a run is flying by then is most of a
 * screen's worth of tunnel, which is enough to break off a chase and centre
 * up.
 */
export const BOSS_WARNING_TIME = 3;

/**
 * Pulse hits a boss takes before it comes apart.
 *
 * Four times a mine's five, against an approach that lasts about fourteen
 * seconds - BOSS_SPAWN_Z over BOSS_CLOSE_SPEED - so it asks for a hit about
 * every three quarters of a second. FIRE_INTERVAL's cadence is 0.36, so the
 * cannon can do it at a little over half rate and a tapped trigger can do it
 * comfortably, which leaves the rest of the encounter's difficulty where it
 * belongs: dodging what is being fired back.
 */
export const BOSS_HP = 20;

/**
 * What the boss multiplies its drawn block by, over the size depth alone would
 * give it.
 *
 * Read through `blockSize` by both the renderer and the hit test, which is the
 * whole point of naming it. A boss is the first entity in this game whose size
 * is not a function of depth alone, so it is the first one where a drawn block
 * and a hit test written separately could disagree about where the target is -
 * the defect `drawBullets` and `placeObstacle` have each had a correction for.
 * One function, read twice.
 *
 * At 3.5 `blockSize` returns 8 when the boss reaches the ship and 1 at the edge
 * of sight, against a mine's 2 and 1. What is drawn is a cell wider at the top
 * of that range, because `drawBlock` loops `-half` to `+half` inclusive: a size
 * of 8 paints 9 cells across and a size of 2 paints 3, so a boss at z=0
 * measures 9 by 9 on the painted canvas and a mine 3 by 3.
 *
 * The floor both builds enforce is 20 rows, not 24 - MIN_HEIGHT in
 * `src/index.ts` and in `index.html`, where the 24 beside it is only the
 * fallback for an undefined `stdout.rows`. The play area is the grid less
 * HUD_ROWS and FOOTER_ROWS, so it is 15 rows at that floor and 19 on a 24-row
 * grid, and the 9-row block is clipped to 8 of the 15: 53.3% of the play area
 * at the floor against 47.4% on a 24-row grid. So a close boss is about half
 * the height of the play area - large enough to read as a different thing from
 * a mine, and short of filling the screen, though only just at the narrowest
 * grid the game will start on.
 */
export const BOSS_SIZE_MULT = 3.5;

/**
 * Depth the boss is placed at, as a distance out from the ship.
 *
 * The far edge of what is drawn, so an encounter opens with the boss appearing
 * rather than arriving from somewhere off screen. It matches the opening
 * `maxViewZ` rather than reading it, so the figure the approach time is
 * computed from is a constant a test can name.
 */
export const BOSS_SPAWN_Z = 200;

/**
 * Units a second the boss closes on the ship.
 *
 * Its own rate rather than the tunnel's advance, and that difference is the
 * encounter. Everything else in the tunnel is carried past the ship at
 * whatever speed the run has reached, so the player's only choice about an
 * obstacle is where to be when it arrives. The boss sets its own pace, which
 * makes the clock the fight runs on the same whatever the run's speed is: 200
 * units at 14 a second is a little over fourteen seconds, at the first
 * encounter and at the tenth.
 */
export const BOSS_CLOSE_SPEED = 14;

/** Seconds between boss shots. About nine over a full approach. */
export const BOSS_FIRE_INTERVAL = 1.5;

/**
 * Units a second a boss shot closes on the ship.
 *
 * Three times BOSS_CLOSE_SPEED, so a shot always reaches the ship before the
 * boss that fired it does, and well short of BULLET_SPEED's 60: the player's
 * cannon is meant to feel instant and this is meant to be flown around.
 */
export const BOSS_SHOT_SPEED = 45;

/** Shield a boss shot takes off the ship it reaches. */
export const BOSS_SHOT_DAMAGE = 12;

/**
 * Shield the boss takes off the ship it reaches, destroying itself on the way.
 *
 * Heavier than a mine's 35, and it pays nothing: a boss that rams is a boss
 * that was not shot down, so the encounter ends with no drops and no score.
 * That is the same rule POWERUP_DROP_CHANCE states for a rammed mine, applied
 * to the one fight where letting it close is the easier option.
 */
export const BOSS_RAM_DAMAGE = 50;

/**
 * Powerups a destroyed boss leaves behind.
 *
 * One of each kind, in POWERUP_KINDS order, rather than three draws from it -
 * so the reward is the same every time and the kill costs the RNG nothing.
 * That second part is worth more than it looks: `test/engagement.mjs` seeds
 * flights and compares them, and a boss kill that drew three kinds and three
 * placements would make every figure quoted off a seeded flight depend on
 * whether the boss happened to die. As it stands the boss draws from the RNG
 * only through the particle bursts its hits raise, which is the route every
 * kill in the game already takes.
 *
 * It is POWERUP_KINDS.length by construction, and the suite pins the two
 * together: a fourth kind added without a thought here would otherwise leave
 * one of them undroppable by the one source that drops all of them.
 */
export const BOSS_DROPS = 3;

/**
 * The narrowest gap between two of the three pickups a destroyed boss leaves,
 * in world units.
 *
 * A floor rather than the gap itself, because the gap has to be read on the
 * screen and this is a world distance. `bossDropSpread` widens it where the
 * projection would put two drops in one cell; this is what it uses everywhere
 * else, which is every depth a boss is normally killed at and every grid from
 * 80 columns up. They converge on their own afterwards - `updatePowerups` pulls
 * every drop toward the ship at POWERUP_DRIFT - so the spread only has to hold
 * for the moment they appear.
 */
export const BOSS_DROP_SPREAD = 1.5;

/**
 * The gap to place the three boss drops at, given the depth they are dropped at
 * and the width they will be drawn on.
 *
 * BOSS_DROP_SPREAD on its own is a world distance, and what the three drops
 * have to be is three readable glyphs - which is a screen property. The drawn
 * gap between two of them is the world gap through `gameToScreen`'s column
 * term, `(x / tunnelRadius) * ((w - 6) / 2) * scale`, so it narrows with depth
 * and with the grid's width together. Walked a unit at a time on the painted
 * canvas, 1.5 units held at 80 and 128 columns at every depth a drop is drawn
 * at and collapsed at 60 from z=-189 out: the three were placed at columns 29,
 * 30 and 30 and the row rendered `+~` where it should have rendered `+ ! ~`,
 * showing two pickups for a kill that paid three. That window is the first
 * 786 ms of a 14.3-second approach and a hand can reach it - a trigger held
 * from the start of the WARNING lands the twentieth hit at z=-189.7 tapped at
 * 10 Hz under Rapid Fire, and at z=-192.5 tapped at 15 Hz.
 *
 * So the gap is derived rather than fixed: one column of drawn separation is
 * `tunnelRadius / (colRange * scale)` world units, and `floor` of two columns a
 * full column apart cannot land on one cell at any width. The floor is what
 * keeps it from being tighter than the constant where the projection is
 * generous, which is everywhere near the ship - and on a wide enough grid that
 * is every depth. The band is three ranges rather than one width, since the
 * derived figure beats the floor wherever `tunnelRadius / (colRange * scale)`
 * does: 78 columns and up is the constant at every depth, because even at the
 * 0.15 the scale floors out at a column there is worth 1.500 or less; 60 to 68
 * columns widen over the range a drop is actually drawn in, where the deepest
 * is z=-195 and the scale is 0.17125; and 69 to 77 widen only past it, at
 * scales no drawn drop reaches. So a 64-column terminal, which `MIN_WIDTH` 60
 * admits, places the three 1.611 apart at z=-195 rather than at the constant.
 * The widest it ever is on the 60-column floor is 1.730 at z=-195, which is the
 * drawn range's own far end, and 1.975 at the 0.15 scale floor, which is past
 * every depth a drop is drawn at. Both are well inside the 4.5 units
 * `placeObstacle` uses and the 6.5 the ship can reach, so a widened drop is
 * still one the player can go and get, and the near end is untouched: a kill
 * inside z=-8 places the three at the constant on every grid.
 *
 * Reading the screen to place something in the world is the one thing the
 * engine does not otherwise do, and it is the honest way round here: what
 * BOSS_DROP_SPREAD's own docstring asks for is that the three are "drawn as
 * three things", so the figure that delivers it belongs to the projection.
 * Widening the constant instead would have cost the near end - a spread of 2
 * loses a drop on a kill inside z=-6, where 1.5 keeps all three to z=-3 - and
 * a spread in depth puts a drop past the ship on a close kill, where it is
 * gone before it is drawn.
 */
export function bossDropSpread(
  scale: number, screenWidth: number, tunnelRadius: number
): number {
  const colRange = (screenWidth - 6) / 2;
  return Math.max(BOSS_DROP_SPREAD, tunnelRadius / (colRange * scale));
}

/**
 * Seconds a boss's three drops stay where they were placed before the drift
 * starts closing them together.
 *
 * `bossDropSpread` places the three in three different cells and nothing kept
 * them there. `updatePowerups` pulls every drop toward the ship at
 * POWERUP_DRIFT, which is 0.0833 units a frame, and the ship is on the boss's
 * axis whenever the twentieth hit lands there - `spawnBoss` puts the boss at
 * `x: 0` and a bolt holds the screen column it was fired down. On that axis the
 * middle drop is already at the ship's `x` and does not move while the outer
 * two close on it at the full rate, so a derived gap of one column - 1.53 units
 * at z=-190 on a 60-column grid - is spent in two frames. Measured on the
 * painted canvas before this existed, five flown far kills at 60x20 each placed
 * three cells and held three for exactly one frame.
 *
 * One frame is worse than it sounds, because it is not a frame anyone can see.
 * `killBoss` raises its 20-particle burst at the boss's own position and
 * `drawParticles` runs after `drawEntitiesFar`, so the drop cells are painted
 * over while the burst lasts. Rendered twice a frame, once as drawn and once
 * with the particles emptied, the burst covers at least one of the three cells
 * for 19 to 24 frames at the 60-column far end, 14 at 80 columns and 11 at 128 -
 * the spread is the particles' own `life`, which is `rand(0.3, 0.8)` against a
 * `maxLife` of 0.8. So the one frame the three really were three cells was a
 * frame the explosion was covering, and the first frame the player could read
 * them on was a frame they had already converged in.
 *
 * 1.2 seconds is the 0.8 the burst can last plus 0.4 to read the result in,
 * which is inside the 67 ms to 1400 ms the same three took to read as three
 * when the ship was off the axis and nothing was closing them. Holding rather
 * than widening the gap further is what keeps the near end alone: the placement
 * is untouched at every depth, so a point-blank kill still pays all three.
 * Nothing holds a mine's drop - that one is a single pickup with no sibling to
 * be confused with, and its drift is the whole of what makes it worth chasing.
 */
export const BOSS_DROP_HOLD = 1.2;

/**
 * Score a destroyed boss is worth, before the combo multiplier.
 *
 * Ten times a mine's 500, for twenty hits rather than five against something
 * that is shooting back. A rammed boss is worth nothing, per BOSS_RAM_DAMAGE.
 */
export const BOSS_SCORE = 5000;

/**
 * The chance a mine shot to pieces leaves a powerup behind.
 *
 * Only a kill drops one. Ramming a mine destroys it too, but that is the
 * player taking 35 shield for it, and paying a reward out for the collision
 * would undercut the one move the mine is there to punish.
 */
export const POWERUP_DROP_CHANCE = 0.35;

/** Units a second a dropped powerup closes on the ship while it drifts in. */
export const POWERUP_DRIFT = 2.5;

/** Shield a Shield Regen pickup restores, capped at the usual 100. */
export const POWERUP_SHIELD_GAIN = 25;

/** Seconds a Rapid Fire pickup holds the cannon at its faster cadence. */
export const RAPID_FIRE_TIME = 10;

/** Seconds a Slow Motion pickup holds the world at half speed. */
export const SLOW_MOTION_TIME = 5;

/** What Slow Motion multiplies the world's clock by while it runs. */
export const SLOW_MOTION_SCALE = 0.5;

/**
 * The cannon's nominal cadence, in seconds between volleys.
 *
 * Tapping the trigger is not gated by it - a press has always fired at once
 * and still does, because a cannon that swallows a keypress reads as a broken
 * one. It is the rate Rapid Fire holds the trigger down at, and the figure the
 * "3x" on the pickup is three times of.
 */
export const FIRE_INTERVAL = 0.36;

/** How much faster Rapid Fire makes that cadence. */
export const RAPID_FIRE_MULT = 3;

/**
 * Seconds between two volleys with Rapid Fire running and SPACE held.
 *
 * It comes out at the 0.12 the chaos scenario has auto-fired at since it was
 * written, which is the useful coincidence: that cadence has been played
 * against the densest field in the game and is known to be fast without
 * filling the tunnel with tracers.
 */
export const RAPID_FIRE_INTERVAL = FIRE_INTERVAL / RAPID_FIRE_MULT;

/** Depth units a bolt covers each second. One frame's travel is this times dt. */
export const BULLET_SPEED = 60;

/**
 * Depth of slack on a bolt's life past the draw distance.
 *
 * The reach itself is the draw distance - `updateBullets` drops a bolt that has
 * passed `state.maxViewZ`, because out there is past every target
 * `drawEntitiesFar` will draw. The slack is what keeps the life from being what
 * ends a flight instead: a bolt is dropped the frame its life runs out, before
 * that frame's contacts are taken, so a life ending on the very frame a bolt
 * crosses the draw distance would retire it with that frame untested and a
 * target parked at the far edge unkillable.
 *
 * One ring's spacing is the figure, and it is more than a frame's travel at
 * every rate the suite walks - ten units at the sixth of a second the slowest
 * one uses.
 */
export const BULLET_LIFE_SLACK = 14;

/**
 * One-shot sounds the engine queues for the frame it has just simulated. The
 * engine names the event; what it sounds like is the browser build's business,
 * and the terminal build has no audio and simply lets the queue clear.
 */
export type SoundCue = 'shot' | 'orb' | 'damage' | 'mine' | 'powerup';

export interface GameState {
  mode: GameMode;
  debugMode: DebugMode | null;
  score: number;
  distance: number;
  shield: number;
  bestScore: number;
  speed: number;
  baseSpeed: number;
  boostSpeed: number;
  shipX: number;
  shipY: number;
  /** Seconds left in the barrel roll under way, 0 when the ship is level. */
  shipRoll: number;
  /** Which way that roll is going: -1 for Q, 1 for E, 0 when level. */
  rollDir: number;
  /** Seconds until another barrel roll may be started. */
  rollCooldown: number;
  /** The world's animation clock. Stops while a run is paused. */
  time: number;
  /** Presentation clock for the few effects meant to outlive a pause. */
  uiTime: number;
  gameTime: number;

  obstacles: Obstacle[];
  orbs: Orb[];
  mines: Mine[];
  bullets: Bullet[];
  particles: Particle[];
  powerups: Powerup[];
  stars: Star[];

  tunnelRadius: number;
  maxViewZ: number;

  lastObstacleIncreaseMinute: number;
  mineTrackTime: number;
  minesToPresent: number;
  mineSpawnTimers: number[];
  firstMinuteElapsed: boolean;

  trackerCount: number;
  debugMenuSelected: number;
  chaosFireTimer: number;

  damageFlash: number;
  collectFlash: number;
  boosting: boolean;

  /** Kills chained inside the combo window. 0 and 1 carry no multiplier. */
  combo: number;
  /** Seconds left on the combo window. Re-armed by every kill. */
  comboTimer: number;

  /** Difficulty step the run is on: 1 for the first minute, 2 for the next. */
  warpLevel: number;
  /** Seconds left on the warp transition raised by the last step up. */
  warpFlash: number;

  /**
   * Seconds left of the open asteroid field section, 0 while the tunnel is up.
   *
   * The one flag the whole section hangs off: `drawTunnel` draws no walls while
   * it is running, `tracerDrawn` opens the corridor to the full grid, and the
   * HUD carries the banner saying why.
   */
  asteroidTime: number;
  /**
   * Seconds of a run since the last section closed, counting toward the next.
   *
   * Held still while a section is open, so the cadence is ASTEROID_INTERVAL of
   * tunnel between sections rather than of the whole cycle.
   */
  asteroidTimer: number;

  /**
   * The boss bearing down the tunnel, or null between encounters.
   *
   * Null is the ordinary state and the one the game opens in, so every reader
   * of it is a null check rather than a length check. See `Boss` for why there
   * is only ever one.
   */
  boss: Boss | null;
  /** Shots the boss has sent back, still in the air. Outlives the boss. */
  bossShots: BossShot[];
  /**
   * Seconds of a run since the last encounter ended, counting to the next.
   *
   * Held still from the frame a WARNING starts to the frame the boss leaves
   * the board, so the cadence is BOSS_INTERVAL of flying between fights.
   */
  bossTimer: number;
  /** Seconds left of the WARNING banner, 0 when none is running. */
  bossWarning: number;

  /** Seconds left of Rapid Fire, 0 when the cannon is at its own cadence. */
  rapidFire: number;
  /** Seconds left of Slow Motion, 0 when the world runs at full speed. */
  slowMotion: number;
  /** Seconds since the last Rapid Fire volley. Reset by every press. */
  fireTimer: number;

  /** Sounds raised by the frame just simulated. Cleared at the top of each. */
  sounds: SoundCue[];

  paused: boolean;
  muted: boolean;
  shake: number;
  newBestFlash: number;
  newBestShown: boolean;

  /**
   * Step of the detail ladder the run is drawing at: an index into
   * DETAIL_TIERS, 0 for the fullest. Moved only by trackFrameRate.
   */
  detail: number;
  /** Seconds the open detail window has accumulated. */
  frameSpent: number;
  /** Frames the open detail window has counted. */
  frameSeen: number;
  /**
   * How many samples in a row have just been thrown out as a stopped loop.
   *
   * A count rather than a flag, because the frame straddling the return from a
   * stall is read differently depending on how long the stall was: a run of
   * withheld intervals is a tab that was behind, and whatever follows it is a
   * fragment, while one long frame on its own may be the slow half of a loop
   * alternating across the cut-off, and the sample after that is an ordinary
   * frame. Zero while the loop is delivering. See trackFrameRate.
   */
  frameStalls: number;

  /** The top scores, highest first. Persisted by the browser build only. */
  leaderboard: LeaderEntry[];
  /** The three characters the name entry screen is showing. */
  entryName: string;
  /** Which of those three the entry screen is editing. */
  entrySlot: number;

  /** The path being raced this run, empty when there is nothing to race. */
  ghost: GhostSample[];
  /** Where that path was read last frame, as a hint for the next read. */
  ghostCursor: number;
  /** Where the ghost ship is this frame, or null when there is none to draw. */
  ghostShip: { x: number; y: number } | null;
  /** The path this run is recording, to be raced by the next one. */
  ghostRecord: GhostSample[];
  /** Seconds of game time until the next sample of that recording. */
  ghostTimer: number;

  screenWidth: number;
  screenHeight: number;
}

// ANSI 256-color constants for DOS neon aesthetic
export const C = {
  BLACK: 0,
  RED: 1,
  GREEN: 2,
  YELLOW: 3,
  BLUE: 4,
  MAGENTA: 5,
  CYAN: 6,
  WHITE: 7,
  GRAY: 8,
  BRIGHT_RED: 9,
  BRIGHT_GREEN: 10,
  BRIGHT_YELLOW: 11,
  BRIGHT_BLUE: 12,
  BRIGHT_MAGENTA: 13,
  BRIGHT_CYAN: 14,
  BRIGHT_WHITE: 15,
  DARK_BLUE: 17,
  DARK_CYAN: 23,
  DARK_GREEN: 22,
  NEON_CYAN: 51,
  NEON_GREEN: 46,
  NEON_MAGENTA: 201,
  NEON_RED: 196,
  ORANGE: 208,
} as const;

/**
 * How each powerup is drawn and what the HUD calls it.
 *
 * The renderer reads the glyph and the two colours it pulses between; the
 * footer reads the label for the badge that counts the pickup down. Both sit
 * in one table rather than one each, so a kind added to `PowerupKind` with no
 * entry here fails to compile instead of dropping an invisible pickup into
 * the tunnel.
 */
export const POWERUP_GLYPHS: Record<
  PowerupKind, { char: string; bright: number; dim: number; label: string }
> = {
  shield: { char: '+', bright: C.BRIGHT_GREEN, dim: C.GREEN, label: 'SHIELD' },
  rapid: { char: '!', bright: C.BRIGHT_CYAN, dim: C.CYAN, label: 'RAPID' },
  slow: { char: '~', bright: C.BRIGHT_MAGENTA, dim: C.MAGENTA, label: 'SLOW' },
};

/**
 * One step of the detail ladder: how much of the presentation a run draws.
 *
 * The two figures are the ones that scale with nothing else in the game. The
 * starfield is a fixed population redrawn every frame whatever is happening,
 * and a burst's debris is the only thing in the tunnel whose count the player
 * never chose. Neither carries a rule, a hit test or a score, so dropping
 * either costs the run nothing it is played for.
 *
 * `stars` is a count and `particles` is a share, because that is the shape each
 * one is asked for: `initStars` is told how many to make, and `spawnParticles`
 * is told a count per event that already varies from 5 to 20 by what died.
 */
export interface DetailTier {
  /** What the footer calls this tier. Only drawn below the fullest one. */
  name: string;
  /** Stars the parallax field is drawn from. */
  stars: number;
  /** The share of a burst's debris that is spawned, never below one particle. */
  particles: number;
}

/**
 * The detail ladder, fullest first. A run opens at index 0 and only leaves it
 * for measured frame drops, so the top tier is the game exactly as it was
 * before any of this existed - forty stars and every particle a burst asks
 * for - and a machine that keeps up never sees the rest of the ladder.
 *
 * Two steps down rather than one, because the two things being cut are cheap
 * individually: trimming the starfield by a third is not much of a saving on a
 * device that cannot hold 30 frames at all, and a single tier would have to be
 * the aggressive one, which would then be the only thing on offer to a device
 * that needed a nudge.
 */
export const DETAIL_TIERS: DetailTier[] = [
  { name: 'FULL', stars: 40, particles: 1 },
  { name: 'REDUCED', stars: 24, particles: 0.6 },
  { name: 'MINIMAL', stars: 12, particles: 0.3 },
];

/** The tier a detail level names, clamped to the ladder at both ends. */
export function detailTier(detail: number): DetailTier {
  const i = Math.max(0, Math.min(Math.floor(detail), DETAIL_TIERS.length - 1));
  return DETAIL_TIERS[i];
}

/**
 * A burst's particle count at a detail level.
 *
 * Never below one, however far down the ladder a device has gone: a kill that
 * threw no debris at all reads as a shot that missed, and the hit is already
 * paid for by then.
 */
export function burstSize(count: number, detail: number): number {
  return Math.max(1, Math.round(count * detailTier(detail).particles));
}

/**
 * The frame time both builds aim for, in seconds.
 *
 * The rate is written in two shells already - `TARGET_FPS` is 30 in
 * src/index.ts and in index.html - and this is that same figure in the unit the
 * detail ladder measures against, so a shell that retargeted its loop without
 * moving this would judge its frames against a rate it no longer runs at.
 */
export const TARGET_FRAME_TIME = 1 / 30;

/**
 * Frames one detail decision is taken over: a second's worth at the target.
 *
 * A single slow frame is not evidence of a slow device. Scrolling a terminal, a
 * background tab coming back, one blocked write - each of those produces a
 * frame well past the budget on a machine that is otherwise fine, and a ladder
 * that stepped on it would spend the run oscillating. A second is long enough
 * for a real shortfall to show up in the mean, and short enough that a player
 * who opened on a weak device is at the right tier before the first mine
 * arrives.
 */
export const DETAIL_WINDOW_FRAMES = 30;

/**
 * How much of the window cut-off a sample has to reach before the frame ending
 * a stall is read as a fragment of that stall rather than as an ordinary frame:
 * 0.65, which is 650ms against the 1.000s cut-off.
 *
 * The frame that ends a stall is discarded because it is a piece of the
 * withheld interval rather than a frame the device drew - a backgrounded tab is
 * brought forward partway through one of the intervals its frames were being
 * held across. Those fragments were measured at 650ms, 750ms and 850ms over
 * three spells away from a run, so they are most of the cut-off, and this is
 * the shortest of them.
 *
 * The band is on the discarded sample rather than on the one before it, and
 * that is the whole of why it exists. A flag set by the long frame and cleared
 * by whatever follows throws out the next sample whatever its length, so a loop
 * whose frame times alternate across the cut-off spends every short frame
 * clearing the flag and contributes nothing: fed 300 pairs of 1.5s and 0.2s,
 * `frameSeen` never leaves 0 and the ladder never moves in either direction.
 * A device stalling on every other frame then reads as one with no measurable
 * frame rate instead of as a slow one. With the band, 0.2s is under the floor,
 * is counted, and takes the tier it should.
 *
 * The band decides only the sample after a single stall, and that limit is the
 * correction to the version that shipped it. On its own a band reads a short
 * return as an ordinary frame, and one sample carries a window of thirty as
 * soon as it passes about 283ms - twenty-nine frames at the target are 966.7ms
 * against the 1250ms a 41.7ms mean needs - so a fragment from roughly 290ms to
 * just under this floor cost a tier, which is the outcome the discard exists to
 * prevent. Three readings are not a floor either: the fragments below were
 * measured at 650ms, 750ms and 850ms, and a return landing anywhere in a 1.000s
 * interval puts a bit over a third of them under the shortest of the three.
 *
 * So the length test is the second of two, and `frameStalls` is the first. Two
 * or more samples at or over the cut-off in a row is a tab that was behind - a
 * throttled loop delivers a run of them - and whatever follows that is a
 * fragment whatever it measured. One long frame on its own is the case this
 * band is for, and it is the only case it decides.
 *
 * It bounds the hole rather than closing it, because the two populations
 * overlap: a 0.99s frame is an ordinary sample and is longer than any fragment
 * measured, so a loop alternating 1.01s and 0.99s still contributes nothing.
 * That device trips the whole-window cut-off on every other frame, which is by
 * design read as a loop that stopped, and the cut-off is not this constant's to
 * move. What is left after both tests is narrower and is named rather than
 * hidden: a single stall followed by a fragment between about 290ms and this
 * floor is still counted and still costs one tier, which one window hands back.
 * That is a tab switch of a second or two rather than a spell away from the run.
 */
export const DETAIL_STALL_RETURN_FACTOR = 0.65;

/**
 * How far past the target a window's mean frame time has to run before the
 * ladder steps down: 41.7ms, which is 24 frames a second.
 *
 * It is a quarter rather than a tenth because the shells do not deliver the
 * target exactly even when nothing is wrong. `setInterval` in the terminal
 * build is bounded below by the platform's timer granularity, and the browser
 * build steps on an accumulator fed by `requestAnimationFrame`, so a window
 * either side of 35ms is an ordinary reading on a machine with headroom to
 * spare.
 */
export const DETAIL_DROP_FACTOR = 1.25;

/**
 * How close to the target a window has to come before the ladder steps back
 * up: 36.7ms, or 27.3 frames a second.
 *
 * The gap between this and the drop factor is the hysteresis, and it has to be
 * real in both directions. Set too near the drop factor, a device sitting
 * between the two climbs a tier, fails the next window, drops again, and the
 * starfield visibly breathes once a second. Set too near the target, the
 * ordinary jitter above becomes a ceiling and a device that recovered - a tab
 * brought back to the front, a terminal that stopped being resized - never
 * climbs out of the tier one bad stretch cost it.
 */
export const DETAIL_RAISE_FACTOR = 1.1;

/**
 * The detail level a closed window argues for, given the level it was measured
 * at and the mean frame time it saw.
 *
 * One step at a time in either direction. The mean says that a device is
 * behind, not how far behind, because the measurement was taken at a tier that
 * is already cutting work: a window read at MINIMAL that is still over budget
 * has nothing further to give, and a window read at FULL that is badly over has
 * another window closing a second later to take it down again.
 */
export function detailFor(detail: number, meanFrameTime: number): number {
  if (meanFrameTime >= TARGET_FRAME_TIME * DETAIL_DROP_FACTOR) {
    return Math.min(detail + 1, DETAIL_TIERS.length - 1);
  }
  if (meanFrameTime <= TARGET_FRAME_TIME * DETAIL_RAISE_FACTOR) {
    return Math.max(detail - 1, 0);
  }
  return detail;
}

/** A name on the leaderboard and the score it was set with. */
export interface LeaderEntry {
  name: string;
  score: number;
}

/** How many scores the leaderboard keeps. */
export const LEADERBOARD_SIZE = 10;

/** How many characters a name carries, as the cabinets took. */
export const NAME_LENGTH = 3;

/**
 * The characters a name is spelled from, in the order the entry screen cycles
 * through them.
 *
 * Letters first, so the common case is a short walk from the opening `AAA`,
 * then digits, then the space that lets a one or two letter name be spelled
 * without padding it out. Nothing else: the grid holds one character per cell
 * and a name is read back at a glance from a table, so punctuation buys nothing,
 * and a character the stored table could hold but this alphabet could not spell
 * would be a name the player is unable to edit.
 */
export const NAME_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';

/** What the entry screen opens on, and what a stored row with no name is filed under. */
export const DEFAULT_NAME = 'AAA';

/**
 * A name as the table holds it: exactly NAME_LENGTH characters, every one of
 * them from NAME_ALPHABET.
 *
 * Both ends need it. The entry screen can only produce a name of this shape, so
 * the table is safe from that direction, but the stored copy is a JSON string
 * in a folder the player can edit, and a name of forty characters or one
 * carrying a newline would otherwise be drawn straight into the title screen's
 * table.
 */
export function normalizeName(name: string): string {
  let out = '';
  for (let i = 0; i < NAME_LENGTH; i++) {
    const ch = (name[i] || ' ').toUpperCase();
    out += NAME_ALPHABET.includes(ch) ? ch : ' ';
  }
  return out;
}

/**
 * Whether a score earns a place on the table.
 *
 * Making the table, rather than beating the best score - which is the stricter
 * reading of the same idea, and the one that cannot fill a table: a run named
 * only when it takes first place leaves the other nine rows with no name to put
 * on them. Every new best qualifies under this rule as well, so the stricter
 * case is covered by the looser one.
 *
 * A score of zero never qualifies, so a run that ended before it had earned
 * anything does not take a row from a run that did.
 */
export function scoreQualifies(entries: LeaderEntry[], score: number): boolean {
  if (score <= 0) return false;
  if (entries.length < LEADERBOARD_SIZE) return true;
  return score > entries[entries.length - 1].score;
}

/**
 * The table with one more entry on it, highest score first, trimmed back to
 * LEADERBOARD_SIZE.
 *
 * The new entry is appended before the sort rather than inserted, so a score
 * matching one already on the table ranks below it: `Array.prototype.sort` is
 * stable, and the run that set the figure first is the one that keeps the row.
 */
export function recordScore(entries: LeaderEntry[], entry: LeaderEntry): LeaderEntry[] {
  const next = [...entries, { name: normalizeName(entry.name), score: Math.floor(entry.score) }];
  next.sort((a, b) => b.score - a.score);
  return next.slice(0, LEADERBOARD_SIZE);
}

/**
 * A stored leaderboard read back into the shape the game draws from, dropping
 * whatever is not an entry.
 *
 * What comes out of storage is parsed JSON from a file the player owns, so it
 * is any value at all rather than a table: not an array, an array of numbers,
 * an entry whose score is a string or `NaN`. Each of those is dropped on its
 * own rather than condemning the rest, because one corrupt row is not a reason
 * to throw away nine good scores. A row with no name at all is the single case
 * repaired instead of dropped - the score is the part worth keeping - and it is
 * filed under DEFAULT_NAME.
 */
export function sanitizeLeaderboard(raw: unknown): LeaderEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LeaderEntry[] = [];
  for (const item of raw) {
    if (item === null || typeof item !== 'object') continue;
    const { name, score } = item as { name?: unknown; score?: unknown };
    if (typeof score !== 'number' || !Number.isFinite(score)) continue;
    // The whole number is what the table holds, so it is the figure the floor is
    // tested against. Testing the stored one instead lets a hand-edited 0.5
    // through as a row scoring zero, which is the row this rule exists to keep
    // off the table.
    const whole = Math.floor(score);
    if (whole <= 0) continue;
    out.push({
      name: typeof name === 'string' ? normalizeName(name) : DEFAULT_NAME,
      score: whole,
    });
  }
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, LEADERBOARD_SIZE);
}

/** Where the ship was at one moment of a recorded run, and when that was. */
export interface GhostSample {
  /** Game time the sample was taken at, in seconds from the start of the run. */
  t: number;
  x: number;
  y: number;
}

/**
 * Seconds of game time between two samples of the path a run is recording.
 *
 * The recording is of where the ship went rather than of which keys were held,
 * and that is the one deliberate departure from how this was asked for. A key
 * is held for some number of frames, and how far it carries the ship depends on
 * how long those frames were: replaying the keys on the next run, whose frames
 * fall differently, flies a different path - which is the one thing the ghost
 * exists not to do. Sampling the position instead reproduces the path the
 * player actually flew, at any frame rate, including a run recorded on a
 * machine that was dropping frames and replayed on one that is not.
 *
 * A tenth of a second is three frames at the target rate. The ship crosses the
 * tunnel in about a second and a half at its move speed, so a tenth of that
 * travel is well under a character cell once the interpolation between two
 * samples is counted, and the ghost reads as flying rather than as stepping.
 */
export const GHOST_SAMPLE_TIME = 0.1;

/**
 * The most samples one recording keeps: ten minutes of flying.
 *
 * The recording is held in memory for as long as the session lasts and nothing
 * trims it, so an unbounded one grows for as long as the player is good enough
 * to keep flying. Ten minutes is past where a run is still being raced - the
 * difficulty has stepped ten times by then - and the ghost simply ends there,
 * which it already does at the end of any shorter run.
 */
export const GHOST_MAX_SAMPLES = 6000;

/** Where a recorded path was at some moment, and the cursor it was read with. */
export interface GhostReading {
  x: number;
  y: number;
  /** The sample the reading starts from, to be handed back on the next read. */
  cursor: number;
}

/**
 * Where a recorded path was at game time `t`, interpolated between the samples
 * either side of it, or `null` once `t` is past the end of the recording.
 *
 * Running out is the point rather than an edge case: the recording ends where
 * the ghost's run ended, so a player still flying past that moment has
 * outlasted the run being raced, and the ghost disappearing is how the screen
 * says so.
 *
 * `cursor` is where the last read left off, and starting from it is what keeps
 * this off a scan of the whole recording every frame. It is only ever a hint:
 * it is clamped into the recording and then walked to the pair of samples `t`
 * actually falls between, backwards as readily as forwards, so a stale one
 * costs a walk rather than a wrong answer. A run starting over is handed back
 * 0, because the backward walk follows `t` when `t` returns to the start line.
 */
export function readGhost(samples: GhostSample[], t: number, cursor: number): GhostReading | null {
  if (samples.length === 0) return null;

  let i = Math.max(0, Math.min(Math.floor(cursor), samples.length - 1));
  // Walked both ways rather than only forward. A cursor sitting ahead of `t` -
  // left by a caller that restarted its clock without resetting the cursor, or
  // by one reading two times out of order - would otherwise never be corrected,
  // and the reading taken from it would interpolate the wrong pair of samples.
  while (i > 0 && samples[i].t > t) i--;
  while (i + 1 < samples.length && samples[i + 1].t <= t) i++;

  const here = samples[i];
  const next = samples[i + 1];
  if (next === undefined) {
    // The last sample. It holds for the instant it was taken at and no longer,
    // so a run that has flown past it sees nothing.
    return t > here.t ? null : { x: here.x, y: here.y, cursor: i };
  }

  const span = next.t - here.t;
  const k = span > 0 ? Math.max(0, Math.min(1, (t - here.t) / span)) : 0;
  return { x: here.x + (next.x - here.x) * k, y: here.y + (next.y - here.y) * k, cursor: i };
}
