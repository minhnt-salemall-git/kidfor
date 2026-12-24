# Tab Tiếng Anh: giọng Anh-Anh, bản thứ hai cho 26 file, chốt các câu hỏi của bài Butterfly

Minh trả lời các câu hỏi của bài Hello, Butterfly (`changes/2026-12-24-hello-butterfly-mindmap.md`):
"1> Bạn tự tạo · 2. giữ nguyên và chuyển sang giọng đọc Kiểu Anh cho tôi · 3. big: "to, lớn", spotted: "có chấm", green: "màu xanh lá" ·
4. không đổi · 5. giữ · 6. đồng ý".

### Đã làm
- **Giọng Anh-Anh.** Kiểm speecher.org:
  - `tl=en` (cách app vẫn gọi) trả về đúng từng byte như `tl=en-GB`, giọng British (Received Pronunciation).
  - `tl=en-US` (giọng Mỹ) và `tl=en-AU` (giọng Úc) là hai giọng khác.
  - Tải lại "penny", "quarter", "Great job!" (bài Money, tạo 23/12) và "duck", "rocket", "spotted": cả 6 trùng byte với `en-GB`.
  - Vậy cả tab đã là giọng Anh-Anh từ đầu. Ghi "giọng Mỹ" trước đây là nhầm. Không phải tạo lại file nào; chỉ sửa ghi chú cho đúng.
- **Bản thứ hai** cho 26 file chưa duyệt (10 file bài ck · qu, 16 file bài Butterfly), theo mục 5 (hai thiết lập, cùng giọng):
  - Bản thường: `audio-src/tts/english-xl/`. Trùng từng byte với file đang dùng trong `public/audio/en/`.
  - Bản chậm 85%: `audio-src/tts/english-cham/`.
  - `src/dev/duyet.ts`: thêm hai giọng `english-xl` và `english-cham` vào `VOICES`. Trang `#duyet` hiện nút "▶ Anh-Anh (chậm 85%)" và "Dùng bản này" cho cả 26 file.
  - `public/audio/en/meta.json`, 26 mục:
    - `nguon` ghi giọng British và đường dẫn bản đang dùng.
    - `nguoiDoc` đổi thành "TTS speecher.org (British)".
    - `ghiChu` hướng dẫn nghe cả hai bản rồi chọn "Đã so sánh 2 bản".
    - 18 mục đã duyệt của bài Money giữ nguyên.
- **Bài Butterfly**: nghĩa của green đổi thành "màu xanh lá". Giữ "to, lớn" và "có chấm". Giữ tên, cách chia nhánh và hình "new".
  Gỡ các `TODO(chuan)` đã có câu trả lời trong `english.ts`, `strings.ts`. Test chốt giá trị mới.
- **Phiên âm** rocket, spotted, striped (kiểu Anh) giữ nguyên. Không thêm phiên âm cho big, small, red, green, new.
- `docs/chuan-tieng-viet.md` mục 9:
  - Ngoại lệ giọng đọc đổi thành giọng Anh-Anh (`tl=en-GB`), kèm ghi chú vì sao trước đây ghi nhầm là giọng Mỹ.
  - Thêm mục hai bản cho bài ck · qu và Butterfly.
  - Ghi các quyết định của Minh, gỡ các TODO đã trả lời, thêm 2 TODO mới (xem dưới).
- Bộ nhớ dự án của Claude: `tts-tieng-anh-giong-anh` (tạo file mới gọi rõ `tl=en-GB`, làm 2 bản) và `bai-tieng-anh-bo-vi-chuan-reviewer`.

### File
- Sửa: `src/dev/duyet.ts`, `src/content/english.ts`, `src/content/strings.ts`, `src/content/__tests__/english.test.ts`,
  `public/audio/en/meta.json`, `docs/chuan-tieng-viet.md`.
- Mới, ngoài git: `audio-src/tts/english-xl/en/` và `audio-src/tts/english-cham/en/` (26 file mỗi thư mục).

### Kiểm tra
- `tsc` không lỗi. `vitest run`: 1378/1378 (12 file). `vite build` thành công.
- Trang `#duyet` (bản dev), mục "Tiếng Anh": 26 file chưa duyệt đều có bản "Anh-Anh (chậm 85%)" để nghe. File bản chậm tải được (200, audio/mpeg).
- Theo lời Minh dặn, bài tiếng Anh không gọi `vi-chuan-reviewer`.
- `/code-review low`: không báo lỗi.

### Còn mở (cần Minh quyết)
- **Bài Money**: phiên âm kiểu Mỹ (quarter /ˈkwɔːrtər/, dollar /ˈdɑːlər/), nói về tiền Mỹ, nhưng 18 file đã duyệt đọc giọng Anh-Anh.
  Giữ phiên âm Mỹ, đổi sang phiên âm Anh, hay làm lại âm thanh bài này bằng giọng Mỹ?
- **Tên toa "Butterfly"** chưa hỏi (chủ đề Minh đặt là "Hello, Butterfly").
- Câu hỏi còn lại của bài ck · qu (`changes/2026-12-24-phonics-ck-qu.md`): "qu" trùng chữ ghép tiếng Việt, nghĩa tiếng Việt của quilt và queen,
  hai câu "Find the missing letters!" và "Hooray! You did it!".
- Minh nghe duyệt 26 file ở `#duyet`: nghe cả hai bản, chọn bản, đánh dấu "Đã so sánh 2 bản". Trang đang để mặc định "Chỉ có 1 bản", nhớ đổi lựa chọn này.

## Lượt sau: Minh chốt nốt ba câu còn mở
Minh: "1. Để nguyên · 2. đổi thành "Hello, Butterfly" · 3. đồng ý".

### Đã làm
- **Bài Money**: để nguyên phiên âm kiểu Mỹ và 18 file giọng Anh-Anh đã duyệt. Gỡ TODO trong mục 9.
- **Tên toa** "Butterfly" đổi thành "Hello, Butterfly" (`src/content/english.ts`).
  - Tên mới dài 136 px, toa chỉ rộng 110 px, dải nhãn chỉ đủ một dòng. Nhãn toa tiếng Anh giờ tự thu nhỏ chữ theo số ký tự
    (`--len` đặt ở `src/screens/Picker.tsx`, công thức trong `src/styles.css`). "Money", "ck · qu" giữ cỡ cũ.
  - Cỡ chữ của "Hello, Butterfly": 12,2 px ở 1024×768, 11,6 px ở 360×640, 9,6 px ở 800×360.
- **Bài ck · qu**: Minh đồng ý giữ miếng chữ "qu" như hiện tại, nghĩa "chăn bông", "nữ hoàng", và hai câu "Find the missing letters!",
  "Hooray! You did it!". Ghi vào mục 9.
- `docs/chuan-tieng-viet.md` mục 9 không còn `TODO(chuan)` nào.

### File
- Sửa: `src/content/english.ts`, `src/screens/Picker.tsx`, `src/styles.css`, `docs/chuan-tieng-viet.md`, file changes này và `changes/2026-12-24-phonics-ck-qu.md`.

### Kiểm tra
- `tsc` không lỗi. `vite build` thành công. `vitest run` lần đầu: 1377/1378. Test lỗi là `core.test.ts` › "demos every lesson in stroke order",
  chạy 7,85 s, quá mức chờ 5 s vì máy chậm. Phần này không bị sửa. Chạy riêng thì qua; chạy lại cả bộ được 1378/1378 (12 file).
- Chrome (bản dev), tab Tiếng Anh, 3 cỡ màn (1024×768, 360×640, 800×360): nhãn cả 3 toa nằm gọn trong toa, không chạm bánh xe.
- `/code-review low`: không báo lỗi.

### Còn mở
- Minh nghe duyệt 26 file ở `#duyet` (chọn "Đã so sánh 2 bản"). Khi duyệt xong thì toa "ck · qu" và "Hello, Butterfly" mới hiện ở bản build.
