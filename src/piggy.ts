// Luật trò "Cho heo đất ăn". Thuần: không đụng tới giao diện, âm thanh.
import { coinById, type CoinId, type MoneyRound } from './content';

export type Fed = { result: 'done' | 'more' | 'wrong' | 'over'; have: number };

/** Thả một đồng: done = xong lượt, more = đúng nhưng chưa đủ, wrong = sai đồng, over = quá số xu (đồng bị trả lại). */
export function feed(round: MoneyRound, have: number, id: CoinId): Fed {
  const { cents } = coinById(id);
  if (round.kind === 'name') return id === round.coin ? { result: 'done', have: cents } : { result: 'wrong', have };
  const sum = have + cents;
  if (sum > round.cents) return { result: 'over', have };
  return { result: sum === round.cents ? 'done' : 'more', have: sum };
}

export const totalCents = (rounds: MoneyRound[]) => rounds.reduce((s, r) => s + (r.kind === 'name' ? coinById(r.coin).cents : r.cents), 0);

export const starsFor = (misses: number) => (misses <= 2 ? 3 : misses <= 6 ? 2 : 1);

/** 41 → "41¢", 176 → "$1.76". */
export const money = (cents: number) => (cents < 100 ? `${cents}¢` : `$${(cents / 100).toFixed(2)}`);

/** Xáo trộn (Fisher–Yates), trả mảng mới. */
export function shuffle<T>(list: readonly T[], rnd = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
