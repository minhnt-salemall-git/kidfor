// content:check — kiểm tra gói nội dung theo docs/chuan-tieng-viet.md.
import { describe, expect, it } from 'vitest';
import { BOARD_STROKES, ENCOURAGE, LESSON_ORDER, LETTERS, PRAISE, S } from '..';
import { BOARD } from '../board';
import { DRAFT } from '../strokes';
import lessons from '../lessons.json';

const isNfc = (s: string) => s === s.normalize('NFC');

/** Nhóm chiều cao chữ thường (mục 3), tính trên các nét chữ gốc. */
const HEIGHT: Record<string, number> = {};
for (const c of 'aăâceêimnoôơuưvx') HEIGHT[c] = 2;
for (const c of 'rs') HEIGHT[c] = 2.5;
HEIGHT.t = 3;
for (const c of 'dđpq') HEIGHT[c] = 4;
for (const c of 'bhklgy') HEIGHT[c] = 5;
const BELOW = new Set(['p', 'q', 'g', 'y']); // phần dưới hạ xuống dưới đường kẻ 1

describe('chữ và nét (mục 2–4)', () => {
  it('có đủ 29 chữ thường, không trùng, NFC', () => {
    expect(LETTERS).toHaveLength(29);
    expect(new Set(LETTERS.map((l) => l.char)).size).toBe(29);
    for (const l of LETTERS) {
      expect(isNfc(l.char) && isNfc(l.upper) && isNfc(l.sound) && isNfc(l.word.text)).toBe(true);
      expect(l.char).toBe(l.char.toLowerCase()); // bé tô chữ viết thường
      expect(l.upper).toBe(l.char.toUpperCase());
    }
  });

  for (const l of LETTERS) {
    describe(l.char, () => {
      const baseStrokes = l.strokes.filter((s) => s.kind === 'base');

      it('chiều cao chữ gốc khớp nhóm ô li (±0,15 li)', () => {
        const ys = baseStrokes.flatMap((s) => s.points.map((p) => p[1]));
        const [lo, hi] = [Math.min(...ys), Math.max(...ys)];
        expect(hi - lo).toBeCloseTo(HEIGHT[l.char], 0);
        expect(Math.abs(hi - lo - HEIGHT[l.char])).toBeLessThanOrEqual(0.15);
        if (BELOW.has(l.char)) expect(lo).toBeLessThan(-0.5);
        else expect(Math.abs(lo)).toBeLessThanOrEqual(0.15); // ngồi trên đường kẻ 1
      });

      it('thứ tự nét: base → mark → tone', () => {
        const rank = { base: 0, mark: 1, tone: 2 };
        const ranks = l.strokes.map((s) => rank[s.kind]);
        expect(ranks).toEqual([...ranks].sort());
        expect(ranks[0]).toBe(0);
      });

      it('mỗi nét đều ghi nguồn', () => {
        l.strokes.forEach((s) => expect(s.source.trim()).not.toBe(''));
      });

      it('nằm trong bảng tô', () => {
        BOARD_STROKES.get(l.id)!.flat().forEach(([x, y]) => expect(x >= 0 && x <= BOARD && y >= 0 && y <= BOARD).toBe(true));
      });
    });
  }

  // Lỗi đã biết (mục 7): nét râu (móc) ư/ơ viết từ trên xuống, sau khi xong chữ gốc.
  for (const id of ['u-horn', 'o-horn']) {
    it(`hồi quy: râu ${id} là nét mark cuối, đi từ trên xuống`, () => {
      const l = LETTERS.find((x) => x.id === id)!;
      const horn = l.strokes[l.strokes.length - 1];
      expect(horn.kind).toBe('mark');
      const [first, last] = [horn.points[0], horn.points[horn.points.length - 1]];
      expect(first[1]).toBeGreaterThan(last[1]); // y hướng lên: điểm đặt bút cao hơn điểm dừng
      for (let k = 1; k < horn.points.length; k++) expect(horn.points[k][1]).toBeLessThanOrEqual(horn.points[k - 1][1]);
    });
  }

  it('dấu phụ nằm trên/cạnh chữ gốc, không lạc ra xa', () => {
    for (const l of LETTERS) {
      const b = l.strokes.filter((s) => s.kind === 'base').flatMap((s) => s.points);
      const [x0, x1] = [Math.min(...b.map((p) => p[0])), Math.max(...b.map((p) => p[0]))];
      const top = Math.max(...b.map((p) => p[1]));
      for (const s of l.strokes.filter((s) => s.kind !== 'base')) {
        for (const [x, y] of s.points) {
          expect(x, l.char).toBeGreaterThanOrEqual(x0 - 0.5);
          expect(x, l.char).toBeLessThanOrEqual(x1 + 0.5);
          expect(y, l.char).toBeGreaterThanOrEqual(1.5); // dấu phụ ở nửa trên chữ trở lên
          expect(y, l.char).toBeLessThanOrEqual(Math.max(top, 2) + 1.2);
        }
      }
    }
  });

  // Lỗi đã biết (mục 7, dòng 2): nét lấy từ chữ in hoa C. Chữ c viết thường chỉ cao 2 li, một nét cong.
  it('hồi quy: c là chữ viết thường (2 li, 1 nét), không phải chữ in hoa', () => {
    const c = LETTERS.find((l) => l.id === 'c')!;
    expect(c.strokes).toHaveLength(1);
    const ys = c.strokes[0].points.map((p) => p[1]);
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThanOrEqual(2.15);
  });

  // Chốt phát hành: `npm run release:check` (vitest --mode release) THẤT BẠI khi còn dữ liệu chưa xác minh.
  it('chốt phát hành: không còn nét nháp hay cách đọc chưa xác minh', () => {
    const drafts = LETTERS.filter((l) => l.strokes.some((s) => s.source === DRAFT)).map((l) => l.char);
    const sounds = LETTERS.filter((l) => !l.soundVerified).map((l) => l.char);
    const msg = `[XÁC MINH] nét nháp: ${drafts.join(' ') || '—'}; cách đọc chưa xác minh: ${sounds.join(' ') || '—'}`;
    if (import.meta.env.MODE === 'release') expect([...drafts, ...sounds], msg).toEqual([]);
    else if (drafts.length || sounds.length) console.warn(msg);
  });
});

describe('phát âm (mục 5)', () => {
  it('đọc theo âm như sách, không đọc tên chữ cái', () => {
    const NAMES = ['bê', 'xê', 'dê', 'đê', 'giê', 'hát', 'ca', 'e-lờ', 'em-mờ', 'en-nờ', 'pê', 'quy', 'e-rờ', 'ét-xì', 'tê', 'vê', 'ích-xì'];
    const sound = (id: string) => LETTERS.find((l) => l.id === id)!.sound;
    expect(sound('b')).toBe('bờ');
    expect(sound('c')).toBe('cờ');
    for (const l of LETTERS) if (l.id !== 'k') expect(NAMES).not.toContain(l.sound);
  });

  it('không có TTS trong mã nguồn', () => {
    const files = import.meta.glob(['/src/**/*.{ts,tsx}', '!/src/**/__tests__/**'], { query: '?raw', import: 'default', eager: true });
    expect(Object.keys(files).length).toBeGreaterThan(5);
    for (const [path, code] of Object.entries(files)) {
      expect(code as string, path).not.toMatch(/speechSynthesis|SpeechSynthesis/);
    }
  });

  it('mọi lời nói với bé đều có file ghi âm', () => {
    const lines = [...PRAISE, ...ENCOURAGE, ...Object.values(S).filter((v) => typeof v === 'object')];
    for (const x of lines as { text: string; audio: string }[]) {
      expect(isNfc(x.text)).toBe(true);
      expect(x.audio).toMatch(/^[a-z]+\/[a-z0-9-]+$/);
    }
  });
});

describe('file ghi âm chữ cái (mục 5)', () => {
  const files = Object.keys(import.meta.glob('/public/audio/letters/*.mp3', { query: '?url', eager: true }));
  const meta = import.meta.glob('/public/audio/letters/meta.json', { import: 'default', eager: true })['/public/audio/letters/meta.json'] as
    { id: string; cachDoc: string; nguoiDoc: string | null; nguoiDuyet: string | null; ngayDuyet: string | null; trangThai: string }[];

  it('mỗi chữ có file ghi âm và metadata khớp cách đọc', () => {
    for (const l of LETTERS) {
      expect(files, l.char).toContain(`/public/audio/letters/${l.id}.mp3`);
      const m = meta.find((x) => x.id === l.id);
      expect(m?.cachDoc, l.char).toBe(l.sound);
    }
  });

  it('meta.json đủ 29 mục, không trùng, chữ khớp NFC, có nguồn', () => {
    expect(meta).toHaveLength(29);
    expect(new Set(meta.map((m) => m.id)).size).toBe(29);
    for (const m of meta as unknown as { id: string; chu: string; nguon: string }[]) {
      expect(m.chu).toBe(LETTERS.find((l) => l.id === m.id)!.char);
      expect(m.chu).toBe(m.chu.normalize('NFC'));
      expect(m.nguon.trim()).not.toBe('');
    }
  });

  it('chốt phát hành: mọi file đã có người đọc, người duyệt, ngày duyệt', () => {
    const pending = meta.filter((m) => m.trangThai !== 'da-duyet' || !m.nguoiDoc || !m.nguoiDuyet || !m.ngayDuyet).map((m) => m.id);
    if (import.meta.env.MODE === 'release') expect(pending, '[XÁC MINH] ghi âm chưa duyệt').toEqual([]);
    else if (pending.length) console.warn(`[XÁC MINH] ${pending.length} file ghi âm chữ cái chưa duyệt`);
  });
});

describe('bài học (mục 6)', () => {
  it('mỗi chữ xuất hiện đúng một lần trong lessons.json', () => {
    expect(LESSON_ORDER).toHaveLength(29);
    expect(new Set(LESSON_ORDER).size).toBe(29);
  });

  it('các bài đã đối chiếu đi trước, theo đúng số bài', () => {
    const bai = lessons.baiHoc.map((b) => b.bai);
    expect(bai).toEqual([...bai].sort((a, b) => a - b));
    expect(LETTERS.slice(0, 8).map((l) => l.char).join('')).toBe('abceêoôơ');
  });

  it('từ khoá chuẩn NFC, chữ thường, không có ký tự dấu tổ hợp rời', () => {
    for (const l of LETTERS) {
      expect(isNfc(l.word.text)).toBe(true);
      expect(l.word.text).toBe(l.word.text.toLowerCase());
      expect(l.word.text).not.toMatch(/[̀-ͯ]/);
    }
  });
});
