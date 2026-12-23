# 2026-12-23 — Kế hoạch: ghi hình người đọc, thao tác và màn hình

Trạng thái: **Minh đồng ý sửa nguyên tắc 3, làm video bé trước. Phần video bé đã xong (mục cuối), chờ thử trên máy thật.
Phần dựng lại màn hình và vết chạm (`rrweb`) cũng đã xong, xem trong app.**

## Yêu cầu
Minh: "Tôi cần 1 bản kế hoạch để có thể ghi hình người đọc và thao tác cũng như màn hình đang xem."

Cách hiểu: phụ huynh bật ghi cho một buổi học; app ghi mặt và giọng bé, chỗ bé chạm, màn hình lúc đó. Sau đó phụ huynh xem lại hai phần
chạy khớp nhau: video bé ở một bên, màn hình cùng vết chạm ở bên kia.

## Phải quyết trước: vướng nguyên tắc 3
`CLAUDE.md` nguyên tắc 3 cấm quyền camera và micro. Làm tính năng này thì phải sửa nguyên tắc đó, và chỉ chủ dự án được quyết. Câu đề xuất:

> Children's data must never leave the device. No analytics and no requests to external origins. Camera and microphone may be used only for
> session recordings that a parent starts behind the parent gate; recordings stay on the device and are deleted automatically. A parent may
> save a copy to the device's own storage.

Phần "dữ liệu không rời máy" giữ nguyên: app không tải lên đâu cả. Phụ huynh lưu được file vào máy
(xem "Lưu file vào máy").

## Cách làm

| Phần cần ghi | Cách ghi | Lý do |
| --- | --- | --- |
| Mặt và giọng bé | `getUserMedia` + `MediaRecorder` | Có sẵn trong trình duyệt |
| Màn hình và thao tác | Thư viện `rrweb` (MIT) ghi thay đổi của trang và vị trí chạm, rồi dựng lại khi xem | Trình duyệt trên Android và iOS không cho web quay màn hình (`getDisplayMedia`); app này chạy trên máy tính bảng |

`rrweb` ghi được mọi màn (Tô, Sơ đồ từ, Đọc, Ôn tập) mà không phải sửa từng màn, vì app vẽ bằng HTML/SVG, không dùng canvas.

**Cách khác, không cần code:** dùng tính năng quay màn hình có sẵn của máy, thêm một điện thoại quay bé. Hợp nếu chỉ cần xem vài buổi;
đổi lại phải tự ghép hai video và tự quản lý file.

## Luồng dùng
1. Phụ huynh qua cổng phép nhân → Cài đặt → "Ghi hình buổi này". Trình duyệt hỏi quyền camera, micro ngay lúc đó, khi người lớn đang cầm máy.
2. App về trang chọn bài, đếm lại giờ của phiên. Góc màn hình có 🎥 suốt lúc ghi. Bé không thấy hình mình, để khỏi mất tập trung.
3. Dừng ghi khi: hết giờ (màn mèo ngủ), phụ huynh vào lại Cài đặt, app bị ẩn hoặc tắt màn hình, camera bị ngắt, hoặc đủ 30 phút.
4. Cài đặt → "Bản ghi": danh sách theo ngày giờ, xem lại, lưu vào máy, xoá từng bản, xoá hết.

Mỗi buổi phải bật lại; không có chế độ tự động ghi. Bị từ chối quyền thì báo cho phụ huynh, app vẫn học bình thường.

## Lưu file vào máy (Minh hỏi thêm: "tôi muốn lưu file vào thiết bị được ko")
- Nút "Lưu vào máy" ở từng bản ghi, sau cổng phụ huynh. File là **video bé kèm tiếng bé và tiếng app**, tên `be-doc-2026-12-23-1930.mp4`.
  Ưu tiên mp4; máy không ghi được mp4 thì ra webm.
- Máy tính, Android: tải về thư mục Tải xuống. iPad/iPhone: mở bảng chia sẻ của máy để chọn "Lưu vào Tệp" (thử ở bước 1).
- **Phần màn hình và vết chạm không nằm trong video này**, vì nó là dữ liệu dựng lại chứ không phải hình quay; vẫn xem trong app. Muốn mang
  cả hai đi thì làm thêm một file HTML gồm video + màn hình dựng lại, mở bằng trình duyệt trên máy tính. Để sau, làm nếu Minh cần.
- File đã lưu nằm ngoài app: không tự xoá sau 7 ngày, và có thể bị iCloud hay Google Photos của máy tự đồng bộ. Ghi câu nhắc này cạnh nút.

## Dữ liệu (contract)
CSDL Dexie riêng, tên `betoChuRec`. Không để chung với `betoChu`, vì `openDb` xoá cả CSDL khi mở lỗi (`src/db.ts:23`) và video làm đầy bộ
nhớ có thể khiến tiến độ học không lưu được.

```ts
type Rec = {
  id: string;
  startedAt: number;        // Date.now()
  videoStartedAt: number;   // lúc MediaRecorder bắt đầu, dùng để khớp với mốc giờ của rrweb
  endedAt: number | null;   // null = bị ngắt giữa chừng, lần mở app sau sẽ chốt
  mime: string;             // webm hoặc mp4, tuỳ máy
  bytes: number;
};
type Chunk = { recId: string; kind: 'video' | 'event'; seq: number; at: number; data: Blob | string };
```

- Ghi xuống máy từng đoạn 5 giây: app tắt đột ngột chỉ mất vài giây cuối.
- Video 640×480, khoảng 500 kb/s hình + 64 kb/s tiếng ≈ 4,2 MB/phút, tức khoảng 63 MB cho buổi 15 phút (số tính, chưa đo).
- Giữ tối đa 5 bản và 7 ngày; xoá bản cũ lúc mở app và trước khi ghi. Còn trống dưới 200 MB thì không cho ghi và nói rõ lý do.

## Logic
- **Khớp giờ khi xem:** video là đồng hồ chính. Vị trí phát của `rrweb` = giờ video + (`videoStartedAt` − mốc sự kiện đầu). Phát, dừng, tua
  đều theo video; lệch quá 300 ms thì chỉnh lại.
- **Tiếng:** thu giọng bé qua micro và trộn thẳng tiếng của app từ `src/audio.ts`, để xem lại nghe rõ cả hai.
- **Độ dài video:** lấy từ `Rec`, không tin `video.duration`, vì file webm ghi theo đoạn thường không có độ dài.

## Ràng buộc
- CSP bản build (`vite.config.ts:7`) thêm đúng `media-src 'self' blob:`, nếu không video xem lại bị chặn. Không mở thêm nguồn ngoài.
- Camera chỉ chạy trên HTTPS hoặc localhost. Bản trên `workers.dev` dùng được; mở bản dev qua IP trong mạng nhà thì không.
- `rrweb` chỉ nạp khi bật ghi hoặc xem lại, không làm chậm lúc mở app.
- Không chấm giọng đọc, không nhận dạng khuôn mặt hay giọng nói.
- Màn của bé chỉ thêm biểu tượng 🎥, không thêm chữ. Nếu sau này thêm chữ hoặc ghi âm cho bé thì phải qua `vi-chuan-reviewer`.

## File

| File | Việc |
| --- | --- |
| `src/rec/rec.ts` (mới) | Logic thuần: trạng thái ghi, chọn định dạng, tính lệch giờ, chọn bản cần xoá, chốt bản dở |
| `src/rec/rec.test.ts` (mới) | Test cho file trên |
| `src/rec/recDb.ts` (mới) | CSDL `betoChuRec` |
| `src/rec/recorder.ts` (mới) | Nối camera, micro, `rrweb`; bắt đầu và dừng |
| `src/screens/Recordings.tsx` (mới) | Danh sách, màn xem lại, nút lưu vào máy |
| `src/screens/Parent.tsx` | Nút ghi, lối vào "Bản ghi" |
| `src/App.tsx` | Biểu tượng 🎥; dừng ghi khi hết giờ |
| `src/audio.ts` | Cho lấy tiếng app để trộn |
| `src/styles.css`, `vite.config.ts`, `package.json` | Giao diện, CSP, thêm `rrweb` |
| `CLAUDE.md`, `src/screens/Doc.tsx:1` | Sửa nguyên tắc 3 và chú thích "app không dùng micro" |

## Thứ tự làm
1. **Thử trên máy thật.** Trang thử chỉ có ở bản dev: ghi 2 phút màn Tô và màn Đọc rồi xem lại. Đạt khi tiếng app vẫn to rõ, nét tô không
   giật, hai phần lệch dưới 300 ms. Đo luôn dung lượng. Không đạt thì dừng, bàn lại trước khi làm tiếp.
2. **Logic thuần, viết test trước:** đủ các đường dừng ghi; bấm ghi hai lần chỉ ra một bản; xoá đúng bản quá 5 hoặc quá 7 ngày; bản dở được
   chốt theo đoạn cuối; tính lệch giờ; máy không có định dạng nào ghi được.
3. **Ghi và lưu:** `recDb.ts`, `recorder.ts`, nút trong Cài đặt, biểu tượng 🎥.
4. **Xem lại, lưu vào máy và xoá.**
5. **Kiểm tra bản build:** `pnpm test`, `pnpm build`; Chrome với camera giả để xác nhận CSP không chặn và không có request ra ngoài; rồi một
   buổi 15 phút trên máy thật. `package.json` hiện chưa có lệnh `test:e2e`, nên phần này chạy tay.

## Rủi ro

| Rủi ro | Xử lý |
| --- | --- |
| iPad/iPhone: bật micro có thể làm tiếng app nhỏ đi hoặc rè (có nhiều báo lỗi WebKit) | Bước 1 thử trước. Nếu hỏng: trên iOS chỉ ghi hình, không ghi tiếng |
| Màn Tô vẽ lại liên tục khi chạy tô mẫu, dữ liệu `rrweb` có thể lớn | Đo ở bước 1; nén trước khi lưu nếu cần |
| App tự cập nhật và tải lại trang giữa buổi (`registerType: 'autoUpdate'`) | Hoãn tải lại khi đang ghi |
| Người khác cầm máy mở được bản ghi | Nằm sau cổng phụ huynh, nhưng phép nhân chỉ chặn trẻ nhỏ, không phải mật khẩu; tự xoá sau 7 ngày |

## Câu hỏi cho Minh
1. ~~Sửa nguyên tắc 3?~~ Đồng ý (2026-12-23).
2. Bé dùng máy gì: iPad, máy tính bảng Android hay máy tính?
3. ~~File lưu ra gồm gì?~~ Video bé trước.

## Lượt lập kế hoạch
- Thêm file này; không sửa code, không chạy test.
- `docs/spec.md` mà `CLAUDE.md` nhắc tới không có trong repo; kế hoạch dựa trên code hiện tại.

## Nguồn
- Quay màn hình trên di động: https://caniuse.com/mdn-api_mediadevices_getdisplaymedia
- Tiếng nhỏ khi bật micro trên iOS: https://bugs.webkit.org/show_bug.cgi?id=218012, https://developer.apple.com/forums/thread/730550
- Webm thiếu độ dài: https://blog.addpipe.com/duration-in-webm-videos-produced-by-chrome/
- rrweb: https://github.com/rrweb-io/rrweb/blob/main/guide.md

## Phần video bé (Minh: "đồng ý sửa nguyên tắc 3, làm video bé trước")

### Đã làm
- `CLAUDE.md`: sửa nguyên tắc 3 theo câu đề xuất. `Doc.tsx`: sửa chú thích về micro.
- `src/rec/rec.ts`, `rec.test.ts`, `recDb.ts`, `recorder.ts`, `src/screens/Recordings.tsx` (mới): ghi, lưu theo đoạn 5 giây, xem lại, lưu
  vào máy, xoá, tự xoá.
- `Parent.tsx`: nút "Ghi hình buổi này", "Bản ghi". `App.tsx`: 🎥 lúc ghi, dừng ghi ở màn ngủ. `audio.ts`: `mixWith` trộn tiếng app với
  micro. `main.tsx`: không tự tải lại trang khi đang ghi. `vite.config.ts`: `media-src 'self' blob:`. `styles.css`.

### Khác kế hoạch
- `Rec` bỏ `videoStartedAt`, `endedAt`: độ dài và dung lượng lưu cùng từng đoạn, nên bản bị ngắt vẫn đúng số liệu, không cần bước chốt.
- Nút "Lưu vào máy" nằm ở màn xem lại, không ở danh sách: iPad chỉ cho mở bảng chia sẻ ngay lúc bấm, nên video phải nạp sẵn.
- Đang mở Cài đặt thì đồng hồ phiên tạm dừng (trước đây vẫn chạy), để phụ huynh xem lại không bị màn ngủ cắt ngang. Bấm "Lưu và quay lại"
  thì đếm lại từ đầu như cũ.
- Bước "thử trên máy thật" chuyển ra sau khi có bản chạy được. Chưa thêm `rrweb`.

### Kiểm tra
- `vitest`, `tsc --noEmit`, `vite build`: 1314/1314 đạt (8 test mới), không lỗi.
- Bản build trong Chrome ẩn, camera giả, micro im lặng (script tạm, ngoài repo), chạy với mp4 và với webm: ghi, xem lại, tiếng app có trong
  video, lưu file, xoá sạch, bấm đúp, ẩn app, tải lại trang giữa chừng, hết giờ, từ chối quyền, không có request ra ngoài. 14/14 mục đạt ở cả hai định dạng.
- `/code-review low`: không có lỗi quan trọng.
- Không gọi `vi-chuan-reviewer`: màn của bé chỉ thêm biểu tượng 🎥, chữ mới đều nằm sau cổng phụ huynh.

### Chưa kiểm tra
- iPad, Android thật: âm lượng khi bật micro, bảng chia sẻ "Lưu vào Tệp", dung lượng thật của buổi 15 phút.

## Khung camera kiểu Zoom (Minh: "không thấy màn ghi hình video, không có nút tạm dừng hay tắt, cần dựng video giống trong zoom")

### Đã làm
- `src/screens/RecPanel.tsx` (mới), thay biểu tượng 🎥: khung camera nổi có hình trực tiếp (lật gương), đồng hồ, nút tạm dừng / ghi tiếp, nút
  dừng. Kéo được, không ra ngoài màn hình. Bấm dừng thì hỏi lại, để bé khỏi tắt nhầm. Dừng xong báo "Đã lưu bản ghi".
- `recorder.ts`, `rec.ts`: tạm dừng và ghi tiếp; đoạn tạm dừng không vào video, không tính vào độ dài và giới hạn 30 phút.
- Kế hoạch ban đầu để bé không thấy hình mình; nay đổi theo yêu cầu của Minh.
- File video vẫn chỉ có bé và tiếng; màn hình bài học chưa vào video (phần `rrweb`, chưa làm).

### Kiểm tra
- `vitest` 1317/1317 (11 test cho phần ghi hình), `tsc`, `vite build` không lỗi. Chrome ẩn, camera giả, mp4 và webm: 26/26 mục đạt mỗi bên.
- Đo 167 bài tô ở 7 cỡ màn: khung 20vw che nét của tối đa 8 vần (tablet dọc), nên thu còn 15vw: không che nét nào.
- `vi-chuan-reviewer`: ĐẠT, 5 góp ý không chặn, đã sửa cả 5. `/code-review low`: 3 lỗi, đã sửa cả: hẹn giờ 30 phút chạy cả khi tạm dừng;
  bản cũ bị xoá trước khi biết có ghi được không; "Ghi tiếp" trong hộp hỏi không ghi tiếp khi đang tạm dừng.
- Chưa thử trên iPad, Android thật.

## Xem lại kiểu Zoom (Minh: "muốn xem lại cũng giống Zoom, tức là màn hình bài học ở giữa và mặt bé ở góc")

### Đã làm
- `src/screens/Replay.tsx` (mới): màn hình bài học ở giữa, video bé ở góc dưới bên phải, vệt chạm màu cam; nút phát / tạm dừng, thanh tua. Video
  là đồng hồ chính; lệch quá 300 ms thì chỉnh màn hình theo.
- `recorder.ts`: ghi màn hình bằng `rrweb`, bỏ qua khung camera. Mốc giờ đổi sang giờ video, nên đoạn tạm dừng không để lại khoảng trống; ghi
  tiếp thì chụp lại cả màn hình. `rrweb` không nạp được hoặc bị lỗi thì vẫn ghi video bé.
- `recDb.ts`: bảng `screens` (phiên bản 2), nén gzip, lưu và xoá cùng video. Bản ghi cũ không có màn hình vẫn xem được như trước.
- Thêm gói `rrweb` 2.4.1 (MIT); cập nhật `package.json`, `package-lock.json`, `pnpm-lock.yaml`. Gói nằm ở file riêng, 83 KB nén, nạp khi cần.
- File "Lưu vào máy" vẫn chỉ có video bé và tiếng; màn xem lại ghi rõ điều này.

### Kiểm tra
- `vitest` 1319/1319 (13 test cho phần ghi hình), `tsc`, `vite build` không lỗi. `npm audit --omit=dev`: 0 lỗ hổng.
- Chrome ẩn, camera giả: ghi hình 26/26 mục (mp4 và webm); xem lại 13/13 mục: lệch khoảng 50 ms, tua, tạm dừng, đổi màn lúc tạm dừng ghi,
  ba cỡ màn, không có request ra ngoài. Màn hình thêm khoảng 0,12 MB/phút khi tô liên tục.
- `/code-review low`: 1 cảnh báo (đoạn cuối không chạm thì màn hình có thể bị dựng lại liên tục). Chạy thử không tái hiện được; vẫn thêm điều kiện chặn.
- Không gọi lại `vi-chuan-reviewer`: chữ mới đều nằm sau cổng phụ huynh.
- Chưa thử trên iPad, Android thật.

## Bỏ di chuyển chuột, chọn có ghi màn hình hay không (Minh: "bỏ lưu thông tin di chuyển chuột, và cho tôi cài đặt để có lựa chọn …")

### Đã làm
- `recorder.ts`: không lưu đường di chuột, di tay nữa (`sampling.mousemove: false`). Vẫn lưu chỗ chạm. Nét bé tô vẫn thấy khi xem lại, vì
  nó là một phần của màn hình bài học.
- `Replay.tsx`, `styles.css`: bỏ vệt màu cam và con trỏ, chỉ nháy ở chỗ chạm; áp dụng cả cho bản ghi cũ.
- `Parent.tsx`, `db.ts`: Cài đặt có mục "Khi ghi hình": "Ghi bé và màn hình bài học" (mặc định) hoặc "Chỉ ghi bé, không ghi màn hình"; nhớ
  cho lần sau (khoá `recScreen`). Chỉ ghi bé thì không nạp `rrweb` và không lưu gì về màn hình.
- `main.tsx`: có bản app mới đúng lúc vừa dừng ghi thì chờ lưu xong đoạn cuối rồi mới tải lại trang.

### Kiểm tra
- `vitest` 1319/1319, `tsc`, `vite build` không lỗi. Không thêm test đơn vị: phần sửa là cấu hình và giao diện, đã thử trong trình duyệt.
- Chrome ẩn, camera giả: lựa chọn mới 13/13; ghi hình 26/26 (mp4 và webm); xem lại 13/13; đoạn cuối không chạm 1/1.
- `/code-review low`: 1 lỗi (tải lại trang khi đoạn cuối chưa lưu xong), đã sửa trong `main.tsx`; chưa thử riêng tình huống này.
- Không gọi `vi-chuan-reviewer`: chữ mới đều nằm sau cổng phụ huynh.
- Bản ghi cũ vẫn còn dữ liệu di chuột bên trong cho tới khi bị xoá (tối đa 7 ngày).
- Chưa thử trên iPad, Android thật.
