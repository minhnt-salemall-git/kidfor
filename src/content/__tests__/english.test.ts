// Tab Tiếng Anh: đủ 7 từ Minh giao, giá trị tiền đúng, mọi câu có file ghi âm (docs/chuan-tieng-viet.md mục 9).
import { describe, expect, it } from 'vitest';
import { COINS, EN_LESSONS, MONEY_AUDIO, MONEY_ROUNDS, MONEY_WORDS, S } from '..';

const files = Object.keys(import.meta.glob('/public/audio/{en,help}/*.mp3', { query: '?url', eager: true }));
const metas = Object.values(import.meta.glob('/public/audio/{en,help}/meta.json', { import: 'default', eager: true })).flat() as
  { file: string; chu: string; nguon: string; nguoiDoc: string | null; trangThai: string }[];

describe('bài Money', () => {
  it('đủ 7 từ, mỗi từ dạy đúng một lượt, có phiên âm và nghĩa', () => {
    const want = ['dime', 'dollar', 'nickel', 'penny', 'piggy-bank', 'quarter', 'save'];
    expect(MONEY_ROUNDS.map((r) => r.word).sort()).toEqual(want);
    expect(Object.keys(MONEY_WORDS).sort()).toEqual(want);
    for (const w of Object.values(MONEY_WORDS)) {
      expect(w.ipa).toMatch(/^\/.+\/$/);
      expect(w.vi).toBe(w.vi.normalize('NFC'));
      expect(w.vi).not.toBe('');
    }
  });
  it('giá trị theo tiền Mỹ', () => {
    expect(Object.fromEntries(COINS.map((c) => [c.id, c.cents]))).toEqual({ penny: 1, nickel: 5, dime: 10, quarter: 25, dollar: 100 });
  });
  it('cỡ đồng xu đúng thứ tự thật: dime nhỏ nhất, quarter to nhất', () => {
    expect(COINS.filter((c) => c.mm).sort((a, b) => a.mm - b.mm).map((c) => c.id)).toEqual(['dime', 'penny', 'nickel', 'quarter']);
  });
  it('lời tiếng Việt chuẩn NFC', () => { for (const r of MONEY_ROUNDS) expect(r.vi).toBe(r.vi.normalize('NFC')); });
});

describe('ghi âm', () => {
  it('mọi câu tiếng Anh có file và metadata; không có file thừa', () => {
    for (const f of MONEY_AUDIO) {
      expect(files, f).toContain(`/public/audio/${f}.mp3`);
      const m = metas.find((x) => x.file === `${f}.mp3`);
      expect(m?.chu, f).toBeTruthy();
      expect(m!.nguon.trim()).not.toBe('');
    }
    expect(files.filter((f) => f.includes('/en/')).length).toBe(new Set(MONEY_AUDIO).size);
  });
  it('câu hướng dẫn của tab có file, khớp chữ', () => {
    expect(files).toContain(`/public/audio/${S.pickHelpEn.audio}.mp3`);
    expect(metas.find((m) => m.file === `${S.pickHelpEn.audio}.mp3`)?.chu).toBe(S.pickHelpEn.text);
  });
  it('bản dev hiện bài để người lớn nghe duyệt', () => {
    expect(EN_LESSONS.map((l) => l.id)).toEqual(['en-money']);
    expect(EN_LESSONS[0].audio).toEqual(expect.arrayContaining([S.pickHelpEn.audio, ...MONEY_AUDIO])); // thiếu câu nào thì tab hiện mà câu đó câm
    const left = EN_LESSONS[0].audio.filter((f) => metas.find((m) => m.file === `${f}.mp3`)?.trangThai !== 'da-duyet').length;
    if (left) console.warn(`[XÁC MINH] ${left} file của tab Tiếng Anh chưa duyệt: bản build đang ẩn tab Tiếng Anh`);
  });
});
