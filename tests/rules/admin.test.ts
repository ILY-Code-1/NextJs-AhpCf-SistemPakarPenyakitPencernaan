import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_UID,
  NON_ADMIN_UID,
  seedAdminDoc,
  seedKbCurrent,
  setupTestEnv,
  validKonsultasiFields,
} from './helpers';

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await setupTestEnv();
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await seedKbCurrent(env);
  await seedAdminDoc(env, ADMIN_UID);
});

describe('Admin reads and writes', () => {
  it('can read own admins doc', async () => {
    const db = env.authenticatedContext(ADMIN_UID).firestore();
    await assertSucceeds(getDoc(doc(db, 'admins', ADMIN_UID)));
  });

  it('cannot read someone else admins doc', async () => {
    const db = env.authenticatedContext(ADMIN_UID).firestore();
    await assertFails(getDoc(doc(db, 'admins', NON_ADMIN_UID)));
  });

  it('can write and read config, penyakit, gejala, red_flag, ahp, kb', async () => {
    const db = env.authenticatedContext(ADMIN_UID).firestore();
    await assertSucceeds(setDoc(doc(db, 'config', 'app'), { any: 'thing' }));
    await assertSucceeds(getDoc(doc(db, 'config', 'app')));
    await assertSucceeds(setDoc(doc(db, 'penyakit', 'p1'), { nama: 'A' }));
    await assertSucceeds(setDoc(doc(db, 'gejala', 'g1'), { nama: 'G' }));
    await assertSucceeds(setDoc(doc(db, 'red_flag', 'r1'), { nama: 'R' }));
    await assertSucceeds(setDoc(doc(db, 'ahp', 'p1'), { n: 3 }));
    await assertSucceeds(setDoc(doc(db, 'ahp', 'p1', 'pakar', 'utama'), { pakarNama: 'U' }));
    await assertSucceeds(setDoc(doc(db, 'kb', 'current'), { version: 2 }));
  });

  it('can list konsultasi', async () => {
    const db = env.authenticatedContext(ADMIN_UID).firestore();
    await assertSucceeds(getDocs(collection(db, 'konsultasi')));
  });

  it('can update only diagnosisDokter on konsultasi', async () => {
    const anonDb = env.unauthenticatedContext().firestore();
    const createdRef = await addDoc(collection(anonDb, 'konsultasi'), {
      ...validKonsultasiFields(),
      waktu: serverTimestamp(),
    });
    const adminDb = env.authenticatedContext(ADMIN_UID).firestore();
    const adminRef = doc(adminDb, 'konsultasi', createdRef.id);
    await assertSucceeds(updateDoc(adminRef, { diagnosisDokter: 'Dispepsia fungsional' }));
    await assertFails(updateDoc(adminRef, { umur: 99 }));
    await assertFails(updateDoc(adminRef, { diagnosisDokter: 'ok', umur: 99 }));
  });

  it('cannot delete konsultasi', async () => {
    const anonDb = env.unauthenticatedContext().firestore();
    const createdRef = await addDoc(collection(anonDb, 'konsultasi'), {
      ...validKonsultasiFields(),
      waktu: serverTimestamp(),
    });
    const adminDb = env.authenticatedContext(ADMIN_UID).firestore();
    await assertFails(deleteDoc(doc(adminDb, 'konsultasi', createdRef.id)));
  });
});

describe('Non-admin signed-in user', () => {
  it('is treated like anon on protected collections', async () => {
    const db = env.authenticatedContext(NON_ADMIN_UID).firestore();
    await assertSucceeds(getDoc(doc(db, 'kb', 'current')));
    await assertFails(getDoc(doc(db, 'config', 'app')));
    await assertFails(getDoc(doc(db, 'penyakit', 'p1')));
    await assertFails(setDoc(doc(db, 'penyakit', 'p1'), { nama: 'A' }));
    await assertFails(getDocs(collection(db, 'konsultasi')));
  });
});
