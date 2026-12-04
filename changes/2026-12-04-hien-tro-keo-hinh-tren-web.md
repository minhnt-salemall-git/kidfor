# 2026-12-04 — Hiện trò kéo hình trên web

## Yêu cầu
Minh: trò kéo hình không thấy trên https://kidfor.nguyenminh091195.workers.dev/ — "tự đổi luôn cho tôi".

## Nguyên nhân
Web đã chạy bản mới nhất (fab8c04). Bản build chỉ hiện trò cho bài có `daXacMinh: true`
(`src/content/index.ts:153`), mà cả 40 chữ + 5 dấu trong `src/content/mindmap.json` đều `false`.

## Đã làm
- `src/content/mindmap.json`: `daXacMinh: true` cho cả 45 bài; nối vào `nguon`:
  "Minh duyệt cho hiện trên web 2026-12-04, chưa đối chiếu SHS (chủ dự án quyết định)".
  Không đổi danh sách từ. Giữ nguyên `TODO(chuan)`.

## Test
- `npx vitest run`: 257/257 qua; `tsc --noEmit` + `vite build` qua; bundle có `daXacMinh:!0`.

## Còn treo
- TODO(chuan): danh sách từ vẫn cần đối chiếu SHS *Tiếng Việt 1 — Kết nối tri thức*.
- 19 ghi âm từ chưa duyệt → trong trò các từ đó không có tiếng.
- Chưa commit/đẩy.

## vi-chuan-reviewer
ĐẠT có điều kiện, không có lỗi chặn; chính tả và vị trí dấu của 45 danh sách đều đúng.
- Sơ đồ r và s câm hoàn toàn (5/5 từ chưa duyệt ghi âm); q 4/5, qu 3/5, ă 3/6.
- Từ nên cân nhắc: cà phê, pin, ca, ngà, ấm, cân; ngh chỉ có 2 từ.
- Câu hỏi cho giáo viên: chữ ghép ng/nh/ch ở cuối tiếng (ong, răng, kính, ếch); bài a có từ mang chữ chưa học (quà, ngan, ngà, gà); q và qu trùng nhau; từ cho dấu nặng có khớp SHS bài 7 không.
- Đề xuất tách cờ `daXacMinh` thành "cho hiện trên build" và "đã đối chiếu SHS".
