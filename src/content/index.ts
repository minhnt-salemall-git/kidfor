// Gói nội dung: 29 chữ cái, mỗi chữ một từ minh hoạ. Ảnh là emoji tạm; âm thanh là file thu sẵn trong
// public/audio/ (chưa có file thì im lặng; không gọi TTS lúc chạy — docs/chuan-tieng-viet.md mục 5).
import { resample, type Pt } from '../tracing';
import { telex } from '../mindmap';
import { DRAFT, STROKES, toneOn, type Stroke, type ToneKey } from './strokes';
import { toBoard } from './board';
import lessons from './lessons.json';
import mindmap from './mindmap.json';

export type { Stroke, StrokeKind } from './strokes';
export { PRAISE, ENCOURAGE, S, type Line } from './strings';

export type Word = { id: string; text: string; image: string };
export type Letter = {
  id: string;
  /** 'letter' = bài chữ cái; 'tone' = bài dấu thanh (tô cả tiếng, dấu thanh sau cùng); 'digraph' = phụ âm ghép. */
  kind: 'letter' | 'tone' | 'digraph';
  tone?: ToneKey;
  /** Chữ viết thường — chữ bé tô (mục 2). */
  char: string;
  /** Chữ in hoa — chỉ để nhận mặt chữ, không bắt tô. Bài dấu: tên dấu ("dấu huyền"). */
  upper: string;
  /** Cách đọc âm như sách, ghi bằng chữ ("bờ", không phải "bê") — mục 5. */
  sound: string;
  /** false = cách đọc còn [XÁC MINH] theo SHS. */
  soundVerified: boolean;
  /** Nét theo đơn vị li, đúng thứ tự viết. */
  strokes: Stroke[];
  word: Word;
};

// id, chữ thường, cách đọc âm, đã xác minh cách đọc?, từ khoá, ảnh
// TODO(chuan): từ khoá ưu tiên lấy đúng từ trong bài của SHS — các từ dưới đây chưa đối chiếu.
const rows: [string, string, string, boolean, string, string][] = [
  ['a', 'a', 'a', true, 'áo', '👕'],
  ['a-breve', 'ă', 'á', false, 'ăn', '🍚'], // TODO(chuan): SHS gọi âm ă là "á"?
  ['a-circ', 'â', 'ớ', false, 'ấm', '🫖'], // TODO(chuan): SHS gọi âm â là "ớ"?
  ['b', 'b', 'bờ', true, 'bò', '🐄'],
  ['c', 'c', 'cờ', true, 'cá', '🐟'],
  ['d', 'd', 'dờ', true, 'dê', '🐐'],
  ['dd', 'đ', 'đờ', true, 'đèn', '💡'],
  ['e', 'e', 'e', true, 'én', '🐦'],
  ['e-circ', 'ê', 'ê', true, 'ếch', '🐸'],
  ['g', 'g', 'gờ', true, 'gà', '🐔'],
  ['h', 'h', 'hờ', true, 'hoa', '🌸'],
  ['i', 'i', 'i', true, 'mì', '🍜'],
  ['k', 'k', 'ca', false, 'kem', '🍦'], // TODO(chuan): SHS gọi k là "ca"?
  ['l', 'l', 'lờ', true, 'lá', '🍃'],
  ['m', 'm', 'mờ', true, 'mèo', '🐱'],
  ['n', 'n', 'nờ', true, 'nho', '🍇'],
  ['o', 'o', 'o', true, 'ong', '🐝'],
  ['o-circ', 'ô', 'ô', true, 'ô', '☂️'],
  ['o-horn', 'ơ', 'ơ', true, 'ớt', '🌶️'],
  ['p', 'p', 'pờ', true, 'pin', '🔋'],
  ['q', 'q', 'cu', false, 'quà', '🎁'], // TODO(chuan): SHS dạy q riêng ("cu") hay qu ("quờ")?
  ['r', 'r', 'rờ', true, 'rùa', '🐢'],
  ['s', 's', 'sờ', true, 'sò', '🐚'],
  ['t', 't', 'tờ', true, 'táo', '🍎'],
  ['u', 'u', 'u', true, 'ủng', '👢'],
  ['u-horn', 'ư', 'ư', true, 'sữa', '🥛'],
  ['v', 'v', 'vờ', true, 'voi', '🐘'],
  ['x', 'x', 'xờ', true, 'xe', '🚗'],
  ['y', 'y', 'i dài', false, 'ly', '🥤'], // TODO(chuan): SHS gọi y là "i dài" hay "y dài"?
];

/** Thứ tự học: các bài đã đối chiếu SHS trước, rồi các chữ chưa xác minh (lessons.json). */
export const LESSON_ORDER: string[] = [...lessons.baiHoc.flatMap((b) => b.chu), ...lessons.chuaXacMinh.chu];

const nfc = (s: string) => s.normalize('NFC');
const all: Letter[] = rows.map(([id, char, sound, soundVerified, text, image]) => ({
  id,
  kind: 'letter' as const,
  char: nfc(char),
  upper: nfc(char.toUpperCase()),
  sound: nfc(sound),
  soundVerified,
  strokes: STROKES[id],
  word: { id, text: nfc(text), image },
}));

export const LETTERS: Letter[] = LESSON_ORDER.map((id) => all.find((l) => l.id === id)!);

// Bài tô dấu thanh: mỗi dấu trong lessons.json một bài, đứng ngay sau chữ của bài đó. Bé tô cả tiếng: nguyên âm
// của bài (bài b, c chưa có nguyên âm riêng → dùng a của bài 1), rồi dấu thanh sau cùng (chuẩn mục 4).
// TODO(chuan): chọn tiếng để tô (à, á, ỏ, ộ, ỡ) là đề xuất của Claude — giáo viên xác nhận theo SHS.
const VOWEL_IDS = ['a', 'e', 'e-circ', 'o', 'o-circ', 'o-horn'];
const TONE_MARK: Record<ToneKey, string> = { huyen: '\u0300', sac: '\u0301', hoi: '\u0309', nga: '\u0303', nang: '\u0323' };
export const TONE_LESSONS: Letter[] = lessons.baiHoc.flatMap((b) => {
  const dau = (b as { dau?: ToneKey }).dau;
  if (!dau) return [];
  const v = all.find((l) => l.id === (VOWEL_IDS.includes(b.chu[0]) ? b.chu[0] : 'a'))!;
  const char = nfc(v.char.normalize('NFD') + TONE_MARK[dau]);
  const name = nfc(b.noiDung).match(/dấu \S+/)![0]; // tên dấu đúng như tên bài
  return [{ id: `dau-${dau}`, kind: 'tone' as const, tone: dau, char, upper: name, sound: name, soundVerified: false, // file tones/*.mp3 chưa duyệt
    strokes: [...v.strokes, toneOn(v.strokes, dau)], word: { id: `dau-${dau}`, text: char, image: '' } }];
});

// Bài phụ âm ghép (Minh yêu cầu 2026-12-03): bé tô từng chữ con của chữ ghép, chữ trước xong mới sang chữ sau, mỗi chữ
// giữ nguyên nét và thứ tự nét như bài chữ cái, đặt cách nhau DIGRAPH_GAP li.
// TODO(chuan): (1) thứ tự bài và vị trí các bài chữ ghép trong SHS; (2) nét nối giữa các chữ con và khoảng cách chữ theo
// mẫu chữ 2002 (bản nháp viết rời từng chữ); (3) cách đọc từng chữ ghép (đặc biệt gh, ngh — "gờ kép", "ngờ kép"? — gi, qu).
const DIGRAPH_GAP = 0.5;
// id, các chữ con, cách đọc âm (chưa xác minh), từ khoá, ảnh tạm
const digraphRows: [string, string[], string, string, string][] = [
  ['ch', ['c', 'h'], 'chờ', 'chó', '🐕'],
  ['gh', ['g', 'h'], 'gờ', 'ghế', '🪑'],
  ['gi', ['g', 'i'], 'di', 'giày', '👟'],
  ['kh', ['k', 'h'], 'khờ', 'khỉ', '🐒'],
  ['ng', ['n', 'g'], 'ngờ', 'ngựa', '🐴'],
  ['ngh', ['n', 'g', 'h'], 'ngờ', 'nghé', ''], // chưa có emoji con nghé: màn Thưởng hiện chữ
  ['nh', ['n', 'h'], 'nhờ', 'nhà', '🏠'],
  ['ph', ['p', 'h'], 'phờ', 'phở', '🍜'],
  ['qu', ['q', 'u'], 'quờ', 'quà', '🎁'],
  ['th', ['t', 'h'], 'thờ', 'thỏ', '🐇'],
  ['tr', ['t', 'r'], 'trờ', 'trống', '🥁'],
];
// Nguồn của nét ghép luôn là DRAFT: dù chữ con đã duyệt, phần ghép (khoảng cách, nét nối) vẫn chưa ai đối chiếu.
const shift = (s: Stroke, dx: number): Stroke => ({ ...s, source: DRAFT, points: s.points.map(([x, y]): Pt => [x + dx, y]) });
export const DIGRAPHS: Letter[] = digraphRows.map(([id, parts, sound, text, image]) => {
  const ls = parts.map((p) => all.find((l) => l.id === p)!);
  const strokes: Stroke[] = [];
  let right = -Infinity;
  for (const l of ls) {
    const xs = l.strokes.flatMap((s) => s.points.map((p) => p[0]));
    const dx = right === -Infinity ? 0 : right + DIGRAPH_GAP - Math.min(...xs);
    strokes.push(...l.strokes.map((s) => shift(s, dx)));
    right = Math.max(...xs) + dx;
  }
  const char = nfc(ls.map((l) => l.char).join(''));
  return { id, kind: 'digraph' as const, char, upper: nfc(char[0].toUpperCase() + char.slice(1)), sound: nfc(sound),
    soundVerified: false, strokes, word: { id: telex(text), text: nfc(text), image } };
});

/** Mọi bài theo thứ tự học: chữ cái, bài dấu ngay sau chữ của bài có dấu đó, rồi phụ âm ghép. */
export const LESSONS: Letter[] = [...LETTERS.flatMap((l) => {
  const bai = lessons.baiHoc.find((b) => b.chu[b.chu.length - 1] === l.id) as { dau?: string } | undefined;
  const t = bai?.dau && TONE_LESSONS.find((x) => x.tone === bai.dau);
  return t ? [l, t] : [l];
}), ...DIGRAPHS];

/** Nét đã quy đổi ra toạ độ bảng tô và lấy mẫu đều — tính một lần khi tải. */
export const BOARD_STROKES = new Map(LESSONS.map((l) => [l.id, toBoard(l.strokes.map((s) => s.points))]));
export const SAMPLES = new Map([...BOARD_STROKES].map(([id, ss]) => [id, ss.map((s) => resample(s))]));

export const byId = (id: string) => LESSONS.find((l) => l.id === id)!;

/** Xếp các chữ/từ theo thứ tự bài học (nhóm ôn tập không tự sắp lại — mục 6). */
export const lessonIndex = (id: string) => LESSON_ORDER.indexOf(id);

export type { Pt };

// Trò Sơ đồ từ sau bài chữ (mindmap.json). Bài chưa có danh sách từ thì bỏ qua trò này.
export type MapWord = { id: string; text: string; image: string };
/** Một sơ đồ: chữ vừa học hoặc dấu thanh của bài ở giữa, các từ xung quanh. */
export type Board = { kind: 'letter' | 'tone'; target: string; label: string; audio: string; words: MapWord[] };

const mapImages = import.meta.glob<string>('/src/assets/mindmap/*.svg', { query: '?url', import: 'default', eager: true });
type MapEntry = { daXacMinh: boolean; tu: string[] };
const MAP = mindmap as unknown as { chu: Record<string, MapEntry>; dau: Record<string, MapEntry> };

/** Như audio.ts: bản dev hiện cả danh sách chưa đối chiếu SHS để người lớn duyệt; bản build chỉ hiện danh sách đã duyệt. */
const shown = (e?: MapEntry): MapWord[] =>
  (e && (import.meta.env.DEV || e.daXacMinh) ? e.tu : []).map((t) => {
    const id = telex(t);
    return { id, text: nfc(t), image: mapImages[`/src/assets/mindmap/${id}.svg`] };
  });

/** Sơ đồ sau khi tô xong một bài: bài chữ → sơ đồ chữ; bài dấu → sơ đồ dấu thanh. */
export function mindmapBoards(lessonId: string): Board[] {
  const l = byId(lessonId);
  const board: Board = l.kind === 'tone'
    ? { kind: 'tone', target: l.tone!, label: l.upper, audio: `tones/${l.tone}`, words: shown(MAP.dau[l.tone!]) }
    : { kind: 'letter', target: l.char, label: l.char, audio: `letters/${l.id}`, words: shown(MAP.chu[lessonId]) };
  return board.words.length ? [board] : [];
}
