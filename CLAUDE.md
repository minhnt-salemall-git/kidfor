# Vietnamese Letter Tracing for Kids — Project Guidelines

A PWA (React + TypeScript + Vite) application that teaches children aged 4–6 to trace Vietnamese letters and review them through educational games.

Full specification: `docs/spec.md`.

Vietnamese language standards: **`docs/chuan-tieng-viet.md`** — this document is the highest authority. All other project requirements must comply with it.

## Three Non-Negotiable Principles

1. **Vietnamese language standards are the highest priority.** Letter forms, strokes, stroke order, pronunciation, and lesson sequence must follow the handwriting standards used in Vietnamese primary schools (Decision No. 31/2002/QĐ-BGDĐT) and the textbook *Tiếng Việt 1 — Kết nối tri thức với cuộc sống*.

   When code, UI design, or aesthetic improvements conflict with these standards, the standards always take precedence.

2. **Never fabricate Vietnamese language data.** Never draw letter strokes, define stroke order, determine ruled-paper line heights, or specify pronunciations from memory.

   If a reliable source is missing, add a `TODO(chuan):` comment with a specific question and report it. Audio files may be generated with TTS (owner's decision, 2026-12-03), but only as pre-generated mp3 files in `public/audio/` with metadata, listened to and approved by a person before release. No live TTS (`speechSynthesis`) at runtime.

3. **Children's data must never leave the device.** No analytics and no requests to external origins.

   Camera and microphone may be used only for session recordings that a parent starts behind the parent gate (owner's decision, 2026-12-23). Recordings stay on the device and are deleted automatically. A parent may save a copy to the device's own storage.

## Working Methodology

- Follow a direct, structured implementation plan without brainstorming:
  Task → Contract (types/schema) → Logic → Constraints → File Plan → TDD.
- Write tests first for pure logic, including:
  - Letter tracing.
  - Star scoring.
  - Review lesson unlocking.
  - Distractor letters.
  - Content validation.
- Reuse existing patterns in the repository before introducing new ones.
- Any changes involving `src/content/`, `public/audio/`, letter strokes, or Vietnamese text displayed to children **must be reviewed by the `vi-chuan-reviewer` subagent before completion is reported.**
- Log every prompt in `changes/YYYY-MM-DD-<slug>.md`, documenting:
  - What was done.
  - Which files were changed.
  - Which tests were run.
  - Any outstanding questions.
- After implementation, stop and wait for review.
- Never run `git commit` or `git push` unless explicitly requested.
- Git requirements:
  - Do not add `Co-Authored-By: Claude` lines.
  - Do not change the existing Git identity.

## Commands

- `pnpm test` — Run Vitest tests.
- `pnpm test:e2e` — Run Playwright end-to-end tests (tablet viewport, including checks that no requests are sent to external origins).
- `pnpm content:check` — Validate the content package (Zod, NFC normalization, source completeness, and stroke order).
- `pnpm build` — Build the application.
 ![![alt text](image-1.png)](image.png)
