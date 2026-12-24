import { describe, expect, it } from 'vitest';
import { branchOf, dropWord, leavesOf, mapErrors } from './enMindmap';

const B = [
  { id: 'size', words: ['big', 'small'] },
  { id: 'color', words: ['red', 'green'] },
  { id: 'new', words: ['new'] },
];

describe('branchOf', () => {
  it('tìm nhánh của từ', () => {
    expect(branchOf(B, 'small')).toBe('size');
    expect(branchOf(B, 'new')).toBe('new');
    expect(branchOf(B, 'blue')).toBeUndefined();
  });
});

describe('dropWord: thả thẻ vào nhánh', () => {
  it('đúng nhánh, ô nào trong nhánh cũng được', () => {
    expect(dropWord(B, [], 'small', 'size')).toBe('ok');
    expect(dropWord(B, ['big'], 'small', 'size')).toBe('ok');
  });
  it('sai nhánh', () => { expect(dropWord(B, [], 'red', 'size')).toBe('wrong'); });
  it('thả ra ngoài, hoặc thẻ đã nằm trên sơ đồ: không tính', () => {
    expect(dropWord(B, [], 'red', null)).toBe('miss');
    expect(dropWord(B, ['red'], 'red', 'color')).toBe('miss');
  });
});

describe('leavesOf', () => {
  it('từ trong nhánh xếp theo thứ tự bé đặt', () => {
    expect(leavesOf(B, ['green', 'big', 'red'], 'color')).toEqual(['green', 'red']);
    expect(leavesOf(B, ['green'], 'size')).toEqual([]);
  });
});

describe('mapErrors: kiểm dữ liệu sơ đồ', () => {
  it('sơ đồ đúng: mỗi từ đúng một nhánh, không nhánh rỗng', () => {
    expect(mapErrors(B, ['big', 'small', 'red', 'green', 'new'])).toEqual([]);
  });
  it('báo từ thiếu nhánh, từ ở hai nhánh, từ lạ, nhánh rỗng', () => {
    expect(mapErrors(B, ['big', 'small', 'red', 'green', 'new', 'old'])).toEqual(['"old" không nằm ở nhánh nào']);
    expect(mapErrors([...B, { id: 'x', words: ['big'] }], ['big', 'small', 'red', 'green', 'new'])).toEqual(['"big" nằm ở 2 nhánh']);
    expect(mapErrors(B, ['big', 'small', 'red', 'green'])).toEqual(['nhánh new có từ lạ "new"']);
    expect(mapErrors([...B, { id: 'y', words: [] }], ['big', 'small', 'red', 'green', 'new'])).toEqual(['nhánh y rỗng']);
  });
});
