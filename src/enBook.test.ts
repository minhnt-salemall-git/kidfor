import { describe, expect, it } from 'vitest';
import { BOOK_LIMIT, bookAudio, bookErrors, FRAMES, slug, spokes, tokens } from './enBook';
import type { EnBook } from './content';

const book = (pages: [string, string, string?][], title = 'Spring Weather'): EnBook =>
  ({ id: 't', title, pages: pages.map(([key, text, vi = 'mưa']) => ({ key, text, vi })) });
const FOUR = book([['fog', 'The fog comes.'], ['rain', 'The rain comes.'], ['sun', 'The sun comes.'], ['wind', 'The wind comes.']]);

describe('slug: tên file ghi âm từ chữ', () => {
  it('chữ thường, nối bằng gạch, bỏ dấu câu', () => {
    expect(slug('I get my backpack.')).toBe('i-get-my-backpack');
    expect(slug('Carlos Goes to School')).toBe('carlos-goes-to-school');
    expect(slug("Let's read!")).toBe('lets-read');
    expect(slug('chile pepper')).toBe('chile-pepper');
    expect(slug('Hello, butterfly!')).toBe('hello-butterfly');
  });
});

describe('tokens: tách câu thành từ để bé chạm nghe', () => {
  it('mỗi từ một file, dấu câu không có tiếng; từ chính của trang được đánh dấu', () => {
    expect(tokens('I get my backpack.', 'backpack')).toEqual([
      { text: 'I', audio: 'en/i' }, { text: 'get', audio: 'en/get' }, { text: 'my', audio: 'en/my' },
      { text: 'backpack', audio: 'en/backpack', key: true }, { text: '.' },
    ]);
  });
  it('từ chính nhiều chữ là một khối', () => {
    expect(tokens('This is a chile pepper.', 'chile pepper').map((t) => [t.text, t.key ?? false])).toEqual([
      ['This', false], ['is', false], ['a', false], ['chile pepper', true], ['.', false],
    ]);
  });
  it('dấu phẩy giữa câu; từ chính khớp không phân biệt hoa thường', () => {
    expect(tokens('Hello, big butterfly.', 'big').map((t) => t.text)).toEqual(['Hello', ',', 'big', 'butterfly', '.']);
    expect(tokens('The spring comes.', 'spring').find((t) => t.key)).toEqual({ text: 'spring', audio: 'en/spring', key: true });
    expect(tokens('Spring comes.', 'spring')[0]).toEqual({ text: 'Spring', audio: 'en/spring', key: true });
  });
  it('không lấy nhầm từ chính nằm trong từ khác', () => {
    expect(tokens('The sunflowers come.', 'sun').some((t) => t.key)).toBe(false);
  });
});

describe('bookAudio: mọi file một cuốn sách cần', () => {
  it('tên sách, câu từng trang, từng từ trong câu; không lặp', () => {
    expect(bookAudio(book([['fog', 'The fog comes.'], ['clouds', 'The clouds come.']]))).toEqual([
      'en/spring-weather', 'en/the-fog-comes', 'en/the', 'en/fog', 'en/comes', 'en/the-clouds-come', 'en/clouds', 'en/come',
    ]);
  });
});

describe('bookErrors: kiểm dữ liệu sách', () => {
  it('sách đúng thì không có lỗi', () => { expect(bookErrors(FOUR)).toEqual([]); });
  it('từ chính phải có trong câu, không trùng trang khác', () => {
    const b = book([['fog', 'The fog comes.'], ['rain', 'The storm comes.'], ['sun', 'The sun comes.'], ['fog', 'The fog comes.']]);
    expect(bookErrors(b)).toEqual(['trang 2: câu không có từ "rain"', 'trang 4: từ "fog" trùng trang khác']);
  });
  it('số trang vừa sơ đồ', () => {
    expect(bookErrors(book(FOUR.pages.slice(0, 3).map((p) => [p.key, p.text])))).toEqual([`cần ${BOOK_LIMIT.min}–${BOOK_LIMIT.max} trang, có 3`]);
  });
  it('chữ sạch: không thừa dấu cách, NFC; nghĩa tiếng Việt không rỗng', () => {
    const b = book([['fog', 'The  fog comes.'], ['rain', 'The rain comes.', ' '], ['sun', 'The sun comes.', 'mê'], ['wind', 'The wind comes.']]);
    expect(bookErrors(b)).toEqual(['trang 1: câu thừa dấu cách', 'trang 2: thiếu nghĩa tiếng Việt', 'trang 3: nghĩa tiếng Việt chưa NFC']);
  });
  it('chữ ngoài a–z thì tên file sai', () => {
    expect(bookErrors(book([['fog', 'The fog comes.'], ['rain', 'The rain comes.'], ['sun', 'The sun comes.'], ['café', 'The café comes.']])))
      .toContain('trang 4: tên file ghi âm sai "en/caf"');
    expect(bookErrors(book(FOUR.pages.map((p) => [p.key, p.text]), 'Mùa xuân'))).toEqual(['tên sách có chữ ngoài a–z']);
  });
});

describe('spokes: chỗ các nhánh quanh tên sách', () => {
  const overlap = (a: [number, number], b: [number, number], [w, h]: [number, number], [w2, h2] = [w, h]) =>
    Math.abs(a[0] - b[0]) < (w + w2) / 2 && Math.abs(a[1] - b[1]) < (h + h2) / 2;
  for (const [name, f] of Object.entries(FRAMES)) {
    for (let n = BOOK_LIMIT.min; n <= BOOK_LIMIT.max; n++) {
      it(`${name}, ${n} nhánh: ô không chồng nhau, không chạm tên sách, nằm trong khung`, () => {
        const ps = spokes(n, f);
        expect(ps).toHaveLength(n);
        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) expect(overlap(ps[i], ps[j], f.slot), `${i}-${j}`).toBe(false);
          expect(overlap(ps[i], [f.w / 2, f.h / 2], f.slot, f.hub), `${i}-giữa`).toBe(false);
          const [x, y] = ps[i];
          expect(x - f.slot[0] / 2).toBeGreaterThanOrEqual(0);
          expect(x + f.slot[0] / 2).toBeLessThanOrEqual(f.w);
          expect(y - f.slot[1] / 2).toBeGreaterThanOrEqual(0);
          expect(y + f.slot[1] / 2).toBeLessThanOrEqual(f.h);
        }
      });
    }
  }
  it('trang 1 ở đỉnh, các trang sau đi theo chiều kim đồng hồ', () => {
    const f = FRAMES.land, ps = spokes(8, f);
    expect(ps[0][0]).toBeCloseTo(f.w / 2);
    expect(ps[0][1]).toBeLessThan(f.h / 2);
    expect(ps[1][0]).toBeGreaterThan(f.w / 2); // sang phải
    expect(ps[4][1]).toBeGreaterThan(f.h / 2); // nửa vòng: ở dưới
  });
});
