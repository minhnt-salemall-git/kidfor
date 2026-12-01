# 2026-12-01 — Cắt file ghi âm chữ cái từ bản đọc bảng chữ cái

## Làm gì

- Nguồn: `hn_bang_chu_cai.mp3` do người dùng cung cấp (chuyển từ `public/audio/` sang `audio-src/` để không bị đóng gói vào app).
  File dài ~78 s (header ghi sai 57 s): 0,5–9,2 s là đoạn mở đầu, 10,5–12,5 s là tiếng chuông, sau đó là 29 đoạn ngắn.
- Cắt 29 đoạn theo khoảng lặng (ffmpeg silencedetect −35 dB, ≥ 0,25 s), lùi 80 ms đầu, thêm 180 ms cuối, chuẩn hoá âm lượng
  (loudnorm −16 LUFS), fade 30/60 ms, mono 96 kbps → `public/audio/letters/<id>.mp3`, gán theo thứ tự bảng chữ cái.
- `public/audio/letters/meta.json`: chữ, cách đọc, đoạn trong bản gốc, người đọc/người duyệt/ngày duyệt (đang để trống), `trangThai: "chua-duyet"`.
- `audio-src/kiem-tra-chu-cai.html`: trang nghe đối chiếu 29 file.
- Test: mỗi chữ có file + metadata khớp `sound`; `release:check` chặn file chưa duyệt.

## Review (vi-chuan-reviewer): CHƯA ĐẠT

- Đã sửa: file chưa duyệt đến tay bé → `audio.ts` chỉ phát file đã duyệt trong bản build (dev phát tất cả để duyệt);
  PWA không precache mp3 nữa (cache khi phát). Thêm `audio-src/` vào `.gitignore`. Thêm test meta.json (29 mục, không trùng, NFC, có nguồn).
- Chưa sửa được (cần người nghe): y.mp3 chỉ 0,31 s, nghi chỉ đọc một tiếng thay vì "i dài"; metadata người đọc/duyệt/ngày duyệt; mỗi âm cần ≥ 2 bản.

## Test

- `npm test` 144/144, `tsc` OK.

## Câu hỏi mở

- Chưa ai nghe xác nhận từng file đúng chữ và **đọc theo âm** ("bờ") chứ không đọc tên chữ ("bê") — bản tên "bảng chữ cái" thường đọc tên chữ.
- Đoạn cuối (y) chỉ dài 0,31 s, ngắn bất thường so với "i dài".
- Mỗi âm theo chuẩn cần ≥ 2 bản thu để giáo viên chọn; hiện chỉ có 1.
- Từ khoá (`words/`), hướng dẫn (`help/`), khen/động viên chưa có ghi âm — không tạo được từ bản đọc bảng chữ cái.
