// Luật trò "Cho heo đất ăn" (tab Tiếng Anh): thả đúng đồng được gọi tên, hoặc để dành vừa đủ số xu.
import { describe, expect, it } from 'vitest';
import { COINS, MONEY_ROUNDS, type MoneyRound } from './content';
import { feed, shuffle, starsFor, totalCents } from './piggy';

describe('thả một đồng', () => {
  const name = { kind: 'name', coin: 'dime' } as MoneyRound, save = { kind: 'save', cents: 25 } as MoneyRound;
  it('gọi tên: chỉ đúng đồng đó mới xong', () => {
    expect(feed(name, 0, 'dime')).toEqual({ result: 'done', have: 10 });
    expect(feed(name, 0, 'nickel')).toEqual({ result: 'wrong', have: 0 });
  });
  it('để dành: cộng dồn tới vừa đủ', () => {
    expect(feed(save, 0, 'dime')).toEqual({ result: 'more', have: 10 });
    expect(feed(save, 10, 'dime')).toEqual({ result: 'more', have: 20 });
    expect(feed(save, 20, 'nickel')).toEqual({ result: 'done', have: 25 });
    expect(feed(save, 0, 'quarter')).toEqual({ result: 'done', have: 25 });
  });
  it('để dành: đồng làm quá số xu bị trả lại, số đang có giữ nguyên', () => {
    expect(feed(save, 20, 'dime')).toEqual({ result: 'over', have: 20 });
    expect(feed(save, 0, 'dollar')).toEqual({ result: 'over', have: 0 });
  });
});

describe('cả ván', () => {
  it('tổng tiền để dành được là $1.76', () => expect(totalCents(MONEY_ROUNDS)).toBe(176));
  it('sao theo số lần sai, luôn có ít nhất 1 sao', () => expect([0, 2, 3, 6, 7, 40].map(starsFor)).toEqual([3, 3, 2, 2, 1, 1]));
  it('xáo khay: đủ mọi đồng, không đổi danh sách gốc', () => {
    const before = [...COINS];
    expect(shuffle(COINS, () => 0).map((c) => c.id).sort()).toEqual(before.map((c) => c.id).sort());
    expect(COINS).toEqual(before);
  });
});
