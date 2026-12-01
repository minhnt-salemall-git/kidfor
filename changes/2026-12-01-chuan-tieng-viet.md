# 2026-12-01 — Cài bộ agent chuẩn tiếng Việt, sửa lỗi đọc chữ và cách viết

## Làm gì

- Cài `CLAUDE.md`, `docs/chuan-tieng-viet.md`, `.claude/agents/{be-to-chu-dev,vi-chuan-reviewer}.md` từ `be-to-chu-agents.zip`.
- **Đọc chữ (mục 5):** bỏ hẳn TTS (`speechSynthesis`) — `audio.ts` chỉ phát file thu sẵn, thiếu file thì im lặng.
  Lời khen/động viên/hướng dẫn đều có tên file ghi âm (`strings.ts`). Cách đọc âm theo sách ("bờ", "cờ"),
  các chữ đặc biệt (ă, â, k, q, y) đánh dấu `soundVerified: false`.
- **Cách viết (mục 2–4, 7):**
  - Bé tô **chữ viết thường** trên **khung ô li**; chữ in hoa chỉ hiện cạnh để nhận mặt chữ.
  - Nét tính bằng **li** (y = 0 là đường kẻ 1), có `kind` base/mark/tone và `source`. Quy đổi li → px ở một chỗ (`content/board.ts`).
  - Râu ư/ơ viết **từ trên xuống**, sau chữ gốc (lỗi mục 7) — có test hồi quy.
  - Tracing engine: chặn tô ngược hướng cả với nét ngắn (râu, mũ, chấm i); cửa sổ tiến độ tính theo khoảng cách; ngưỡng tính theo li.
- **Bài học (mục 6):** thứ tự chữ lấy từ `src/content/lessons.json` (bài 1–4, 6, 7, 9 đã đối chiếu trước); nhóm 5 từ ôn tập xếp theo thứ tự bài.
- **Unicode (mục 8):** mọi chuỗi NFC; chuỗi hiển thị cho bé gom về `src/content/strings.ts`.

## File

- Mới: `src/content/{index.ts,strokes.ts,board.ts,strings.ts,lessons.json}`, `src/content/__tests__/content.test.ts`
- Xoá: `src/content.ts`
- Sửa: `src/audio.ts`, `src/tracing.ts`, `src/review.ts`, `src/ui.tsx`, `src/App.tsx`, `src/screens/{Trace,Picker,Reward,Review}.tsx`,
  `src/styles.css`, `src/core.test.ts`, `package.json` (thêm `content:check`), `tsconfig.json` (`resolveJsonModule`), `.gitignore` (`docs/references/`)

## Test

- `npm test`: 139/139 xanh. `npm run content:check`: xanh (cảnh báo 29 chữ còn nét nháp). `npm run build`: OK.
- Chưa có Playwright/e2e (`test:e2e` trong CLAUDE.md chưa tồn tại).

## Review chuẩn tiếng Việt (vi-chuan-reviewer): CHƯA ĐẠT → đã sửa 2 lỗi CHẶN

- Ghép chữ sinh ô nhiễu phụ âm mang dấu thanh ("b́", "ć") → `distractors` chỉ thêm thanh cho nguyên âm, có test.
- Không có chốt chặn dữ liệu nháp → thêm `npm run release:check` (vitest `--mode release`), **thất bại** khi còn nét nháp
  hoặc cách đọc chưa xác minh. Hiện đang đỏ có chủ đích (29 chữ nét nháp; ă â k q y).
- Thêm: test vị trí dấu phụ, test hồi quy riêng cho lỗi "nét lấy từ chữ in hoa C". Sau sửa: `npm test` 142/142.
- Chưa làm: metadata âm thanh `public/audio/**/meta.json`; kiểm tra số trang trong `lessons.json`; từ khoá "ly" cho y.

## Câu hỏi mở

- TODO(chuan): toàn bộ toạ độ nét 29 chữ là **bản nháp**, cần đối chiếu điểm đặt bút / hướng / điểm dừng với mẫu chữ QĐ 31/2002 và Vở Tập viết 1.
- TODO(chuan): bảng chiều cao chữ (mục 3) còn [XÁC MINH].
- TODO(chuan): số bài/số trang của các chữ còn lại (kể cả bài 8) trong `lessons.json`.
- TODO(chuan): cách đọc ă "á", â "ớ", k "ca", q "cu", y "i dài" theo SHS.
- TODO(chuan): từ khoá minh hoạ chưa lấy theo bài trong sách.
- Kiểu khung ô li (đường đậm/nhạt, khoảng kẻ dọc) cần giáo viên xem.
- Chưa có file ghi âm nào trong `public/audio/` → app hiện im lặng.
- `CLAUDE.md` dùng `pnpm`, repo đang dùng npm (`package-lock.json`); `docs/spec.md` chưa có.
