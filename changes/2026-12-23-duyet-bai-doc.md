# 2026-12-23 — Minh duyệt bài đọc và ghi âm

## Yêu cầu
Claude hỏi: "Bạn đã nghe đủ 295 ghi âm đó và duyệt luôn chữ của 32 bài đọc mới chưa? Nếu rồi, tôi sửa ghi chú, bật 32 bài đọc rồi commit và
push." Minh trả lời: "tôi đã duyệt".

## Đã làm
- `src/content/doc.json`: 32 đoạn Bài 31–61 và 65 đổi `daXacMinh` thành `true`; cả 49 đoạn hiện ở bản build. Chữ các đoạn không đổi.
- `public/audio/doc/meta.json` (243 mục), `public/audio/words/meta.json` (52 mục): chỉ sửa `ghiChu`, bỏ "TODO(chuan)" và ghi việc đã nghe
  duyệt, cùng mẫu với trang `#duyet`. Người duyệt, ngày duyệt, trạng thái và file mp3 không đổi.

## Kiểm tra
- `npx vitest run`: 1306/1306 đạt (lượt đầu có 3 file không nạp được vì nhiều lượt test chạy cùng lúc tranh cache; chạy riêng thì đạt).
  `tsc --noEmit`, `vite build`: không lỗi.
- `vi-chuan-reviewer`: ĐẠT, gồm 12 câu sửa ngày 2026-12-22. `/code-review low`: không có lỗi quan trọng.

## Còn lại
- 37 bảng từ của trò nối hình (`mindmap.json`) chưa duyệt, bản build chưa hiện.
- Bài 31 "Đàn gà" có trùng đoạn đọc của SHS không; bé học dấu hai chấm, ngoặc kép từ bài nào.
- 68 mục khác trong `words/meta.json` ghi `da-duyet` nhưng ghi chú vẫn là "Người lớn nghe kiểm tra… trước khi duyệt" (reviewer báo), chờ
  Minh xác nhận.
