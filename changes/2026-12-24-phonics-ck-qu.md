# Tab Tiếng Anh: bài "ck · qu" (Oxford Phonics World 4, Unit 5)

Minh: "Tạo bài học với Topic: Oxford Phonics World 4-Unit 5 (ck, qu) cho tôi. Hình ảnh giống mẫu ảnh kiểu ảnh tạo đoàn tàu, và ghi nhớ kiểu tạo ảnh
như thế cho dự án này cho những lần tạo ảnh sau". Kèm danh sách 4 từ: nghĩa tiếng Anh và phiên âm.

### Đã làm
- **Toa mới "ck · qu"** ở tab Tiếng Anh, sau toa "Money". Cửa sổ toa có hình vịt (ck) và nữ hoàng (qu).
- **Trò "Điền chữ còn thiếu"**, 4 lượt (duck, rocket, queen, quilt), thứ tự xáo mỗi ván:
  - Đầu lượt app đọc "Find the missing letters!" rồi đọc từ. Hình nằm trong toa tàu hồng, dưới hình là từ có chỗ trống (du▢, ro▢et, ▢een, ▢ilt).
  - Bé kéo hoặc chạm miếng **ck** (cam) hay **qu** (tím). Đúng: chữ hiện vào chỗ trống, kêu "keng", hình nhún, app đọc lại từ.
    Sai: hình lắc, app đọc "Try again!" rồi đọc lại từ. Sai hai lần thì miếng đúng nhún lên.
  - Thẻ từ: hình, từ có âm tô màu, phiên âm, nghĩa tiếng Việt (con vịt, tên lửa, nữ hoàng, chăn bông), nghĩa tiếng Anh. App đọc "Great job!", đọc từ, đọc nghĩa tiếng Anh.
    Có nút nghe lại từ và nút nghe lại nghĩa.
  - Hết ván: sao (không sai 3, sai 1–2 lần 2, nhiều hơn 1), "Hooray! You did it!", chơi lại. Chỉ có hai miếng chữ nên đoán bừa cũng đúng một nửa;
    vì vậy tính sao chặt hơn trò heo đất.
- **4 hình tự vẽ bằng SVG** (`src/phonicsArt.tsx`), cùng kiểu đồ chơi nhựa với đầu tàu: lớp khối đậm hạ xuống, màu chuyển sáng trên đậm dưới,
  viền cùng tông, vệt bóng trắng. Nữ hoàng vẽ kiểu búp bê gỗ, không theo người thật nào.
- **10 ghi âm TTS** speecher.org `tl=en`, cùng giọng và cùng cách xử lý với bài Money: 4 từ, 4 câu nghĩa, "Find the missing letters!",
  "Hooray! You did it!". Dùng lại "Great job!", "Try again!" đã duyệt. Bản gốc ở `audio-src/tts/english/en/`. Metadata để `chua-duyet`.
- **Bản build ẩn toa này cho tới khi Minh duyệt đủ 10 file** ở `#duyet`, mục "Tiếng Anh". Toa Money không bị ảnh hưởng. Bản dev hiện toa để nghe thử.
- Ghi nhớ kiểu vẽ hình đồ chơi 3D vào bộ nhớ của Claude cho dự án (`kieu-hinh-do-choi-3d`).
- `docs/chuan-tieng-viet.md` mục 9: thêm bài ck · qu và hai câu hỏi `TODO(chuan)`.

### File
- Mới: `src/phonics.ts`, `src/phonics.test.ts`, `src/phonicsArt.tsx`, `src/screens/Phonics.tsx`, 10 mp3 trong `public/audio/en/`
  và bản gốc trong `audio-src/tts/english/en/`.
- Sửa: `src/content/english.ts` (dữ liệu bài, `EnLesson.game`), `src/content/strings.ts` (2 câu), `src/App.tsx`, `src/screens/Picker.tsx`,
  `src/styles.css`, `src/content/__tests__/english.test.ts`, `public/audio/en/meta.json`, `docs/chuan-tieng-viet.md`.

### Sửa theo góp ý của `vi-chuan-reviewer`
- Nghĩa tiếng Việt của quilt: "chăn ghép vải" đổi thành "chăn bông" (cách dịch quen trong từ điển).
- Tiêu đề cuối ván "Hooray! You did it!" cho khớp câu trong file ghi âm.
- `App.tsx`: bài không có trong danh sách (vd. bản build đang ẩn) thì về màn chọn bài, không mở nhầm trò heo đất.
- `english.ts`: tách `playableLessons` thành hàm thuần, có test: bài còn một file chưa duyệt thì bản build ẩn bài.

### Kiểm tra
- `tsc` không lỗi. `vitest run src` 1366/1366 (trước khi sửa theo góp ý); sau khi sửa: `english.test.ts`, `phonics.test.ts`, `stations.test.ts` 39/39.
- `vite build` thành công. Bản build (`vite preview`): tab Tiếng Anh chỉ có toa "Money", toa "ck · qu" ẩn vì 10 file chưa duyệt.
- Chrome trên bản dev:
  - Chơi trọn ván bằng chạm và kéo thả. Sai hai lần thì miếng đúng nhún lên. Sai 2 lần được 2 sao, toa giữ 2 sao.
  - 6 cỡ màn (1024×768, 768×1024, 390×844, 360×640, 844×390, 800×360): không tràn, bánh xe không chạm ô chữ hay khay. Thẻ từ vừa màn 844×390.
  - Không có request ra ngoài, console không lỗi.
  - Đã xem từng hình trên màn chơi và trên thẻ từ. Vẽ lại hình chăn một lần: bản đầu trông như cái khay.
- `/code-review low`: không báo lỗi.
- `vi-chuan-reviewer`: ĐẠT để merge; bài chưa đạt để phát hành vì luật số bản ghi (xem dưới).

### Còn mở (cần Minh quyết)
- **Số bản ghi** (`TODO(chuan)` trong mục 9): 10 file mới chỉ có 1 bản. Mục 5 đòi 2 bản (có thể là 2 thiết lập, vd. bản chậm 85%). Minh mở rộng ngoại lệ
  "1 bản mỗi câu" cho bài này, hay mình tạo bản thứ hai? Trang `#duyet` vẫn cho bấm "chỉ có 1 bản", nên nếu duyệt trước khi quyết thì bài lên bản build mà sai mục 5.
- **Phiên âm rocket** (`TODO(chuan)`): danh sách ghi kiểu Anh /ˈrɒk.ɪt/, file đọc giọng Mỹ (gần /ˈrɑːkɪt/). Giữ nguyên văn hay đổi?
- **"qu" trùng chữ ghép tiếng Việt** (quờ, từ khoá "quà"). Trò không đọc riêng âm của miếng chữ nên không có tiếng nào mâu thuẫn với "quờ",
  nhưng bé đang tập đánh vần có thể đọc "queen" thành "quen". Có nên đổi khung hoặc màu miếng chữ tiếng Anh, hay chỉ mở bài cho bé 5–6 tuổi?
- **Nghĩa tiếng Việt**: "chăn bông" hay "chăn ghép mảnh"; "nữ hoàng" chỉ khớp nửa đầu nghĩa tiếng Anh (vế sau là "hoàng hậu").
- **Hai câu tiếng Anh do Claude viết**: "Find the missing letters!", "Hooray! You did it!".
- Minh nghe duyệt 10 file mới ở `#duyet`, mục "Tiếng Anh".
- Lời tiếng Việt trong trò chỉ là chữ, không có tiếng đọc (giống trò heo đất).
- Bản gốc TTS ở `audio-src/` (thư mục này không theo dõi trong git, như bài Money).
- Chưa thử trên iPad, Android thật.
- Không phải của bài này: `CLAUDE.md` đã có thay đổi chưa commit từ trước; `docs/passdb.txt` có thể chứa mật khẩu, đừng commit.

### Cập nhật 24/12/2026
- Minh đã trả lời: phiên âm rocket giữ nguyên (kiểu Anh, khớp giọng Anh-Anh); số bản ghi: Claude tạo bản thứ hai (bản chậm 85%).
  Xem `changes/2026-12-24-tieng-anh-giong-anh-hai-ban.md`. Các câu hỏi khác ở trên vẫn mở.
- Lượt sau, Minh đồng ý nốt: giữ miếng chữ "qu", nghĩa "chăn bông", "nữ hoàng", hai câu "Find the missing letters!", "Hooray! You did it!".
  Bài này không còn câu hỏi mở, chỉ chờ Minh nghe duyệt 10 file ở `#duyet`.
