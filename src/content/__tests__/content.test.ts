// content:check — kiểm tra gói nội dung theo docs/chuan-tieng-viet.md.
import { describe, expect, it } from 'vitest';
import { ALL_VAN, BOARD_STROKES, byId, DIGITS, DIGRAPHS, ENCOURAGE, LESSON_ORDER, LESSONS, LETTERS, mindmapBoards, pictureOf, PRAISE, S, SAMPLES, tabOf, TONE_LESSONS, VAN_LESSONS } from '..';
import { createTracker } from '../../tracing';
import { marks, telex, toneOf } from '../../mindmap';
import mindmap from '../mindmap.json';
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

  // vi-chuan-reviewer 2026-12-07: s nét 1 đi hết vòng nhỏ rồi quay ngược lại cả vòng; đ nét 2, gh nét 1 đi lố một chấm
  // rồi lùi về. Hướng nét phải liền mạch (mục 4): không có hai đoạn liền nhau gấp ngược quá 120°.
  it('hồi quy: không nét nào (chữ, chữ ghép, dấu, chữ số, vần) quay ngược hướng — góc gấp ≤ 120°', () => {
    const bad: string[] = [];
    for (const l of [...LESSONS, ...DIGITS, ...VAN_LESSONS]) {
      for (const [k, s] of l.strokes.entries()) {
        const p = s.points;
        for (let i = 1; i + 1 < p.length; i++) {
          const [ux, uy, vx, vy] = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]];
          const [lu, lv] = [Math.hypot(ux, uy), Math.hypot(vx, vy)];
          if (lu < 1e-6 || lv < 1e-6) continue;
          if ((ux * vx + uy * vy) / (lu * lv) < Math.cos((120 * Math.PI) / 180)) bad.push(`${l.id} nét ${k + 1} điểm ${i}`);
        }
      }
    }
    expect(bad).toEqual([]);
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
  // Chữ mẫu Vở luyện viết 1 (tr. 15 ơ, tr. 19 ư): đặt bút ở đầu râu, vòng qua đỉnh sang phải rồi xuống, dừng chạm chữ gốc.
  for (const id of ['u-horn', 'o-horn']) {
    it(`hồi quy: râu ${id} là nét mark cuối, đi từ trên xuống, dừng chạm chữ gốc`, () => {
      const l = LETTERS.find((x) => x.id === id)!;
      const horn = l.strokes[l.strokes.length - 1];
      expect(horn.kind).toBe('mark');
      const [first, last] = [horn.points[0], horn.points[horn.points.length - 1]];
      expect(first[1]).toBeGreaterThan(last[1]); // y hướng lên: điểm đặt bút cao hơn điểm dừng
      const top = horn.points.reduce((m, p) => (p[1] > m[1] ? p : m));
      expect(top[0]).toBeLessThan(Math.max(...horn.points.map((p) => p[0]))); // qua đỉnh rồi mới sang phải, xuống
      const base = l.strokes.filter((s) => s.kind === 'base').flatMap((s) => s.points);
      expect(Math.min(...base.map((p) => Math.hypot(p[0] - last[0], p[1] - last[1])))).toBeLessThanOrEqual(0.3);
    });
  }

  it('nét chữ cái lấy từ Vở luyện viết 1 (ghi số trang); chỉ dấu trăng của ă còn nháp (sách không có mũi tên)', () => {
    for (const l of LETTERS) {
      l.strokes.forEach((s, k) => {
        if (l.id === 'a-breve' && k === l.strokes.length - 1) expect(s.source).toBe(DRAFT);
        else expect(s.source, `${l.char} nét ${k + 1}`).toMatch(/^Vở luyện viết 1 \(KNTT\) tập 1, tr\. \d+/);
      });
    }
  });

  it('số nét theo chữ mẫu Vở luyện viết 1', () => {
    const N: Record<string, number> = { a: 2, b: 1, c: 1, d: 2, đ: 3, e: 1, ê: 3, g: 2, h: 2, i: 3, k: 2, l: 1, m: 3, n: 2,
      o: 1, ô: 3, ơ: 2, p: 3, q: 2, r: 1, s: 1, t: 3, u: 3, ư: 4, v: 1, x: 2, y: 3, ă: 3, â: 4 };
    for (const l of LETTERS) expect(l.strokes.length, l.char).toBe(N[l.char]);
  });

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
    // Quét mọi bài (chữ cái, dấu thanh, chữ ghép, chữ số, vần), không chỉ 29 chữ.
    const all = [...LESSONS, ...DIGITS, ...VAN_LESSONS];
    const drafts = all.filter((l) => l.strokes.some((s) => s.source === DRAFT)).map((l) => l.char);
    const sounds = all.filter((l) => !l.soundVerified).map((l) => l.char);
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

  it('không gọi TTS lúc chạy (chỉ phát file mp3 đã tạo sẵn)', () => {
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

  it('meta.json đủ 29 chữ cái + các chữ ghép + 10 chữ số + 125 vần, không trùng, chữ khớp NFC, có nguồn', () => {
    const all = [...LETTERS, ...DIGRAPHS, ...DIGITS, ...ALL_VAN.map((v) => ({ id: `van-${telex(v)}`, char: v }))];
    expect(meta).toHaveLength(all.length);
    expect(new Set(meta.map((m) => m.id)).size).toBe(all.length);
    for (const m of meta as unknown as { id: string; chu: string; nguon: string }[]) {
      expect(m.chu).toBe(all.find((l) => l.id === m.id)!.char);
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

describe('trò Sơ đồ từ (mindmap.json)', () => {
  type Entry = { nguon: string; daXacMinh: boolean; tu: string[] };
  const MAP = mindmap as unknown as { chu: Record<string, Entry>; dau: Record<string, Entry>; van: Record<string, Entry> };
  const entries = [...Object.entries(MAP.chu), ...Object.entries(MAP.dau), ...Object.entries(MAP.van)];
  const allWords = [...new Set(entries.flatMap(([, e]) => e.tu))];

  it('mỗi bài có nguồn, 2–8 từ, không trùng, NFC, chữ thường', () => {
    for (const [id, e] of entries) {
      expect(e.nguon.trim(), id).not.toBe('');
      expect(e.tu.length).toBeGreaterThanOrEqual(2);
      expect(e.tu.length).toBeLessThanOrEqual(8);
      expect(new Set(e.tu).size, id).toBe(e.tu.length);
      expect(new Set(e.tu.map(telex)).size, id).toBe(e.tu.length); // tên file không trùng
      for (const w of e.tu) {
        expect(isNfc(w), w).toBe(true);
        expect(w).toBe(w.toLowerCase());
        expect(telex(w)).toMatch(/^[a-z-]+$/);
      }
    }
  });

  it('khoá "chu" là chữ có thật; khoá "dau" là dấu thanh của một bài trong lessons.json', () => {
    for (const id of Object.keys(MAP.chu)) expect([...LESSONS, ...DIGITS].filter((l) => l.kind !== 'tone').map((l) => l.id)).toContain(id);
    const dau = lessons.baiHoc.map((b) => (b as { dau?: string }).dau).filter(Boolean);
    expect(Object.keys(MAP.dau).sort()).toEqual([...dau].sort());
  });

  it('mỗi từ có chữ (đứng riêng, không nằm trong chữ ghép) hoặc dấu thanh của bài', () => {
    for (const [id, e] of Object.entries(MAP.chu)) {
      for (const w of e.tu) expect(marks(w, byId(id).char).some((m) => m.hit), `${id}: ${w}`).toBe(true);
    }
    for (const [tone, e] of Object.entries(MAP.dau)) {
      for (const w of e.tu) {
        expect(toneOf(w), `${tone}: ${w}`).toBe(tone);
        expect(marks(w, tone, 'tone').some((m) => m.hit), `${tone}: ${w} — không tô được chữ mang dấu`).toBe(true);
      }
    }
  });

  it('bài chữ có sơ đồ chữ; bài dấu có sơ đồ dấu; tên dấu đúng tên bài', () => {
    expect(mindmapBoards('b').map((x) => x.kind)).toEqual(['letter']);
    const h = mindmapBoards('dau-huyen');
    expect(h.map((x) => x.kind)).toEqual(['tone']);
    expect(h[0].label).toBe('dấu huyền');
    expect(mindmapBoards('dau-nang')[0].label).toBe('dấu chấm'); // SHS bài 7: "Ô, ô, dấu chấm"
  });

  it('cả 5 bài dấu thanh (huyền, sắc, hỏi, ngã, nặng) đều có trò kéo hình, đủ 8 từ mang đúng dấu', () => {
    expect(TONE_LESSONS.map((t) => t.tone).sort()).toEqual(['hoi', 'huyen', 'nang', 'nga', 'sac']);
    for (const t of TONE_LESSONS) {
      const [b] = mindmapBoards(t.id);
      expect(b?.kind, t.id).toBe('tone');
      expect(b.words, t.id).toHaveLength(8);
      for (const w of b.words) expect(toneOf(w.text), `${t.id}: ${w.text}`).toBe(t.tone);
    }
  });

  it('mọi từ có ảnh', () => {
    for (const id of [...Object.keys(MAP.chu), ...TONE_LESSONS.map((t) => t.id)]) {
      for (const board of mindmapBoards(id)) for (const w of board.words) expect(w.image, `thiếu src/assets/mindmap/${w.id}.svg`).toBeTruthy();
    }
  });

  it('từ khoá có tranh riêng; chỉ ba từ còn dùng emoji', () => {
    const emoji = [...LETTERS, ...DIGRAPHS].filter((l) => pictureOf(l.word) === l.word.image).map((l) => l.word.text);
    expect(emoji.sort()).toEqual(['ăn', 'mì', 'ly'].sort());
  });

  it('ảnh không tải gì từ ngoài máy', () => {
    const svgs = import.meta.glob<string>('/src/assets/mindmap/*.svg', { query: '?raw', import: 'default', eager: true });
    for (const [path, code] of Object.entries(svgs)) expect(code, path).not.toMatch(/https?:\/\/(?!www\.w3\.org)|<script|href="(?!#)/);
  });

  const mp3 = Object.keys(import.meta.glob('/public/audio/{words,help,tones}/*.mp3', { query: '?url', eager: true }));
  const metas = Object.values(import.meta.glob('/public/audio/{words,help,tones}/meta.json', { import: 'default', eager: true })).flat() as
    { file: string; chu: string; nguon: string; trangThai: string; nguoiDuyet: string | null; ngayDuyet: string | null }[];

  it('mỗi từ, tên dấu và câu hướng dẫn có file ghi âm, metadata khớp chữ', () => {
    const tones = TONE_LESSONS.map((t) => ({ file: `${mindmapBoards(t.id)[0].audio}.mp3`, text: t.upper }));
    const need = [...allWords.map((w) => ({ file: `words/${telex(w)}.mp3`, text: w })), ...tones,
      { file: `${S.mindmapTitle.audio}.mp3`, text: S.mindmapTitle.text }, { file: `${S.playAgain.audio}.mp3`, text: S.playAgain.text }, ...[S.pickHelp, S.pickHelpSo, S.pickHelpVan, S.pickHelpDoc].map((l) => ({ file: `${l.audio}.mp3`, text: l.text }))];
    for (const { file, text } of need) {
      expect(mp3, file).toContain(`/public/audio/${file}`);
      const m = metas.find((x) => x.file === file);
      expect(m?.chu, file).toBe(text);
      expect(m!.nguon.trim()).not.toBe('');
    }
  });

  it('chốt phát hành: ghi âm từ / dấu / hướng dẫn đã có người duyệt', () => {
    const pending = metas.filter((m) => m.trangThai !== 'da-duyet' || !m.nguoiDuyet || !m.ngayDuyet).map((m) => m.file);
    if (import.meta.env.MODE === 'release') expect(pending, '[XÁC MINH] ghi âm chưa duyệt').toEqual([]);
    else if (pending.length) console.warn(`[XÁC MINH] ${pending.length} file ghi âm từ/dấu/hướng dẫn chưa duyệt`);
  });

  it('chốt phát hành: danh sách từ đã đối chiếu SHS', () => {
    const pending = entries.filter(([, e]) => !e.daXacMinh).map(([id]) => id);
    if (import.meta.env.MODE === 'release') expect(pending, '[XÁC MINH] từ sơ đồ chưa duyệt').toEqual([]);
    else if (pending.length) console.warn(`[XÁC MINH] từ sơ đồ chưa duyệt: ${pending.join(' ')}`);
  });
});

describe('bài tô dấu thanh (mục 4)', () => {
  const TONES = { huyen: 'à', sac: 'á', hoi: 'ỏ', nang: 'ộ', nga: 'ỡ' } as Record<string, string>;

  it('mỗi dấu của lessons.json có một bài, đứng ngay sau chữ của bài đó', () => {
    const dau = lessons.baiHoc.filter((b) => (b as { dau?: string }).dau);
    expect(TONE_LESSONS.map((t) => t.tone).sort()).toEqual(dau.map((b) => (b as { dau?: string }).dau).sort());
    for (const b of dau) {
      const k = LESSONS.findIndex((l) => l.id === b.chu[b.chu.length - 1]);
      expect(LESSONS[k + 1].id).toBe(`dau-${(b as { dau?: string }).dau}`);
    }
    expect(LESSONS.filter((l) => l.kind === 'letter')).toEqual(LETTERS);
  });

  for (const t of TONE_LESSONS) {
    describe(t.upper, () => {
      it('tiếng đúng dấu, NFC, tên dấu đúng tên bài', () => {
        expect(t.char).toBe(TONES[t.tone!]);
        expect(isNfc(t.char) && isNfc(t.upper)).toBe(true);
        expect(t.upper).toMatch(/^dấu /);
      });

      it('thứ tự nét: chữ gốc → dấu phụ → dấu thanh sau cùng, đúng một nét dấu thanh', () => {
        const rank = { base: 0, mark: 1, tone: 2 };
        const ranks = t.strokes.map((s) => rank[s.kind]);
        expect(ranks).toEqual([...ranks].sort());
        expect(ranks.filter((r) => r === 2)).toHaveLength(1);
        expect(t.strokes[t.strokes.length - 1].kind).toBe('tone');
      });

      it('dấu thanh nhỏ (≤ 1,2 li) và đặt đúng chỗ: trên chữ, riêng dấu chấm (nặng) dưới đường kẻ 1', () => {
        const tone = t.strokes[t.strokes.length - 1].points;
        const rest = t.strokes.slice(0, -1).flatMap((s) => s.points);
        const top = Math.max(...rest.map((p) => p[1]));
        const [x0, x1] = [Math.min(...rest.map((p) => p[0])), Math.max(...rest.map((p) => p[0]))];
        const ys = tone.map((p) => p[1]), xs = tone.map((p) => p[0]);
        expect(Math.max(...ys) - Math.min(...ys)).toBeLessThanOrEqual(1.2);
        expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(1.2);
        expect(Math.min(...xs)).toBeGreaterThanOrEqual(x0 - 0.3);
        expect(Math.max(...xs)).toBeLessThanOrEqual(x1 + 0.3);
        if (t.tone === 'nang') expect(Math.max(...ys)).toBeLessThan(-0.2);
        else expect(Math.min(...ys)).toBeGreaterThan(top);
      });

      it('nằm trong bảng tô và tô theo đúng nét thì xong bài', () => {
        BOARD_STROKES.get(t.id)!.flat().forEach(([x, y]) => expect(x >= 0 && x <= BOARD && y >= 0 && y <= BOARD).toBe(true));
        const ss = SAMPLES.get(t.id)!, tr = createTracker(ss);
        let r = '';
        for (const s of ss) { expect(tr.down(s[0])).toBe(true); s.forEach((p) => tr.move(p)); r = tr.up(s[s.length - 1]); }
        expect(r).toBe('done');
      });

      it('mỗi nét có nguồn; nét dấu còn nháp thì chốt phát hành chặn', () => {
        t.strokes.forEach((s) => expect(s.source.trim()).not.toBe(''));
        const drafts = t.strokes.filter((s) => s.source === DRAFT).length;
        if (import.meta.env.MODE === 'release') expect(drafts, `[XÁC MINH] nét nháp: ${t.upper}`).toBe(0);
      });
    });
  }
});

describe('bài phụ âm ghép', () => {
  const PARTS: Record<string, string[]> = {
    ch: ['c', 'h'], gh: ['g', 'h'], gi: ['g', 'i'], kh: ['k', 'h'], ng: ['n', 'g'], ngh: ['n', 'g', 'h'],
    nh: ['n', 'h'], ph: ['p', 'h'], qu: ['q', 'u'], th: ['t', 'h'], tr: ['t', 'r'],
  };

  // Thứ tự bài trong Vở luyện viết 1: 14 ch kh · 17 gi · 18 gh nh · 19 ng ngh · 22 tr · 23 th · 26 ph qu.
  const ORDER = ['ch', 'kh', 'gi', 'gh', 'nh', 'ng', 'ngh', 'tr', 'th', 'ph', 'qu'];
  // Số nét theo chữ mẫu (số đánh trên chữ mẫu từng trang).
  const NET: Record<string, number> = { ch: 2, kh: 3, gi: 4, gh: 3, nh: 3, ng: 4, ngh: 5, tr: 3, th: 4, ph: 4, qu: 5 };

  it('đủ 11 chữ ghép, đứng sau các chữ cái (cuối tab Chữ), theo thứ tự bài trong Vở luyện viết 1', () => {
    expect(DIGRAPHS.map((d) => d.id)).toEqual(ORDER);
    const ids = LESSONS.map((l) => l.id);
    expect(ids.slice(-DIGRAPHS.length)).toEqual(ORDER);
    expect(LESSONS.filter((l) => l.kind === 'letter')).toEqual(LETTERS);
  });

  for (const d of DIGRAPHS) {
    describe(d.char, () => {
      const parts = PARTS[d.id].map((id) => LETTERS.find((l) => l.id === id)!);

      it('chữ là ghép các chữ con, NFC; có cách đọc và ghi âm có metadata', () => {
        expect(d.kind).toBe('digraph');
        expect(d.char).toBe(parts.map((p) => p.char).join(''));
        expect(isNfc(d.char) && isNfc(d.sound)).toBe(true);
        expect(d.sound).not.toBe('');
        const files = Object.keys(import.meta.glob('/public/audio/letters/*.mp3', { query: '?url', eager: true }));
        expect(files, `thiếu letters/${d.id}.mp3`).toContain(`/public/audio/letters/${d.id}.mp3`);
        const meta = import.meta.glob('/public/audio/letters/meta.json', { import: 'default', eager: true })['/public/audio/letters/meta.json'] as
          { id: string; chu: string; cachDoc: string }[];
        const m = meta.find((x) => x.id === d.id)!;
        expect(m, `thiếu metadata ${d.id}`).toBeTruthy();
        expect(m.chu).toBe(d.char);
        expect(m.cachDoc).toBe(d.sound);
      });

      it('nét lấy từ trang chữ ghép của Vở luyện viết 1 (viết liền, có nét nối), đúng số nét chữ mẫu', () => {
        expect(d.strokes).toHaveLength(NET[d.id]);
        d.strokes.forEach((s) => expect(s.source).toMatch(/^Vở luyện viết 1 \(KNTT\) tập 1, tr\. \d+/));
        expect(d.soundVerified).toBe(true); // cách đọc: Minh duyệt 2026-12-04
      });

      it('nằm trong bảng tô và tô theo đúng nét thì xong bài', () => {
        BOARD_STROKES.get(d.id)!.flat().forEach(([x, y]) => expect(x >= 0 && x <= BOARD && y >= 0 && y <= BOARD).toBe(true));
        const ss = SAMPLES.get(d.id)!, tr = createTracker(ss);
        let r = '';
        for (const s of ss) { expect(tr.down(s[0])).toBe(true); s.forEach((p) => tr.move(p)); r = tr.up(s[s.length - 1]); }
        expect(r).toBe('done');
      });

      it('có trò kéo hình, mỗi từ tô được chữ ghép', () => {
        const [b] = mindmapBoards(d.id);
        expect(b.target).toBe(d.char);
        for (const w of b.words) expect(marks(w.text, d.char).some((m) => m.hit), w.text).toBe(true);
      });
    });
  }
});

describe('bài chữ số 0–9', () => {
  // Chữ mẫu trong Vở luyện viết 1: tr. 6 (Bài mở đầu 5) có 1–5, tr. 11 (Bài 5 Ôn tập) có 6–9 và 0.
  const PAGE: Record<string, number> = { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 11, 7: 11, 8: 11, 9: 11, 0: 11 };
  // Số nét theo số đánh trên chữ mẫu.
  const NET: Record<string, number> = { 0: 1, 1: 2, 2: 2, 3: 3, 4: 3, 5: 3, 6: 1, 7: 3, 8: 1, 9: 2 };

  it('đủ 10 chữ số 0 → 9, ở tab Số riêng: tab Chữ không lẫn số, bài tiếp đi trong tab Số', () => {
    expect(DIGITS.map((d) => d.char)).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
    expect(DIGITS.map((d) => d.id)).toEqual(DIGITS.map((d) => `so-${d.char}`));
    expect(LESSONS.some((l) => l.kind === 'digit')).toBe(false);
    for (const d of DIGITS) { expect(byId(d.id)).toBe(d); expect(tabOf(d.id)).toBe(DIGITS); }
    expect(tabOf('a')).toBe(LESSONS);
    expect(tabOf('van-an')).toBe(VAN_LESSONS);
    expect(LESSONS.filter((l) => l.kind === 'letter')).toEqual(LETTERS);
  });

  it('mỗi số có ghi âm letters/so-<n>.mp3, metadata đọc đúng tên số; số 7 đọc "bảy" (Minh chọn 2026-12-22)', () => {
    const files = Object.keys(import.meta.glob('/public/audio/letters/so-*.mp3', { query: '?url', eager: true }));
    const meta = import.meta.glob('/public/audio/letters/meta.json', { import: 'default', eager: true })['/public/audio/letters/meta.json'] as
      { id: string; file: string; chu: string; cachDoc: string; nguon: string }[];
    for (const d of DIGITS) {
      expect(files).toContain(`/public/audio/letters/${d.id}.mp3`);
      const m = meta.find((x) => x.id === d.id);
      expect([m?.file, m?.chu, m?.cachDoc], d.id).toEqual([`letters/${d.id}.mp3`, d.char, d.sound]);
      expect(m!.nguon.trim()).not.toBe('');
    }
    expect(DIGITS[7].sound).toBe('bảy');
  });

  for (const d of DIGITS) {
    describe(d.char, () => {
      it('tên số NFC, chữ thường; nhãn dưới ô chữ là tên số', () => {
        expect(d.kind).toBe('digit');
        expect(isNfc(d.sound) && d.sound === d.sound.toLowerCase() && d.sound !== '').toBe(true);
        expect(d.upper).toBe(d.sound);
      });

      it('nét lấy từ chữ mẫu Vở luyện viết 1, đúng trang và đúng số nét; cao 2 li (±0,15)', () => {
        expect(d.strokes).toHaveLength(NET[d.char]);
        d.strokes.forEach((s) => {
          expect(s.kind).toBe('base');
          expect(s.source).toBe(`Vở luyện viết 1 (KNTT) tập 1, tr. ${PAGE[d.char]} (chữ số ${d.char})`);
        });
        const ys = d.strokes.flatMap((s) => s.points.map((p) => p[1]));
        expect(Math.abs(Math.min(...ys))).toBeLessThanOrEqual(0.15);
        expect(Math.abs(Math.max(...ys) - 2)).toBeLessThanOrEqual(0.15);
      });

      it('nằm trong bảng tô và tô theo đúng nét thì xong bài; không có trò kéo hình', () => {
        BOARD_STROKES.get(d.id)!.flat().forEach(([x, y]) => expect(x >= 0 && x <= BOARD && y >= 0 && y <= BOARD).toBe(true));
        const ss = SAMPLES.get(d.id)!, tr = createTracker(ss);
        let r = '';
        for (const s of ss) { expect(tr.down(s[0])).toBe(true); s.forEach((p) => tr.move(p)); r = tr.up(s[s.length - 1]); }
        expect(r).toBe('done');
        expect(mindmapBoards(d.id)).toEqual([]);
      });
    });
  }

  // Chữ mẫu 8, 9, 0: đặt bút phía trên bên phải (đường chấm chéo), đi sang trái qua đỉnh — ngược chiều kim đồng hồ.
  it('hồi quy: 8, 9, 0 đặt bút trên-phải và đi sang trái; 6 đặt bút trên-phải', () => {
    for (const c of ['8', '9', '0', '6']) {
      const s = DIGITS.find((d) => d.char === c)!.strokes[0].points;
      const xs = s.map((p) => p[0]);
      expect(s[0][0], c).toBeGreaterThan((Math.min(...xs) + Math.max(...xs)) / 2);
      expect(s[0][1], c).toBeGreaterThan(1.4);
      expect(s[3][0], c).toBeLessThan(s[0][0]);
    }
  });

  // Lỗi reviewer bắt 2026-12-05: vòng số 6 đi theo chiều PDF (thuận kim đồng hồ, quay lên giữa chừng). Viết liền như
  // mũi tên mẫu: cong trái xuống tận đáy rồi vòng ngược kim đồng hồ. Vòng 0, 9 cũng ngược kim đồng hồ (y hướng lên).
  it('hồi quy: chiều vòng của 6, 9, 0 ngược kim đồng hồ; 6 đi xuống tới đáy mới vòng lên', () => {
    const area = (pts: number[][]) => pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
    const st = (c: string, k = 0) => DIGITS.find((d) => d.char === c)!.strokes[k].points;
    for (const c of ['6', '9', '0']) expect(area(st(c)), c).toBeGreaterThan(0);
    const six = st('6'), low = six.reduce((m, p, i) => (p[1] < six[m][1] ? i : m), 0);
    const top = six.reduce((m, p, i) => (p[1] > six[m][1] ? i : m), 0); // đặt bút trên-phải, lên qua đỉnh rồi mới xuống
    for (let i = top + 1; i <= low; i++) expect(six[i][1], `6 điểm ${i}`).toBeLessThanOrEqual(six[i - 1][1] + 0.02);
    expect(six[low][1]).toBeLessThan(0.1);
    expect(six[Math.min(low + 5, six.length - 1)][0]).toBeGreaterThan(six[low][0]);
  });

  it('hồi quy: thứ tự nét theo số trên chữ mẫu', () => {
    const first = (c: string) => DIGITS.find((d) => d.char === c)!.strokes.map((s) => s.points[0]);
    // 1: nét 1 xiên đi lên tới đỉnh, nét 2 sổ thẳng từ đỉnh xuống
    const one = DIGITS.find((d) => d.char === '1')!.strokes;
    expect(one[0].points.at(-1)![1]).toBeCloseTo(2, 1);
    expect(one[1].points.at(-1)![1]).toBeCloseTo(0, 1);
    // 5 và 7: nét 1 là nét ngang trên cùng, đi từ trái sang phải
    for (const c of ['5', '7']) {
      const s = DIGITS.find((d) => d.char === c)!.strokes[0].points;
      expect(s[0][1], c).toBeCloseTo(2, 1);
      expect(s.at(-1)![0], c).toBeGreaterThan(s[0][0]);
    }
    // 7: nét 3 là nét ngang ngắn ở giữa; 4: nét 3 là nét sổ thẳng
    expect(first('7')[2][1]).toBeCloseTo(1, 1);
    const four = DIGITS.find((d) => d.char === '4')!.strokes[2].points;
    expect(four[0][0]).toBeCloseTo(four.at(-1)![0], 1);
  });
});
