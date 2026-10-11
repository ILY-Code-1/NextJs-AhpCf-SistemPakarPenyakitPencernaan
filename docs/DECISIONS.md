# Technical decisions log

Catatan keputusan teknis kecil yang tidak muat di `plan/plan.md`. Tiap keputusan: tanggal, konteks,
pilihan, alasan. Tulis ringkas; detail panjang di plan atau PR.

## 2026-10-11 — Step 0: versi paket terpilih

Konteks: plan §4 menyuruh "pakai versi stabil terbaru saat Step 0 dan catat di DECISIONS".
Repo sudah di-scaffold dengan `create-next-app` sehingga versi mengikuti scaffold tersebut.

- `next` 16.4.0
- `react` / `react-dom` 19.3.0
- `typescript` ^5
- `tailwindcss` ^4.3.3 (via `@tailwindcss/postcss`, bukan `tailwind.config.js`)
- `eslint` ^9 + `eslint-config-next` 16.4.0
- `vitest` ^5.0.3 + `jsdom` ^30.1.2 + `@vitejs/plugin-react` ^6.1.2
- `@testing-library/react` ^16.3.3 + `@testing-library/jest-dom` ^7.0.1
- `@firebase/rules-unit-testing` ^6.0.0 + `firebase-tools` ^15.33.0
- `firebase` (JS SDK) ^13.0.0
- `zod` ^4.6.5
- `react-hook-form` ^7.89.0 + `@hookform/resolvers` ^5.9.1
- `recharts` ^3.10.1
- `jspdf` ^4.2.1 + `jspdf-autotable` ^5.0.8
- `clsx` ^2.1.1 + `tailwind-merge` ^3.7.0
- `prettier` ^3.9.10

Alasan utama: Tailwind v4 mengadopsi konfigurasi via CSS (`@theme`) alih-alih file JS;
ini sejalan dengan plan §9 yang menyuruh token masuk ke `globals.css`. React 19 + Next 16 adalah
versi stabil terbaru saat scaffold dibuat; perlu diperhatikan bahwa dokumentasi internal di
`node_modules/next/dist/docs/` adalah acuan utama (lihat `AGENTS.md`).

## 2026-10-11 — Step 0: skrip tambahan di `package.json`

Ditambahkan: `typecheck`, `test`, `test:watch`, `test:rules`, `emulators`, `format`, `format:check`.
`test:rules` dipisah dengan `vitest.rules.config.ts` (environment node, folder `tests/rules/`)
agar dapat memakai Firebase Emulator tanpa mencampur dengan tes jsdom.

## 2026-10-11 — Step 0: `tsconfig.json`

Ditambahkan `noUncheckedIndexedAccess: true` sesuai plan §5. Opsi lain tetap bawaan Next 16.

## 2026-10-11 — Step 0: font

Font Plus Jakarta Sans (400/600) **belum** dipasang di Step 0 karena token dan tipografi masuk di
Step 4. Rencana: `next/font/google` (`Plus_Jakarta_Sans`) di Step 4, menggantikan Geist default
di `src/app/layout.tsx` sekaligus pembaruan `globals.css` dengan `@theme`.

## 2026-10-11 — Step 0: file dari template `create-next-app` yang dibiarkan

`src/app/{layout.tsx, page.tsx, globals.css, favicon.ico}` dan `public/*.svg` dibiarkan apa adanya.
Akan diganti massal di Step 4 (token desain + landing). Aturan plan §1.7 melarang merapikan file
di luar step.
