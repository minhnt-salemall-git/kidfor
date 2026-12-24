# Tab Tiếng Anh: bài "Hello, Butterfly", trò làm sơ đồ tư duy

Minh: "topic Hello, Butterfly-Mind map, và thêm phần để trẻ tạo mindmap theo bài học". Kèm danh sách 7 từ (big, small, red, green, spotted,
striped, new) với nghĩa tiếng Anh, và phiên âm cho spotted /ˈspɒtɪd/, striped /straɪpt/.

### Đã làm
- **Toa mới "Butterfly"** ở tab Tiếng Anh, sau toa "ck · qu". Cửa sổ toa có hình bướm tím.
- **Trò "Làm sơ đồ tư duy"**: giữa màn là chủ đề "Hello, Butterfly!" (hình bướm tím). 4 nhánh tỏa ra, mỗi nhánh một màu và một biểu tượng:
  **To, nhỏ** (big, small) · **Màu sắc** (red, green) · **Chấm, sọc** (spotted, striped) · **Mới** (new). Mỗi nhánh có ô trống nối bằng nét đứt.
  - Đầu trò app đọc "Let's make a mind map!". 7 thẻ từ (hình + từ) nằm trong khay, xáo thứ tự mỗi ván.
  - Bé kéo thẻ vào nhánh hoặc vào ô của nhánh. Cũng có thể chạm thẻ rồi chạm nhánh. Chạm thẻ trong khay thì app đọc từ.
  - Đúng: thẻ bật vào ô, nét nối đổi thành nét liền, kêu "keng", app đọc từ rồi đọc nghĩa tiếng Anh. Dòng phụ hiện "từ – nghĩa tiếng Việt".
    Sai: thẻ lắc, app đọc "Try again!" rồi đọc từ. Sai hai lần với một thẻ thì nhánh đúng nhún lên.
  - Chạm thẻ đã đặt trên sơ đồ để nghe lại từ và nghĩa. Chạm chủ đề ở giữa để nghe "Hello, Butterfly!".
  - Xong cả 7 thẻ: sơ đồ đầy đủ ở lại trên màn, khay đổi thành bảng kết thúc: sao (tính như trò heo đất: sai ≤ 2 lần 3 sao, ≤ 6 lần 2 sao,
    nhiều hơn 1 sao), "Hooray! You did it!", nút về nhà, nút chơi lại. Dòng phụ hiện "Hoan hô, bé đã làm xong sơ đồ tư duy!".
  - Thả thẻ vào chỗ trống giữa các ô: thẻ vào nhánh có ô gần ngón tay nhất (nới tới 14px), vì ở màn hẹp ô của hai nhánh kề nhau chỉ cách nhau 6px.
- **Phần logic dùng chung cho sơ đồ tiếng Anh** (`src/enMindmap.ts`): nhánh của từ, thả thẻ (đúng / sai / trượt), thẻ đã đặt của một nhánh,
  kiểm tra sơ đồ (mỗi từ đúng một nhánh, không nhánh rỗng, không từ lạ). Giới hạn bố cục 4 nhánh × 2 ô (`MAP_LIMIT`), có test.
  Bài sau chỉ cần khai báo dữ liệu (`EnMap`) là gắn được sơ đồ.
- **Hình tự vẽ bằng SVG** (`src/butterflyArt.tsx`), kiểu đồ chơi nhựa như đầu tàu (theo ghi nhớ `kieu-hinh-do-choi-3d`). Một con bướm vẽ theo tham số
  (bảng màu, chấm, sọc, cỡ):
  - big: bướm to cạnh bông hoa nhỏ · small: bướm nhỏ cạnh bông hoa to · red: bướm đỏ · green: bướm xanh lá
  - spotted: bướm chấm xanh đen · striped: bướm sọc · new: kén vừa nứt và bướm mới bay ra, có sao lấp lánh
  - Bướm của big, small, spotted, striped cùng màu tím như bướm chủ đề, để mỗi hình chỉ có một đặc điểm nổi bật.
  - Biểu tượng 4 nhánh: hai hình tròn to nhỏ, bảng màu, ô chấm và sọc, sao.
- **16 ghi âm TTS** speecher.org `tl=en`, cùng giọng và cùng cách xử lý với bài Money và ck · qu: 7 từ, 7 câu nghĩa, "Hello, Butterfly!",
  "Let's make a mind map!". Dùng lại "Hooray! You did it!" (bài ck · qu) và "Try again!". Bản gốc ở `audio-src/tts/english/en/`. Metadata để `chua-duyet`.
- **Bản build ẩn toa này cho tới khi Minh duyệt đủ 16 file** (và "Hooray! You did it!" của bài ck · qu). Bản dev hiện toa để nghe thử.
- Bố cục: màn ngang sơ đồ nằm ngang, khay ở dưới. Màn dọc sơ đồ dựng đứng (ô ở trên và dưới). Điện thoại dọc thì khay 2 hàng.
  Điện thoại xoay ngang thì khay thành cột bên phải, thẻ nằm ngang (hình trái, chữ phải). Đang ghi hình thì khay chừa chỗ cho khung camera.
- `docs/chuan-tieng-viet.md` mục 9: thêm bài Hello, Butterfly và các câu hỏi `TODO(chuan)`.

### File
- Mới: `src/enMindmap.ts`, `src/enMindmap.test.ts`, `src/butterflyArt.tsx`, `src/screens/EnMindmap.tsx`, 16 mp3 trong `public/audio/en/`
  và bản gốc trong `audio-src/tts/english/en/`.
- Sửa: `src/content/english.ts` (dữ liệu bài, sơ đồ, `EnLesson.game`), `src/content/strings.ts` (2 câu), `src/App.tsx`, `src/screens/Picker.tsx`,
  `src/styles.css`, `src/content/__tests__/english.test.ts`, `public/audio/en/meta.json`, `docs/chuan-tieng-viet.md`.

### Sửa theo góp ý của `vi-chuan-reviewer`
Kết luận: ĐẠT để merge, không có lỗi chặn. Chưa được phát hành: bài vẫn ẩn ở bản build tới khi Minh chốt các `TODO(chuan)` và duyệt 17 file.
- Bướm của big, small, spotted, striped đổi sang cùng màu tím (trước là cam, vàng, xanh dương: bé có thể kéo bướm vàng có chấm vào nhánh "Màu sắc").
- Nghĩa của big: "to" đổi thành "to, lớn" ("big – to" dễ đọc nhầm thành chữ "to" tiếng Anh). Vẫn chờ Minh chọn.
- `TODO(chuan)` đặt ngay trong code: nghĩa tiếng Việt, tên và cách chia nhánh (`english.ts`), hai câu tiếng Việt (`strings.ts`), hai câu tiếng Anh (`MINDMAP_SAY`).
- Hai câu "Let's make a mind map!", "Hooray! You did it!" chuyển từ JSX vào `MINDMAP_SAY`, có test khớp với chữ trong metadata.
- Test chốt đúng giá trị nghĩa tiếng Việt và tên nhánh.
- Comment phiên âm trong `english.ts` sửa cho đúng thực tế (trò này không hiện phiên âm; có từ phiên âm kiểu Anh).
- `ghiChu` của 16 file này và 10 file bài ck · qu: bỏ câu "speecher.org chỉ có một giọng tl=en", vì mục 5 vẫn cho làm bản thứ hai bằng thiết lập khác.
  Ghi chú mới: chờ Minh chốt `TODO(chuan)` mục 9 rồi mới duyệt.
- `docs/chuan-tieng-viet.md` mục 9: thêm câu hỏi về tên nhánh, nghĩa tiếng Việt, hình "new", ghi rõ giọng "en-US", đủ danh sách lời do Claude viết.

Sau lần này Minh dặn: bài tiếng Anh thì không cần gọi `vi-chuan-reviewer` nữa. Đã ghi vào bộ nhớ dự án của Claude (`bai-tieng-anh-bo-vi-chuan-reviewer`).

### Kiểm tra
- `tsc` không lỗi. `vitest run`: 1378/1378 (12 file). `vite build` thành công.
- Bản build (`vite preview`): tab Tiếng Anh chỉ có toa "Money". Toa "ck · qu" và "Butterfly" ẩn vì còn file chưa duyệt.
- Chrome trên bản dev:
  - Chơi trọn ván bằng kéo thả và bằng chạm thẻ rồi chạm nhánh. Sai hai lần với "big" thì nhánh "To, nhỏ" nhún lên. Sai 2 lần được 3 sao, toa giữ 3 sao.
  - Thả vào khe 6px giữa ô "To, nhỏ" và ô "Màu sắc" (màn 360×640): thẻ vào nhánh có ô gần hơn.
  - 7 cỡ màn (1024×768, 768×1024, 390×844, 360×640, 844×390, 800×360, 640×360): không tràn, không chồng nhau, không cuộn.
  - Không có request ra ngoài (250 tài nguyên, đều cùng origin), console không lỗi, không cảnh báo.
  - Đã xem từng hình trên khay, trên sơ đồ, trên toa tàu và màn kết thúc.
- `/code-review low`: không báo lỗi.

### Còn mở (cần Minh quyết)
- **Phiên âm**: danh sách chỉ có phiên âm cho spotted và striped. App không tự thêm cho big, small, red, green, new. Thẻ từ của trò này chưa hiện phiên âm.
- **Phiên âm spotted**: danh sách ghi kiểu Anh /ˈspɒtɪd/, file đọc giọng Mỹ (gần /ˈspɑːtɪd/). Giữ nguyên văn hay đổi?
- **Số bản ghi**: 16 file mới chỉ có 1 bản (như bài ck · qu). Mở rộng ngoại lệ "1 bản mỗi câu" hay tạo bản thứ hai?
- **Lời do Claude viết, cần Minh duyệt**: "Hello, Butterfly!" (thêm dấu "!"), "Let's make a mind map!", "Hooray! You did it!", tên toa "Butterfly",
  câu "Bé kéo thẻ vào đúng nhánh nhé!", "Hoan hô, bé đã làm xong sơ đồ tư duy!".
- **Nghĩa tiếng Việt**: big "to, lớn" hay "lớn"; spotted "có chấm" hay "có đốm"; green "màu xanh lá cây" hay "màu xanh lá".
- **Tên và cách chia nhánh** do Claude đề xuất, tên đang lệch kiểu ("Màu sắc" là tên nhóm, hai nhánh kia liệt kê). Nhánh "Mới" chỉ có 1 từ. Đổi không?
- **Hình "new"** là bướm vừa chui khỏi kén (nghĩa "mới nở"), nghĩa trong danh sách là "recently made, bought, or used for the first time". Giữ không?
- **Giọng đọc**: metadata ghi "TTS speecher.org (English)". Minh xác nhận là giọng Anh Mỹ, có cần ghi rõ "en-US" không?
- Minh nghe duyệt 16 file mới ở `#duyet`, mục "Tiếng Anh".
- Các câu hỏi của bài ck · qu (`changes/2026-12-24-phonics-ck-qu.md`) vẫn chờ Minh trả lời.
- Chưa thử trên iPad, Android thật.

### Cập nhật 24/12/2026
- Minh đã trả lời mọi câu hỏi ở trên (giọng Anh-Anh, bản thứ hai, nghĩa tiếng Việt, tên nhánh, hình "new", các câu Claude viết).
  Xem `changes/2026-12-24-tieng-anh-giong-anh-hai-ban.md`. Còn mở: tên toa "Butterfly", và duyệt 16 file ở `#duyet`.
