import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc, type Firestore } from 'firebase/firestore';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rulesPath = resolve(__dirname, '..', '..', 'firestore.rules');

export const PROJECT_ID = 'demo-gal-rules';
export const ADMIN_UID = 'admin-uid';
export const NON_ADMIN_UID = 'other-uid';

export async function setupTestEnv(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(rulesPath, 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
}

export async function seedAdminDoc(env: RulesTestEnvironment, uid: string): Promise<void> {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore() as unknown as Firestore;
    await setDoc(doc(db, 'admins', uid), {
      email: `${uid}@example.com`,
      nama: 'Admin',
      aktif: true,
    });
  });
}

export async function seedKbCurrent(env: RulesTestEnvironment): Promise<void> {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore() as unknown as Firestore;
    await setDoc(doc(db, 'kb', 'current'), {
      version: 1,
      publishedAt: Date.now(),
      config: {
        cfPakarMode: 'B',
        batasUmur: 18,
        ambangMinimum: 20,
        ambangSelisih: 5,
        topN: 3,
        skalaCfUser: [
          { label: 'Tidak', nilai: 0 },
          { label: 'Yakin', nilai: 0.8 },
        ],
        tanyaLamaKeluhan: false,
        batasLamaKeluhanHari: null,
        teksDisclaimer: 'disclaimer',
        teksTandaBahaya: 'bahaya',
      },
      penyakit: [],
      gejala: [],
      redFlag: [],
      skalaCfUser: [
        { label: 'Tidak', nilai: 0 },
        { label: 'Yakin', nilai: 0.8 },
      ],
    });
  });
}

export function validKonsultasiFields(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    umur: 25,
    jenisKelamin: 'L',
    lamaKeluhanHari: null,
    kbVersion: 1,
    cfMode: 'B',
    jawabanGejala: { g1: 0.8 },
    redFlagYa: [],
    adaRedFlag: false,
    hasil: [{ penyakitId: 'p1', penyakitNama: 'Penyakit A', persen: 72 }],
    status: 'ok',
    diagnosisDokter: null,
    ...overrides,
  };
}
