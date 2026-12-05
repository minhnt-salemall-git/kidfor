// Mọi chuỗi tiếng Việt hiển thị/đọc cho bé (docs/chuan-tieng-viet.md mục 5, 8).
// `audio` là file thu sẵn trong public/audio/<audio>.mp3 — KHÔNG dùng TTS. Chưa có file thì app im lặng.
export type Line = { text: string; audio: string };

const line = (text: string, audio: string): Line => ({ text: text.normalize('NFC'), audio });
const nfc = (s: string) => s.normalize('NFC');

export const S = {
  pickTitle: nfc('Bé chọn chữ nào?'),
  pickTitleVan: nfc('Bé chọn vần nào?'),
  tabLetters: nfc('Chữ'),
  tabRhymes: nfc('Vần'),
  pickHelp: line('Bé chọn một chữ để tô nhé!', 'help/pick'),
  startHere: line('Bé bắt đầu từ chấm xanh nhé!', 'help/start'),
  reviewTitle: nfc('Ôn tập 5 từ'),
  reviewIntro: line('Mình cùng ôn 5 từ nhé!', 'help/review'),
  reviewDone: line('Bé giỏi quá! Hẹn bé lần sau nhé!', 'help/done'),
  seeYou: nfc('Hẹn bé lần sau nhé!'),
  later: nfc('Để sau'),
  play: nfc('Chơi ▶'),
  matchTitle: nfc('Nối hình với từ'),
  mindmapTitle: line('Kéo hình vào đúng từ', 'help/mindmap'),
  playAgain: line('Chơi lại', 'help/play-again'),
  nextLetter: nfc('Chữ tiếp'),
  sleep: nfc('Mèo con đi ngủ rồi. Hẹn bé lần sau nhé!'),
};

export const PRAISE: Line[] = ['Giỏi quá!', 'Tuyệt vời!', 'Bé làm đúng rồi!', 'Hay lắm!'].map((t, k) => line(t, `praise/${k + 1}`));
export const ENCOURAGE: Line[] = ['Gần đúng rồi, thử lại nhé!', 'Bé thử lần nữa nào!', 'Cố lên, sắp được rồi!'].map((t, k) => line(t, `encourage/${k + 1}`));
