# Tab Tiếng Anh: sách Raz-Kids Level A, đợt 1 (Carlos Goes to School, Spring Weather)

Minh: "E:\kidfor\docs\Razkids Level A-K2 Tạo các bài học cho file này". Thư mục có 9 cuốn sách PDF Level A và giáo án 20 buổi
(Fly English Group): mỗi cuốn 2 buổi, buổi 1 "Read, correct pronunciation, discuss together", buổi 2 "Make mindmap and presentation";
buổi 19 ôn tập, buổi 20 kiểm tra nghe, đọc, nói.

Minh chọn (hỏi đầu lượt):
- Mỗi cuốn **1 toa, 2 bước**: đọc sách rồi làm sơ đồ.
- Sơ đồ **mỗi trang một nhánh** (không chia nhóm như bài Hello, Butterfly).
- Lượt này làm **khung dùng chung + 2 cuốn đầu**. Các cuốn sau làm theo đúng khung này.

### Đã làm
- **Hai toa mới** ở tab Tiếng Anh: "Carlos Goes to School" và "Spring Weather", đứng trước "Hello, Butterfly" (cuốn thứ 4 của giáo án).
  Cửa sổ toa là bìa sách tự vẽ. Tên sách dài hơn 16 ký tự thì toa dài ra như toa bài đọc, để chữ không quá nhỏ (12,7 px ở 1024×768).
- **Bước 1 "Đọc sách"**: trang bìa rồi từng trang (10 trang và 8 trang).
  - Mở trang thì app đọc câu, câu sáng lên khi đang đọc. Chạm hình hay nút loa để nghe lại câu.
  - Chạm từng chữ để nghe riêng từ đó; chữ đang đọc tô vàng. Từ chính của trang tô cam.
  - Dòng phụ hiện "từ – nghĩa tiếng Việt" cho người lớn đọc cùng bé. Nút trước/sau, chấm trang bấm được. Trang cuối có nút "Làm sơ đồ".
- **Bước 2 "Sơ đồ"**: tên sách và bìa ở giữa, mỗi trang một ô có chữ, xếp vòng theo chiều kim đồng hồ từ trang 1 ở trên cùng.
  - Khay chỉ có hình (không có chữ), xáo thứ tự mỗi ván. Bé kéo hình vào ô có chữ đúng, hoặc chạm hình rồi chạm ô.
  - Chạm hình trong khay không đọc tên, để bé tự nhớ tên hình rồi tìm chữ. Chạm ô trống thì app đọc chữ trong ô.
  - Đúng: hình bật vào ô, nét nối đổi thành nét liền, kêu "keng", app đọc câu của trang đó. Sai: hình lắc, app đọc "Try again!" rồi đọc tên hình.
    Sai hai lần với một hình thì ô đúng nhún lên.
  - Xong: sao (cách tính như trò sơ đồ Butterfly), "Hooray! You did it!", nút về nhà, **"Thuyết trình"**, "Chơi lại".
    "Thuyết trình": app đọc tên sách rồi từng câu theo vòng sơ đồ, ô đang đọc phóng to, viền vàng; sau mỗi câu chờ 2,2 giây cho bé nói theo.
    Bấm lần nữa thì dừng. Phụ huynh muốn quay video thuyết trình (bài về nhà của giáo án) thì dùng ghi hình ở cổng phụ huynh như cũ.
  - Hai nút "Đọc sách" / "Sơ đồ" ở đầu màn để chuyển bước bất cứ lúc nào (buổi 2 của giáo án vào thẳng sơ đồ).
- **Logic dùng chung** (`src/enBook.ts`, có test): tách câu thành từ (từ chính nhiều chữ như "chile pepper" là một khối), tên file ghi âm từ chữ,
  danh sách file của một cuốn, kiểm dữ liệu sách (từ chính có trong câu, không trùng, 4–10 trang, chữ sạch, có nghĩa tiếng Việt),
  chỗ các ô quanh tên sách. Phần thả hình dùng lại `dropWord` của `enMindmap.ts`. Cuốn sau chỉ cần khai báo `EnBook` và vẽ hình.
  - Chỗ các ô: vòng siêu elip, số đo dò bằng máy cho khe hẹp nhất giữa các ô rộng nhất. Test kiểm 4–10 ô, cả màn ngang và màn dọc:
    không chồng nhau, không chạm tên sách, không ra ngoài khung.
- **Hình tự vẽ bằng SVG** (`src/bookArt.tsx`), kiểu đồ chơi nhựa như đầu tàu (theo ghi nhớ `kieu-hinh-do-choi-3d`). Không lấy tranh hay ảnh của sách.
  - Carlos: ba lô xanh, ba cây bút chì (đầu chì đen, khác bút sáp màu), thước kẻ có số, cục tẩy bọc giấy, hộp bút sáp màu, áo len xanh,
    em gái (búp bê, băng đô hồng), hộp cơm với bánh mì và táo, mẹ ôm Carlos có trái tim, xe đỏ mẹ lái chở Carlos.
    Bìa: trường học mái đỏ, Carlos đeo ba lô.
  - Spring Weather: mỗi hình trong một ô trời bo góc (mây trắng, sương mù không thấy được trên thẻ trắng): sương mù phủ đồi, ba đám mây,
    mây đen và tia chớp, mưa rơi xuống vũng nước, gió xoắn và diều, mặt trời cười, ba bông hoa, cây nở hoa và cầu vồng. Bìa: nắng, mây mưa, cầu vồng.
  - Người vẽ kiểu búp bê đồ chơi, không giống người thật nào.
- **45 ghi âm TTS** speecher.org giọng Anh-Anh, gọi rõ `tl=en-GB` (thử "big" trước: trùng từng byte với bản cũ):
  - Tên 2 sách, 18 câu, từng từ trong câu (gồm I, get, my, the, come, comes) và "Let's read!".
  - Mỗi file 2 bản như bài Butterfly: bản thường `audio-src/tts/english-xl/en/` (chép vào `public/audio/en/`), bản chậm 85% `audio-src/tts/english-cham/en/`.
    Bản gốc ở `audio-src/tts/english/en/`.
  - `public/audio/en/meta.json`: 45 mục `chua-duyet`, người đọc "TTS speecher.org (British)".
  - Dùng lại các file đã duyệt: "Let's make a mind map!", "Hooray! You did it!", "Try again!".
- **Bản build ẩn hai toa này** cho tới khi Minh duyệt đủ 45 file ở `#duyet`, mục "Tiếng Anh". Bản dev hiện toa để nghe thử.
- Biểu tượng mới "sơ đồ tư duy" trong `Icon` (`src/art.tsx`), cho nút "Sơ đồ".
- `docs/chuan-tieng-viet.md` mục 9: thêm phần sách Raz-Kids và các câu hỏi `TODO(chuan)`.
- Theo lời Minh dặn (bộ nhớ `bai-tieng-anh-bo-vi-chuan-reviewer`), bài tiếng Anh không gọi `vi-chuan-reviewer`.

### File
- Mới: `src/enBook.ts`, `src/enBook.test.ts`, `src/bookArt.tsx`, `src/screens/EnBook.tsx`, 45 mp3 trong `public/audio/en/`,
  bản gốc và hai bản xử lý trong `audio-src/tts/` (ngoài git).
- Sửa: `src/content/english.ts` (kiểu `EnBook`, `BookPage`, dữ liệu 2 cuốn, `BOOK_SAY`, `EnLesson.game = 'book'`, `EnLesson.book`),
  `src/content/strings.ts` (8 câu), `src/content/__tests__/english.test.ts`, `src/App.tsx`, `src/screens/Picker.tsx`, `src/art.tsx`,
  `src/styles.css`, `public/audio/en/meta.json`, `docs/chuan-tieng-viet.md`.

### Kiểm tra
- Test viết trước cho phần logic (`src/enBook.test.ts`, 26 test), thêm 6 test dữ liệu sách và ghi âm trong `english.test.ts`.
- `tsc` không lỗi. `vitest run`: 1410/1410 (13 file). `vite build` thành công.
  Lần chạy đầu có 1 test lỗi ở `core.test.ts` vì quá giờ chờ khi máy đang nặng (Chrome chạy cùng lúc); chạy riêng file đó qua 21/21,
  chạy lại cả bộ qua hết. Phần đó không bị sửa.
- Chrome trên bản dev (dev server có sẵn ở cổng 5174):
  - Đọc sách: lật trang, chạm chữ thì chữ sáng lên lúc đọc, chạm hình thì cả câu sáng lên, trang cuối có nút "Làm sơ đồ".
  - Sơ đồ: chơi trọn ván Spring Weather bằng chạm hình rồi chạm ô. Sai thì hiện "Bé thử lại nhé!", hình lắc; sai hai lần với "rain"
    thì ô "rain" nhún. Sai 2 lần được 3 sao. "Thuyết trình" đọc đúng thứ tự (tên sách, fog, clouds, storm…), bấm lại thì dừng.
  - 7 cỡ màn (1024×768, 768×1024, 390×844, 360×640, 844×390, 640×360): không tràn, không cuộn, các ô không chồng nhau, không chạm khay,
    chữ trong ô vừa ô, câu của trang không bị cắt. Sửa theo lúc đo: màn dọc dùng khay hai hàng (máy tính bảng dọc trước đó hình chỉ rộng 65 px);
    điện thoại ngang khay ba hình một hàng (hình từ 50 lên 65 px); điện thoại dọc đưa nút lật trang xuống dưới (câu trước đó bị dồn 5 dòng);
    chữ dài trong ô tự thu nhỏ ở màn rất nhỏ ("backpack" tràn ô 4 px ở 360×640).
  - Đã xem từng hình trên khay phóng to, trên sơ đồ, trên trang sách và trên toa tàu. Sửa sau khi xem: tay mẹ trong hình "hug" trông như dải khăn
    (nâng lên vai, làm mảnh hơn); mây trong "clouds", "storm", "rain" bị cắt ở mép ô.
  - Không có request ra ngoài (250 tài nguyên, đều cùng origin), console không lỗi, không cảnh báo.
  - Tự soát mã thấy một lỗi và đã sửa: bảng kết thúc trước đó chỉ hiện khi câu cuối đọc xong trọn vẹn, bé chạm ô khác lúc đó thì ván không kết thúc.
- `/code-review low`: chạy hai lần (lần hai chỉ rõ các file mới), cả hai không báo lỗi. Nhưng cả hai chạy rất ngắn (2–3 lệnh, dưới 20 giây),
  nên chưa coi là đã được review kỹ.

### Còn mở (cần Minh quyết)
- **Nghĩa tiếng Việt** Claude viết (xem mục 9): nhất là sister "em gái" hay "chị gái", ride "chuyến xe" hay "được chở đi", storm "cơn bão" hay "cơn giông".
- **Câu Claude viết**: "Let's read!"; tiếng Việt: "Đọc sách", "Sơ đồ", "Bé nghe rồi đọc theo nhé! Chạm vào chữ để nghe lại.", "Làm sơ đồ",
  "Bé kéo hình vào đúng chữ nhé!", "Thuyết trình", "Bé nói theo nhé!", "Dừng".
- **Từ rời**: "I", "the", "my"… TTS đọc riêng một từ có thể khác cách đọc trong câu (vd. "the" đọc /ðiː/). Minh nghe kỹ ở `#duyet`.
- **Bản quyền**: chữ của sách là của Learning A–Z ("All rights reserved"). App chỉ chép tên sách và câu ngắn của từng trang, không lấy tranh, ảnh.
  Nếu sau này phát hành app công khai, Minh nên xem lại quyền dùng chữ của sách.
- **"Sửa phát âm"** trong giáo án: app không tự chấm phát âm (không gửi tiếng của bé ra ngoài máy). Người lớn nghe bé đọc theo và sửa.
- **Buổi 19 (ôn tập) và 20 (kiểm tra)**, và 7 cuốn còn lại (He Runs, Vegetables, I Love Flowers, My Room, Going Places; Hello, Butterfly và
  I Save Money đang có trò riêng, chưa có bước đọc sách): làm ở lượt sau, theo khung này.
- Minh nghe duyệt 45 file ở `#duyet` (nghe cả hai bản, chọn "Đã so sánh 2 bản").
- Chưa thử trên iPad, Android thật.
