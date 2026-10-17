# Gut Analysis Lab

Sistem pakar skrining awal keluhan pencernaan berbasis web. Metode: **AHP** memberikan bobot
gejala per penyakit (dari satu dokter), lalu **Certainty Factor (CF)** menghitung "Tingkat
keyakinan sistem" saat konsultasi di browser. Hasil adalah **dugaan awal, bukan diagnosis**.

Rujukan utama: `plan/plan V1.1.md`. Catatan keputusan teknis: `docs/DECISIONS.md`.

---

## 1. Prasyarat

| Alat | Versi minimum | Catatan |
|---|---|---|
| Node.js | 24 LTS | `node -v` → v24.x |
| npm | 11.x | ikut Node 24 |
| Java JDK | **21+** | wajib untuk Firebase Emulator (CLI v15 menolak < 21) |
| Browser | Chromium/Firefox terbaru | untuk uji alur publik |
| Akun Google | 1 | untuk Firebase Console (gratis Spark) |

Cek:
```powershell
node -v
java -version
```

---

## 2. Setup lokal

```powershell
git clone <repo>
cd nextjs-ahpcf-sistemsakarpenyakitpencernaan
npm install
```

Salin env template → isi dengan konfigurasi Firebase Web App Anda:
```powershell
copy .env.example .env.local
```

Isi 6 kunci `NEXT_PUBLIC_FIREBASE_*` dari **Firebase Console → Project settings → Your apps →
SDK setup and configuration**. Semua kunci diperlakukan publik (akses dibatasi oleh Firestore
Rules), tapi tetap jangan di-commit.

Jalankan dev server:
```powershell
npm run dev
```
Buka http://localhost:3000.

### Skrip wajib `package.json`

| Skrip | Fungsi |
|---|---|
| `npm run dev` | Dev server Next.js (Turbopack) |
| `npm run build` | Static export → `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (unit) |
| `npm run test:rules` | Vitest + Firestore Emulator untuk uji Rules |
| `npm run emulators` | Firebase Emulator Suite (Firestore + Auth) |
| `npm run seed:emulator` | Isi emulator dari `seed/data-awal.json` (bagian 6) |

---

## 3. Pakai Firebase Emulator (opsional, direkomendasikan untuk dev)

Emulator menjalankan Firestore + Auth lokal tanpa menyentuh project live. Dev client akan
otomatis menyambung bila `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true` di `.env.local`.

```powershell
# .env.local tambahkan:
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
```

Jalankan emulator di terminal terpisah:
```powershell
npm run emulators
```

Lalu dev server (terminal lain):
```powershell
npm run dev
```

- Emulator UI: http://localhost:4000
- Firestore: http://127.0.0.1:8080
- Auth: http://127.0.0.1:9099

### Seed data awal ke emulator

Pastikan emulator berjalan, lalu di terminal lain:
```powershell
npm run seed:emulator
```

Script membaca `seed/data-awal.json` dan menulis koleksi `config`, `penyakit`, `gejala`, dan
`red_flag`. **Tidak** menulis `kb/current` — admin harus Publikasikan via UI setelah mengisi
AHP. Bobot AHP semua 0 (`ahpStatus: 'belum_diisi'`) hingga dokter mengisinya.

---

## 4. Buat akun admin pertama

### 4.1 Buat user Firebase Auth
1. **Firebase Console → Authentication → Users → Add user** (email + password ≥ 6 karakter).
2. Catat **User UID** yang muncul.

### 4.2 Enable Email/Password sign-in
Authentication → **Sign-in method** → Email/Password → **Enable** → Save.

### 4.3 Deploy Rules + Indexes (satu kali per project)
Firestore Rules **melindungi** akses admin. Deploy sebelum membuat dokumen `admins/{uid}`.

```powershell
npx firebase login
npx firebase deploy --only firestore:rules,firestore:indexes
```

### 4.4 Buat dokumen `admins/{uid}`
Firebase Console → **Firestore Database** → **Start collection** `admins` → **Document ID =
UID dari 4.1** → fields:

| Field | Type | Value |
|---|---|---|
| `email` | string | email akun admin |
| `nama` | string | nama tampil (misal "dr. Rina Pratama") |
| `aktif` | boolean | `true` |

### 4.5 Login
Buka http://localhost:3000/admin/login → masuk dengan email/password. Status `ready` →
masuk ke `/admin/dashboard`.

---

## 5. Alur pengisian data (admin, manual via UI)

Urutan ini mengisi master data dari `seed/data-awal.json` (atau data riset Anda sendiri)
tanpa jalankan script seed:

1. **`/admin/konfigurasi`** → review nilai default (sudah sesuai plan v1.1 bagian 14.4) →
   **Simpan konfigurasi**. Jangan Publikasikan dulu.
2. **`/admin/gejala`** → Tambah 28 gejala (G01–G28) dari bagian 14.2 plan.
3. **`/admin/penyakit`** → Tambah 6 penyakit (Diare akut, Maag, Gastritis, GERD, Demam tifoid,
   Hemoroid). Field `saran` boleh dikosongkan dulu — diisi dokter di wawancara 2.
4. **`/admin/tanda-bahaya`** → Tambah 11 tanda bahaya (R01–R11). Isi kelompok "Nyeri dada"
   untuk R09–R11; sisanya kosongkan (kelompok "Umum").
5. **`/admin/relasi`** → Pilih tiap penyakit → centang gejala sesuai bagian 14.2.
6. **`/admin/ahp`** → **Menunggu wawancara 2** (dokter mengisi perbandingan berpasangan).
7. **`/admin/konfigurasi`** → **Publikasikan basis pengetahuan** setelah **semua** 6 matriks
   AHP konsisten.

Setelah publikasi, alur publik `/` → Mulai Konsultasi dapat dites end-to-end.

---

## 6. Deploy ke Firebase Hosting (manual)

Static export + Firebase Hosting (paket Spark gratis).

### 6.1 Build
```powershell
npm run build
```
Hasil ada di `out/`. Pastikan `firebase.json` menunjuk `"public": "out"` (sudah default).

### 6.2 Deploy
```powershell
npx firebase deploy --only hosting
```

URL hasil deploy: `https://<project-id>.web.app` dan `https://<project-id>.firebaseapp.com`.

Deploy ulang Rules bila berubah:
```powershell
npx firebase deploy --only firestore:rules,firestore:indexes
```

---

## 7. Kuota Spark & estimasi penggunaan

Firebase paket **Spark (gratis)** per 2026 (cek halaman harga terbaru):

| Layanan | Kuota harian | Catatan |
|---|---|---|
| Firestore baca | ~50.000 | 1 konsultasi ≈ 1 baca (`kb/current`) |
| Firestore tulis | ~20.000 | 1 konsultasi ≈ 1 tulis (dokumen `konsultasi`) |
| Firestore delete | ~20.000 | Tidak dipakai di v1 |
| Firestore storage | 1 GB | Setiap konsultasi ~1–2 KB |
| Auth sign-in | 50.000 | Admin saja |
| Hosting storage | 10 GB | Static assets ~1–5 MB |
| Hosting transfer | 10 GB/bulan | Cocok untuk ratusan–ribuan pengguna/bulan |

Dengan kebiasaan tugas akhir (puluhan konsultasi/hari), kuota Spark **sangat aman**. Jika
pengguna meledak, pertimbangkan upgrade ke Blaze atau tambah App Check (v1.2).

---

## 8. Troubleshooting

| Masalah | Perbaikan |
|---|---|
| `firebase-tools no longer supports Java version before 21` | Install JDK 21 LTS (Temurin). |
| `firebase use must be run from a Firebase project directory` | Buat `.firebaserc` manual dengan `{"projects":{"default":"<project-id>"}}`. |
| Login admin selalu menolak | Pastikan dokumen `admins/{uid}.aktif == true` dan Rules sudah di-deploy. |
| "Daftar tanda bahaya belum dipublikasikan" | Admin belum menekan Publikasikan di `/admin/konfigurasi`. |
| `test:rules` gagal `Transaction lock timeout` | File tes jalan paralel ke satu emulator. Pastikan `vitest.rules.config.mts` punya `fileParallelism: false`. |
| Zod parse error di `kb/current` setelah upgrade | Konfigurasi lama tidak punya field baru v1.1. Admin: `/admin/konfigurasi` → Simpan → Publikasikan ulang. |

---

## 9. Daftar periksa rilis

Sebelum share URL hasil deploy ke pengguna akhir, pastikan semua ini ✓:

- [ ] `npm run lint` bersih
- [ ] `npm run typecheck` bersih
- [ ] `npm test` bersih (semua tes core + aggregate hijau)
- [ ] `npm run test:rules` bersih (23 tes Rules hijau)
- [ ] `npm run build` sukses; folder `out/` terbentuk
- [ ] `.env.local` tidak di-commit (periksa `git status`)
- [ ] Firestore Rules & indexes sudah di-deploy
- [ ] Dokumen `admins/{uid}` admin pertama sudah dibuat + `aktif = true`
- [ ] Semua master data terisi: 6 penyakit, 28 gejala, 11 red flag, konfigurasi
- [ ] Semua 6 matriks AHP sudah diisi dokter + `ahpStatus = konsisten`
- [ ] `kb/current` sudah dipublikasikan (version ≥ 1); verifikasi di Firestore
- [ ] Alur publik: `/konsultasi/data-diri` → sampai `/konsultasi/hasil` + PDF berhasil
- [ ] Dokumen `konsultasi` tersimpan dengan field lengkap (lihat di `/admin/riwayat`)
- [ ] Peringatan umur 50+ muncul di hasil + PDF
- [ ] Peringatan lama keluhan 7+ muncul di hasil + PDF
- [ ] Tanda bahaya kelompok "Nyeri dada" tampil terpisah di `/konsultasi/tanda-bahaya`
- [ ] Hasil tumpang tindih (selisih ≤ 4%) tampil benar
- [ ] Hasil belum cukup (p1 < 40%) menyembunyikan kartu peringkat
- [ ] Ekspor CSV di `/admin/riwayat` menghasilkan file UTF-8 valid
- [ ] (Opsional) App Check / rate limit bila kuota mendekati batas

---

## 10. Tahap pengembangan

v1.0 → v1.1 (saat ini): 6 penyakit, 28 gejala, 11 tanda bahaya, ambang 40/4, peringatan umur +
lama keluhan, skala frekuensi.

**Tahap 2 (menunggu wawancara 2 dengan dokter):**
- Pengisian 6 matriks AHP (sekitar 96 perbandingan).
- Validasi ambang 40 (minimum) dan 4 (selisih) dengan kasus uji.
- Konfirmasi gejala Gastritis & Hemoroid [usulan].
- Konfirmasi tanda bahaya tambahan untuk Hemoroid.
- Konfirmasi label skala frekuensi dan teks saran per penyakit.

Jika dokter minta aturan baru, buat `plan/plan V1.2.md` dan siklus kode berikutnya.
