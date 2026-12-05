# 2026-12-05 — Trò kéo hình: ảnh gợi ý cạnh chữ, hiện lại chữ + ảnh 5 giây

## Yêu cầu
Minh: bé chưa biết đọc chữ trong ô nên không chọn được đáp án đúng → ô chữ cần có ảnh nhỏ bên cạnh
để bé ghép theo hình; khi bé ghép đúng, hiện lại chữ cùng ảnh đúng trong 5 giây để bé nhớ thêm lần nữa.

## Đã làm
- `src/screens/Mindmap.tsx`
  - Mỗi ô từ: ảnh gợi ý nhỏ (`.mm-hint`) đứng trước chữ; ẩn khi ô đã ghép (ảnh to đã nằm trong ô).
  - Ghép đúng: lớp phủ `.mm-reveal` hiện ảnh to + từ (chữ vừa học vẫn tô đỏ qua `marks`) trong 5 giây,
    có thanh đếm lùi; chạm để đóng sớm. Lời khen phát trước, đọc từ sau 700 ms để không chồng tiếng.
  - Ô cuối cùng: chuyển bài sau khi lớp phủ đóng (thay cho `setTimeout(onDone, 1600)` cũ).
  - Tách component `Word` dùng chung cho ô và lớp phủ.
- `src/mindmap.ts`: hằng `REVEAL_MS = 5000`.
- `src/styles.css`: `.mm-label`, `.mm-hint`, `.mm-reveal*`, `@keyframes mm-countdown`.

## Test
- `npx tsc --noEmit` qua; `npx vitest run` 257/257 qua; `npx vite build` qua.
- Chưa chạy thử trên trình duyệt (màn chỉ vào được sau khi tô xong một chữ) — cần Minh xem trên máy tính bảng.

## Còn treo
- Ảnh gợi ý làm trò dễ hơn (ghép ảnh–ảnh). Nếu muốn bé tập nhìn chữ, có thể chỉ hiện gợi ý sau 1 lần sai.
- Chưa commit.

## vi-chuan-reviewer
ĐẠT, không lỗi chặn (NFC, tô đỏ chữ/dấu, không TTS, không chuỗi mới; `content:check` 214/214).
- Đã sửa theo góp ý: huỷ timer đọc từ và timer chuyển bài khi "chơi lại" hoặc rời màn.
- Cần giáo viên xác nhận: ảnh gợi ý có làm bé bỏ qua việc nhìn chữ không; nên hiện luôn hay chỉ sau 1 lần sai.
- Danh sách từ vẫn chưa đối chiếu SHS (như trước).
