// Gói nội dung: 29 chữ cái, mỗi chữ một từ minh hoạ. Ảnh là emoji tạm; âm thanh là file thu sẵn trong
// public/audio/ (chưa có file thì im lặng — cấm TTS, docs/chuan-tieng-viet.md mục 5).
import { resample, type Pt } from '../tracing';
import { STROKES, type Stroke } from './strokes';
import { toBoard } from './board';
import lessons from './lessons.json';

export type { Stroke, StrokeKind } from './strokes';
export { PRAISE, ENCOURAGE, S, type Line } from './strings';

export type Word = { id: string; text: string; image: string };
export type Letter = {
  id: string;
  /** Chữ viết thường — chữ bé tô (mục 2). */
  char: string;
  /** Chữ in hoa — chỉ để nhận mặt chữ, không bắt tô. */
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
  char: nfc(char),
  upper: nfc(char.toUpperCase()),
  sound: nfc(sound),
  soundVerified,
  strokes: STROKES[id],
  word: { id, text: nfc(text), image },
}));

export const LETTERS: Letter[] = LESSON_ORDER.map((id) => all.find((l) => l.id === id)!);

/** Nét đã quy đổi ra toạ độ bảng tô và lấy mẫu đều — tính một lần khi tải. */
export const BOARD_STROKES = new Map(LETTERS.map((l) => [l.id, toBoard(l.strokes.map((s) => s.points))]));
export const SAMPLES = new Map([...BOARD_STROKES].map(([id, ss]) => [id, ss.map((s) => resample(s))]));

export const byId = (id: string) => LETTERS.find((l) => l.id === id)!;

/** Xếp các chữ/từ theo thứ tự bài học (nhóm ôn tập không tự sắp lại — mục 6). */
export const lessonIndex = (id: string) => LESSON_ORDER.indexOf(id);

export type { Pt };
