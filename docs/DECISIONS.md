# Technical decisions log

Catatan keputusan teknis kecil yang tidak muat di `plan/plan.md` (atau `plan/plan V1.1.md`). Tiap keputusan: tanggal, konteks,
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

## 2026-10-14 — Step 4: tambah `lucide-react`

Plan §9 secara eksplisit menyebut "Ikon — garis, stroke 1,75, ukuran 20 atau 24 px (lucide-react)"
namun paket ini belum terpasang di Step 0. Dipasang `lucide-react@^1.57.0` (versi stabil terbaru
saat Step 4) sebagai dependensi kecil UI. Dipakai di `Banner`, `Button`, `Stepper`, `Table`, dan
kitchen-sink.

## 2026-10-14 — Step 4: Font Plus Jakarta Sans via `next/font/google`

Dimuat via `Plus_Jakarta_Sans` (weights 400 & 600, subset latin, variable `--font-plus-jakarta`,
`display: swap`). Dipeta ke `--font-sans` di `@theme` globals.css sehingga utilitas Tailwind
`font-sans` memakai Plus Jakarta Sans tanpa impor terpisah.

## 2026-10-14 — Step 4: `src/app/page.tsx` dari template dibiarkan

Template Vercel `page.tsx` dibiarkan apa adanya karena landing adalah scope Step 5. Beberapa
utilitas warna template (`bg-foreground`, `text-background`) tidak akan dihasilkan Tailwind v4
dengan token baru — tampilan sementara akan terlihat berbeda, tapi build tidak gagal. File
`public/{file,globe,next,vercel,window}.svg` juga dibiarkan dan akan dihapus di Step 5.

## 2026-10-14 — Step 4: Kitchen-sink di `/dev/kitchen-sink`

Halaman verifikasi visual untuk semua komponen primitif ditempatkan di route publik
`/dev/kitchen-sink` (bukan `_dev` yang di-skip oleh App Router). Static export akan ikut
men-prerender; tidak dilink dari landing. Akan dipertahankan sebagai alat regression visual
sampai rilis; penghapusan dapat dipertimbangkan di Step 11.

## 2026-10-14 — Step 5: Toggle emulator di `lib/firebase/client.ts`

Tambah `NEXT_PUBLIC_USE_FIREBASE_EMULATOR` di `.env.example`. Saat `true`, client memakai konfigurasi
dummy (`demo-key`, `demo.local`, projectId `demo-gal-local`) dan menyambung ke emulator Firestore
`127.0.0.1:8080` + Auth `127.0.0.1:9099`. Memudahkan dev lokal tanpa project Firebase live. Flag
dicek saat init agar `connectFirestoreEmulator` tidak dipanggil dua kali.

## 2026-10-14 — Step 5: Route group `(publik)` dan `_dev` dibiarkan

Mengikuti plan §5, landing & alur konsultasi masuk ke `src/app/(publik)/...`. Route group tidak
muncul di URL. `src/app/dev/kitchen-sink/` tetap di root `/dev` (bukan di dalam group) karena bukan
UI publik; nama folder berawalan `_` tidak dipakai agar tetap dapat diakses untuk verifikasi visual.

## 2026-10-14 — Step 5: Placeholder penyakit di landing

Section "Kenali Penyakit Pencernaan" di landing memakai 4 kartu placeholder "Penyakit A/B/C/D"
dengan deskripsi dari `design/index.html`. Nama generik ini bukan domain medis; sesuai aturan plan
§1.8 ("Jangan menanam nama penyakit di kode") kartu akan diganti dengan daftar penyakit terpublikasi
dari `kb/current` ketika admin sudah publish — perubahan direncanakan untuk Step 6 atau 9.

## 2026-10-14 — Step 5: Fallback skala CF di halaman gejala

`DEFAULT_SKALA_CF` dari `core/constants.ts` dipakai sebagai fallback bila `kb/current` belum
dipublikasikan atau tidak membawa `skalaCfUser`. Alur gejala tetap bisa ditampilkan untuk uji visual.

## 2026-10-14 — Step 6: PDF via jsPDF + autotable (bukan @react-pdf/renderer)

Plan §4 mengizinkan pengganti bila terbukti lebih ringkas. Dipertahankan `jspdf` + `jspdf-autotable`
karena: (a) sudah terpasang dari Step 0; (b) 1 halaman A4 dengan tabel + bar sederhana lebih mudah
digambar secara prosedural daripada layout komponen React PDF; (c) menghindari dependensi besar.

## 2026-10-14 — Step 6: `useKonsultasiResult` menyimpan sekali

Hook menyimpan dokumen `konsultasi` **sekali** per mount via `useRef` guard, bukan pada setiap
re-render. StrictMode double-effect ditangani oleh ref. Jika save gagal, UI tetap tampil + PDF
tetap dapat diunduh (`saveError` phase); hasil tidak akan dikirim ulang otomatis — pengguna harus
klik "Konsultasi Ulang" untuk siklus baru.

## 2026-10-14 — Step 6: Varian banner tanda bahaya

`DangerBanner` punya dua varian: `compact` (digunakan untuk status `ok` / `tumpang_tindih` dengan
hasil peringkat tampil) dan `prominent` (digunakan untuk status `belum_cukup` dengan tanda bahaya,
atau dapat dipakai manual). Mengacu pada desain 5a vs 5d yang menunjukkan dua pendekatan visual.

## 2026-10-14 — Step 6: ID laporan PDF

Format `GAL-YYMMDD-XXXX`. `XXXX` diambil dari 4 huruf terakhir docId Firestore (uppercased,
non-alfanumerik dibersihkan) bila save berhasil, atau dari `HHMM` waktu lokal bila save gagal
atau belum selesai. Agar unduhan sebelum/sesudah save tetap bisa dilakukan.

## 2026-10-14 — Step 7: "Hapus keras" dipetakan ke toggle aktif/nonaktif

Plan §12 Step 7 melarang hard delete. Ikon trash di desain 09a diimplementasikan sebagai
"Nonaktifkan" (PowerOff) dengan konfirmasi, yang memanggil `setAktif(id, false)`. Entitas tidak
dihapus dari Firestore; tetap tersimpan tapi disaring saat build-snapshot (Step 2).

## 2026-10-14 — Step 7: Route group `(panel)` dan dua layout `/admin/*`

- `src/app/admin/layout.tsx` membungkus seluruh `/admin/*` dengan `AdminAuthProvider` sehingga
  login juga memiliki akses ke `signIn` dan status auth.
- `src/app/admin/(panel)/layout.tsx` membungkus hanya halaman admin internal dengan `AdminGuard`
  + `AdminShell` (sidebar + topbar). Login tidak masuk group ini jadi tidak dibungkus shell.

## 2026-10-14 — Step 7: Peran admin tunggal

Sesuai jawaban Anda sebelum Step 0, hanya ada satu peran admin. Topbar menampilkan nama admin
(dari `admins/{uid}.nama`) + label statis "Pakar". Jika di kemudian hari butuh multi-role,
tambahkan `peran` di schema admin dan terima di `AdminTopbar`.

## 2026-10-14 — Step 7: Form admin pakai `useState` + validasi manual

Awalnya direncanakan `react-hook-form` + zod. Diubah ke `useState` manual karena: (a) form admin
kecil (3–4 field), (b) validasi inline cukup; (c) menghindari ketergantungan sintaks RHF di
tiga drawer yang serupa. Dependensi `react-hook-form` + `@hookform/resolvers` tetap terpasang
untuk form lain yang mungkin lebih kompleks (Step 8 Matriks AHP).

## 2026-10-14 — Step 7: Tombol "Keluar dari akun ini" di login

Saat `AdminAuthStatus` berakhir di `notAdmin` atau `inactive` (user terautentikasi tapi tidak
di dokumen `admins/{uid}` atau tidak aktif), halaman login menampilkan tombol tambahan untuk
`signOut()` dan membersihkan sesi Firebase Auth sebelum coba login akun lain.

## 2026-10-14 — Step 8: Invalidate `ahpStatus=kedaluwarsa` di hook `useAdminRelasi`

Deteksi perubahan dilakukan dengan membandingkan Set `gejalaId` sebelum vs sesudah. Bila berbeda,
patch `penyakit` menulis `ahpStatus: 'kedaluwarsa'` **dan** reset semua `bobotAhp` ke 0 (karena
nilai lama tak lagi berpadanan dengan kombinasi gejala baru). Bila tidak berubah, patch tetap
dikirim tanpa `ahpStatus` sehingga status terakhir dipertahankan.

## 2026-10-14 — Step 8: Default pasangan AHP = 1 (sama penting)

Semua pasangan di-inisialisasi ke 1. Pengguna cukup mengubah pasangan yang tidak sama penting.
Konsekuensi: dengan nilai 1 di semua pasangan, hasil CR = 0 dan "Konsisten" muncul sebagai
baseline — ini perilaku matematis yang benar, bukan bug.

## 2026-10-14 — Step 8: `savePublish` menulis 3 dokumen berurutan

`ahp/{penyakitId}/pakar/utama` (pakar doc dengan `draft:false`) → `ahp/{penyakitId}` (bobot &
konsistensi final) → `penyakit/{penyakitId}` (gejala[].bobotAhp + ahpStatus='konsisten').
Tanpa transaksi karena static export tidak punya Cloud Functions dan ketiganya tunduk Rules
admin yang sama. Jika salah satu gagal di tengah, admin tinggal menekan Publikasikan lagi;
operasi idempoten.

## 2026-10-14 — Step 8: Scale UI 17-posisi dengan `aria-radiogroup`

`SaatyScaleRow` merender satu baris role=radiogroup berisi 17 tombol role=radio (9..1..9).
Nilai dipetakan: posisi kiri → integer (2..9), tengah → 1, kanan → 1/n. `aria-label` tiap
tombol menyertakan "N kali lebih penting" supaya pembaca layar paham arah dominansi.

## 2026-10-14 — Step 8: Penanda worst pair pakai log-residu

`findWorstPair` dari core dipakai untuk menyoroti baris paling tidak konsisten di UI dan sel
di matriks lengkap. Residu = |ln(a_ij) − ln(w_i/w_j)|. Dipilih karena simetris terhadap
pembalikan nilai dan tidak bias terhadap skala.

## 2026-10-14 — Step 9: Publikasi KB atomis cukup 2 tulisan

Alur publikasi: `buildSnapshot` (pure, core) → `setCurrentKb(kb/current)` → `patchAppConfig
({kbVersion+1})`. Tanpa transaksi karena static export tidak punya Cloud Functions. Konsekuensi:
jika write kedua gagal setelah write pertama, pengguna sudah melihat KB versi baru tapi
`config.kbVersion` masih versi lama; admin menekan Publikasikan lagi akan menaikkan versi ke
nilai yang benar (idempoten dengan sedikit skip nomor). Risiko rendah untuk tugas akhir.

## 2026-10-14 — Step 9: `publishedAt` pakai `serverTimestamp()` di write, bukan di snapshot

`buildSnapshot` menerima `publishedAt: Date | number` sehingga menerima `Date.now()`. Namun saat
menulis ke `kb/current`, publishedAt diganti dengan `serverTimestamp()` agar waktu konsisten
antar klien. Konsekuensi: dua field waktu bisa sedikit berbeda jika admin & server tidak sinkron,
tapi UI publik hanya memakai versi dari server-side timestamp.

## 2026-10-14 — Step 9: Konfigurasi memakai Form inline state

Mengikuti pola Step 7: `useAdminConfig` menyimpan `form: ConfigFormState` dan mengekspos
`update(key, value)` + `updateSkala(index, patch)` untuk edit granular. Default fallback dari
`core/constants.ts` saat dokumen `config/app` belum ada. Pertama kali Simpan konfigurasi akan
membuat dokumen.

## 2026-10-14 — Step 9: Default teks disclaimer & tanda bahaya di hook

Teks disclaimer & tanda bahaya default disediakan di `useAdminConfig.DEFAULT_FORM`. Admin
pertama kali membuka halaman akan melihat teks default yang bisa ia ubah sebelum menekan
Simpan. Sesuai plan: teks final akan ditulis dokter dan dapat diubah dari konfigurasi.

## 2026-10-14 — Step 9: Tombol Publikasikan tidak memerlukan Save konfigurasi dulu

Publikasikan membaca ulang `config/app` → NO. Faktanya: `publish` memakai `form` state di memori
(sudah termasuk perubahan belum tersimpan). Keputusan: jika admin mengubah form tapi tidak
Simpan, Publikasikan tetap memakai nilai form yang di-edit (ditulis ke `kb/current.config`),
tapi `config/app` dokumen induk tidak terupdate kecuali admin menekan Simpan. Konsekuensi:
pengguna akan melihat perubahan konfigurasi di hasil, tapi admin lain yang membuka halaman
Konfigurasi berikutnya akan melihat nilai lama dari `config/app`. Dicatat sebagai keterbatasan
yang bisa diperketat di v1.1 jika perlu.

## 2026-10-14 — Step 10: Agregasi di fungsi murni (file terpisah) + tes

`src/features/admin/laporan/aggregate.ts` berisi 7 fungsi murni (`computeKpis`, `rasioJenisKelamin`,
`kelompokUmur`, `distribusiPenyakitTeratas`, `trenPerMinggu`, `penyakitTerbanyak`, `rataRataUmur`).
Semuanya menerima `readonly AggregateInput[]` dan mengembalikan data siap-render. Dites di
`aggregate.test.ts` dengan sampel data in-memory, tanpa Firestore.

## 2026-10-14 — Step 10: Batas 500 dokumen untuk agregat

`useKonsultasiAggregates` memuat maksimum 500 dokumen konsultasi terbaru (urut `waktu desc`).
Angka diambil dari asumsi tugas akhir — total konsultasi tidak akan mencapai ribuan dalam
window pengujian. Jika kelak melebihi, pertimbangkan agregat sisi server (Cloud Functions)
di v1.1.

## 2026-10-14 — Step 10: CSV dengan BOM UTF-8

`toCsv` memulai string dengan BOM agar Excel membuka file Indonesia dengan benar (diakritik,
koma desimal). Pemisah kolom = koma, pembungkus = double-quote, newline = CRLF. Nilai dengan
koma/newline/kuotip di-escape mengikuti RFC 4180.

## 2026-10-14 — Step 10: Chart library pakai recharts (sudah di Step 0)

Chart dibungkus di `src/components/charts/{TealVerticalBar,TealLineChart,TealDonutChart,
HorizontalBarList}.tsx`. Warna hardcoded (`#0F766E`, `#5EEAD4`, `#CBD5E1`) karena recharts
tidak membaca Tailwind token di CSS. `HorizontalBarList` dibuat sebagai komponen Tailwind
murni tanpa recharts karena hanya butuh bar statis.

## 2026-10-14 — Step 10: Firestore Timestamp → Date helper umum

Util `toDate(value)` ditambahkan di `src/lib/format.ts`. Mendukung Date, Firestore Timestamp
(`toDate()`), number (epoch), dan string ISO. Dipakai di dashboard, riwayat, dan agregat.

## 2026-10-14 — Step 10: Paginasi riwayat berbasis kursor + "Muat 20 lagi"

Alih-alih paginator numerik, dipakai pola progresif: tombol "Muat 20 lagi" menambah 20
dokumen ke list yang sudah tampil. Alasan: Firestore query cursor hanya mendukung
forward paging murah (tanpa count total). Jumlah tampilan ditampilkan di kaki tabel.

## 2026-10-15 — Step P1: adopt plan v1.1 — core, schema, defaults, rules

Plan v1.1 memperkenalkan ambang baru (minimum 40, selisih 4 inklusif), peringatan umur
(`umurWaspada` default 50) + lama keluhan (`batasLamaKeluhanHari` default 7), label skala
frekuensi, kelompok tanda bahaya, dan `redFlagYa.size() <= 30`. Perubahan di P1:

- `src/core/constants.ts`: default angka naik ke v1.1; label skala CF ke frekuensi
  ("Tidak pernah", "Jarang", "Kadang", "Sering", "Selalu"); tambah konstanta teks default
  (`DEFAULT_TEKS_DISCLAIMER`, `TANDA_BAHAYA`, `PERINGATAN_UMUR`, `PERINGATAN_LAMA`).
- `src/core/cf/evaluate.ts`: ganti `<` ke `<=` untuk tumpang_tindih sehingga selisih tepat
  = ambangSelisih dianggap tumpang tindih (plan §7.2). Logika belum_cukup `every < min`
  dipertahankan (ekuivalen `p1 < min` untuk hasil rank-sorted).
- `src/core/cf/warnings.ts` (baru): `computePeringatan` sebagai fungsi murni testable
  (predicate `umur >= umurWaspada` dan `lamaKeluhanHari >= batasLamaKeluhanHari`).
  Peringatan **tidak masuk rumus CF** — hanya tampil di UI/PDF.
- Schemas: `config/app` + `kb/current.config` + `red_flag` tambah field baru;
  `konsultasi.redFlagYa.max(30)`. Snapshot types ikut diperbarui.
- `firestore.rules`: `d.redFlagYa.size() <= 30`.
- `useAdminConfig`: default form state v1.1; form state menyimpan field baru dari KB saat
  load, kirim saat save/publish. **Input UI untuk field baru belum ditambahkan** — jadwal
  P3 (card updates).
- `useAdminRedFlag` + `RedFlagDrawer`: form state punya `kelompok: string | null`
  (default null). **Input kelompok di UI akan ditambahkan di P3.**

Backwards compat: dokumen `config/app` lama tanpa field baru akan GAGAL zod parse. Dev yang
sudah save config lama perlu save ulang (nilai default akan diisi otomatis).

## 2026-10-15 — Step P2 + P3: alur publik & admin selaras plan v1.1

**Alur publik:**
- `KonsultasiProvider` + `types.ts`: tambah `lamaKeluhanHari: number | null` + `setLamaKeluhanHari`,
  dengan parsing defensif dari sessionStorage (hanya integer ≥ 0).
- `/konsultasi/data-diri`: input "Lama keluhan (hari)" tampil bila `kb.config.tanyaLamaKeluhan`
  (true di default v1.1). Boleh kosong = null, divalidasi 0..3650 bila diisi.
- `/konsultasi/tanda-bahaya`: kelompok dinamis dari `red_flag.kelompok`. Grup "Umum" selalu
  tampil pertama (untuk `kelompok === null | ""`), lalu grup sisanya urut berdasarkan dokumen
  pertama di tiap grup.
- `useKonsultasiResult`: panggil `computePeringatan` dengan `umurWaspada` + `batasLamaKeluhanHari`
  dari KB. Expose `peringatan: PeringatanResult`. Save `lamaKeluhanHari` ke `konsultasi` doc.
- `pdf/report-model` + `build-report`: tambah `lamaKeluhanHari`, `peringatanUmurText`,
  `peringatanLamaText`, `catatanHasil` per item hasil. Info 3-kolom berubah ke 4 kolom bila
  lama keluhan diisi. Banner "Peringatan" warning tampil bila ada teks peringatan. Catatan
  hasil per penyakit tampil di bawah bar hasil.
- `ResultView`: render banner warning peringatan + oper `lamaKeluhanHari` ke
  `RingkasanJawabanCard`. `NormalContent` + `TumpangTindihContent` tampilkan `catatanHasil`
  per kartu penyakit.

**Alur admin:**
- `RedFlagDrawer`: tambah input "Kelompok (opsional)" + helper menjelaskan grouping di UI
  pengguna.
- `/admin/tanda-bahaya`: kolom baru "Kelompok" menampilkan nilai atau "Umum" (text muted)
  untuk null.
- `AmbangCard`: ubah grid dari 4 kolom (lg:grid-cols-4) ke 3 kolom; tambah input "Umur
  waspada" dan geser urutan: batas umur → umur waspada → top N (baris 1); ambang minimum →
  ambang selisih (baris 2). Helper selisih diubah ke `≤` untuk sesuai aturan v1.1.
- `TeksCard`: tambah 2 textarea "Teks peringatan umur" dan "Teks peringatan lama keluhan"
  dengan helper menjelaskan kapan masing-masing muncul.
- `/admin/konfigurasi` page: route semua field baru lewat `onChange` patch.
- `RiwayatDetailDrawer`: tampilkan "Lama keluhan" sebagai salah satu meta (atau "—" bila null).

Tidak ada perubahan Firestore Rules atau schema di P2+P3; semua sudah diset di P1.

## 2026-10-15 — Step 11: seed data awal + skrip emulator + README rilis

- `seed/data-awal.json`: data lengkap plan v1.1 bagian 14 (6 penyakit + relasi gejala, 28
  gejala, 11 tanda bahaya + kelompok "Nyeri dada", config v1.1 default). **Bobot AHP semua 0**
  dan `ahpStatus: 'belum_diisi'` — dokter mengisi di wawancara 2 lewat `/admin/ahp`.
  Field `saran` per penyakit sengaja dikosongkan karena dokter juga mengisinya saat wawancara.
- `scripts/seed-emulator.mjs`: ~70 baris Node ESM yang baca JSON + tulis ke Firestore
  Emulator. Dipanggil via `npm run seed:emulator` (membungkus `firebase emulators:exec`).
  Tidak menyentuh `kb/current` — admin tetap wajib Publikasikan via UI. **Tidak ada skrip
  seed produksi**; sesuai keputusan user: data real diinput manual via UI admin.
- `README.md` ditulis ulang dari template Vercel menjadi dokumen rilis:
  prasyarat Node 24 + Java 21, setup lokal, pakai emulator + seed, buat akun admin (deploy
  Rules sebelum dokumen `admins/{uid}`), alur pengisian data 7 langkah, deploy manual,
  tabel kuota Spark + estimasi 1 konsultasi ≈ 1 baca + 1 tulis, troubleshooting 6 kasus
  umum, daftar periksa rilis dengan 17 item, catatan Tahap 2 (wawancara 2).

Tidak menulis test e2e karena skala tugas akhir kecil; alur publik + admin sudah dicakup
oleh unit tests core (CF ambang, warnings) + rules tests (23 skenario anonim/admin/non-admin)
+ aggregate tests (8 skenario insight). Audit manual kosong/error state cukup di dev server.

## 2026-10-18 — Aset visual: logo, hero, ilustrasi penyakit

- `Logo` komponen beralih dari kotak huruf "G" (CSS) ke `next/image` yang me-load `/logo.png`.
  Ukuran mengikuti preset `sm|md|lg` sebelumnya. Props `tone` kini hanya memengaruhi warna
  teks label (gambar sudah membawa background sendiri).
- Site icon dipindah ke `src/app/icon.png` (copy dari `public/logo.png`). File `favicon.ico`
  lama dihapus — Next.js App Router memilih `icon.png` tanpa perlu metadata manual.
- Hero landing memakai `public/hero.png` menggantikan kartu kosong + ikon stetoskop
  placeholder. Dibungkus `next/image` + `priority` karena di atas lipatan.
- Section "Kenali Penyakit Pencernaan" di landing kini mengambil daftar dari `kb/current`
  via `useKnowledgeBase` (section baru `KenaliPenyakitSection` sebagai client component).
  Section disembunyikan ketika KB belum terbit, menggantikan placeholder "Penyakit A/B/C/D"
  yang sebelumnya statis. Ini merealisasikan rencana DECISIONS 2026-10-14 Step 5.
- Pemetaan `penyakit → file ilustrasi` di `src/features/penyakit/illustrasi.ts`:
  prioritas pakai id Firestore (`p-diare-akut`, `p-maag`, dst.), fallback keyword pada
  `nama`. Penyakit tanpa padanan mengembalikan `null` dan UI fallback ke ikon
  `Stethoscope`. Pemetaan ini kosmetik UI, bukan data medis — plan §1.8 tidak dilanggar
  (tidak menanam nama penyakit sebagai domain data; aman diubah/dihapus kapan saja).
  Alternatif v1.2 bila admin ingin kustom per penyakit: tambah field opsional `ilustrasiUrl`
  di schema `penyakit`.
- Hasil konsultasi: `NormalContent` menambah thumbnail ilustrasi di kartu peringkat 1
  (flex row di layar ≥sm, stacked di mobile). `TumpangTindihContent` dibiarkan tanpa
  ilustrasi karena dua kartu setara — gambar justru akan membingungkan.
- PDF: `build-report.ts` memakai `doc.addImage(LOGO_PNG_DATA_URL, 'PNG', ...)` menggantikan
  kotak G yang digambar sebelumnya. Base64 inline di `src/pdf/logo-data.ts` (~10 KB) agar
  pembuatan PDF tetap sinkron tanpa fetch runtime; perbarui lewat
  `base64 -w 0 public/logo.png` bila logo berubah.

## 2026-10-19 — Fallback statis section penyakit, sidebar mobile, konfirmasi logout

- `KenaliPenyakitSection` kini punya fallback statis 6 kartu (nama & deskripsi mengikuti
  plan v1.1 §14.1) bila `kb/current` belum terbit. Sebelumnya section disembunyikan,
  menyebabkan landing kosong di dev yang belum publish KB. Jika KB sudah terbit, data
  tetap dibaca dari sana (urutan + nama + deskripsi dapat berbeda sesuai edit admin).
  Nama fallback = nama di seed data; bila admin merubah nama lewat UI, kartu kb-ready
  akan menang. Fallback **tidak** dipakai untuk perhitungan — hanya tampilan landing.
- Dependensi baru: **`sweetalert2` ^11.14.5** (~45 KB gzipped). Dipakai untuk dialog
  konfirmasi sebelum logout admin. Dicatat di sini sesuai plan §5. Pemasangan: user
  menjalankan `npm install` setelah pull perubahan ini.
- `confirmSignOut()` di `src/features/admin/auth/confirm-sign-out.ts` memanggil
  `Swal.fire` dengan tombol "Keluar" (merah #B91C1C) dan "Batal" (abu #475569);
  reverse buttons + focus cancel agar tidak sengaja terklik.
- Tombol "Keluar" di `AdminSidebar` kini bergaya `bg-danger` (merah) alih-alih tombol
  teks transparan — alasannya memperjelas aksi destruktif.
- `AdminSidebar` kini berperilaku drawer di layar <lg: default tersembunyi, buka via
  burger (`Menu` icon) di `AdminTopbar`, tutup lewat overlay/tombol X/klik link.
  Di layar lg+ sidebar statis seperti sebelumnya (via `lg:static lg:translate-x-0`).
  State `mobileOpen` ada di `AdminShell`.
