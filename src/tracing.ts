// Stroke tracing engine (spec §4). Pure: no DOM, no React. Coordinates are in a 400 × 400 box.
export type Pt = [number, number];

// Default thresholds in board units (1 li = 40, see content/board.ts) — to be tuned while testing with children.
// WINDOW_PX: how far ahead along the stroke one finger move may advance progress (no jumping, no shortcuts).
export const CFG = { N: 64, R_START: 26, R_TRACK: 22, R_END: 28, WINDOW: 4, WINDOW_PX: 12, MIN_STEP: 2, DONE_RATIO: 0.9, STAR3: 8, STAR2: 14 };

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const length = (s: Pt[]) => s.slice(1).reduce((acc, p, k) => acc + dist(s[k], p), 0);
/**
 * A stroke whose ends meet: a closed loop (nét cong kín, long) — direction enforced by forward-only progress — or
 * a dot (chấm i, dấu nặng, very short) — a tap, no direction. A short hook whose two ends both touch the letter
 * (râu ư, ~1 li long, ends ~0,2 li apart) is neither: its direction is checked like any open stroke.
 */
const isClosed = (s: Pt[]) => {
  if (dist(s[0], s[s.length - 1]) >= CFG.R_END / 2) return false;
  const len = length(s);
  return len < CFG.R_END || len > 4 * CFG.R_END;
};

/** Resample a polyline into n points spaced evenly along its length. */
export function resample(poly: Pt[], n = CFG.N): Pt[] {
  const lens = [0];
  for (let k = 1; k < poly.length; k++) lens.push(lens[k - 1] + dist(poly[k - 1], poly[k]));
  const total = lens[lens.length - 1];
  const out: Pt[] = [];
  for (let j = 0, seg = 1; j < n; j++) {
    const at = (total * j) / (n - 1);
    while (seg < poly.length - 1 && lens[seg] < at) seg++;
    const t = (at - lens[seg - 1]) / (lens[seg] - lens[seg - 1] || 1);
    const [a, b] = [poly[seg - 1], poly[seg]];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

/** Tracks one letter, stroke by stroke. `strokes` are the resampled points of each stroke. */
export function createTracker(strokes: Pt[][]) {
  let stroke = 0, i = -1, last: Pt | null = null;
  let trail: Pt[] = [];
  const kept: { p: Pt; s: number }[] = []; // finger points of completed strokes, for scoring
  // Look-ahead in samples, so that short strokes (râu ư, chấm i) advance as fast as the finger moves.
  const ahead = strokes.map((s) => Math.max(CFG.WINDOW, Math.ceil(CFG.WINDOW_PX / (dist(s[0], s[1]) || 1))));

  return {
    get stroke() { return stroke; },
    get index() { return i; },
    get trail() { return trail; },
    get done() { return stroke >= strokes.length; },

    /** Finger down. Returns false if it is not near the start of the current stroke. */
    down(p: Pt): boolean {
      if (this.done) return false;
      const s = strokes[stroke], start = s[0], end = s[s.length - 1];
      // Short strokes (râu ư/ơ, mũ, chấm i): start and end are both within reach, so also require the
      // finger to be nearer the start — otherwise tracing backwards would be accepted.
      if (dist(p, start) > CFG.R_START || (!isClosed(s) && dist(p, end) < dist(p, start))) return false;
      i = 0; last = p; trail = [p];
      return true;
    },

    move(p: Pt) {
      if (i < 0 || !last || dist(p, last) < CFG.MIN_STEP) return;
      last = p; trail.push(p);
      const s = strokes[stroke];
      // Only look a few samples ahead: progress can only move forward, never jump or go back.
      for (let k = Math.min(i + ahead[stroke], s.length - 1); k > i; k--) {
        if (dist(p, s[k]) < CFG.R_TRACK) { i = k; break; }
      }
    },

    /** Finger up. 'next' = stroke finished, 'done' = letter finished, 'retry' = stroke must be redone. */
    up(p: Pt): 'next' | 'done' | 'retry' {
      const s = strokes[stroke];
      const end = s[s.length - 1];
      const ok = i >= CFG.DONE_RATIO * (s.length - 1) && dist(p, end) <= CFG.R_END && (isClosed(s) || dist(p, end) <= dist(p, s[0]));
      if (ok) { trail.forEach((q) => kept.push({ p: q, s: stroke })); stroke++; }
      i = -1; last = null; trail = [];
      return ok ? (this.done ? 'done' : 'next') : 'retry';
    },

    /** Mean distance from finger points to the nearest sample of their stroke. */
    deviation(): number {
      if (!kept.length) return Infinity;
      const sum = kept.reduce((acc, { p, s }) => acc + Math.min(...strokes[s].map((q) => dist(p, q))), 0);
      return sum / kept.length;
    },
  };
}

export const starsFor = (d: number) => (d < CFG.STAR3 ? 3 : d < CFG.STAR2 ? 2 : 1);

/**
 * Tracing demo ("tô mẫu"): the pen runs along each stroke in the content's stroke order, at a steady speed,
 * with a short pause between strokes. SPEED in board units per ms (1 li = 40 → about 3,5 li/s).
 */
export const DEMO = { SPEED: 0.14, PAUSE: 500, MIN_STROKE: 400 };

/** Where the demo pen is `ms` after it started: stroke number and how many samples of it are drawn. */
export function demoAt(strokes: Pt[][], ms: number): { stroke: number; index: number; done: boolean } {
  let t = Math.max(0, ms);
  for (let k = 0; k < strokes.length; k++) {
    const s = strokes[k];
    const draw = Math.max(length(s) / DEMO.SPEED, DEMO.MIN_STROKE);
    if (t < draw) return { stroke: k, index: Math.round((t / draw) * (s.length - 1)), done: false };
    t -= draw;
    if (t < DEMO.PAUSE) return { stroke: k, index: s.length - 1, done: false };
    t -= DEMO.PAUSE;
  }
  return { stroke: strokes.length, index: -1, done: true };
}
