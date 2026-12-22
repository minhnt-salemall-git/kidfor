import { describe, expect, it } from 'vitest';
import { createTracker, DEMO, demoAt, resample, starsFor, type Pt } from './tracing';
import { derange, distractors, inLessonOrder, pendingReview } from './review';
import { lessonIndex, SAMPLES } from './content';

const C = SAMPLES.get('c')!;
const P = SAMPLES.get('p')!; // 3 base strokes (Vở luyện viết 1: hất, sổ, móc hai đầu)
const UH = SAMPLES.get('u-horn')!; // ư: 3 base strokes of u, then the horn (mark) last
const OH = SAMPLES.get('o-horn')!;

/** Feed a recorded stroke: down at the first point, move through the rest, up at the last. */
function trace(t: ReturnType<typeof createTracker>, pts: Pt[]) {
  if (!t.down(pts[0])) return 'missed';
  pts.slice(1).forEach((p) => t.move(p));
  return t.up(pts[pts.length - 1]);
}
const fine = (s: Pt[]) => resample(s, 200); // a finger produces many more points than the 64 samples

describe('tracing', () => {
  it('resamples to evenly spaced points', () => {
    const pts = resample([[0, 0], [100, 0], [100, 100]], 5);
    expect(pts).toEqual([[0, 0], [50, 0], [100, 0], [100, 50], [100, 100]]);
  });

  it('an exact trace finishes with 3 stars', () => {
    const t = createTracker(C);
    expect(trace(t, fine(C[0]))).toBe('done');
    expect(starsFor(t.deviation())).toBe(3);
  });

  it('tracing backwards does not start or progress', () => {
    const t = createTracker(C);
    expect(trace(t, fine([...C[0]].reverse()))).toBe('missed');
    expect(t.stroke).toBe(0);
  });

  it('a shaky trace still finishes, with fewer stars', () => {
    const t = createTracker(C);
    const w = (k: number) => (Math.floor(k / 8) % 2 ? 14 : -14); // wobble ~1/3 li left and right of the curve
    const shaky = fine(C[0]).map(([x, y], k): Pt => [x + w(k), y]);
    expect(trace(t, shaky)).toBe('done');
    expect(starsFor(t.deviation())).toBeLessThan(3);
  });

  it('cutting straight from start to end does not count', () => {
    const t = createTracker(C);
    expect(trace(t, resample([C[0][0], C[0][63]], 50))).toBe('retry');
  });

  it('multi-stroke letters must be traced in order', () => {
    const t = createTracker(P);
    expect(['missed', 'retry']).toContain(trace(t, fine(P[1]))); // second stroke first
    expect(t.stroke).toBe(0);
    P.slice(0, -1).forEach((s) => expect(trace(t, fine(s))).toBe('next'));
    expect(trace(t, fine(P[P.length - 1]))).toBe('done');
  });

  it('the horn of ư only opens after the base letter u', () => {
    const t = createTracker(UH);
    const horn = UH[UH.length - 1];
    expect(trace(t, fine(horn))).toBe('missed');
    UH.slice(0, -1).forEach((s) => expect(trace(t, fine(s))).toBe('next'));
    expect(trace(t, fine(horn))).toBe('done');
  });

  it('a closed loop (nét cong kín) may start and end at the same point', () => {
    const O = SAMPLES.get('o')!;
    const t = createTracker(O);
    expect(trace(t, fine(O[0]))).toBe('done');
  });

  it('a dot (chấm i, dấu nặng) is a tap: no direction to check', () => {
    const I = SAMPLES.get('i')!;
    const dot = I[I.length - 1];
    const t = createTracker([dot]);
    expect(trace(t, fine([...dot].reverse()))).toBe('done');
  });

  // Râu ư (Vở luyện viết 1 tr. 19): hai đầu râu đều sát thân chữ (cách nhau ~0,2 li) — vẫn phải giữ hướng.
  // Regression (chuẩn mục 7): nét râu ư/ơ viết từ trên xuống — tô ngược (từ dưới lên) không được tính.
  for (const [name, S] of [['ư', UH], ['ơ', OH]] as const) {
    it(`the horn of ${name} traced bottom-up is rejected`, () => {
      const t = createTracker(S);
      S.slice(0, -1).forEach((s) => expect(trace(t, fine(s))).toBe('next'));
      expect(trace(t, fine([...S[S.length - 1]].reverse()))).not.toBe('done');
      expect(t.stroke).toBe(S.length - 1);
    });
  }
});

describe('tracing demo', () => {
  const line: Pt[][] = [resample([[0, 0], [100, 0]], 11), resample([[0, 50], [0, 150]], 11)]; // 2 strokes, 100 units each
  const strokeMs = 100 / DEMO.SPEED;

  it('starts at the first point of stroke 1', () => {
    expect(demoAt(line, 0)).toEqual({ stroke: 0, index: 0, done: false });
  });

  it('draws strokes in the content order, one after another, with a pause between', () => {
    expect(demoAt(line, strokeMs / 2)).toEqual({ stroke: 0, index: 5, done: false });
    // During the pause stroke 1 stays complete.
    expect(demoAt(line, strokeMs + DEMO.PAUSE / 2)).toEqual({ stroke: 0, index: 10, done: false });
    expect(demoAt(line, strokeMs + DEMO.PAUSE + strokeMs / 2)).toEqual({ stroke: 1, index: 5, done: false });
  });

  it('is done after the last stroke and its pause', () => {
    expect(demoAt(line, 2 * (strokeMs + DEMO.PAUSE))).toEqual({ stroke: 2, index: -1, done: true });
    expect(demoAt(line, 1e9).done).toBe(true);
  });

  it('a dot (chấm i) still gets a visible moment', () => {
    const dot: Pt[][] = [resample([[0, 0], [1, 0]], 11)];
    expect(demoAt(dot, DEMO.MIN_STROKE / 2).done).toBe(false);
  });

  it('demos every lesson in stroke order, never skipping a stroke or running backwards', () => {
    const back: string[] = []; // gom lỗi, so một lần: gọi expect ở từng bước 20 ms làm test quá 5 s khi nhiều bài
    for (const [id, ss] of SAMPLES) {
      const seen: number[] = [];
      let prev = { stroke: 0, index: 0 };
      for (let t = 0; ; t += 20) {
        const at = demoAt(ss, t);
        if (at.done) break;
        if (seen[seen.length - 1] !== at.stroke) seen.push(at.stroke);
        else if (at.index < prev.index) back.push(`${id} stroke ${at.stroke}`);
        prev = at;
      }
      expect(seen, id).toEqual(ss.map((_, k) => k));
    }
    expect(back).toEqual([]);
  });
});

describe('review', () => {
  const p = (letterId: string, completedAt: number) => ({ letterId, completedAt });

  it('opens after 5 letters completed since the last review', () => {
    const ps = [p('a', 1), p('b', 2), p('c', 3), p('d', 4), p('e', 5), p('g', 6)];
    expect(pendingReview(ps.slice(0, 4), 0)).toBeNull();
    expect(pendingReview(ps, 0)!.map((x) => x.letterId)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(pendingReview(ps, 5)).toBeNull();
  });

  it('distractors are other tones or look-alikes, never letters of the word', () => {
    const ds = distractors('cá', 50);
    expect(ds).not.toContain('c');
    expect(ds).not.toContain('á');
    expect(ds).toEqual(expect.arrayContaining(['à', 'ả', 'ă', 'e']));
    ds.forEach((d) => expect(d).toBe(d.normalize('NFC')));
  });

  it('the review group follows lesson order, not completion order', () => {
    expect(inLessonOrder(['o', 'a', 'e', 'c', 'b'], lessonIndex)).toEqual(['a', 'b', 'c', 'e', 'o']);
  });

  it('distractors never put a tone on a consonant (no loose combining marks)', () => {
    for (const w of ['bò', 'cá', 'én', 'ếch', 'gà', 'quà', 'nho', 'hoa', 'sữa']) {
      distractors(w, 100).forEach((d) => expect(d.normalize('NFC'), `${w}: ${d}`).not.toMatch(/[̀-ͯ]/));
    }
  });

  it('derange moves every item', () => {
    const xs = [1, 2, 3, 4, 5];
    for (let k = 0; k < 20; k++) derange(xs).forEach((x, i) => expect(x).not.toBe(xs[i]));
  });
});
