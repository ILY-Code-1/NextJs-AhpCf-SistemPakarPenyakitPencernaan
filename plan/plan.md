# plan.md: Gut Analysis Lab (Versi 1.0, draft menunggu wawancara pakar)

Dokumen ini adalah satu-satunya acuan agen kode (Claude Code). Baca bagian 1 sebelum mengerjakan apa pun,
lalu kerjakan **satu step saja** per sesi (bagian 12).

Status: **v1.0**. Isi penyakit, gejala, tanda bahaya, ambang, dan teks saran **belum final** (menunggu wawancara 1 dan 2).
Semuanya berupa data di Firestore, bukan kode. Jangan menanam nama penyakit atau gejala di kode.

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
6. **Ini versi 1.** Fitur multi-pakar, akun pengguna, riwayat pengguna, dan Cloud Functions tidak dibuat (hanya skema yang siap).
7. **Kerjakan per step.** Tiap step punya tujuan, file, dan kriteria selesai. Selesai satu step = berhenti, lapor, tunggu instruksi.
   Jangan mengerjakan step berikutnya atau merapikan file di luar step.
8. Semua teks antarmuka berbahasa Indonesia. Identifier kode berbahasa Inggris, **kecuali istilah domain** yang sama dengan nama
   field Firestore (`penyakit`, `gejala`, `konsultasi`, `bobotAhp`, dst.).
9. Label hasil selalu **"Tingkat keyakinan sistem"**. Dilarang memakai kata "akurasi", "peluang", atau "diagnosis pasti" di UI.
10. Jika ada konflik antara dokumen ini dan permintaan lisan, tulis konfliknya dan tanyakan; jangan memilih sendiri.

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
- **Pengguna publik** (tanpa akun, tanpa riwayat): lihat edukasi, isi umur dan jenis kelamin, jawab tanda bahaya (ya/tidak), jawab gejala
  (skala keyakinan), lihat hasil top 3, unduh PDF. Hasil disimpan anonim.
- **Admin** (login Firebase Auth): kelola master data, relasi penyakit-gejala, input matriks AHP (satu pakar), publikasi basis pengetahuan,
  konfigurasi, lihat riwayat, laporan insight, ekspor CSV.

**Di luar scope v1:** akun pengguna, riwayat pengguna, banyak pakar aktif (skema siap), notifikasi, multi-bahasa, mode gelap, pembayaran, Cloud Functions.

---

## 3. Keputusan terkunci

| Hal | Keputusan |
|---|---|
| Framework | Next.js (App Router), TypeScript strict, **static export** (`output: 'export'`) |
| Styling | Tailwind CSS (token dari desain) |
| Backend | Firebase **project baru**: Firestore, Auth (email/password, admin saja), Hosting. Paket Spark (gratis) |
| Server | Tidak ada. Semua perhitungan di browser. Tanpa Cloud Functions, tanpa SSR |
| Deploy | Firebase Hosting (dilakukan manual oleh pengguna) |
| Mode CF | **Mode B** (dinormalisasi) default; Mode A tersedia di config |
| Pakar | Satu (`pakarId = "utama"`), skema siap multi-pakar |
| Form pengguna | Umur, jenis kelamin (L/P/T), tanda bahaya, gejala |
| Batas umur | 18 tahun (config). Di bawah batas: diblokir, tidak disimpan |
| Tanda bahaya | Ada, terpisah dari AHP/CF, selalu ditampilkan |
| Nama dan palet | Gut Analysis Lab, Teal klinis (bagian 9) |
| Default pertanyaan terbuka (dapat diubah di config/step) | Publikasi KB manual lewat tombol; retensi `konsultasi` tanpa hapus otomatis; tanpa App Check di v1 (validasi Rules saja); PDF memuat isi sesuai bagian 8.4; `ambangMinimum` = 20 dan `ambangSelisih` = 5 (poin persen) sebagai **nilai sementara** |

---

## 4. Stack dan alat

- Node LTS terbaru, npm. Next.js, React, TypeScript, Tailwind CSS: **pakai versi stabil terbaru saat Step 0 dan catat di `docs/DECISIONS.md`**.
- Firebase JS SDK (modular), Firebase Emulator Suite (Firestore + Auth) untuk tes Rules dan integrasi.
- `zod` (validasi dan tipe), `react-hook-form` + `@hookform/resolvers`, `recharts` (grafik admin), `jspdf` + `jspdf-autotable`
  (PDF di browser; boleh diganti `@react-pdf/renderer` bila terbukti lebih ringkas, catat di DECISIONS).
- Tes: `vitest`, `@testing-library/react`, `@firebase/rules-unit-testing`. Lint/format: ESLint (config Next) + Prettier.
- State: React state + context kecil; tidak perlu state manager global. Data server lewat hook per fitur (bagian 5).

Skrip `package.json` wajib: `dev`, `build`, `lint`, `typecheck`, `test`, `test:rules`, `emulators`.

**Batasan static export:** tidak ada route dinamis berbasis id di runtime. Halaman admin yang butuh id memakai query string
(`/admin/penyakit/edit?id=...`). `images.unoptimized = true`, `trailingSlash = true`.

---

## 5. Struktur folder dan konvensi

```
gut-analysis-lab/
├─ plan.md
├─ AGENTS.md                  # 10 baris: tunjuk ke plan.md bagian 1
├─ design/                    # dari Claude Design (index.html, aset); read-only bagi agen
├─ docs/DECISIONS.md          # catatan keputusan teknis kecil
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

- `config/app`: `cfPakarMode` ("A"|"B", bawaan "B"), `batasUmur` (18), `ambangMinimum`, `ambangSelisih`, `topN` (3),
  `skalaCfUser` [{label,nilai}], `tanyaLamaKeluhan` (false), `batasLamaKeluhanHari` (null), `teksDisclaimer`, `teksTandaBahaya`,
  `kbVersion` (number), `updatedAt`, `updatedBy`.
- `penyakit/{id}`: `nama`, `deskripsi`, `saran`, `catatanHasil` (null), `urutan`, `aktif`,
  `gejala`: [{`gejalaId`,`bobotAhp`}], `ahpStatus` ("belum_diisi"|"konsisten"|"tidak_konsisten"|"kedaluwarsa").
- `gejala/{id}`: `kode`, `nama`, `pertanyaanAwam`, `urutan`, `kelompok` (null), `aktif`.
- `red_flag/{id}`: `nama`, `pertanyaanAwam`, `urutan`, `aktif`.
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
- `cfUser`: skala dari config (bawaan Tidak 0, Sedikit yakin 0,4, Cukup yakin 0,6, Yakin 0,8, Sangat yakin 1,0). Nilai 0 dilewati.
- Untuk tiap penyakit: `cf = 0`; untuk tiap gejala dengan `cfUser > 0`: `k = cfPakar × cfUser; cf = cf + k × (1 − cf)`. `persen = cf × 100`.
- Urutkan menurun, ambil `topN`. Pemisahan hasil (`evaluate.ts`):
  - semua `persen` < `ambangMinimum` → status `belum_cukup` (tanpa kartu peringkat);
  - selisih `persen` peringkat 1 dan 2 < `ambangSelisih` → `tumpang_tindih`;
  - selain itu `ok`.
- **Tanda bahaya independen**: `adaRedFlag` ditampilkan apa pun status dan persentasenya.
- Umur tidak masuk rumus; hanya gerbang (di bawah `batasUmur` diblokir).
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
Landing + disclaimer → data diri (umur, jenis kelamin; di bawah batas → pesan ke dokter, tidak disimpan) → tanda bahaya (ya/tidak) →
gejala (chip skala keyakinan, bawaan "Tidak") → hitung CF di browser dari `kb/current` (1 read) → halaman hasil
(varian: normal, tumpang tindih, belum cukup, hanya tanda bahaya) → simpan anonim ke `konsultasi` + unduh PDF.

### 8.4 PDF (satu halaman A4)
Logo + judul, tanggal, umur dan jenis kelamin, tabel gejala yang dijawab beserta tingkat keyakinan, hasil top 3 dengan bar, saran,
tanda bahaya, disclaimer. Dibuat dari `report-model.ts` yang sama dengan data `ResultView`.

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

---

## 10. Keamanan dan Firestore Rules

- Anonim: `get` pada `kb/current` saja; `create` pada `konsultasi` dengan validasi ketat; tidak ada `update`/`delete`/`list`.
- Admin (dokumen `admins/{uid}` ada dan `aktif`): baca/tulis `config`, `penyakit`, `gejala`, `red_flag`, `ahp` (+ subkoleksi), `kb`; baca `konsultasi`; update hanya `diagnosisDokter`.
- Validasi `konsultasi` di Rules: `keys().hasOnly([...])`, tipe tiap field, `umur` integer ≥ `18` dan ≤ 120, `jenisKelamin` ∈ {L,P,T},
  `waktu == request.time`, `hasil.size() <= 3`, `jawabanGejala.size() <= 60`, nilai `persen` di 0..100, panjang string dibatasi.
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
**Step 0: Inisialisasi proyek**
- Tugas: `create-next-app` (TS, App Router, Tailwind, ESLint), `output: 'export'`, struktur folder bagian 5 (folder kosong dengan `.gitkeep`),
  Prettier, Vitest, skrip bagian 4, `.gitignore` memadai, `.env.example`, `AGENTS.md`, `docs/DECISIONS.md` (versi paket terpilih).
- Selesai bila: `lint`, `typecheck`, `test` (satu tes contoh), `build` lolos.
- Commit: `chore: initialize Next.js project with Tailwind, Vitest, and static export`

**Step 1: Core AHP**
- Tugas: `core/constants.ts` (RI, skala Saaty), `schemas/` dasar, `core/ahp/*` (matrix, weights, consistency, aggregate) + tes dengan fixture X dan Y dan kasus tepi.
- Selesai bila: bobot, λmax, CI, CR sesuai bagian 7.3; validasi resiprokal dan skala; tes lolos.
- Commit: `feat(core): add AHP weights and consistency ratio`

**Step 2: Core CF dan snapshot**
- Tugas: `core/cf/*` (derive, combine, evaluate, rank) + `core/snapshot/build-snapshot.ts` + tes Mode A/B dan status.
- Selesai bila: persen sesuai bagian 7.3 (toleransi 0,2); kasus semua-nol, seri, tumpang tindih, belum cukup lolos.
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
- Tugas: landing; data diri (gerbang umur); tanda bahaya; form gejala (chip skala, progres, halaman bertahap); state konsultasi (context + sessionStorage dengan try/catch); hook `useKnowledgeBase` (1 read `kb/current`).
- Selesai bila: alur sampai tombol "Lihat hasil" berjalan di emulator dengan data contoh; validasi form berfungsi; umur di bawah batas diblokir dan tidak disimpan.
- Commit: `feat(konsultasi): add landing and consultation input flow`

**Step 6 ★: Hasil, simpan, PDF**
- Tugas: hitung hasil dengan `core`; `ResultView` (4 varian); simpan `konsultasi` anonim; `pdf/*` dan tombol Unduh PDF; "Konsultasi Ulang".
- Selesai bila: empat varian tampil sesuai desain; dokumen tersimpan dengan field benar; PDF satu halaman terbentuk.
- Commit: `feat(konsultasi): add result view, anonymous save, and PDF export`

### Minggu 3: sisi admin
**Step 7 ★: Auth admin dan master data**
- Tugas: login, penjaga rute admin, layout panel (sidebar), CRUD penyakit, gejala, tanda bahaya (aktif/nonaktif, bukan hapus keras), komponen tabel + panel form samping yang dipakai ulang.
- Selesai bila: admin bisa login, mengelola ketiga master; non-admin ditolak.
- Commit: `feat(admin): add auth guard, panel layout, and master data management`

**Step 8 ★: Relasi dan matriks AHP**
- Tugas: halaman relasi (checkbox gejala, kolom bobot read-only, peringatan < 2 atau > 9); halaman AHP (skala 9..1..9 per pasangan, hasil real-time, badge konsistensi, "Lihat matriks lengkap", penanda pasangan paling tidak konsisten, simpan draft, simpan bobot); tulis `ahp/*` dan `bobotAhp`; invalidasi ke `kedaluwarsa`.
- Selesai bila: data uji X menghasilkan nilai bagian 7.3 di UI; CR > 0,1 menonaktifkan simpan bobot; ubah relasi menandai `kedaluwarsa`.
- Commit: `feat(admin): add relation editor and AHP matrix input`

**Step 9 ★: Konfigurasi dan publikasi**
- Tugas: halaman konfigurasi (mode CF, batas umur, ambang, skala keyakinan, teks disclaimer/tanda bahaya); tombol Publikasikan (pakai `build-snapshot`, naikkan `kbVersion`, tampilkan ringkasan apa yang terbit dan penyakit yang dilewati beserta alasannya).
- Selesai bila: pengguna melihat perubahan setelah publikasi; penyakit belum konsisten tidak ikut terbit.
- Commit: `feat(admin): add configuration and knowledge base publishing`

### Minggu 4: laporan, uji, rilis
**Step 10 ★: Dashboard, riwayat, laporan**
- Tugas: dashboard (kartu angka, status AHP), riwayat (filter, tabel berhalaman dengan kursor, detail), ekspor CSV (`lib/csv.ts`), laporan insight (distribusi penyakit, rasio jenis kelamin, kelompok umur, tren mingguan, unduh laporan). Agregasi di fungsi murni yang dites; batasi jumlah dokumen yang dibaca per query (paginasi).
- Selesai bila: semua grafik dari data emulator; agregasi punya tes; CSV terunduh benar.
- Commit: `feat(admin): add dashboard, history, and insight reports`

**Step 11: QA, penguatan, dokumentasi, siap rilis**
- Tugas: tes ujung-ke-ujung ringan alur utama; pemeriksaan aksesibilitas dan kontras; kasus tepi bagian 7.3; penanganan kosong/kesalahan di semua halaman; `README.md` (setup, emulator, membuat admin, langkah deploy manual, kuota Spark); `seed` data contoh generik untuk emulator (bukan data medis asli).
- Selesai bila: `lint`, `typecheck`, `test`, `test:rules`, `build` lolos; daftar periksa rilis di README terisi.
- Commit: `chore: add QA coverage, documentation, and release checklist`

### Setelah wawancara (di luar step, dikerjakan sebagai data)
Isi penyakit, gejala, tanda bahaya, saran, ambang, `tanyaLamaKeluhan`, dan matriks AHP lewat halaman admin (atau seed). Tidak ada perubahan kode
kecuali bila dokter meminta aturan baru; bila ada, buat plan versi 1.1.

---

## 13. Risiko dan catatan

- Ambang (`ambangMinimum`, `ambangSelisih`), teks saran, dan daftar tanda bahaya menunggu dokter; selalu dapat diubah lewat config.
- Hasil bukan diagnosis; teks disclaimer wajib terlihat di halaman hasil dan PDF.
- Kuota Spark (cek angka terbaru saat setup): Firestore sekitar 50 ribu baca / 20 ribu tulis per hari; satu konsultasi ≈ 1 baca + 1 tulis.
- Anonim bisa menulis `konsultasi`: bergantung pada validasi Rules; pertimbangkan App Check bila terjadi penyalahgunaan (v1.1).
- Jangan menyimpan data identitas; umur dan jenis kelamin saja.
- Mengganti mode CF tidak memerlukan hitung ulang AHP (hanya `cfMode` pada konsultasi baru).
