import { describe, expect, it } from 'vitest';
import { gapOf, phonicsStars } from './phonics';

const SOUNDS = ['ck', 'qu'];

describe('gapOf: chỗ trống là âm đang học', () => {
  it('ck ở cuối hoặc giữa từ', () => {
    expect(gapOf('duck', SOUNDS)).toEqual({ pre: 'du', gap: 'ck', post: '' });
    expect(gapOf('rocket', SOUNDS)).toEqual({ pre: 'ro', gap: 'ck', post: 'et' });
  });
  it('qu ở đầu từ', () => {
    expect(gapOf('queen', SOUNDS)).toEqual({ pre: '', gap: 'qu', post: 'een' });
    expect(gapOf('quilt', SOUNDS)).toEqual({ pre: '', gap: 'qu', post: 'ilt' });
  });
  it('ghép lại đúng từ gốc', () => {
    for (const w of ['duck', 'rocket', 'queen', 'quilt']) {
      const g = gapOf(w, SOUNDS);
      expect(g.pre + g.gap + g.post).toBe(w);
    }
  });
  it('từ không có âm nào, có cả hai âm, hay một âm lặp lại: báo lỗi, không đoán', () => {
    expect(() => gapOf('cat', SOUNDS)).toThrow();
    expect(() => gapOf('quick', SOUNDS)).toThrow();
    expect(() => gapOf('quackqu', SOUNDS)).toThrow();
    expect(() => gapOf('', SOUNDS)).toThrow();
  });
});

describe('phonicsStars', () => {
  it('không sai = 3 sao, sai 1–2 lần = 2 sao, nhiều hơn = 1 sao', () => {
    expect([0, 1, 2, 3, 9].map(phonicsStars)).toEqual([3, 2, 2, 1, 1]);
  });
});
