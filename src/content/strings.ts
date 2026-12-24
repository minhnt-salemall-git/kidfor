// Mọi chuỗi tiếng Việt hiển thị/đọc cho bé (docs/chuan-tieng-viet.md mục 5, 8).
// `audio` là file thu sẵn trong public/audio/<audio>.mp3 — KHÔNG dùng TTS. Chưa có file thì app im lặng.
export type Line = { text: string; audio: string };

const line = (text: string, audio: string): Line => ({ text: text.normalize('NFC'), audio });
const nfc = (s: string) => s.normalize('NFC');

export const S = {
  pickTitle: nfc('Bé chọn chữ nào?'),
  pickTitleVan: nfc('Bé chọn vần nào?'),
  pickTitleSo: nfc('Bé chọn số nào?'),
  tabLetters: nfc('Chữ'),
  tabDigits: nfc('Số'),
  tabRhymes: nfc('Vần'),
  tabRead: nfc('Đọc'),
  tabEnglish: nfc('Tiếng Anh'),
  groupAll: nfc('Tất cả'),
  groupLetters: nfc('Chữ cái'),
  groupTones: nfc('Dấu thanh'),
  groupDigraphs: nfc('Chữ ghép'),
  learning: nfc('Đang học'),
  pickTitleDoc: nfc('Bé chọn bài đọc nào?'),
  readDone: nfc('Bé đọc xong rồi'),
  pickTitleEn: nfc('Bé học tiếng Anh nào!'),
  tryAgain: nfc('Bé thử lại nhé!'),
  tooMuch: nfc('Nhiều xu quá rồi, bé chọn đồng ít xu hơn nhé!'),
  goOn: nfc('Tiếp'),
  savedMoney: nfc('Hoan hô, bé đã để dành được tiền!'),
  findLetters: nfc('Bé tìm chữ còn thiếu nhé!'),
  lettersDone: nfc('Hoan hô, bé đã điền đủ chữ!'),
  // Hai câu của trò sơ đồ tiếng Anh: Claude viết, Minh đồng ý 2026-12-24.
  mapAsk: nfc('Bé kéo thẻ vào đúng nhánh nhé!'),
  mapDone: nfc('Hoan hô, bé đã làm xong sơ đồ tư duy!'),
  // Trò đọc sách Raz-Kids. TODO(chuan): các câu dưới do Claude viết, chờ Minh duyệt (docs/chuan-tieng-viet.md mục 9).
  stepRead: nfc('Đọc sách'),
  stepMap: nfc('Sơ đồ'),
  readAsk: nfc('Bé nghe rồi đọc theo nhé! Chạm vào chữ để nghe lại.'),
  toMap: nfc('Làm sơ đồ'),
  bookMapAsk: nfc('Bé kéo hình vào đúng chữ nhé!'),
  present: nfc('Thuyết trình'),
  presentAsk: nfc('Bé nói theo nhé!'),
  stop: nfc('Dừng'),
  pickHelp: line('Bé chọn một chữ để tô nhé!', 'help/pick'),
  pickHelpSo: line('Bé chọn một số để tô nhé!', 'help/pick-so'),
  pickHelpVan: line('Bé chọn một vần để tô nhé!', 'help/pick-van'),
  pickHelpDoc: line('Bé chọn một bài để đọc nhé!', 'help/pick-doc'),
  pickHelpEn: line('Bé chọn một trò để chơi nhé!', 'help/pick-en'),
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
  nextDigit: nfc('Số tiếp'),
  nextRhyme: nfc('Vần tiếp'),
  parent: nfc('Phụ huynh'),
  sleep: nfc('Mèo con đi ngủ rồi. Hẹn bé lần sau nhé!'),
};

export const PRAISE: Line[] = ['Giỏi quá!', 'Tuyệt vời!', 'Bé làm đúng rồi!', 'Hay lắm!'].map((t, k) => line(t, `praise/${k + 1}`));
export const ENCOURAGE: Line[] = ['Gần đúng rồi, thử lại nhé!', 'Bé thử lần nữa nào!', 'Cố lên, sắp được rồi!'].map((t, k) => line(t, `encourage/${k + 1}`));
