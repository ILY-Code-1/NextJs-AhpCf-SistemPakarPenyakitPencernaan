# Agents guide — Gut Analysis Lab

Satu-satunya acuan untuk agen kode adalah `plan/plan.md`. Baca `plan/plan.md` bagian 1
("Aturan wajib untuk agen kode") dan bagian step yang sedang dikerjakan sebelum menulis kode
apa pun. Satu step per sesi; jangan merapikan file di luar step.

Larangan ringkas: tidak membaca file ter-`.gitignore`; tidak menjalankan `git add/commit/push/stash/reset`
atau `firebase deploy`; akhir step hanya menulis pesan commit (format plan §11), pengguna yang
melakukan commit sendiri. Rute desain: `design/index.html` (sumber kebenaran visual, read-only).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
