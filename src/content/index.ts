// Gói nội dung: 29 chữ cái, mỗi chữ một từ minh hoạ. Ảnh là tranh vẽ, từ chưa có tranh thì dùng emoji (pictureOf); âm thanh là file thu sẵn trong
// public/audio/ (chưa có file thì im lặng; không gọi TTS lúc chạy — docs/chuan-tieng-viet.md mục 5).
import { resample, type Pt } from '../tracing';
import { telex } from '../mindmap';
import { STROKES, toneOn, type Stroke, type ToneKey } from './strokes';
import { toBoard } from './board';
import lessons from './lessons.json';
import mindmap from './mindmap.json';
import van from './van.json';
import doc from './doc.json';

export type { Stroke, StrokeKind } from './strokes';
export { PRAISE, ENCOURAGE, S, type Line } from './strings';
export * from './english';

export type Word = { id: string; text: string; image: string };
export type Letter = {
  id: string;
  /** 'letter' = bài chữ cái; 'tone' = bài dấu thanh (tô cả tiếng, dấu thanh sau cùng); 'digraph' = phụ âm ghép;
   *  'digit' = chữ số 0–9; 'van' = vần (tab Vần). */
  kind: 'letter' | 'tone' | 'digraph' | 'digit' | 'van';
  tone?: ToneKey;
  /** Chữ viết thường — chữ bé tô (mục 2). */
  char: string;
  /** Chữ in hoa — chỉ để nhận mặt chữ, không bắt tô. Bài dấu: tên dấu ("dấu huyền"). Bài vần: số bài ("Bài 31"). */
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
    strokes: [...v.strokes, toneOn(v.id, dau)], word: { id: `dau-${dau}`, text: char, image: '' } }];
});

// Bài phụ âm ghép (Minh yêu cầu 2026-12-03). Nét lấy từ trang chữ ghép của Vở luyện viết 1 (strokes.ts): chữ ghép
// viết LIỀN, có nét nối, số nét theo chữ mẫu (vd. ch: nét 1 là c nối lên khuyết h rồi sổ xuống, nét 2 móc của h).
// Thứ tự bài theo vở: 14 ch kh · 17 gi · 18 gh nh · 19 ng ngh · 22 tr · 23 th · 26 ph qu.
// TODO(chuan): vở xếp mỗi chữ ghép ngay sau chữ đơn cùng bài (vd. ch kh sau u ư); app tạm để cả khối sau 29 chữ.
// Cách đọc 11 chữ ghép: Minh nghe duyệt 2026-12-04.
// TODO(chuan): cách gọi gh/ngh ("gờ"/"ngờ" hay "gờ kép"/"ngờ kép"), gi ("di"), qu ("quờ") — Minh duyệt theo bản ghi, chưa đối chiếu SHS.
// id, các chữ con, cách đọc âm (Minh duyệt 2026-12-04), từ khoá, ảnh tạm
const digraphRows: [string, string[], string, string, string][] = [
  ['ch', ['c', 'h'], 'chờ', 'chó', '🐕'],
  ['kh', ['k', 'h'], 'khờ', 'khỉ', '🐒'],
  ['gi', ['g', 'i'], 'di', 'giày', '👟'],
  ['gh', ['g', 'h'], 'gờ', 'ghế', '🪑'],
  ['nh', ['n', 'h'], 'nhờ', 'nhà', '🏠'],
  ['ng', ['n', 'g'], 'ngờ', 'ngựa', '🐴'],
  ['ngh', ['n', 'g', 'h'], 'ngờ', 'nghé', ''], // không có emoji con nghé; tranh ở nghes.svg
  ['tr', ['t', 'r'], 'trờ', 'trống', '🥁'],
  ['th', ['t', 'h'], 'thờ', 'thỏ', '🐇'],
  ['ph', ['p', 'h'], 'phờ', 'phở', '🍜'],
  ['qu', ['q', 'u'], 'quờ', 'quà', '🎁'],
];
export const DIGRAPHS: Letter[] = digraphRows.map(([id, parts, sound, text, image]) => {
  const char = nfc(parts.map((p) => all.find((l) => l.id === p)!.char).join(''));
  return { id, kind: 'digraph' as const, char, upper: nfc(char[0].toUpperCase() + char.slice(1)), sound: nfc(sound),
    soundVerified: true, strokes: STROKES[id], word: { id: telex(text), text: nfc(text), image } };
});

// Bài chữ số 0–9 (Minh yêu cầu 2026-12-05). Nét từ chữ mẫu Vở luyện viết 1: tr. 6 (Bài mở đầu 5) có 1–5,
// tr. 11 (Bài 5 Ôn tập) có 6–9 và 0 — sinh bằng scripts/vlv/so.py. Chữ số cao 2 li.
// TODO(chuan): vở dạy 1–5 ở bài mở đầu (trước chữ a) và 6–9, 0 ở bài 5; app để riêng tab Số, xếp 0 → 9 (Minh yêu cầu 2026-12-22).
// Số 7 đọc "bảy" (Minh chọn 2026-12-22). Ghi âm letters/so-*.mp3. TODO(chuan): đối chiếu cách đọc tên số với SHS Toán 1.
const DIGIT_NAMES = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
export const DIGITS: Letter[] = DIGIT_NAMES.map((name, n) => {
  const id = `so-${n}`, sound = nfc(name);
  return { id, kind: 'digit' as const, char: String(n), upper: sound, sound, soundVerified: false,
    strokes: STROKES[id], word: { id, text: sound, image: '' } };
});

/** Mọi bài theo thứ tự học: chữ cái, bài dấu ngay sau chữ của bài có dấu đó, rồi phụ âm ghép. Chữ số ở tab riêng (DIGITS). */
export const LESSONS: Letter[] = [...LETTERS.flatMap((l) => {
  const bai = lessons.baiHoc.find((b) => b.chu[b.chu.length - 1] === l.id) as { dau?: string } | undefined;
  const t = bai?.dau && TONE_LESSONS.find((x) => x.tone === bai.dau);
  return t ? [l, t] : [l];
}), ...DIGRAPHS];

// Tab Vần (Minh yêu cầu 2026-12-05): 125 vần theo danh sách Minh đưa (van.json, theo SHS). Mỗi vần một bài tô, đọc là
// chính vần (ghi âm letters/van-<telex>.mp3), rồi trò nối hình. Chỉ vần đã có nét (scripts/vlv/van.py) mới thành bài:
// đợt 1 là nhóm vần kết thúc bằng n, m (Bài 31–37). Nét vần theo trang vần của Vở luyện viết 1 nhưng chữ mẫu vần
// không đánh số nét → cả bài còn nháp (DRAFT) cho tới khi Minh / giáo viên duyệt cách ngắt nét.
// TODO(chuan): SHS đọc vần là chính vần ("an") — có đánh vần ("a – nờ – an") không? Ghi âm vần Minh đã nghe duyệt
// (xong 2026-12-22), chưa đối chiếu SHS.
// TODO(chuan): vần có âm cuối c/t/p (at ăt ât ăp ac iêt ưc et iêp) đang tạo ghi âm bằng chữ mang dấu sắc ("át", "ác"…)
// theo quyết định của Minh (2026-12-08, 2026-12-22). SHS / giáo viên đọc vần "ac" có giống hệt tiếng "ác" không?
/** bai = null: vần Minh đưa nhưng vở tập 1 không có trang riêng (chưa có nét nên chưa thành bài). */
export type VanBai = { bai: number | null; van: string[] };
export const VAN_NHOM = (van.nhom as { am: string; ten: string; tuan: string; bai: VanBai[] }[]).map((n) => ({
  ...n, bai: n.bai.map((b) => ({ bai: b.bai, van: b.van.map(nfc) })),
}));
/** 125 vần theo thứ tự nhóm → bài. */
export const ALL_VAN: string[] = VAN_NHOM.flatMap((n) => n.bai.flatMap((b) => b.van));
export const VAN_LESSONS: Letter[] = VAN_NHOM.flatMap((n) => n.bai.flatMap((b) => b.van.map((v) => ({ v, bai: b.bai }))))
  .filter(({ v }) => STROKES[`van-${telex(v)}`])
  .map(({ v, bai }) => {
    const id = `van-${telex(v)}`;
    return { id, kind: 'van' as const, char: v, upper: bai === null ? '' : `Bài ${bai}`, sound: v, soundVerified: false,
      strokes: STROKES[id], word: { id, text: v, image: '' } };
  });

// Tab Đọc (Minh yêu cầu 2026-12-22): đoạn văn ngắn ôn vần Bài 31–79 (doc.json). Bản build chỉ hiện đoạn Minh đã duyệt.
type DocEntry = { bai: number; ten: string; cau: string[]; onTap?: number[]; daXacMinh: boolean };
export type DocLesson = { id: string; bai: number; ten: string; cau: string[]; onTap?: [number, number]; van: string[] };
export const DOCS: DocLesson[] = (doc.bai as DocEntry[]).filter((d) => import.meta.env.DEV || d.daXacMinh).map((d) => {
  const onTap = d.onTap as [number, number] | undefined;
  const [tu, den] = onTap ?? [d.bai, d.bai];
  return { id: `doc-${d.bai}`, bai: d.bai, ten: nfc(d.ten), cau: d.cau.map(nfc), onTap,
    van: VAN_NHOM.flatMap((n) => n.bai).filter((b) => b.bai !== null && b.bai >= tu && b.bai <= den).flatMap((b) => b.van) };
});
export const docById = (id: string) => DOCS.find((d) => d.id === id)!;

/** Mọi bài tô: tab Chữ (LESSONS), tab Số, tab Vần. */
const ALL_LESSONS = [...LESSONS, ...DIGITS, ...VAN_LESSONS];

/** Nét đã quy đổi ra toạ độ bảng tô và lấy mẫu đều — tính một lần khi tải. */
export const BOARD_STROKES = new Map(ALL_LESSONS.map((l) => [l.id, toBoard(l.strokes.map((s) => s.points))]));
export const SAMPLES = new Map([...BOARD_STROKES].map(([id, ss]) => [id, ss.map((s) => resample(s))]));

export const byId = (id: string) => ALL_LESSONS.find((l) => l.id === id)!;

/** Danh sách bài cùng tab với bài này (để đi "bài tiếp"). */
export const tabOf = (id: string) => {
  const { kind } = byId(id);
  return kind === 'van' ? VAN_LESSONS : kind === 'digit' ? DIGITS : LESSONS;
};

/** Xếp các chữ/từ theo thứ tự bài học (nhóm ôn tập không tự sắp lại — mục 6). */
export const lessonIndex = (id: string) => LESSON_ORDER.indexOf(id);

export type { Pt };

// Trò Sơ đồ từ sau bài chữ (mindmap.json). Bài chưa có danh sách từ thì bỏ qua trò này.
export type MapWord = { id: string; text: string; image: string };
/** Một sơ đồ: chữ vừa học hoặc dấu thanh của bài ở giữa, các từ xung quanh. */
export type Board = { kind: 'letter' | 'tone' | 'van'; target: string; label: string; audio: string; words: MapWord[] };

const mapImages = import.meta.glob<string>('/src/assets/mindmap/*.svg', { query: '?url', import: 'default', eager: true });
type MapEntry = { daXacMinh: boolean; tu: string[] };
const MAP = mindmap as unknown as { chu: Record<string, MapEntry>; dau: Record<string, MapEntry>; van: Record<string, MapEntry> };

/** Như audio.ts: bản dev hiện cả danh sách chưa đối chiếu SHS để người lớn duyệt; bản build chỉ hiện danh sách đã duyệt. */
const shown = (e?: MapEntry): MapWord[] =>
  (e && (import.meta.env.DEV || e.daXacMinh) ? e.tu : []).map((t) => {
    const id = telex(t);
    return { id, text: nfc(t), image: mapImages[`/src/assets/mindmap/${id}.svg`] };
  });

/** Sơ đồ sau khi tô xong một bài: bài chữ → sơ đồ chữ; bài dấu → sơ đồ dấu thanh; bài vần → sơ đồ vần. */
export function mindmapBoards(lessonId: string): Board[] {
  const l = byId(lessonId);
  const board: Board = l.kind === 'tone'
    ? { kind: 'tone', target: l.tone!, label: l.upper, audio: `tones/${l.tone}`, words: shown(MAP.dau[l.tone!]) }
    : l.kind === 'van'
      ? { kind: 'van', target: l.char, label: l.char, audio: `letters/${l.id}`, words: shown(MAP.van[lessonId]) }
      : { kind: 'letter', target: l.char, label: l.char, audio: `letters/${l.id}`, words: shown(MAP.chu[lessonId]) };
  return board.words.length ? [board] : [];
}

/** Tranh của từ khoá: tranh cùng tên telex với các sơ đồ (én → ens.svg); từ chưa có tranh thì giữ emoji.
 *  Không qua cờ daXacMinh: thêm tranh trùng tên một từ khoá là bản build hiện ngay, nên chỉ thêm tranh đã duyệt. */
export const pictureOf = (w: Word) => mapImages[`/src/assets/mindmap/${telex(w.text)}.svg`] ?? w.image;
