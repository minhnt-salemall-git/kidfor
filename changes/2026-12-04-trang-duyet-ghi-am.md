# 2026-12-04 — Trang duyệt ghi âm (chỉ bản dev)

Yêu cầu: "Làm một trang duyệt nhỏ (chỉ chạy ở dev) liệt kê file chưa duyệt, có nút nghe và nút duyệt, để làm nhanh hơn."

Bối cảnh: web thật không có tiếng vì bản build chỉ phát file `trangThai: "da-duyet"` có đủ người đọc, người duyệt,
ngày duyệt (`src/audio.ts`); hiện còn 161 file chưa duyệt. Trò "Kéo hình vào đúng từ" không hiện vì cả 45 bảng
trong `mindmap.json` đều `daXacMinh: false` (trang này chưa xử lý phần đó).

## Đã làm
- Mở `pnpm dev` → `http://localhost:5173/#duyet`.
- Bốn mục: Chữ cái, Dấu thanh, Câu hướng dẫn, Từ, mỗi mục có đếm số file còn lại. Mặc định chỉ hiện file chưa duyệt, có ô để hiện cả file đã duyệt.
- Mỗi dòng: nút ▶ nghe, chữ/từ, cách đọc, nguồn, ghi chú cũ, ô người đọc, ô ghi chú, các nút:
  - **✓ Duyệt**: chỉ bấm được khi đã nghe **hết** file trong lần mở trang này (sự kiện `ended`) và đã chọn "Đã so sánh 2 bản" hoặc "Chỉ có 1 bản" (chuẩn mục 5). Cần tên người duyệt và người đọc; nếu người đọc trùng người duyệt thì trang hỏi xác nhận. Ghi `nguoiDoc`, `nguoiDuyet`, `ngayDuyet` (ngày trên máy), `trangThai: "da-duyet"`. Ghi chú mới đặt trước ghi chú cũ; ghi chú cũ được giữ lại, chỉ bỏ dấu `TODO(chuan):`.
  - **✗ Không đạt**: bắt buộc ghi lý do. File vẫn `chua-duyet`, lý do được thêm vào cuối ghi chú cũ.
  - **Bỏ duyệt** (file đã duyệt): bắt buộc ghi lý do, đưa file về `chua-duyet`.
- Tên người duyệt được nhớ trong localStorage của trình duyệt dev.
- Phần ghi tệp do plugin Vite chỉ chạy khi `serve` đảm nhiệm. Plugin chỉ nhận đường dẫn `letters|tones|help|words/<tên>.mp3`, chỉ nhận yêu cầu cùng nguồn (bắt buộc `Sec-Fetch-Site: same-origin`, nên script/curl không duyệt hộ được), và giữ kiểu xuống dòng của từng `meta.json` (letters là CRLF).
- Bản build không có trang này (`import.meta.env.DEV`). Đã kiểm tra: không có `__duyet` hay "Duyệt ghi âm" trong `dist/assets`.

## Tệp thay đổi
- Mới: `src/dev/duyet.ts`, `src/dev/duyet.test.ts`, `src/dev/DuyetAudio.tsx`, `src/dev/duyet.css`, `tools/duyet-plugin.mjs`, `tools/duyet-plugin.d.mts`.
- Sửa: `src/main.tsx` (nạp trang khi `#duyet` ở dev), `vite.config.ts` (đăng ký plugin).

## Test đã chạy
- `vitest run`: 252/252 pass (có 7 test mới cho logic duyệt, gồm điều kiện đã nghe và số bản). `tsc --noEmit` sạch. `vite build` thành công.
- Chạy thử thật: trang tải đủ 4 mục. API từ chối khi thiếu người duyệt, khi đường dẫn có `../`, và khi yêu cầu đến từ nguồn khác. Một lần ghi thử "Không đạt" chỉ đổi đúng 1 dòng; sau đó đã `git checkout` trả `letters/meta.json` về nguyên trạng.

## Duyệt chuẩn (vi-chuan-reviewer)
- Lần 1: CHƯA ĐẠT. Nút Duyệt bấm được khi chưa nghe; duyệt thì xoá ghi chú cũ; chưa có bước chọn số bản; script gửi thẳng được. Đã sửa cả bốn điểm.
- Lần 2: công cụ ĐẠT. Cả nhánh vẫn chờ Minh xác nhận dữ liệu a, ă, â (xem dưới).
- Reviewer phát hiện `letters/meta.json` đang có a, ă, â đã duyệt (người đọc = người duyệt = "minh", lúc 12:06:56). Đây không phải lần ghi thử của Claude (lần đó dùng tên "TEST", ghi "Không đạt", đã trả lại bằng git). Claude không hoàn tác, chờ Minh xác nhận.

## Chỉnh theo yêu cầu (lần 2)
- Bấm Duyệt / Không đạt không còn tải lại trang. Nguyên nhân: `audio.ts` nạp `meta.json` qua `import.meta.glob`, nên khi tệp đổi Vite reload. Plugin giờ bỏ qua cập nhật HMR cho `meta.json` mà chính nó vừa ghi (trong 3 giây).
- Mặc định chọn "Chỉ có 1 bản" (Minh yêu cầu); đổi sang "Đã so sánh 2 bản" khi có bản thứ hai.
- Thử thật: ghi "Không đạt" vào `tones/meta.json` → trang không tải lại, ô "Chỉ có 1 bản" vẫn được chọn → đã `git checkout` trả `tones/meta.json` về nguyên trạng. Không đụng tới `letters/` và `words/` (Minh đang duyệt).

## Nghe và đổi sang bản khác (lần 3, Minh chọn "Nghe thử bản Lan trên trang")
- Mục Từ còn 19 file: 17 "Không đạt" (r, s, tr đọc sai; dấu của quạ/quả/quạt) và 2 chưa duyệt. Có thêm ô lọc "Chỉ file không đạt"; tab hiện số file không đạt.
- Mỗi file chưa duyệt có bản khác trong `audio-src/tts/<giọng>/` thì hiện nút "▶ Bản Lan" kèm độ dài file, và nút "Dùng bản này". Nút này chỉ bấm được sau khi đã nghe hết bản đó.
- Khi đổi: plugin cất file đang dùng sang `audio-src/da-thay/<thời điểm>/…` (bản trong `public/` đã qua xử lý, khác bản gốc), chép bản mới vào, ghi `nguon` và `nguoiDoc` mới. File chuyển về `chua-duyet`, ghi chú thêm dòng "Đổi sang bản Lan… Cần nghe lại và duyệt". Sau khi đổi, ô "Đã so sánh 2 bản" được chọn sẵn.
- Logic thuần `applySwap`, `isVoice` trong `src/dev/duyet.ts`, có 3 test mới. API mới chỉ chạy ở dev: `GET /__duyet/alt/<giọng>/<file>`, `POST /__duyet/swap` (chỉ nhận yêu cầu cùng nguồn).
- Đo bằng ffprobe: bản Lan của cả 17 từ chỉ dài 0,18–0,31 s, trong khi bản đang dùng dài 0,53–0,80 s. Rất có thể bản Lan bị cụt (khớp với nhận xét ngày 03/12). Chưa đổi file nào; Minh nghe và quyết định.
- `vitest run`: 255/255 pass. `tsc --noEmit` sạch. Đã thử trên trang: lọc đúng 17 file, nghe được bản Lan, hiện độ dài.

Reviewer: ĐẠT. Đã sửa theo góp ý:
- "Dùng bản này" cần nghe hết **cả** bản đang dùng lẫn bản Lan, nên chọn sẵn "Đã so sánh 2 bản" sau khi đổi là đúng sự thật.
- Ghi chú khi đổi giữ "nguồn trước" và ghi rõ bản mới là bản gốc, chưa cắt khoảng lặng/chuẩn hoá âm lượng.
- Không cho đổi file đang `da-duyet` (phải Bỏ duyệt trước).
- Tên dịch vụ lấy từ bảng `VOICES`; gặp giọng lạ thì báo lỗi.
- Mục Chữ cái tạm ẩn nút đổi sang TTS (đang là giọng người, chưa chốt một giọng).
- 255/255 test pass, `tsc` sạch.

## Xử lý bản Lan bị cụt (lần 4)
- Minh nghe: bản Lan "có vẻ đúng nhưng hơi cụt".
- Đo độ to theo từng 50 ms: bản Lan hết file khi giọng vẫn còn to (−21 đến −34 dB), tức là bị cắt ngay lúc tạo trên speecher.org. Phần âm đã mất không khôi phục được.
- Viết `tools/xu-ly-ban-tts.sh`, xử lý giống bản đang dùng: fade 40 ms cuối, thêm 180 ms lặng, loudnorm −16 LUFS, mono 24 kHz 96 kbps. Từ 17 bản Lan tạo 2 bộ ứng viên (chỉ trong `audio-src/`, không đóng gói, không ghi vào `public/`):
  - `audio-src/tts/lan-xl/words/`: 0,34–0,47 s.
  - `audio-src/tts/lan-cham/words/`: thêm atempo 0,85 (giữ cao độ), 0,40–0,55 s.
- Trang duyệt hiện cả 3 bản: "Lan (gốc)", "Lan (đã xử lý)", "Lan (chậm 85%)". Đổi sang bản đã xử lý thì cách xử lý được ghi vào `nguon`. `currentVoice` nhận giọng theo đường dẫn trong `nguon`.
- 257/257 test pass, `tsc` sạch. Đã thử trên trang: hiện 3 bản kèm độ dài.
- Reviewer: ĐẠT. Đã sửa: mô tả `xuLy` khớp đúng bộ lọc (thêm fade vào 30 ms; bản chậm có ~212 ms lặng; ghi rõ không cắt khoảng lặng đầu); script kiểm tra tempo (0,5–2) và tên giọng.
- Cần người nghe xác nhận: bản chậm 85% có làm thanh hỏi/ngã bị nhoè không; nếu dùng thì cả bộ `words/` có nên cùng một tốc độ không.

## Câu hỏi còn mở
- Nếu cả bản đã xử lý vẫn cụt: cần tạo lại trên speecher.org với mẹo cho giọng không bị cắt (ví dụ thêm dấu chấm hoặc dấu cách sau từ), hoặc thu giọng người.
- Có cho đổi chữ cái sang TTS không? Cần chốt một giọng (chuẩn mục 5 `[XÁC MINH]`).
- Nếu bản Lan cũng không đạt: cần thu giọng người, hoặc tạo bằng một giọng TTS khác phân biệt được r/d, s/x, tr/ch.
- Nếu dùng bản Lan: app sẽ có 2 giọng, trái với mục tiêu "một giọng cho toàn bộ app" của chuẩn mục 5.
- a, ă, â: Minh có thật sự đã nghe và duyệt không? Giọng trong `hn_bang_chu_cai.mp3` có phải của Minh không? Nếu không, cần sửa `nguoiDoc`, hoặc chạy `git checkout -- public/audio/letters/meta.json` rồi duyệt lại.
- 29 file chữ cái chưa ghi người đọc (`nguon: hn_bang_chu_cai.mp3`). Cần biết ai đọc bản thu đó.
- Mỗi âm hiện chỉ có 1 bản, trong khi chuẩn yêu cầu ít nhất 2 bản để chọn. Người duyệt cần quyết định và ghi vào ghi chú.
- Có cần làm thêm phần xác minh danh sách từ cho trò chơi (`daXacMinh`) trên trang này không?
