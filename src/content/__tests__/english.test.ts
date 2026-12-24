// Tab Tiếng Anh: đủ từ Minh giao, giá trị tiền đúng, mọi câu có file ghi âm (docs/chuan-tieng-viet.md mục 9).
import { describe, expect, it } from 'vitest';
import { ALL_EN_LESSONS, BOOK_SAY, BUTTERFLY_AUDIO, BUTTERFLY_MAP, BUTTERFLY_WORDS, CARLOS_BOOK, COINS, EN_LESSONS, HE_RUNS_BOOK, MINDMAP_SAY, MONEY_AUDIO, MONEY_ROUNDS, MONEY_WORDS, PHONICS_AUDIO, PHONICS_SOUNDS, PHONICS_WORDS, playableLessons, S, SPRING_BOOK } from '..';
import { gapOf } from '../../phonics';
import { MAP_LIMIT, mapErrors } from '../../enMindmap';
import { bookAudio, bookErrors, enAudio, tokens } from '../../enBook';
import { hasBookCover, hasBookPic } from '../../bookArt';

const files = Object.keys(import.meta.glob('/public/audio/{en,help}/*.mp3', { query: '?url', eager: true }));
const metas = Object.values(import.meta.glob('/public/audio/{en,help}/meta.json', { import: 'default', eager: true })).flat() as
  { file: string; chu: string; nguon: string; nguoiDoc: string | null; nguoiDuyet: string | null; ngayDuyet: string | null; trangThai: string }[];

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

describe('bài ck · qu (Oxford Phonics World 4, Unit 5)', () => {
  it('đúng 4 từ Minh giao: duck, rocket có ck; queen, quilt có qu', () => {
    expect(PHONICS_SOUNDS).toEqual(['ck', 'qu']);
    expect(Object.fromEntries(PHONICS_WORDS.map((w) => [w.id, w.sound]))).toEqual({ duck: 'ck', rocket: 'ck', queen: 'qu', quilt: 'qu' });
  });
  it('phiên âm và nghĩa tiếng Anh lấy nguyên văn từ danh sách', () => {
    expect(Object.fromEntries(PHONICS_WORDS.map((w) => [w.id, [w.ipa, w.def]]))).toEqual({
      duck: ['/dʌk/', 'a bird that can swim in water and has a wide, flat beak.'],
      rocket: ['/ˈrɒk.ɪt/', 'a vehicle that travels into space. It moves very fast.'],
      queen: ['/kwiːn/', 'a woman who rules a kingdom or is married to a king.'],
      quilt: ['/kwɪlt/', 'a warm blanket made by sewing pieces of fabric together.'],
    });
  });
  it('mỗi từ có đúng một chỗ trống, và đó là âm đã khai', () => {
    for (const w of PHONICS_WORDS) expect(gapOf(w.id, PHONICS_SOUNDS).gap, w.id).toBe(w.sound);
  });
  it('nghĩa tiếng Việt chuẩn NFC, không rỗng', () => {
    for (const w of PHONICS_WORDS) {
      expect(w.vi).toBe(w.vi.normalize('NFC'));
      expect(w.vi.trim()).not.toBe('');
    }
  });
});

describe('bài Hello, Butterfly (sơ đồ tư duy)', () => {
  it('đúng 7 từ, nghĩa tiếng Anh nguyên văn từ danh sách Minh giao', () => {
    expect(Object.fromEntries(BUTTERFLY_WORDS.map((w) => [w.id, w.def]))).toEqual({
      big: 'large in size.',
      small: 'little in size.',
      red: 'a color like an apple or a strawberry.',
      green: 'a color like grass or leaves.',
      spotted: 'having small, round marks or dots.',
      striped: 'having long lines of different colors.',
      new: 'recently made, bought, or used for the first time.',
    });
  });
  it('chỉ có phiên âm danh sách đưa, không tự thêm', () => {
    expect(Object.fromEntries(BUTTERFLY_WORDS.filter((w) => w.ipa).map((w) => [w.id, w.ipa]))).toEqual({ spotted: '/ˈspɒtɪd/', striped: '/straɪpt/' });
  });
  it('sơ đồ: mỗi từ đúng một nhánh, nhãn nhánh và nghĩa tiếng Việt chuẩn NFC', () => {
    expect(mapErrors(BUTTERFLY_MAP.branches, BUTTERFLY_WORDS.map((w) => w.id))).toEqual([]);
    expect(BUTTERFLY_MAP.branches.length).toBeLessThanOrEqual(MAP_LIMIT.branches); // vừa chỗ trên sơ đồ
    for (const b of BUTTERFLY_MAP.branches) expect(b.words.length, b.id).toBeLessThanOrEqual(MAP_LIMIT.leaves);
    expect(BUTTERFLY_MAP.center.text).toBe('Hello, Butterfly!');
    // Chốt giá trị Minh đã duyệt 2026-12-24: sửa nhầm chữ tiếng Việt là test báo.
    expect(Object.fromEntries(BUTTERFLY_WORDS.map((w) => [w.id, w.vi]))).toEqual({
      big: 'to, lớn', small: 'nhỏ', red: 'màu đỏ', green: 'màu xanh lá', spotted: 'có chấm', striped: 'có sọc', new: 'mới',
    });
    expect(BUTTERFLY_MAP.branches.map((b) => b.vi)).toEqual(['To, nhỏ', 'Màu sắc', 'Chấm, sọc', 'Mới']);
    for (const s of [...BUTTERFLY_MAP.branches.map((b) => b.vi), ...BUTTERFLY_WORDS.map((w) => w.vi)]) {
      expect(s).toBe(s.normalize('NFC'));
      expect(s.trim()).not.toBe('');
    }
  });
});

describe('sách Raz-Kids Level A', () => {
  const BOOKS = [CARLOS_BOOK, SPRING_BOOK, HE_RUNS_BOOK];
  it('dữ liệu sách hợp lệ: từ chính có trong câu, không trùng, vừa sơ đồ', () => {
    for (const b of BOOKS) expect(bookErrors(b), b.id).toEqual([]);
  });
  it('mỗi trang có hình, mỗi cuốn có bìa (hình tự vẽ ở bookArt.tsx)', () => {
    for (const b of BOOKS) {
      expect(hasBookCover(b.id), b.id).toBe(true);
      for (const p of b.pages) expect(hasBookPic(p.key), p.key).toBe(true);
    }
  });
  it('tên sách và câu từng trang chép nguyên văn từ sách (docs/Razkids Level A-K2)', () => {
    expect(CARLOS_BOOK.title).toBe('Carlos Goes to School');
    expect(CARLOS_BOOK.pages.map((p) => p.text)).toEqual(['backpack', 'pencils', 'ruler', 'eraser', 'crayons', 'sweater', 'sister', 'lunch', 'hug', 'ride'].map((w) => `I get my ${w}.`));
    expect(SPRING_BOOK.title).toBe('Spring Weather');
    expect(SPRING_BOOK.pages.map((p) => p.text)).toEqual([
      'The fog comes.', 'The clouds come.', 'The storm comes.', 'The rain comes.', 'The wind comes.', 'The sun comes.', 'The flowers come.', 'The spring comes.',
    ]);
    expect(HE_RUNS_BOOK.title).toBe('He Runs');
    expect(HE_RUNS_BOOK.pages.map((p) => p.text)).toEqual([
      ...['bus', 'train', 'boat', 'plane', 'school', 'store', 'pool'].map((w) => `He runs to the ${w}.`), 'He runs home.',
    ]);
  });
  it('nghĩa tiếng Việt Claude viết (chờ Minh duyệt): đổi chữ nào là test báo', () => {
    expect(Object.fromEntries(CARLOS_BOOK.pages.map((p) => [p.key, p.vi]))).toEqual({
      backpack: 'ba lô', pencils: 'bút chì', ruler: 'thước kẻ', eraser: 'cục tẩy', crayons: 'bút sáp màu',
      sweater: 'áo len', sister: 'em gái', lunch: 'bữa trưa', hug: 'cái ôm', ride: 'chuyến xe',
    });
    expect(Object.fromEntries(SPRING_BOOK.pages.map((p) => [p.key, p.vi]))).toEqual({
      fog: 'sương mù', clouds: 'mây', storm: 'cơn bão', rain: 'mưa', wind: 'gió', sun: 'mặt trời', flowers: 'hoa', spring: 'mùa xuân',
    });
    expect(Object.fromEntries(HE_RUNS_BOOK.pages.map((p) => [p.key, p.vi]))).toEqual({
      bus: 'xe buýt', train: 'tàu hoả', boat: 'thuyền', plane: 'máy bay', school: 'trường học', store: 'cửa hàng', pool: 'bể bơi', home: 'nhà',
    });
  });
  it('mỗi cuốn một toa, đứng theo thứ tự giáo án, trước Hello, Butterfly (cuốn thứ 4)', () => {
    const ids = ALL_EN_LESSONS.map((l) => l.id);
    expect(ids.indexOf('en-book-carlos')).toBeLessThan(ids.indexOf('en-book-spring'));
    expect(ids.indexOf('en-book-spring')).toBeLessThan(ids.indexOf('en-book-he-runs'));
    expect(ids.indexOf('en-book-he-runs')).toBeLessThan(ids.indexOf('en-butterfly'));
    for (const b of BOOKS) {
      const l = ALL_EN_LESSONS.find((x) => x.book === b)!;
      expect([l.game, l.title]).toEqual(['book', b.title]);
      expect(l.audio).toEqual(expect.arrayContaining([S.pickHelpEn.audio, BOOK_SAY.read.audio, MINDMAP_SAY.ask.audio, MINDMAP_SAY.end.audio, ...bookAudio(b)]));
    }
  });
  it('tên sách, câu, từng từ đều có metadata khớp chữ', () => {
    for (const b of BOOKS) {
      expect(metas.find((m) => m.file === `${enAudio(b.title)}.mp3`)?.chu).toBe(b.title);
      for (const p of b.pages) {
        expect(metas.find((m) => m.file === `${enAudio(p.text)}.mp3`)?.chu, p.text).toBe(p.text);
        for (const t of tokens(p.text, p.key)) {
          if (t.audio) expect(metas.find((m) => m.file === `${t.audio}.mp3`)?.chu.toLowerCase(), t.audio).toBe(t.text.toLowerCase());
        }
      }
    }
    expect(metas.find((m) => m.file === `${BOOK_SAY.read.audio}.mp3`)?.chu).toBe(BOOK_SAY.read.text);
  });
});

describe('ghi âm', () => {
  const all = [...MONEY_AUDIO, ...PHONICS_AUDIO, ...BUTTERFLY_AUDIO, BOOK_SAY.read.audio, ...bookAudio(CARLOS_BOOK), ...bookAudio(SPRING_BOOK), ...bookAudio(HE_RUNS_BOOK)];
  it('mọi câu tiếng Anh có file và metadata; không có file thừa', () => {
    for (const f of all) {
      expect(files, f).toContain(`/public/audio/${f}.mp3`);
      const m = metas.find((x) => x.file === `${f}.mp3`);
      expect(m?.chu, f).toBeTruthy();
      expect(m!.nguon.trim()).not.toBe('');
    }
    expect(files.filter((f) => f.includes('/en/')).length).toBe(new Set(all).size);
  });
  it('mỗi từ và câu nghĩa của bài ck · qu có metadata khớp chữ', () => {
    for (const w of PHONICS_WORDS) {
      expect(metas.find((m) => m.file === `en/${w.id}.mp3`)?.chu).toBe(w.id);
      expect(metas.find((m) => m.file === `en/${w.id}-def.mp3`)?.chu).toBe(w.def);
    }
  });
  it('mỗi từ, câu nghĩa và chủ đề của bài Butterfly có metadata khớp chữ', () => {
    for (const w of BUTTERFLY_WORDS) {
      expect(metas.find((m) => m.file === `en/${w.id}.mp3`)?.chu).toBe(w.id);
      expect(metas.find((m) => m.file === `en/${w.id}-def.mp3`)?.chu).toBe(w.def);
    }
    expect(metas.find((m) => m.file === `${BUTTERFLY_MAP.center.audio}.mp3`)?.chu).toBe(BUTTERFLY_MAP.center.text);
    for (const line of [MINDMAP_SAY.ask, MINDMAP_SAY.end]) expect(metas.find((m) => m.file === `${line.audio}.mp3`)?.chu, line.audio).toBe(line.text); // chữ trên màn khớp lời đọc
  });
  it('câu hướng dẫn của tab có file, khớp chữ', () => {
    expect(files).toContain(`/public/audio/${S.pickHelpEn.audio}.mp3`);
    expect(metas.find((m) => m.file === `${S.pickHelpEn.audio}.mp3`)?.chu).toBe(S.pickHelpEn.text);
  });
  it('bản build ẩn bài còn file chưa duyệt, giữ bài đã duyệt đủ (luật duyệt giống audio.ts)', () => {
    const approved = new Set(metas.filter((m) => m.trangThai === 'da-duyet' && m.nguoiDoc && m.nguoiDuyet && m.ngayDuyet).map((m) => m.file.replace(/\.mp3$/, '')));
    const shown = playableLessons(ALL_EN_LESSONS, (f) => approved.has(f)).map((l) => l.id);
    for (const l of ALL_EN_LESSONS) expect(shown.includes(l.id), l.id).toBe(l.audio.every((f) => approved.has(f)));
    expect(playableLessons(ALL_EN_LESSONS, (f) => f !== 'en/duck').map((l) => l.id)).toEqual(['en-money', 'en-book-carlos', 'en-book-spring', 'en-book-he-runs', 'en-butterfly']); // một file chưa duyệt là đủ ẩn bài
    expect(playableLessons(ALL_EN_LESSONS, (f) => f !== 'en/fog').map((l) => l.id)).toEqual(['en-money', 'en-ck-qu', 'en-book-carlos', 'en-book-he-runs', 'en-butterfly']);
    // "the" dùng chung hai cuốn: thiếu một file là ẩn cả hai
    expect(playableLessons(ALL_EN_LESSONS, (f) => f !== 'en/the').map((l) => l.id)).toEqual(['en-money', 'en-ck-qu', 'en-book-carlos', 'en-butterfly']);
  });
  it('bản dev hiện mọi bài để người lớn nghe duyệt', () => {
    expect(EN_LESSONS.map((l) => [l.id, l.game])).toEqual([['en-money', 'money'], ['en-ck-qu', 'phonics'], ['en-book-carlos', 'book'], ['en-book-spring', 'book'], ['en-book-he-runs', 'book'], ['en-butterfly', 'mindmap']]);
    expect(EN_LESSONS[5].audio).toEqual(expect.arrayContaining([S.pickHelpEn.audio, ...BUTTERFLY_AUDIO]));
    // Thiếu câu nào trong danh sách thì bản build hiện bài mà câu đó câm.
    expect(EN_LESSONS[0].audio).toEqual(expect.arrayContaining([S.pickHelpEn.audio, ...MONEY_AUDIO]));
    expect(EN_LESSONS[1].audio).toEqual(expect.arrayContaining([S.pickHelpEn.audio, ...PHONICS_AUDIO]));
    for (const l of EN_LESSONS) {
      const left = l.audio.filter((f) => metas.find((m) => m.file === `${f}.mp3`)?.trangThai !== 'da-duyet').length;
      if (left) console.warn(`[XÁC MINH] ${left} file của bài tiếng Anh "${l.title}" chưa duyệt: bản build đang ẩn bài này`);
    }
  });
});
