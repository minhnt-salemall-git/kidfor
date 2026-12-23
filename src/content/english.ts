// Tab Tiếng Anh (Minh yêu cầu 2026-12-23). Bài đầu tiên: 7 từ về tiền, trò "Cho heo đất ăn".
// Từ và phiên âm (giọng Mỹ) lấy nguyên từ danh sách Minh đưa. Luật nội dung: docs/chuan-tieng-viet.md mục 9.
import { canPlay } from '../audio';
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

export type EnLesson = { id: string; kind: 'en'; title: string; audio: string[] };
/** Bé làm theo lời đọc nên bài chỉ lên bản build khi đã duyệt đủ mọi file, kể cả câu hướng dẫn của tab; bản dev luôn hiện để người lớn nghe duyệt (#duyet). */
export const EN_LESSONS: EnLesson[] = [{ id: 'en-money', kind: 'en' as const, title: 'Money', audio: [S.pickHelpEn.audio, ...MONEY_AUDIO] }].filter((l) => l.audio.every(canPlay));
