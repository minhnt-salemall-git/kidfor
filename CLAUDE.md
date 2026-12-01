# Bé tập tô chữ cái tiếng Việt — quy tắc dự án

App PWA (React + TypeScript + Vite) dạy trẻ 4–6 tuổi tô chữ và ôn tập qua trò chơi.
Spec đầy đủ: docs/spec.md. Chuẩn tiếng Việt: **docs/chuan-tieng-viet.md** — tài liệu này là luật, mọi thứ khác phải theo nó.

## Ba nguyên tắc không được vi phạm

1. **Chuẩn tiếng Việt là tiêu chuẩn cao nhất.** Chữ viết, nét, thứ tự nét, phát âm, thứ tự bài học phải theo
   mẫu chữ viết trong trường tiểu học (QĐ 31/2002/QĐ-BGDĐT) và bộ sách *Tiếng Việt 1 — Kết nối tri thức với cuộc sống*.
   Khi code, UI, hay "trông đẹp hơn" mâu thuẫn với chuẩn, chuẩn thắng.
2. **Không bịa dữ liệu tiếng Việt.** Không tự vẽ nét chữ, thứ tự nét, chiều cao ô li hay cách đọc từ trí nhớ.
   Thiếu nguồn → để `TODO(chuan):` kèm câu hỏi, và báo lại. Không bao giờ dùng TTS cho âm, chữ, từ.
3. **Dữ liệu của bé không rời khỏi máy.** Không analytics, không request ra ngoài origin, không quyền camera/micro.

## Cách làm việc

- Đi thẳng vào plan, không brainstorm: task → contract (types/schema) → logic → ràng buộc → kế hoạch file → TDD.
- Viết test trước cho logic thuần (tracing, chấm sao, mở ôn tập, chữ gây nhiễu, kiểm tra nội dung).
- Tái sử dụng pattern có sẵn trong repo trước khi tạo cái mới.
- Mọi thay đổi chạm `src/content/`, `public/audio/`, nét chữ, hoặc chuỗi tiếng Việt hiển thị cho bé
  → **bắt buộc** gọi subagent `vi-chuan-reviewer` trước khi báo xong.
- Ghi log mỗi prompt vào `changes/YYYY-MM-DD-<slug>.md`: làm gì, file nào, test nào, câu hỏi mở.
- Code xong thì **dừng lại để review**. Không `git commit`/`git push` khi chưa được yêu cầu rõ.
- Git: không thêm dòng `Co-Authored-By: Claude`, không đổi git identity đang có.

## Lệnh

- `pnpm test` — Vitest
- `pnpm test:e2e` — Playwright (viewport tablet, có kiểm tra không request ra ngoài)
- `pnpm content:check` — kiểm tra gói nội dung (Zod, NFC, đủ nguồn, thứ tự nét)
- `pnpm build`
