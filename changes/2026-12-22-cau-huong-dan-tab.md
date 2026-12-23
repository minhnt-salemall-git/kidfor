# 2026-12-22 — Câu hướng dẫn cho tab Chữ, Vần, Đọc

## Yêu cầu
Minh: "có, tạo câu hướng dẫn cho ba tab còn lại" (câu do Claude đề xuất, Minh đồng ý).

## Đã làm
- Ghi âm TTS speecher.org Universal, meta `chua-duyet`, đều khác bản bỏ dấu:
  - Chữ: "Bé chọn một chữ để tô nhé!" (`help/pick`, câu có sẵn trong app nhưng trước giờ thiếu tệp)
  - Vần: "Bé chọn một vần để tô nhé!" (`help/pick-van`)
  - Đọc: "Bé chọn một bài để đọc nhé!" (`help/pick-doc`)
- `strings.ts`, `Picker.tsx`: nút 🔊 phát đúng câu của tab đang mở.

## Test
- `content.test.ts`: cả 4 câu của 4 tab có tệp và metadata khớp chữ.

## Còn mở
- Minh nghe duyệt 3 câu ở `#duyet`, mục "Câu hướng dẫn"; bản build chỉ phát sau khi duyệt.
