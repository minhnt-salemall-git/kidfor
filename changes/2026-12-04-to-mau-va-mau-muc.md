# 2026-12-04 — Tô mẫu trước khi bé tô, chọn màu mực

Yêu cầu: "Hiện thao tác tô chữ trước để các bé biết cách tô chữ đó thế nào, có thêm lựa chọn màu chữ."

## Đã làm
- **Tô mẫu**: vào màn Tô chữ, app tự vẽ mẫu từng nét: đầu bút chạy dọc nét theo đúng thứ tự và chiều nét trong dữ liệu chữ (`SAMPLES`, lấy từ `src/content`), mỗi nét hiện số thứ tự ở điểm đầu, giữa hai nét dừng 0,5 s. Không thêm dữ liệu nét nào mới.
  - Nút 👀 ("Xem cách tô") cho xem lại; bấm cũng xoá phần bé đã tô.
  - Bé chạm vào bảng thì mẫu dừng ngay và bé tô luôn (không bắt chờ).
- **Màu mực**: nút tròn màu → mở 6 ô màu (xanh dương, đỏ, xanh lá, tím, cam, hồng). Màu áp cho nét đã tô, nét mẫu, đầu bút và mũi tên hướng dẫn. Lưu trên máy (Dexie `settings.inkColor`), không gửi đi đâu. Hình chữ không đổi.

## Tệp thay đổi
- `src/tracing.ts` — `DEMO`, `demoAt()` (hàm thuần tính vị trí bút mẫu theo thời gian).
- `src/core.test.ts` — 5 test cho `demoAt` (viết trước).
- `src/screens/Trace.tsx` — hoạt ảnh tô mẫu, nút 👀, bảng chọn màu `INKS`.
- `src/db.ts` — cài đặt `inkColor`.
- `src/styles.css` — `--ink`, `.pen`, `.ink-picker`, `.ink-list`.

## Test đã chạy
- `vitest run`: 245/245 pass. `tsc -b` sạch. `vite build` thành công.
- Chạy thử trên trình duyệt (1024×768 và 390×760): mẫu chạy đúng thứ tự nét, đổi màu được và giữ sau khi tải lại.

## Duyệt chuẩn (vi-chuan-reviewer)
- Kết luận: ĐẠT. Mẫu đi đúng thứ tự và chiều nét trong dữ liệu; nhãn tiếng Việt đúng, NFC; không TTS, không gửi dữ liệu ra ngoài.
- Đã sửa theo góp ý: test tô mẫu chạy trên mọi bài trong `SAMPLES` và kiểm tra bút không chạy lùi; trả lại kiểu xuống dòng LF như bản gốc.

## Câu hỏi còn mở
- (Cần giáo viên xác nhận) Có nên bỏ màu đỏ không? Trên lớp, màu đỏ thường là bút chữa bài của cô.
- Tốc độ bút mẫu (~3,5 li/giây) và thời gian dừng giữa nét là số tạm, cần chỉnh khi thử với trẻ.
- Chưa có lời đọc kèm khi tô mẫu (ví dụ "Bé xem cô tô nhé!"); nếu muốn cần thu âm `help/demo.mp3` theo quy trình duyệt âm thanh.
