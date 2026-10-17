# plan.md: Gut Analysis Lab (Versi 1.1)

Dokumen ini adalah satu-satunya acuan agen kode (Claude Code). Baca bagian 1 sebelum mengerjakan apa pun,
lalu kerjakan **satu step saja** per sesi (bagian 12).

Status: **v1.1**. Memuat hasil wawancara 1 dengan pakar (dokter spesialis penyakit dalam). Wawancara 2 (pengisian matriks AHP dan kalibrasi
ambang) dilakukan **di dalam aplikasi** setelah aplikasi jadi.

Perubahan dari v1.0: 6 penyakit (Gastritis dan Hemoroid ditambah), tanda bahaya direvisi, aturan baru (peringatan umur 50+, lama keluhan 7 hari),
skala jawaban berbasis frekuensi, ambang hasil diisi, kondisi proyek aktual (Node 24, Next.js 16, Tailwind v4), dan bagian 14 (data awal sebagai
acuan pengisian).

---

## 1. Aturan wajib untuk agen kode

1. **Dilarang membaca file yang masuk `.gitignore`** (mis. `.env*` selain `.env.example`, `node_modules/`, `.next/`, `out/`,
   `.firebase/`, `*.log`, kunci layanan). Sebelum membuka file yang meragukan, cek `git check-ignore <path>`; jika ter-ignore, lewati.
   Konfigurasi Firebase asli disediakan pengguna lewat `.env.local`; agen hanya menulis `.env.example`.
2. **Dilarang menjalankan `git add`, `git commit`, `git push`, `git stash`, `git reset`, atau deploy** (`firebase deploy`, dll.).
   Di akhir tiap step agen **hanya menulis pesan commit** (format bagian 11) di balasan terakhir. Pengguna yang meng-commit.
3. **Struktur file dan gaya kode mengikuti best practice** (bagian 5 dan 11). **Jangan mengulang kode (DRY)**: satu sumber
   kebenaran untuk konstanta, tipe, skema validasi, dan formatter. Sebelum membuat fungsi atau komponen baru, cari dulu yang sudah ada.
4. **Desain mengikuti `design/index.html`** (hasil Claude Design). Jika file itu tidak ada saat step UI dimulai, **berhenti dan minta pengguna**.
   Jangan mengarang desain. Detail di bagian 9.
5. **Gunakan hanya teknologi dan scope pada bagian 3 dan 4.** Dilarang menambah dependensi besar, backend baru, atau fitur di luar
   scope tanpa persetujuan tertulis pengguna. Dependensi kecil boleh bila alasannya dicatat di `docs/DECISIONS.md`.
6. **Ini versi 1.x.** Fitur multi-pakar, akun pengguna, riwayat pengguna, dan Cloud Functions tidak dibuat (hanya skema yang siap).
7. **Kerjakan per step.** Tiap step punya tujuan, file, dan kriteria selesai. Selesai satu step = berhenti, lapor, tunggu instruksi.
   Jangan mengerjakan step berikutnya atau merapikan file di luar step.
8. Semua teks antarmuka berbahasa Indonesia. Identifier kode berbahasa Inggris, **kecuali istilah domain** yang sama dengan nama
   field Firestore (`penyakit`, `gejala`, `konsultasi`, `bobotAhp`, dst.).
9. Label hasil selalu **"Tingkat keyakinan sistem"**. Dilarang memakai kata "akurasi", "peluang", atau "diagnosis pasti" di UI.
10. Jika ada konflik antara dokumen ini dan permintaan lisan, tulis konfliknya dan tanyakan; jangan memilih sendiri.
11. **Jangan menanam data medis di kode.** Nama penyakit, gejala, tanda bahaya, ambang, dan teks saran adalah data Firestore yang diinput
    admin lewat aplikasi. Bagian 14 hanyalah **acuan pengisian awal** dan sumber `seed/data-awal.json` untuk emulator (bagian 12, Step 11).
    Nilai AHP/bobot dari bagian 14 tidak ada (diisi dokter di wawancara 2); data uji AHP hanya dummy di `src/test/fixtures`.

### Protokol tiap step
1. Baca bagian 1 dan bagian step yang bersangkutan (jangan membaca seluruh repo).
2. Buat daftar tugas, kerjakan, lalu jalankan `npm run lint`, `npm run typecheck`, `npm test`.
3. Balas dengan: ringkasan perubahan (maks. 8 baris), daftar file, hasil pengecekan, hal yang butuh keputusan, dan **pesan commit**.

---

## 2. Ringkasan produk

**Gut Analysis Lab** adalah sistem pakar skrining awal keluhan pencernaan berbasis web. Metode: **AHP** membobotkan gejala per penyakit
(dari satu dokter), lalu **Certainty Factor (CF)** menghitung tingkat keyakinan sistem saat konsultasi. Hasil adalah **dugaan awal, bukan diagnosis**.
Proyek tugas akhir; tidak ada tempat penelitian, jadi nama dan logo dibuat sendiri.

**Peran**
- **Pengguna publik** (tanpa akun, tanpa riwayat): lihat edukasi, isi umur, jenis kelamin, dan lama keluhan, jawab tanda bahaya (ya/tidak),
  jawab gejala (skala frekuensi), lihat hasil top 3, unduh PDF. Hasil disimpan anonim.
- **Admin** (login Firebase Auth): kelola master data, relasi penyakit-gejala, input matriks AHP (satu pakar), publikasi basis pengetahuan,
  konfigurasi, lihat riwayat, laporan insight, ekspor CSV.

**Di luar scope v1:** akun pengguna, riwayat pengguna, banyak pakar aktif (skema siap), notifikasi, multi-bahasa, mode gelap, pembayaran, Cloud Functions.

---

## 3. Keputusan terkunci

| Hal | Keputusan |
|---|---|
| Framework | Next.js (App Router), TypeScript strict, **static export** (`output: 'export'`) |
| Styling | Tailwind CSS v4 (token dari desain) |
| Backend | Firebase **project baru**: Firestore, Auth (email/password, admin saja), Hosting. Paket Spark (gratis) |
| Server | Tidak ada. Semua perhitungan di browser. Tanpa Cloud Functions, tanpa SSR |
| Deploy | Firebase Hosting (dilakukan manual oleh pengguna) |
| Mode CF | **Mode B** (dinormalisasi) default; Mode A tersedia di config |
| Pakar | Satu (`pakarId = "utama"`), skema siap multi-pakar |
| Form pengguna | Umur, jenis kelamin (L/P/T), lama keluhan (hari), tanda bahaya, gejala |
| Batas umur | 18 tahun (config). Di bawah batas: diblokir, tidak disimpan |
| Peringatan umur | 50 tahun ke atas mendapat catatan khusus (config `umurWaspada`) |
| Lama keluhan | Ditanyakan; 7 hari atau lebih memunculkan peringatan (tidak masuk rumus) |
| Tanda bahaya | Ada, terpisah dari AHP/CF, selalu ditampilkan |
| Skala jawaban gejala | Frekuensi: Tidak pernah 0, Jarang 0,4, Kadang 0,6, Sering 0,8, Selalu 1,0 (config) |
| Ambang | `ambangMinimum` = 40 (persentase tertinggi di bawah 40 = "indikasi belum cukup"); `ambangSelisih` = 4 poin (selisih ≤ 4 = "gejala tumpang tindih"). Keduanya divalidasi lagi di wawancara 2 |
| Publikasi KB | Manual lewat tombol |
| Retensi `konsultasi` | Tanpa hapus otomatis |
| Keamanan | Validasi Firestore Rules; tanpa App Check di v1 |
| Nama dan palet | Gut Analysis Lab, Teal klinis (bagian 9) |

---

## 4. Stack dan alat

Kondisi proyek aktual (scaffold dibuat manual oleh pengguna):
- Node **24 LTS** (v24.15.0), npm 11. `@types/node` versi 24.
- Next.js **16.x** (Turbopack), React, TypeScript, Tailwind CSS **v4** lewat `@tailwindcss/postcss` (`postcss.config.mjs` dibuat manual karena scaffold tidak menyertakannya).
- `next.config.ts` hanya berisi `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`. **Jangan** mengaktifkan opsi eksperimental (mis. `cacheComponents`).

Paket tambahan (sudah dipasang, periksa `package.json`): `firebase`, `zod`, `react-hook-form`, `@hookform/resolvers`, `recharts`, `jspdf`, `jspdf-autotable`,
`clsx`, `tailwind-merge`; dev: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/*`, `prettier`, `eslint-config-prettier`,
`@firebase/rules-unit-testing`, `firebase-tools`.
- PDF di browser: `jspdf` + `jspdf-autotable` (boleh diganti `@react-pdf/renderer` bila terbukti lebih ringkas, catat di DECISIONS).
- State: React state + context kecil; tidak perlu state manager global. Data server lewat hook per fitur (bagian 5).
- Firebase Emulator Suite (Firestore + Auth) untuk tes Rules dan integrasi.

Skrip `package.json` wajib: `dev`, `build`, `lint`, `typecheck`, `test`, `test:rules`, `emulators`.

**Batasan static export:** tidak ada route dinamis berbasis id di runtime. Halaman admin yang butuh id memakai query string
(`/admin/penyakit/edit?id=...`). `images.unoptimized = true`, `trailingSlash = true`.

---

## 5. Struktur folder dan konvensi

```
nextjs-ahpcf-sistempakarpenyakitpencernaan/    # nama folder lokal bisa berbeda; nama paket: gut-analysis-lab
├─ plan.md
├─ AGENTS.md                  # 10 baris: tunjuk ke plan.md bagian 1
├─ design/                    # dari Claude Design (index.html, aset); read-only bagi agen
├─ docs/DECISIONS.md          # catatan keputusan teknis kecil
├─ seed/data-awal.json        # acuan pengisian awal (bagian 14), hanya untuk emulator/dev
├─ firebase.json  firestore.rules  firestore.indexes.json  .firebaserc.example
├─ .env.example               # NEXT_PUBLIC_FIREBASE_* (kosong)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx  globals.css  (token Tailwind di sini)
│  │  ├─ (publik)/page.tsx                 # landing
│  │  ├─ (publik)/konsultasi/{data-diri,tanda-bahaya,gejala,hasil}/page.tsx
│  │  └─ admin/
│  │     ├─ login/page.tsx
│  │     └─ (panel)/{layout.tsx,dashboard,penyakit,gejala,relasi,ahp,tanda-bahaya,konfigurasi,riwayat,laporan}/page.tsx
│  ├─ core/                   # LOGIKA MURNI: tanpa React, tanpa Firebase
│  │  ├─ constants.ts         # RI_TABLE, SKALA_SAATY, DEFAULT_SKALA_CF, ambang bawaan
│  │  ├─ types.ts             # tipe domain (dari zod di schemas/)
│  │  ├─ ahp/{matrix.ts,weights.ts,consistency.ts,aggregate.ts,index.ts}
│  │  ├─ cf/{derive-cf-pakar.ts,combine.ts,evaluate.ts,rank.ts,index.ts}
│  │  └─ snapshot/build-snapshot.ts
│  ├─ schemas/                # zod: satu sumber untuk tipe + validasi (penyakit, gejala, config, konsultasi, kb)
│  ├─ lib/firebase/{client.ts,auth.ts,converters.ts}
│  ├─ repositories/           # satu-satunya tempat yang memanggil Firestore
│  │  └─ {kb,konsultasi,penyakit,gejala,red-flag,ahp,config,admin}.repo.ts
│  ├─ features/
│  │  ├─ konsultasi/{components,hooks,state}
│  │  └─ admin/{penyakit,gejala,relasi,ahp,tanda-bahaya,konfigurasi,riwayat,laporan}/{components,hooks}
│  ├─ components/{ui,layout,charts}/   # primitif UI bersama (Button, Input, Chip, Badge, Banner, Card, Table, Stepper, ProgressBar)
│  ├─ pdf/{build-report.ts,report-model.ts}
│  ├─ lib/{format.ts,csv.ts,cn.ts}
│  └─ test/{fixtures,helpers}
└─ tests/rules/               # tes Firestore Rules (emulator)
```

**Konvensi**
- Komponen React: PascalCase, satu komponen per file; file lain: kebab-case. Barrel `index.ts` hanya di `core/`.
- **Aturan impor satu arah:** `app` → `features` → `repositories`/`core`/`components`. `core` tidak boleh mengimpor apa pun di luar `core/` dan `schemas/`.
- Komponen tidak memanggil Firestore langsung; hanya lewat hook fitur → repository.
- Validasi di batas sistem (form, hasil baca Firestore) memakai zod. Hindari `any`; `strict` + `noUncheckedIndexedAccess`.
- Fungsi `core` murni dan deterministik; tidak ada pembulatan di `core` (bulatkan hanya di `lib/format.ts`).
- Satu komponen hasil (`ResultView`) dipakai halaman hasil, riwayat admin, dan model PDF. Jangan duplikasi.
- Setiap file maksimal sekitar 200 baris; pecah bila lebih.

---

## 6. Model data Firestore

Semua id dokumen string. Waktu pakai `Timestamp`. Field opsional bernilai `null`, bukan hilang.

- `config/app`: `cfPakarMode` ("A"|"B", bawaan "B"), `batasUmur` (18), `umurWaspada` (50), `ambangMinimum` (40), `ambangSelisih` (4),
  `topN` (3), `skalaCfUser` [{label,nilai}], `tanyaLamaKeluhan` (true), `batasLamaKeluhanHari` (7), `teksDisclaimer`, `teksTandaBahaya`,
  `teksPeringatanUmur`, `teksPeringatanLama`, `kbVersion` (number), `updatedAt`, `updatedBy`.
- `penyakit/{id}`: `nama`, `deskripsi`, `saran`, `catatanHasil` (null), `urutan`, `aktif`,
  `gejala`: [{`gejalaId`,`bobotAhp`}], `ahpStatus` ("belum_diisi"|"konsisten"|"tidak_konsisten"|"kedaluwarsa").
- `gejala/{id}`: `kode`, `nama`, `pertanyaanAwam`, `urutan`, `kelompok` (null), `aktif`.
- `red_flag/{id}`: `nama`, `pertanyaanAwam`, `kelompok` (null; mis. "Nyeri dada"), `urutan`, `aktif`.
- `ahp/{penyakitId}`: `n`, `gejalaIds`, `lambdaMax`, `ci`, `cr`, `konsisten`, `bobot` (map gejalaId→number, presisi penuh), `updatedAt`.
  - Subkoleksi `pakar/{pakarId}` (`"utama"`): `pakarNama`, `pairs` (map `"idI_idJ"`→ 1/9..9, segitiga atas), `draft`, `cr`, `updatedAt`.
- `kb/current`: `version`, `publishedAt`, `config` (salinan yang diperlukan klien), `penyakit[]`, `gejala[]`, `redFlag[]`, `skalaCfUser[]`.
  Hanya penyakit `aktif` dengan `ahpStatus = "konsisten"` yang masuk. **Pengguna hanya membaca dokumen ini.**
- `konsultasi/{id}`: `waktu`, `umur`, `jenisKelamin` ("L"|"P"|"T"), `lamaKeluhanHari` (null), `kbVersion`, `cfMode`,
  `jawabanGejala` (map gejalaId→cfUser, hanya nilai > 0), `redFlagYa` [id], `adaRedFlag`,
  `hasil` [{`penyakitId`,`penyakitNama`,`persen`}] (urut menurun, maks. `topN`), `status` ("ok"|"belum_cukup"|"tumpang_tindih"), `diagnosisDokter` (null).
- `admins/{uid}`: `email`, `nama`, `aktif`.

**Relasi penting**
- Penyakit N–M gejala lewat array `gejala` (bobot per pasangan). Penyakit 1–1 `ahp`. `ahp` 1–N `pakar`.
- `kb/current` adalah salinan terbit; `konsultasi` menyimpan id + `kbVersion` + `penyakitNama` (disalin).
- Mengubah relasi penyakit-gejala (tambah/hapus gejala) → `ahpStatus = "kedaluwarsa"`; penyakit itu tidak ikut terbit sampai matriks diisi ulang.
- Matriks dengan CR > 0,1 hanya boleh disimpan sebagai `draft` di `pakar/utama`; tidak boleh menulis `bobotAhp`.
- Gejala yang dipakai banyak penyakit hanya satu dokumen `gejala`; bobotnya per pasangan di `penyakit.gejala[]`.

**Penting:** yang disimpan adalah `bobotAhp`, bukan `cfPakar`. `cfPakar` diturunkan saat konsultasi sesuai mode (bagian 7).

---

## 7. Algoritma (modul `core`)

### 7.1 AHP (per penyakit)
1. Bentuk matriks n×n dari segitiga atas: diagonal 1, `a_ji = 1/a_ij`. Nilai valid: 1/9..9 (UI harus mengizinkan kedua arah).
2. Jumlah tiap kolom → normalisasi (tiap sel dibagi jumlah kolomnya) → bobot `w_i` = rerata baris (total = 1).
3. `lambdaMax = Σ(jumlahKolom_j × w_j)`, `CI = (lambdaMax − n)/(n − 1)`, `CR = CI / RI(n)`.
4. `RI_TABLE = {1:0, 2:0, 3:0.58, 4:0.90, 5:1.12, 6:1.24, 7:1.32, 8:1.41, 9:1.45, 10:1.49}`. Konsisten bila `CR ≤ 0,1`. Untuk `n ≤ 2`, `CR = 0`.
5. Opsional multi-pakar: `aggregate.ts` menggabungkan matriks dengan rerata geometrik per sel (ditulis dan dites, belum dipakai UI).
6. Batas: `n` antara 2 dan 10 (peringatan UI bila < 2 atau > 9 gejala). Tolak matriks yang tidak lengkap atau nilainya di luar skala.

### 7.2 CF (saat konsultasi)
- `cfPakar`: Mode A = `bobotAhp`; Mode B = `bobotAhp / maks(bobotAhp pada penyakit itu)`.
- `cfUser`: skala dari config (bagian 3). Nilai 0 dilewati.
- Untuk tiap penyakit: `cf = 0`; untuk tiap gejala dengan `cfUser > 0`: `k = cfPakar × cfUser; cf = cf + k × (1 − cf)`. `persen = cf × 100`.
- Urutkan menurun, ambil `topN`. Aturan status (`evaluate.ts`), persen peringkat 1 = `p1`, peringkat 2 = `p2`:
  - `p1 < ambangMinimum` → `belum_cukup` ("Indikasi belum cukup, sebaiknya konsultasi ke dokter"), tanpa kartu peringkat. **Nilai tepat 40 dianggap cukup.**
  - selain itu, bila `(p1 − p2) ≤ ambangSelisih` → `tumpang_tindih`: tampilkan peringkat 1 dan 2 sejajar dengan catatan "Gejala tumpang tindih". **Selisih tepat 4 dianggap tumpang tindih.**
  - selain itu `ok`.
- **Tanda bahaya independen**: `adaRedFlag` ditampilkan apa pun status dan persentasenya.
- **Peringatan (tidak masuk rumus, ditampilkan di halaman hasil dan PDF):**
  - `umur ≥ umurWaspada` → `teksPeringatanUmur`;
  - `lamaKeluhanHari ≥ batasLamaKeluhanHari` → `teksPeringatanLama`.
- Umur tidak masuk rumus; hanya gerbang (di bawah `batasUmur` diblokir).
- Catatan hasil per penyakit (`catatanHasil`) selalu tampil bersama kartu penyakit itu.
- Hasil ditampilkan sebagai "Tingkat keyakinan sistem". Pada Mode A, persentase maksimum tidak mencapai 100% (perilaku normal).

### 7.3 Data uji wajib (unit test, `src/test/fixtures`)
- Penyakit X (urutan G1, G3, G2, G4): G1:G3=3, G1:G2=5, G1:G4=4, G3:G2=2, G3:G4=2, G2:G4=1.
  Bobot G1=0,5541; G3=0,2148; G2=0,1121; G4=0,1191; λmax≈4,0232; CI≈0,0077; CR≈0,0086 (konsisten).
- Penyakit Y (urutan G5, G6, G2, G7): G5:G6=2, G5:G2=3, G5:G7=5, G6:G2=2, G6:G7=3, G2:G7=2.
  Bobot G5=0,4824; G6=0,2718; G2=0,1575; G7=0,0883; CR≈0,0066 (konsisten).
- Input pengguna: G1=0,8; G2=0,8; G3=0,6; G4=0,6; G5=0; G6=0,4; G7=0.
  - Mode A: X ≈ 59,00%; Y ≈ 22,10%.
  - Mode B: X ≈ 88,79%; Y ≈ **42,77%** (spesifikasi awal menulis 42,9 karena memakai bobot yang dibulatkan; toleransi tes 0,2 poin).
- Tes tambahan: matriks tidak konsisten (CR > 0,1) ditolak; n=2 → CR 0; semua jawaban 0 → `belum_cukup`; gejala yang dimiliki banyak penyakit;
  hasil seri; nilai di luar skala ditolak; resiprokal otomatis; agregasi geometrik dua pakar identik = matriks yang sama.
- **Tes ambang (baru):** `p1 = 39,99` → `belum_cukup`; `p1 = 40,00` → bukan `belum_cukup`; `p1 − p2 = 4,00` → `tumpang_tindih`; `p1 − p2 = 4,01` → `ok`;
  umur 49 tanpa peringatan, umur 50 dengan peringatan; lama keluhan 6 tanpa peringatan, 7 dengan peringatan; `lamaKeluhanHari = null` tidak memunculkan peringatan.

---

## 8. Alur dan halaman

### 8.1 Rute
Publik: `/`, `/konsultasi/data-diri`, `/konsultasi/tanda-bahaya`, `/konsultasi/gejala`, `/konsultasi/hasil`.
Admin: `/admin/login`, `/admin/dashboard`, `/admin/penyakit`, `/admin/gejala`, `/admin/relasi`, `/admin/ahp`, `/admin/tanda-bahaya`,
`/admin/konfigurasi`, `/admin/riwayat`, `/admin/laporan`. Rute admin dijaga di klien (cek `admins/{uid}`) **dan** di Rules.

### 8.2 Tahap A (admin)
Login → data master → hubungkan gejala ke penyakit → isi perbandingan berpasangan per penyakit → hitung bobot dan CR → bila CR > 0,1 revisi,
bila ≤ 0,1 simpan bobot ke `penyakit.gejala[].bobotAhp` + `ahp/{id}` → **Publikasikan** (tombol manual) → bangun `kb/current`, naikkan `kbVersion`.

### 8.3 Tahap B (pengguna)
Landing + disclaimer → data diri (umur, jenis kelamin, lama keluhan dalam hari; di bawah batas umur → pesan ke dokter, tidak disimpan) →
tanda bahaya (ya/tidak, dikelompokkan) → gejala (chip skala frekuensi, bawaan "Tidak pernah") → hitung CF di browser dari `kb/current` (1 read) →
halaman hasil (varian: normal, tumpang tindih, belum cukup, hanya tanda bahaya; plus peringatan umur dan lama keluhan bila berlaku) →
simpan anonim ke `konsultasi` + unduh PDF.

### 8.4 PDF (satu halaman A4)
Logo + judul, tanggal, umur, jenis kelamin, dan lama keluhan, tabel gejala yang dijawab beserta frekuensinya, hasil top 3 dengan bar, catatan hasil,
saran, tanda bahaya, peringatan umur/lama, disclaimer. Dibuat dari `report-model.ts` yang sama dengan data `ResultView`.

---

## 9. Desain

- Sumber kebenaran visual: **`design/index.html`** (dan aset di `design/`). Agen membacanya untuk mengambil tata letak, jarak, tipografi,
  dan keadaan komponen, lalu menerjemahkan ke komponen React + Tailwind. **Jangan menyalin HTML mentah**; ekstrak menjadi komponen di `components/ui`.
- Token (ekstrak dari desain; jika berbeda, desain menang dan perbedaan dicatat di DECISIONS): primary-700 `#0F766E`, primary-900 `#134E4A`,
  primary-300 `#5EEAD4`, primary-50 `#F0FDFA`, teks muted `#475569`, border `#CBD5E1`; status: danger `#B91C1C`/`#FEE2E2`,
  warning `#B45309`/`#FEF3C7`, success `#15803D`/`#DCFCE7`.
- Aturan warna: merah/kuning/hijau **hanya untuk status** (tanda bahaya, peringatan, konsisten). Persentase keyakinan dan grafik memakai teal dan abu.
- Font sans tunggal; area sentuh minimal 48 px; fokus terlihat (ring teal 2 px); kontras WCAG AA. Mobile-first 390 px; desktop 1280 px untuk
  landing, hasil, dan seluruh admin.
- Token masuk ke `globals.css` (`@theme` Tailwind) **satu kali**; komponen memakai nama token, bukan hex.
- Layar paling penting: form gejala, hasil, dan input matriks AHP. Kerjakan paling matang dan cocokkan dengan desain.
- **Penyesuaian terhadap prompt desain awal:** daftar tanda bahaya sekarang sekitar 11 butir (bukan 5) dan harus dikelompokkan (nyeri dada satu kelompok);
  chip skala memakai label frekuensi (bukan "yakin"); formulir data diri punya kolom lama keluhan; halaman hasil punya area peringatan umur/lama.
  Bila `design/index.html` belum memuatnya, ikuti pola komponen yang ada (Banner, Chip, Card) dan catat di DECISIONS.

---

## 10. Keamanan dan Firestore Rules

- Anonim: `get` pada `kb/current` saja; `create` pada `konsultasi` dengan validasi ketat; tidak ada `update`/`delete`/`list`.
- Admin (dokumen `admins/{uid}` ada dan `aktif`): baca/tulis `config`, `penyakit`, `gejala`, `red_flag`, `ahp` (+ subkoleksi), `kb`; baca `konsultasi`; update hanya `diagnosisDokter`.
- Validasi `konsultasi` di Rules: `keys().hasOnly([...])`, tipe tiap field, `umur` integer ≥ 18 dan ≤ 120, `lamaKeluhanHari` null atau integer 0..3650,
  `jenisKelamin` ∈ {L,P,T}, `waktu == request.time`, `hasil.size() <= 3`, `jawabanGejala.size() <= 60`, `redFlagYa.size() <= 30`,
  nilai `persen` di 0..100, panjang string dibatasi.
- Akun admin dibuat manual di Firebase Console lalu dokumen `admins/{uid}` ditambahkan (dicatat di README). Tidak ada pendaftaran admin lewat aplikasi.
- Tidak ada rahasia di repo. Kunci `NEXT_PUBLIC_FIREBASE_*` hanya di `.env.local`.
- Rules diuji dengan emulator (`tests/rules`): skenario anonim berhasil/gagal, admin, non-admin.

---

## 11. Gaya kode dan commit

- TypeScript strict, tanpa `any`; fungsi kecil bernama jelas; early return; tanpa komentar yang hanya mengulang kode (komentar untuk "mengapa").
- Tidak ada angka ajaib: konstanta di `core/constants.ts`. Teks UI yang berulang di satu berkas teks per fitur.
- Komponen presentasional terpisah dari logika (hook). Form: react-hook-form + zod, skema dibagikan dengan `schemas/`.
- Aksesibilitas: label terhubung ke input, `aria-live` untuk status hasil perhitungan AHP, fokus dikelola pada navigasi langkah.
- Penanganan kesalahan: semua panggilan repository mengembalikan hasil yang ditangani UI (status memuat, kosong, gagal); jangan menelan error diam-diam.
- **Format pesan commit** (Conventional Commits, Bahasa Inggris, imperatif, ≤ 72 karakter subjek), dibuat agen tetapi tidak dijalankan:
  ```
  feat(core): add AHP weights and consistency ratio

  - implement matrix builder, weights, lambda max, CI, CR
  - add fixtures for diseases X and Y from spec section 8
  ```
  Tipe: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `style`. Satu step = satu pesan commit (atau beberapa bila step besar; tulis berurutan).

---

## 12. Rencana pengembangan (step/chunk)

Perkiraan 4 minggu. Tiap step cukup kecil untuk satu sesi agen. Urutan wajib; step bertanda ★ butuh `design/index.html`.

### Minggu 1: fondasi dan logika
**Step 0: Verifikasi proyek dan kelengkapan konfigurasi**
- Konteks: scaffold Next.js, Tailwind (manual), dan dependensi **sudah dipasang pengguna** (bagian 4). Jangan membuat ulang proyek.
- Tugas: periksa `package.json`, `postcss.config.mjs`, `next.config.ts` sesuai bagian 4 (bukan merombak); struktur folder bagian 5 (folder kosong dengan `.gitkeep`),
  Prettier, konfigurasi Vitest, skrip bagian 4, lengkapi `.gitignore` bila perlu, `.env.example`, `AGENTS.md`, `docs/DECISIONS.md` (versi Node dan paket aktual).
- Selesai bila: `lint`, `typecheck`, `test` (satu tes contoh), `build` lolos **tanpa peringatan Tailwind `@theme`**, dan folder `out/` terbentuk.
- Commit: `chore: configure tooling, folder structure, and project docs`

**Step 1: Core AHP**
- Tugas: `core/constants.ts` (RI, skala Saaty), `schemas/` dasar, `core/ahp/*` (matrix, weights, consistency, aggregate) + tes dengan fixture X dan Y dan kasus tepi.
- Selesai bila: bobot, λmax, CI, CR sesuai bagian 7.3; validasi resiprokal dan skala; tes lolos.
- Commit: `feat(core): add AHP weights and consistency ratio`

**Step 2: Core CF dan snapshot**
- Tugas: `core/cf/*` (derive, combine, evaluate, rank) + `core/snapshot/build-snapshot.ts` + tes Mode A/B, status, ambang, dan peringatan umur/lama.
- Selesai bila: persen sesuai bagian 7.3 (toleransi 0,2); semua tes ambang bagian 7.3 lolos.
- Commit: `feat(core): add certainty factor evaluation and knowledge snapshot builder`

**Step 3: Firebase, Rules, repositori**
- Tugas: `lib/firebase/*`, `firebase.json` (hosting `out`, emulator), `firestore.rules`, `firestore.indexes.json`, `schemas/*` lengkap,
  `repositories/*` (kb, konsultasi, master, ahp, config, admin), tes Rules dengan emulator.
- Selesai bila: `test:rules` lolos untuk skenario anonim, admin, non-admin; repositori punya tipe dari zod.
- Commit: `feat(firebase): add Firestore rules, schemas, and repositories`

### Minggu 2: sisi pengguna
**Step 4 ★: Token desain dan komponen UI dasar**
- Tugas: baca `design/index.html`; token ke `globals.css`; `components/ui` (Button, Input, RadioGroup, Chip, Badge, Banner, Card, Stepper, ProgressBar, Table), layout publik (header, footer).
- Selesai bila: halaman contoh internal memperlihatkan semua komponen dan keadaannya sesuai desain.
- Commit: `feat(ui): add design tokens and base components`

**Step 5 ★: Landing dan alur konsultasi**
- Tugas: landing; data diri (umur, jenis kelamin, lama keluhan bila `tanyaLamaKeluhan`; gerbang umur); tanda bahaya (dikelompokkan); form gejala (chip skala frekuensi dari config, progres, halaman bertahap);
  state konsultasi (context + sessionStorage dengan try/catch); hook `useKnowledgeBase` (1 read `kb/current`).
- Selesai bila: alur sampai tombol "Lihat hasil" berjalan di emulator dengan data contoh; validasi form berfungsi; umur di bawah batas diblokir dan tidak disimpan.
- Commit: `feat(konsultasi): add landing and consultation input flow`

**Step 6 ★: Hasil, simpan, PDF**
- Tugas: hitung hasil dengan `core`; `ResultView` (4 varian + area peringatan umur/lama + catatan hasil); simpan `konsultasi` anonim; `pdf/*` dan tombol Unduh PDF; "Konsultasi Ulang".
- Selesai bila: empat varian dan peringatan tampil sesuai desain; dokumen tersimpan dengan field benar; PDF satu halaman terbentuk.
- Commit: `feat(konsultasi): add result view, anonymous save, and PDF export`

### Minggu 3: sisi admin
**Step 7 ★: Auth admin dan master data**
- Tugas: login, penjaga rute admin, layout panel (sidebar), CRUD penyakit, gejala, tanda bahaya (aktif/nonaktif, bukan hapus keras; tanda bahaya mendukung `kelompok`), komponen tabel + panel form samping yang dipakai ulang.
- Selesai bila: admin bisa login, mengelola ketiga master; non-admin ditolak.
- Commit: `feat(admin): add auth guard, panel layout, and master data management`

**Step 8 ★: Relasi dan matriks AHP**
- Tugas: halaman relasi (checkbox gejala, kolom bobot read-only, peringatan < 2 atau > 9); halaman AHP (skala 9..1..9 per pasangan, hasil real-time, badge konsistensi, "Lihat matriks lengkap", penanda pasangan paling tidak konsisten, simpan draft, simpan bobot); tulis `ahp/*` dan `bobotAhp`; invalidasi ke `kedaluwarsa`.
- Selesai bila: data uji X menghasilkan nilai bagian 7.3 di UI; CR > 0,1 menonaktifkan simpan bobot; ubah relasi menandai `kedaluwarsa`.
- Commit: `feat(admin): add relation editor and AHP matrix input`

**Step 9 ★: Konfigurasi dan publikasi**
- Tugas: halaman konfigurasi (mode CF, batas umur, umur waspada, ambang minimum dan selisih, lama keluhan, skala keyakinan, teks disclaimer/tanda bahaya/peringatan); tombol Publikasikan (pakai `build-snapshot`, naikkan `kbVersion`, tampilkan ringkasan apa yang terbit dan penyakit yang dilewati beserta alasannya).
- Selesai bila: pengguna melihat perubahan setelah publikasi; penyakit belum konsisten tidak ikut terbit.
- Commit: `feat(admin): add configuration and knowledge base publishing`

### Minggu 4: laporan, uji, rilis
**Step 10 ★: Dashboard, riwayat, laporan**
- Tugas: dashboard (kartu angka, status AHP), riwayat (filter, tabel berhalaman dengan kursor, detail), ekspor CSV (`lib/csv.ts`), laporan insight (distribusi penyakit, rasio jenis kelamin, kelompok umur, tren mingguan, unduh laporan). Agregasi di fungsi murni yang dites; batasi jumlah dokumen yang dibaca per query (paginasi).
- Selesai bila: semua grafik dari data emulator; agregasi punya tes; CSV terunduh benar.
- Commit: `feat(admin): add dashboard, history, and insight reports`

**Step 11: QA, penguatan, dokumentasi, seed, siap rilis**
- Tugas: tes ujung-ke-ujung ringan alur utama; pemeriksaan aksesibilitas dan kontras; kasus tepi bagian 7.3; penanganan kosong/kesalahan di semua halaman;
  `README.md` (setup, emulator, membuat admin, langkah deploy manual, kuota Spark); **`seed/data-awal.json`** dan skrip seed emulator dari bagian 14
  (master data tanpa bobot; AHP dummy hanya untuk demo dev, ditandai jelas "DUMMY" dan tidak pernah dipublikasikan ke produksi).
- Selesai bila: `lint`, `typecheck`, `test`, `test:rules`, `build` lolos; daftar periksa rilis di README terisi.
- Commit: `chore: add QA coverage, documentation, seed data, and release checklist`

### Setelah aplikasi jadi (wawancara 2, dikerjakan sebagai data)
Admin menginput penyakit, gejala, relasi, tanda bahaya, dan konfigurasi mengikuti bagian 14, lalu dokter mengisi 6 matriks AHP (sekitar 96 perbandingan) langsung di aplikasi.
Hal yang divalidasi di sesi itu ada di bagian 15. Tidak ada perubahan kode kecuali dokter meminta aturan baru; bila ada, buat plan versi 1.2.

---

## 13. Risiko dan catatan

- Ambang (`ambangMinimum` = 40, `ambangSelisih` = 4), teks saran, dan daftar tanda bahaya menunggu validasi di wawancara 2; selalu dapat diubah lewat Konfigurasi.
- Maag dan Gastritis memiliki gejala yang hampir sama (sumber menyebut gastritis sering tanpa gejala dan gejalanya mirip dispepsia). Hasil keduanya akan sering
  berdekatan dan memunculkan "gejala tumpang tindih". Itu perilaku yang diharapkan, bukan bug.
- Hasil bukan diagnosis; teks disclaimer wajib terlihat di halaman hasil dan PDF.
- Kuota Spark (cek angka terbaru saat setup): Firestore sekitar 50 ribu baca / 20 ribu tulis per hari; satu konsultasi ≈ 1 baca + 1 tulis.
- Anonim bisa menulis `konsultasi`: bergantung pada validasi Rules; pertimbangkan App Check bila terjadi penyalahgunaan (v1.2).
- Jangan menyimpan data identitas; umur, jenis kelamin, dan lama keluhan saja.
- Mengganti mode CF tidak memerlukan hitung ulang AHP (hanya `cfMode` pada konsultasi baru).
- Karena total perbandingan AHP besar (sekitar 96), sediakan waktu cukup di wawancara 2 dan fitur simpan draft per penyakit.

---

## 14. Data awal (acuan pengisian)

Sumber: wawancara 1 dan literatur (lihat dokumen Daftar Pustaka). Daftar ini **acuan**, bukan data tetap: admin dapat menambah, mengubah, atau menghapus
gejala dan penyakit kapan saja. Penanda **[usulan]** berarti belum dikonfirmasi dokter.

### 14.1 Penyakit (6)
| Urut | Nama | Deskripsi singkat (draft) | `catatanHasil` |
|---|---|---|---|
| 1 | Diare akut | Buang air besar cair lebih sering dari biasanya dengan onset baru | Keluhan 7 hari atau lebih perlu pemeriksaan dokter |
| 2 | Maag | Keluhan nyeri atau tidak nyaman di perut bagian atas yang belum diperiksa lebih lanjut (dispepsia) | (kosong) |
| 3 | Gastritis [usulan] | Peradangan lapisan lambung; dipastikan lewat pemeriksaan | Dipastikan lewat pemeriksaan oleh dokter |
| 4 | GERD | Asam lambung naik ke kerongkongan | Penyakit ini biasanya berulang |
| 5 | Demam tifoid | Infeksi bakteri dengan demam yang naik bertahap | Perlu pemeriksaan laboratorium untuk memastikan |
| 6 | Hemoroid [usulan] | Pembengkakan pembuluh darah di sekitar atau dalam anus | Perdarahan dari anus perlu diperiksa dokter untuk memastikan penyebabnya |

Catatan nama: "Maag" dipakai untuk awam (jawaban dokter no. 2 dan 6.2); Gastritis dipisah dari Maag (6.3). Teks `saran` diisi dokter di wawancara 2.

### 14.2 Gejala master (28) dan relasinya

| Kode | Gejala (nama) | Pertanyaan awam (usulan, skala frekuensi) | Dipakai oleh |
|---|---|---|---|
| G01 | BAB cair lebih dari 3x sehari | Seberapa sering buang air besar Anda cair dan lebih dari 3 kali sehari? | Diare |
| G02 | Mual | Seberapa sering perut terasa enek dan ada dorongan seperti mau muntah? | Diare, Maag, GERD, Gastritis |
| G03 | Muntah | Seberapa sering Anda muntah? | Diare, Gastritis |
| G04 | Nyeri atau kram perut | Seberapa sering perut terasa nyeri atau kram? | Diare |
| G05 | Demam | Seberapa sering suhu tubuh lebih dari 37,5 °C? (patokan dokter: suhu >37,5 °C dan bertahan 3 hari) | Diare |
| G06 | Demam yang naik bertahap | Apakah demam naik pelan-pelan selama beberapa hari dan tidak turun? | Tifoid |
| G07 | Tanda dehidrasi ringan | Seberapa sering Anda pusing, mulut kering, atau buang air kecil berkurang? | Diare |
| G08 | Nyeri ulu hati | Seberapa sering perut bagian atas (di bawah tulang dada) terasa nyeri atau perih? | Maag, GERD, Gastritis |
| G09 | Rasa terbakar di ulu hati | Seberapa sering perut bagian atas terasa panas atau perih setelah makan? | Maag |
| G10 | Perut penuh atau begah setelah makan | Seberapa sering perut terasa penuh atau begah setelah makan? | Maag, Gastritis |
| G11 | Cepat kenyang | Seberapa sering Anda cepat kenyang saat makan? | Maag, Gastritis |
| G12 | Kembung atau sering sendawa | Seberapa sering perut kembung atau Anda sering sendawa? | Maag |
| G13 | Rasa terbakar di dada setelah makan | Seberapa sering ada rasa panas yang naik dari ulu hati ke dada tengah, kadang dengan rasa asam atau pahit di mulut? | GERD |
| G14 | Rasa asam atau pahit naik ke mulut | Seberapa sering rasa asam atau pahit naik ke mulut? | GERD |
| G15 | Nyeri saat menelan | Seberapa sering Anda merasa nyeri saat menelan? | GERD |
| G16 | Sulit tidur karena rasa terbakar atau asam naik | Seberapa sering rasa terbakar atau asam yang naik membuat Anda sulit tidur? | GERD |
| G17 | Hilang nafsu makan | Seberapa sering Anda kehilangan nafsu makan? | Gastritis, Tifoid |
| G18 | Sakit kepala | Seberapa sering Anda sakit kepala? | Tifoid |
| G19 | Lemas dan nyeri otot | Seberapa sering badan terasa lemas dan nyeri otot? | Tifoid |
| G20 | Nyeri atau kembung perut | Seberapa sering perut terasa nyeri atau kembung? | Tifoid |
| G21 | Sembelit di awal, lalu diare | Apakah awalnya sulit BAB lalu berubah menjadi diare? | Tifoid |
| G22 | Mual atau muntah | Seberapa sering Anda mual atau muntah? | Tifoid |
| G23 | Darah merah segar saat BAB | Seberapa sering ada darah merah segar di tinja, tisu, atau air toilet setelah BAB? | Hemoroid [usulan] |
| G24 | Benjolan keras atau nyeri tekan di sekitar anus | Seberapa sering ada benjolan keras atau nyeri tekan di sekitar anus? | Hemoroid [usulan] |
| G25 | Benjolan keluar dari anus saat mengejan | Seberapa sering ada benjolan yang keluar dari anus saat mengejan (kadang masuk sendiri)? | Hemoroid [usulan] |
| G26 | Gatal atau iritasi di sekitar anus | Seberapa sering sekitar anus terasa gatal atau iritasi? | Hemoroid [usulan] |
| G27 | Nyeri atau tidak nyaman di anus | Seberapa sering anus terasa nyeri atau tidak nyaman, terutama saat duduk atau BAB? | Hemoroid [usulan] |
| G28 | Sembelit atau mengejan saat BAB | Seberapa sering Anda sembelit atau harus mengejan saat BAB? | Hemoroid [usulan, opsional] |

Jumlah gejala per penyakit: Diare 6 (G01–G05, G07), Maag 6 (G02, G08–G12), Gastritis 6 (G02, G03, G08, G10, G11, G17) [usulan], GERD 6 (G02, G08, G13–G16),
Tifoid 7 (G06, G17–G22), Hemoroid 6 (G23–G28) [usulan]. Total perbandingan AHP: 15 × 5 + 21 = 96.
Gejala "lidah kotor berselaput" **tidak dipakai** (tidak bisa dinilai pasien sendiri, jawaban dokter no. 13).

### 14.3 Tanda bahaya (`red_flag`)
| Kode | Pertanyaan | Kelompok |
|---|---|---|
| R01 | Apakah Anda muntah darah? | (umum) |
| R02 | Apakah BAB Anda berwarna hitam? | (umum) |
| R03 | Apakah Anda merasakan nyeri perut yang hebat? | (umum) |
| R04 | Apakah setiap kali makan atau minum selalu dimuntahkan? | (umum) |
| R05 | Apakah Anda sulit menelan, dan keluhannya menetap atau makin berat? | (umum) |
| R06 | Apakah berat badan Anda turun tanpa sebab yang jelas? | (umum) |
| R07 | Apakah Anda sangat lemas, tidak bisa makan atau minum, atau urine sangat sedikit? | (umum) |
| R08 | Apakah kesadaran Anda menurun atau Anda merasa bingung? | (umum) |
| R09 | Apakah nyeri dada terasa seperti tertekan beban berat, tertindih, atau diremas? | Nyeri dada |
| R10 | Apakah nyeri dada menjalar ke lengan kiri, leher, rahang, atau punggung? | Nyeri dada |
| R11 | Apakah nyeri dada disertai keringat dingin, sesak napas hebat, atau pusing mendadak? | Nyeri dada |

Tidak dipakai (jawaban dokter no. 6.5): "tampak sangat pucat" dan "teraba benjolan di perut".
Usulan tambahan untuk Hemoroid **(belum dikonfirmasi dokter, tanyakan di wawancara 2)**: perdarahan dari anus yang banyak atau berulang; nyeri anus hebat; pusing, lemas, atau pingsan.
`BAB berdarah` (merah segar) tidak lagi tanda bahaya umum; ia gejala G23.

### 14.4 Konfigurasi awal (`config/app`)
| Field | Nilai |
|---|---|
| `cfPakarMode` | "B" |
| `batasUmur` | 18 |
| `umurWaspada` | 50 |
| `ambangMinimum` | 40 |
| `ambangSelisih` | 4 |
| `topN` | 3 |
| `tanyaLamaKeluhan` | true |
| `batasLamaKeluhanHari` | 7 |
| `skalaCfUser` | Tidak pernah 0; Jarang 0,4; Kadang 0,6; Sering 0,8; Selalu 1,0 |
| `teksTandaBahaya` | "Sebaiknya konsultasi ke dokter." (nyeri dada: tambahkan "Nyeri dada perlu pemeriksaan jantung.") |
| `teksPeringatanUmur` | "Pada usia 50 tahun ke atas, keluhan pencernaan sebaiknya diperiksakan ke dokter." |
| `teksPeringatanLama` | "Keluhan yang berlangsung 7 hari atau lebih sebaiknya diperiksakan ke dokter." |
| `teksDisclaimer` | "Hasil ini adalah dugaan awal dari sistem, bukan diagnosis, dan tidak menggantikan pemeriksaan oleh dokter." |

Patokan keparahan dari dokter (opsional sebagai teks bantu di form): ringan = tidak terasa dan tidak mengganggu aktivitas; sedang = mengganggu aktivitas tapi masih bisa ditahan; berat = sangat mengganggu sampai tidak bisa tidur.

---

## 15. Menunggu wawancara 2 (di dalam aplikasi)

1. Pengisian 6 matriks AHP oleh dokter (sekitar 96 perbandingan) dan pengecekan CR.
2. Validasi `ambangSelisih` = 4 (tampilkan pasangan contoh seperti 62%/58%, 70%/60%, 75%/55%, 80%/45% dan tanya mana yang sulit dibedakan) dan `ambangMinimum` = 40 dengan kasus uji.
3. Konfirmasi gejala Gastritis dan Hemoroid (G03, G17 untuk Gastritis; G23–G28 untuk Hemoroid, termasuk apakah G28 sembelit dipertahankan).
4. Konfirmasi tambahan tanda bahaya terkait Hemoroid dan penetapan BAB hitam sebagai tanda bahaya.
5. Apakah patokan "demam >37,5 °C bertahan 3 hari" cocok untuk Diare akut (demam diare biasanya singkat).
6. Konfirmasi label skala frekuensi dan teks saran per penyakit.
7. Pembobotan ulang pada Tifoid bila 7 gejala dirasa terlalu banyak (opsi: gabungkan "mual atau muntah").
