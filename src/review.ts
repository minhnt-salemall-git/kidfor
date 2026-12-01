// Pure helpers for the review games.
export type Rng = () => number;

export function shuffle<T>(arr: T[], rng: Rng = Math.random): T[] {
  const a = [...arr];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(rng() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

/** Shuffle so that no item stays at its original position. */
export function derange<T>(arr: T[], rng: Rng = Math.random): T[] {
  if (arr.length < 2) return [...arr];
  for (;;) {
    const a = shuffle(arr, rng);
    if (a.every((x, k) => x !== arr[k])) return a;
  }
}

/** The 5 letters waiting for review: the first 5 first-completed after the last review, else null. */
export function pendingReview(progress: { letterId: string; completedAt: number }[], lastReviewAt: number) {
  const fresh = progress.filter((p) => p.completedAt > lastReviewAt).sort((a, b) => a.completedAt - b.completedAt);
  return fresh.length >= 5 ? fresh.slice(0, 5) : null;
}

/** Sort letter ids by their position in the lesson order. */
export const inLessonOrder = (ids: string[], indexOf: (id: string) => number) =>
  [...ids].sort((a, b) => indexOf(a) - indexOf(b));

const TONES = ['', '̀', '́', '̉', '̃', '̣']; // none, huyền, sắc, hỏi, ngã, nặng
/** Tone marks only go on vowels: a consonant with a tone ("b́") is not Vietnamese (chuẩn mục 8). */
const VOWELS = 'aăâeêioôơuưy';
const LOOKALIKE = ['bdpq', 'mn', 'uưv', 'oôơ', 'aăâ', 'eê', 'il', 'dđ', 'ce'];

/** Distractor letters for the spelling game: same letter with other tones, and look-alike letters. */
export function distractors(word: string, n = 3, rng: Rng = Math.random): string[] {
  const letters = Array.from(word.normalize('NFC'));
  const pool = new Set<string>();
  for (const ch of letters) {
    const base = ch.normalize('NFD').replace(/[̣̀́̉̃]/g, '').normalize('NFC');
    if (VOWELS.includes(base)) TONES.forEach((t) => pool.add((base + t).normalize('NFC')));
    LOOKALIKE.filter((g) => g.includes(base)).forEach((g) => Array.from(g).forEach((c) => pool.add(c)));
  }
  letters.forEach((ch) => pool.delete(ch));
  return shuffle([...pool], rng).slice(0, n);
}
