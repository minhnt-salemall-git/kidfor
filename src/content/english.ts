// Tab Tiếng Anh (Minh yêu cầu 2026-12-23). Bài 1: 7 từ về tiền, trò "Cho heo đất ăn". Bài 2: ck · qu, trò "Điền chữ còn thiếu".
// Từ và phiên âm lấy nguyên văn từ danh sách Minh đưa. Âm thanh cả tab là giọng Anh-Anh (Minh chốt 2026-12-24). Luật nội dung: docs/chuan-tieng-viet.md mục 9.
import { canPlay } from '../audio';
import { bookAudio } from '../enBook';
import { S } from './strings';

const nfc = (s: string) => s.normalize('NFC');

export type CoinId = 'penny' | 'nickel' | 'dime' | 'quarter' | 'dollar';
/** mm: đường kính thật của đồng xu Mỹ (US Mint), 0 = tờ giấy. Dime nhỏ hơn penny và nickel dù nhiều xu hơn, nên hình phải giữ đúng tỉ lệ. */
export type Coin = { id: CoinId; cents: number; mm: number };
export const COINS: Coin[] = [
  { id: 'penny', cents: 1, mm: 19.05 },
  { id: 'nickel', cents: 5, mm: 21.21 },
  { id: 'dime', cents: 10, mm: 17.91 },
  { id: 'quarter', cents: 25, mm: 24.26 },
  { id: 'dollar', cents: 100, mm: 0 },
];
export const coinById = (id: CoinId) => COINS.find((c) => c.id === id)!;

export type MoneyWordId = CoinId | 'save' | 'piggy-bank';
/** `eq`: đổi được bao nhiêu, hiện dưới từ trên thẻ (từ không phải tiền thì không có). */
export const MONEY_WORDS: Record<MoneyWordId, { text: string; ipa: string; vi: string; eq?: string }> = {
  penny: { text: 'penny', ipa: '/ˈpeni/', vi: nfc('đồng 1 xu'), eq: '1 penny = 1 cent' },
  nickel: { text: 'nickel', ipa: '/ˈnɪkəl/', vi: nfc('đồng 5 xu'), eq: '1 nickel = 5 pennies' },
  dime: { text: 'dime', ipa: '/daɪm/', vi: nfc('đồng 10 xu'), eq: '1 dime = 10 pennies' },
  quarter: { text: 'quarter', ipa: '/ˈkwɔːrtər/', vi: nfc('đồng 25 xu'), eq: '1 quarter = 25 cents' },
  dollar: { text: 'dollar', ipa: '/ˈdɑːlər/', vi: nfc('tờ 1 đô la'), eq: '1 dollar = 4 quarters' },
  save: { text: 'save', ipa: '/seɪv/', vi: nfc('để dành tiền') },
  'piggy-bank': { text: 'piggy bank', ipa: '/ˈpɪɡi bæŋk/', vi: nfc('heo đất') },
};

/** name = thả đúng đồng được gọi tên; save = để dành vừa đủ số xu, được ghép nhiều đồng. `word` = từ hiện trên thẻ khi xong lượt. */
export type MoneyRound = { word: MoneyWordId; ask: string; vi: string; audio: string } & ({ kind: 'name'; coin: CoinId } | { kind: 'save'; cents: number });
const save = (cents: number, word: MoneyWordId): MoneyRound =>
  ({ kind: 'save', cents, word, ask: `Save ${cents} cents!`, vi: nfc(`Bé để dành cho đủ ${cents} xu nhé!`), audio: `en/save-${cents}` });
export const MONEY_ROUNDS: MoneyRound[] = [
  ...COINS.map((c): MoneyRound => ({ kind: 'name', coin: c.id, word: c.id, ask: `Put the ${c.id} in the piggy bank!`,
    vi: nfc(`Bé cho heo ăn ${c.mm ? 'đồng' : 'tờ'} ${c.id} nhé!`), audio: `en/put-${c.id}` })),
  save(10, 'save'),
  save(25, 'piggy-bank'),
];

export const EN_SAY = { great: 'en/great', tryAgain: 'en/try-again', tooMuch: 'en/too-much', end: 'en/hooray' };
/** Mọi file trò này cần đọc. */
export const MONEY_AUDIO = [...MONEY_ROUNDS.map((r) => r.audio), ...Object.keys(MONEY_WORDS).map((w) => `en/${w}`), ...Object.values(EN_SAY)];

// Bài ck · qu (Minh yêu cầu 2026-12-24, chủ đề Oxford Phonics World 4, Unit 5). Từ, phiên âm, nghĩa tiếng Anh lấy nguyên văn từ danh sách Minh đưa;
// phiên âm "rocket" kiểu Anh (/ɒ/), khớp giọng đọc Anh-Anh (Minh chốt 2026-12-24: giữ nguyên).
export type PhonicsSound = 'ck' | 'qu';
export const PHONICS_SOUNDS: PhonicsSound[] = ['ck', 'qu'];
/** `id` cũng là chữ của từ (tên file ghi âm, chữ hiện cho bé). `def`: nghĩa tiếng Anh, `vi`: nghĩa tiếng Việt. */
export type PhonicsWord = { id: 'duck' | 'rocket' | 'queen' | 'quilt'; sound: PhonicsSound; ipa: string; def: string; vi: string };
export const PHONICS_WORDS: PhonicsWord[] = [
  { id: 'duck', sound: 'ck', ipa: '/dʌk/', def: 'a bird that can swim in water and has a wide, flat beak.', vi: nfc('con vịt') },
  { id: 'rocket', sound: 'ck', ipa: '/ˈrɒk.ɪt/', def: 'a vehicle that travels into space. It moves very fast.', vi: nfc('tên lửa') },
  { id: 'queen', sound: 'qu', ipa: '/kwiːn/', def: 'a woman who rules a kingdom or is married to a king.', vi: nfc('nữ hoàng') },
  { id: 'quilt', sound: 'qu', ipa: '/kwɪlt/', def: 'a warm blanket made by sewing pieces of fabric together.', vi: nfc('chăn bông') },
];
export const PHONICS_SAY = { ask: 'en/find-letters', end: 'en/you-did-it' };
export const PHONICS_AUDIO = [...PHONICS_WORDS.flatMap((w) => [`en/${w.id}`, `en/${w.id}-def`]), PHONICS_SAY.ask, PHONICS_SAY.end, EN_SAY.great, EN_SAY.tryAgain];

// Bài "Hello, Butterfly" (Minh yêu cầu 2026-12-24): trò "Làm sơ đồ tư duy". 7 từ, nghĩa tiếng Anh, phiên âm lấy nguyên văn từ danh sách Minh đưa.
// Danh sách chỉ có phiên âm của spotted, striped (kiểu Anh, khớp giọng đọc). Minh chốt 2026-12-24: giữ nguyên, không thêm phiên âm cho từ khác;
// trò sơ đồ không hiện phiên âm. Nghĩa tiếng Việt (`vi`) do Claude viết, Minh chốt 2026-12-24 (big "to, lớn", spotted "có chấm", green "màu xanh lá").
export type ButterflyWordId = 'big' | 'small' | 'red' | 'green' | 'spotted' | 'striped' | 'new';
/** `id` cũng là chữ của từ. `ipa` chỉ có khi danh sách có. */
export type DescWord = { id: ButterflyWordId; ipa?: string; def: string; vi: string };
export const BUTTERFLY_WORDS: DescWord[] = [
  { id: 'big', def: 'large in size.', vi: nfc('to, lớn') },
  { id: 'small', def: 'little in size.', vi: nfc('nhỏ') },
  { id: 'red', def: 'a color like an apple or a strawberry.', vi: nfc('màu đỏ') },
  { id: 'green', def: 'a color like grass or leaves.', vi: nfc('màu xanh lá') },
  { id: 'spotted', ipa: '/ˈspɒtɪd/', def: 'having small, round marks or dots.', vi: nfc('có chấm') },
  { id: 'striped', ipa: '/straɪpt/', def: 'having long lines of different colors.', vi: nfc('có sọc') },
  { id: 'new', def: 'recently made, bought, or used for the first time.', vi: nfc('mới') },
];
/** Sơ đồ tư duy của một bài: chủ đề ở giữa, các nhánh quanh chủ đề. `vi`: nhãn nhánh (chữ cho người lớn đọc cùng bé, không có tiếng đọc). */
export type EnMap = { center: { text: string; audio: string }; branches: { id: string; vi: string; words: ButterflyWordId[] }[] };
// Tên 4 nhánh và cách chia nhánh do Claude đề xuất, Minh chốt 2026-12-24 giữ nguyên (cả nhánh "Mới" 1 từ). Câu "Hello, Butterfly!" Minh đồng ý.
export const BUTTERFLY_MAP: EnMap = {
  center: { text: 'Hello, Butterfly!', audio: 'en/hello-butterfly' },
  branches: [
    { id: 'size', vi: nfc('To, nhỏ'), words: ['big', 'small'] },
    { id: 'color', vi: nfc('Màu sắc'), words: ['red', 'green'] },
    { id: 'pattern', vi: nfc('Chấm, sọc'), words: ['spotted', 'striped'] },
    { id: 'new', vi: nfc('Mới'), words: ['new'] },
  ],
};
/** Câu tiếng Anh của trò sơ đồ: chữ trên màn và file đọc phải khớp nhau (test đối chiếu với metadata). Claude viết, Minh đồng ý 2026-12-24. */
export const MINDMAP_SAY = { ask: { text: "Let's make a mind map!", audio: 'en/make-mindmap' }, end: { text: 'Hooray! You did it!', audio: PHONICS_SAY.end } };
export const BUTTERFLY_AUDIO = [...BUTTERFLY_WORDS.flatMap((w) => [`en/${w.id}`, `en/${w.id}-def`]), BUTTERFLY_MAP.center.audio, MINDMAP_SAY.ask.audio, MINDMAP_SAY.end.audio, EN_SAY.tryAgain];

// Sách Raz-Kids Level A (Minh giao 2026-12-24: thư mục docs/Razkids Level A-K2, kèm giáo án 20 buổi của Fly English Group).
// Mỗi cuốn một toa, hai bước: đọc sách (giáo án: "Read, correct pronunciation, discuss together") rồi làm sơ đồ tư duy, mỗi trang một nhánh,
// và nghe lại để tập thuyết trình ("Make mindmap and presentation"). Minh chọn cách làm này 2026-12-24.
// Tên sách và câu của từng trang chép nguyên văn từ sách (bản PDF Minh đưa). Sách không có phiên âm nên không ghi phiên âm.
// Hình tự vẽ (src/bookArt.tsx), không lấy ảnh hay tranh của sách.
/** Một trang sách. `key`: từ chính của trang, có trong câu: là chữ trên nhánh sơ đồ, tên hình. `vi`: nghĩa tiếng Việt của `key`. */
export type BookPage = { key: string; text: string; vi: string };
export type EnBook = { id: string; title: string; pages: BookPage[] };
const page = (key: string, text: string, vi: string): BookPage => ({ key, text, vi: nfc(vi) });
// TODO(chuan): nghĩa tiếng Việt (`vi`) của hai cuốn dưới do Claude viết, chờ Minh duyệt. Hỏi riêng: sister là "em gái" (tranh sách vẽ em nhỏ hơn
// Carlos) hay "chị gái"; ride là "chuyến xe" hay "được chở đi"; storm là "cơn bão" hay "cơn giông".
export const CARLOS_BOOK: EnBook = {
  id: 'carlos', title: 'Carlos Goes to School',
  pages: [
    page('backpack', 'I get my backpack.', 'ba lô'),
    page('pencils', 'I get my pencils.', 'bút chì'),
    page('ruler', 'I get my ruler.', 'thước kẻ'),
    page('eraser', 'I get my eraser.', 'cục tẩy'),
    page('crayons', 'I get my crayons.', 'bút sáp màu'),
    page('sweater', 'I get my sweater.', 'áo len'),
    page('sister', 'I get my sister.', 'em gái'),
    page('lunch', 'I get my lunch.', 'bữa trưa'),
    page('hug', 'I get my hug.', 'cái ôm'),
    page('ride', 'I get my ride.', 'chuyến xe'),
  ],
};
export const SPRING_BOOK: EnBook = {
  id: 'spring', title: 'Spring Weather',
  pages: [
    page('fog', 'The fog comes.', 'sương mù'),
    page('clouds', 'The clouds come.', 'mây'),
    page('storm', 'The storm comes.', 'cơn bão'),
    page('rain', 'The rain comes.', 'mưa'),
    page('wind', 'The wind comes.', 'gió'),
    page('sun', 'The sun comes.', 'mặt trời'),
    page('flowers', 'The flowers come.', 'hoa'),
    page('spring', 'The spring comes.', 'mùa xuân'),
  ],
};
// TODO(chuan): nghĩa tiếng Việt của He Runs do Claude viết, chờ Minh duyệt. Hỏi riêng: home là "nhà" hay "về nhà" (câu "He runs home." = chạy về nhà);
// store là "cửa hàng" (tranh sách là hiệu sách) hay "hiệu sách".
export const HE_RUNS_BOOK: EnBook = {
  id: 'he-runs', title: 'He Runs',
  pages: [
    page('bus', 'He runs to the bus.', 'xe buýt'),
    page('train', 'He runs to the train.', 'tàu hoả'),
    page('boat', 'He runs to the boat.', 'thuyền'),
    page('plane', 'He runs to the plane.', 'máy bay'),
    page('school', 'He runs to the school.', 'trường học'),
    page('store', 'He runs to the store.', 'cửa hàng'),
    page('pool', 'He runs to the pool.', 'bể bơi'),
    page('home', 'He runs home.', 'nhà'),
  ],
};
/** Câu tiếng Anh của trò đọc sách. "Let's read!" do Claude viết, chờ Minh duyệt (TODO(chuan) ở docs/chuan-tieng-viet.md mục 9). */
export const BOOK_SAY = { read: { text: "Let's read!", audio: 'en/lets-read' } };
const bookLesson = (book: EnBook): EnLesson => ({ id: `en-book-${book.id}`, kind: 'en', game: 'book', title: book.title, book,
  audio: [S.pickHelpEn.audio, BOOK_SAY.read.audio, MINDMAP_SAY.ask.audio, MINDMAP_SAY.end.audio, EN_SAY.tryAgain, ...bookAudio(book)] });

/** `game`: trò mở khi bấm toa. `book`: chỉ bài sách (game 'book'). */
export type EnLesson = { id: string; kind: 'en'; game: 'money' | 'phonics' | 'mindmap' | 'book'; title: string; audio: string[]; book?: EnBook };
// Sách đứng theo thứ tự giáo án; Hello, Butterfly là cuốn thứ 4 nên đứng sau ba cuốn đầu.
export const ALL_EN_LESSONS: EnLesson[] = [
  { id: 'en-money', kind: 'en', game: 'money', title: 'Money', audio: [S.pickHelpEn.audio, ...MONEY_AUDIO] },
  { id: 'en-ck-qu', kind: 'en', game: 'phonics', title: 'ck · qu', audio: [S.pickHelpEn.audio, ...PHONICS_AUDIO] },
  bookLesson(CARLOS_BOOK),
  bookLesson(SPRING_BOOK),
  bookLesson(HE_RUNS_BOOK),
  { id: 'en-butterfly', kind: 'en', game: 'mindmap', title: 'Hello, Butterfly', audio: [S.pickHelpEn.audio, ...BUTTERFLY_AUDIO] },
];
/** Bé làm theo lời đọc nên bài chỉ hiện khi phát được mọi file, kể cả câu hướng dẫn của tab. */
export const playableLessons = (lessons: EnLesson[], ok: (file: string) => boolean) => lessons.filter((l) => l.audio.every(ok));
/** Bản build: chỉ file đã duyệt. Bản dev phát mọi file, nên luôn hiện đủ bài để người lớn nghe duyệt (#duyet). */
export const EN_LESSONS = playableLessons(ALL_EN_LESSONS, canPlay);
