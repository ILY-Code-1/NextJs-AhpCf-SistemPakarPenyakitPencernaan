#!/usr/bin/env node
/**
 * Seed Firestore PRODUKSI dari seed/data-awal.json.
 *
 * Cara pakai:
 *   # 1. Deploy Rules dulu bila belum:
 *   #    npx firebase deploy --only firestore:rules,firestore:indexes
 *   # 2. Set env vars untuk login admin + jalankan:
 *   $env:ADMIN_EMAIL = "rifal@mailsac.com"
 *   $env:ADMIN_PASSWORD = "<password-admin>"
 *   node scripts/seed-production.mjs
 *
 * Catatan:
 * - Skrip pakai client SDK + sign-in sebagai admin. Semua write melewati Rules;
 *   akun login harus admin aktif (`admins/{uid}.aktif == true`).
 * - Bobot AHP semua 0 + ahpStatus 'belum_diisi'. Dokter mengisinya lewat UI
 *   /admin/ahp pada wawancara 2.
 * - Dokumen kb/current TIDAK dibuat — admin harus klik Publikasikan via
 *   /admin/konfigurasi setelah dokter selesai mengisi matriks AHP.
 * - Jangan commit kredensial. Set ADMIN_PASSWORD lewat env, jangan di file.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function loadEnvLocal() {
  try {
    const raw = await readFile(resolve(__dirname, '..', '.env.local'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq < 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed
        .slice(eq + 1)
        .trim()
        .replace(/^"(.*)"$/, '$1');
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch (err) {
    console.warn('[seed] .env.local tidak ditemukan — pastikan env vars sudah di-set manual.');
  }
}

function requiredEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`[seed] env ${name} wajib di-set.`);
    process.exit(1);
  }
  return v;
}

async function main() {
  await loadEnvLocal();

  const email = requiredEnv('ADMIN_EMAIL');
  const password = requiredEnv('ADMIN_PASSWORD');

  const firebaseConfig = {
    apiKey: requiredEnv('NEXT_PUBLIC_FIREBASE_API_KEY'),
    authDomain: requiredEnv('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'),
    projectId: requiredEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID'),
    appId: requiredEnv('NEXT_PUBLIC_FIREBASE_APP_ID'),
  };

  console.log(`[seed] target project: ${firebaseConfig.projectId}`);
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  console.log('[seed] login sebagai admin...');
  await signInWithEmailAndPassword(auth, email, password);
  console.log(`✓ login ${email}`);

  const dataPath = resolve(__dirname, '..', 'seed', 'data-awal.json');
  const data = JSON.parse(await readFile(dataPath, 'utf8'));

  const { kbVersion, ...configFields } = data.config;
  await setDoc(doc(db, 'config', 'app'), {
    ...configFields,
    kbVersion: kbVersion ?? 0,
    updatedAt: serverTimestamp(),
    updatedBy: email,
  });
  console.log('✓ config/app');

  for (const p of data.penyakit) {
    const { id, ...fields } = p;
    await setDoc(doc(db, 'penyakit', id), fields);
  }
  console.log(`✓ ${data.penyakit.length} penyakit`);

  for (const g of data.gejala) {
    const { id, ...fields } = g;
    await setDoc(doc(db, 'gejala', id), fields);
  }
  console.log(`✓ ${data.gejala.length} gejala`);

  for (const r of data.red_flag) {
    const { id, ...fields } = r;
    await setDoc(doc(db, 'red_flag', id), fields);
  }
  console.log(`✓ ${data.red_flag.length} tanda bahaya`);

  console.log('\n✅ Seed selesai. Langkah berikutnya:');
  console.log(' 1. Login /admin → buka /admin/relasi untuk verifikasi daftar gejala per penyakit.');
  console.log(' 2. /admin/ahp → isi matriks (atau tunggu wawancara 2 dengan dokter).');
  console.log(' 3. /admin/konfigurasi → Publikasikan untuk membuat kb/current.');
  process.exit(0);
}

main().catch((err) => {
  console.error('\n[seed] gagal:', err.message || err);
  if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
    console.error('→ Email atau password salah.');
  } else if (err.code === 'permission-denied') {
    console.error('→ Rules menolak. Pastikan Rules sudah di-deploy dan akun login adalah admin aktif.');
  }
  process.exit(1);
});
