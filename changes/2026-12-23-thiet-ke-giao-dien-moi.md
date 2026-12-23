# Thiết kế lại giao diện (Minh: "sử dụng claude design thiết kế lại trang web cho sinh động, bắt mắt phù hợp lứa tuổi học sinh")

### Đã làm
- Bản thiết kế trên Claude Design, riêng tư: https://claude.ai/artifact/E5EyNVMRQmxnDKmEfNYjzm. **Chưa sửa code app**, chờ Minh duyệt.
- Ý tưởng "đoàn tàu chữ cái": mỗi bài là một toa tàu theo đúng thứ tự bài, mèo con (nhân vật có sẵn ở màn ngủ) lái tàu.
- 9 màn: chọn bài (4 tab), tô chữ, nhận thưởng, kéo hình vào từ, ôn tập nối hình, bài đọc, ngủ; bản điện thoại của chọn bài và tô chữ.
- Nét chữ b, khung ô li, thứ tự bài, từ, câu và hình minh hoạ lấy từ dữ liệu của app, không vẽ lại. Số sao trên các toa là ví dụ.

### Cần duyệt trước khi làm vào code
- Phông chữ: đề xuất Andika cho chữ, từ, bài đọc (a một tầng, làm cho người tập đọc) và Baloo 2 cho tiêu đề, nút. Phải đóng gói phông trong app
  (không gọi Google Fonts). `TODO(chuan)`: đối chiếu dạng chữ của Andika với SHS Tiếng Việt 1 và cho `vi-chuan-reviewer` xem.
- Từ "én" đang dùng hình chim chung (app hiện dùng 🐦); nên có hình chim én riêng.
- Khung camera ghi hình ở góc dưới bên phải sẽ che mèo con ở màn Tô, không che nét chữ; phải đo lại khi làm thật.

### Kiểm tra
- Kiểm cú pháp cả 9 file, tính kích thước từng khối trên giấy; xem thử riêng hình mèo, đầu tàu, cảnh ngủ, bảng tô. Chưa chụp nguyên từng màn.
- Không chạy test hay `/code-review`: không có file code nào thay đổi.

## Làm vào app (Minh: "commit và push phần ghi hình, rồi làm giao diện mới")

### Đã làm
- Phần ghi hình: commit `aacce5e`, đã push lên `feat/so-do-tu-dau-thanh`. Phần giao diện dưới đây **chưa commit**, chờ Minh xem.
- `src/art.tsx` (mới): mèo con, đầu tàu, biểu tượng nút, sao, cảnh nền ngày / thưởng / đêm. `App.tsx`: cảnh nền theo màn.
- `styles.css`: viết lại màu, nút, đoàn tàu, bảng tô, sơ đồ, ôn tập, bài đọc. Phông Andika và Baloo 2 đóng gói trong `src/assets/fonts/`
  (71 KB, giấy phép ở `public/licenses/`); `vite.config.ts` cho phông vào bộ nhớ dùng khi mất mạng.
- `Picker.tsx`: mỗi bài một toa. `Trace.tsx`: sáu màu mực luôn hiện, bảng tô bỏ lề trống trên dưới (y 20–380). `Mindmap.tsx`: thẻ và mũi tên mới.
  `Review.tsx`: cặp nối đúng cùng màu, có đường nối. `Reward.tsx`, `Doc.tsx`, `Parent.tsx`, `Recordings.tsx`, `ui.tsx`: theo kiểu mới.
- `content/index.ts`: `pictureOf` dùng lại tranh đã duyệt của sơ đồ cho cùng từ khoá. Còn emoji: én, ăn, mì, ủng, ly.
- Nét chữ, thứ tự bài, âm thanh, chuỗi chữ: không đổi.

### Kiểm tra
- `vitest` 1319/1319, `tsc`, `vite build` không lỗi.
- Chrome ẩn, đi qua mọi màn trừ màn ngủ (tô thật một chữ, ghép hình, ôn tập, cài đặt) ở 1024×768, 390×844, 800×360: 27/27 mỗi cỡ, không request ra ngoài.
- Khung camera ghi hình: 167 bài × 7 cỡ màn, không che nét nào; chỉ che vài ô màu ở điện thoại xoay ngang (kéo khung đi được).
- Ghi hình 26/26 (mp4 và webm), xem lại 13/13, lựa chọn 13/13, đoạn cuối 1/1. Đã sửa kịch bản thử: màn ngủ không còn 😴; chờ đoạn đầu lưu xong
  rồi mới tải lại trang (đoạn đầu lưu xong sau 5,6–7,4 giây, app tắt trước đó thì mất bản ghi ngắn ấy).
- `/code-review low`: không có lỗi (chạy trước hai chỉnh sửa CSS cuối). `vi-chuan-reviewer`: ĐẠT, 5 góp ý; đã sửa 3 (màn thưởng thấp, phông chữ học trên toa, dấu nặng sát sao).

### Còn mở
- TODO(chuan): SHS in chữ a, g một tầng hay hai tầng; số 1 và 7 của Andika khác chữ mẫu trong Vở luyện viết 1.
- Tranh: "nghé" sừng quá to; "én" và "ủng" cần tranh riêng.
- Chưa thử trên iPad, Android thật.

## Rời Cài đặt thì về danh sách bài (Minh: "tại sao lại có trang này, sau khi cài đặt về trang danh sách bài")

- Nguyên nhân: nút "Lưu và quay lại" dùng `home()`, mà `home()` mời ôn tập khi bé đã tô xong 5 chữ mới.
- `Parent.tsx`: lưu cài đặt, bật ghi hình và nút quay lại ở cổng phụ huynh đều về thẳng danh sách bài. Lời mời ôn tập vẫn hiện khi bé học xong bài
  rồi về trang chủ.
- `styles.css`: thẻ ôn tập dùng emoji (vd. "ăn") nay cao bằng thẻ có tranh; chữ mẫu vần dài ("ương", "uông") không còn bị cắt ở cửa sổ thấp.
- Kiểm tra: `vitest` 1319/1319, `tsc`, `vite build`; Chrome ẩn: đường về danh sách và lời mời ôn tập 6/6; chữ mẫu 167 bài × 9 cỡ màn không tràn.
  `/code-review low`: 1 lỗi (chữ mẫu bị cắt), đã sửa.

## Nút khoá có chữ "Phụ huynh" (Minh: "icon khóa dành cho phụ Huynh phải hiện tiêu đề")

- `ui.tsx`: `ParentButton` (ổ khoá kèm chữ), dùng ở danh sách bài và màn ngủ. `strings.ts`: thêm `parent`. Màn ≤ 480 px ẩn mèo con ở đầu trang cho đủ chỗ.
- Kiểm tra: 14/14 ở 6 cỡ màn; `vi-chuan-reviewer`: ĐẠT.

## Không ghi được video; thêm lựa chọn mặc định "Không ghi hình"

- **Chưa tái hiện được lỗi**: với camera giả, bản dev (`localhost:5173`) và bản build đều ghi và lưu được. Chưa thử camera thật của máy.
- Ba chỗ dễ làm phụ huynh tưởng là không ghi được, đã sửa trong `Parent.tsx`:
  - Chọn kiểu ghi rồi bấm "Lưu và quay lại" thì không ghi. Nay chỉ còn một nút: chọn ghi thì nút đổi thành "🎥 Lưu và bắt đầu ghi".
  - Lúc chờ cấp quyền, trang mờ đi mà không nói gì. Nay có câu hướng dẫn chọn "Cho phép".
  - Các lỗi gộp chung một câu, và câu báo có thể nằm dưới mép màn hình. Nay mỗi lỗi một câu (vừa từ chối, trình duyệt đang chặn, mở trong app khác,
    không phải https/localhost, thiếu camera hoặc micro, app khác đang dùng), trang tự cuộn tới câu báo.
- Ba lựa chọn: "Không ghi hình" (mặc định), "Chỉ ghi bé, không ghi màn hình", "Ghi bé và màn hình bài học". App không nhớ lần chọn trước: mỗi buổi phụ huynh
  tự bật (nguyên tắc 3). `db.ts`: bỏ `recScreen`.
- `rec.ts`: `camError` (có test); `recorder.ts`: dùng `camError`, ghi lỗi gốc ra console.
- `styles.css`: khung camera thấp lại trên điện thoại xoay ngang, cột màu bớt khoảng hở, không còn che nút màu.
- Kiểm tra: `vitest` 1321/1321, build. Chrome ẩn, camera giả: ghi hình 26/26 (mp4; webm chạy trước lần sửa `isBlocked`), lựa chọn 14/14, xem lại 13/13,
  đoạn cuối 1/1, câu báo lỗi 8/8, đường về danh sách 6/6; khung camera 167 bài × 6 cỡ màn ngang không che nút, 7 cỡ màn không che nét.
- `/code-review low`: lần đầu 1 lỗi (iPad cũ kẹt ở "Đang mở camera"), đã sửa; lần sau không có lỗi quan trọng.

## Vẽ lại tranh én, ủng, nghé (Minh: "vẽ lại ba tranh én, ủng, nghé")

- `src/assets/mindmap/`: `ens.svg` (mới, thay emoji chim), `ungr.svg` (mới, thay emoji ủng cao gót), `nghes.svg` (vẽ lại: bản cũ có một sừng rời khỏi đầu). Tranh tự vẽ
  bằng SVG, không lấy từ sách.
- `content/index.ts`: `pictureOf` tìm tranh theo tên telex của từ. Từ khoá, thứ tự bài, âm thanh không đổi. Còn emoji: ăn, mì, ly (có test).
- `vi-chuan-reviewer`: ĐẠT; đã theo góp ý đổi nghé sang xám đậm và sửa chú thích. `/code-review low`: không có lỗi quan trọng.
- **Còn mở, có từ trước:** từ khoá của 29 chữ cái không có tiếng ở màn Thưởng và Ôn tập, vì app tìm `words/<id chữ>.mp3` (vd. `words/e.mp3`) mà không có
  file nào tên như vậy. Một số từ đã có ghi âm dưới tên telex (`aos.mp3`, `bof.mp3`); "én", "ủng" chưa có ghi âm. Chưa sửa, chờ Minh.
