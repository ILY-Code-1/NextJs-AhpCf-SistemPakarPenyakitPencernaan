#!/usr/bin/env node
/**
 * Seed Firebase Firestore Emulator dari seed/data-awal.json.
 *
 * Prasyarat:
 * - Emulator berjalan (`npm run emulators`).
 * - Variabel env `FIRESTORE_EMULATOR_HOST` otomatis di-set bila dijalankan via
 *   `firebase emulators:exec` atau dapat di-set manual ke `127.0.0.1:8080`.
 *
 * Jalankan:
 *   NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true firebase emulators:exec --only firestore,auth \
 *     "node scripts/seed-emulator.mjs"
 *
 * ATAU:
 *   # terminal 1: npm run emulators
 *   # terminal 2:
 *   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node scripts/seed-emulator.mjs
 *
 * Catatan:
 * - Script ini TIDAK mengisi bobot AHP (semuanya 0, ahpStatus 'belum_diisi'). Dokter mengisinya
 *   dari UI /admin/ahp.
 * - Dokumen `kb/current` TIDAK dibuat — admin perlu klik "Publikasikan" di /admin/konfigurasi
 *   setelah dokter selesai mengisi matriks AHP.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'demo-gal-local';

function emulatorHost() {
  const raw = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080';
  const [host, portStr] = raw.split(':');
  return { host: host ?? '127.0.0.1', port: Number.parseInt(portStr ?? '8080', 10) };
}

async function main() {
  const dataPath = resolve(__dirname, '..', 'seed', 'data-awal.json');
  const raw = await readFile(dataPath, 'utf8');
  const data = JSON.parse(raw);

  const app = initializeApp({ projectId: PROJECT_ID, apiKey: 'demo-key' });
  const db = getFirestore(app);
  const { host, port } = emulatorHost();
  connectFirestoreEmulator(db, host, port);

  // config/app
  const { kbVersion, ...configFields } = data.config;
  await setDoc(doc(db, 'config', 'app'), {
    ...configFields,
    kbVersion: kbVersion ?? 0,
    updatedAt: serverTimestamp(),
    updatedBy: 'seed-script',
  });
  console.log('✓ config/app');

  // penyakit
  for (const p of data.penyakit) {
    const { id, ...fields } = p;
    await setDoc(doc(db, 'penyakit', id), fields);
  }
  console.log(`✓ ${data.penyakit.length} penyakit`);

  // gejala
  for (const g of data.gejala) {
    const { id, ...fields } = g;
    await setDoc(doc(db, 'gejala', id), fields);
  }
  console.log(`✓ ${data.gejala.length} gejala`);

  // red_flag
  for (const r of data.red_flag) {
    const { id, ...fields } = r;
    await setDoc(doc(db, 'red_flag', id), fields);
  }
  console.log(`✓ ${data.red_flag.length} tanda bahaya`);

  console.log('\nSelesai. Langkah berikutnya:');
  console.log(' - Buka http://localhost:4000 (Emulator UI) untuk verifikasi.');
  console.log(' - Buka /admin/relasi untuk verifikasi daftar gejala per penyakit.');
  console.log(' - Isi matriks AHP di /admin/ahp untuk tiap penyakit.');
  console.log(' - Terakhir: /admin/konfigurasi → Publikasikan untuk membuat kb/current.');
}

main().catch((err) => {
  console.error('Seed gagal:', err);
  process.exit(1);
});
