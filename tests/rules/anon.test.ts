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
import { seedKbCurrent, setupTestEnv, validKonsultasiFields } from './helpers';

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
});

describe('Anon reads', () => {
  it('can get kb/current', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(db, 'kb', 'current')));
  });

  it('cannot list kb collection', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDocs(collection(db, 'kb')));
  });

  it('cannot read config, penyakit, gejala, red_flag, ahp, konsultasi, admins', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'config', 'app')));
    await assertFails(getDoc(doc(db, 'penyakit', 'any')));
    await assertFails(getDoc(doc(db, 'gejala', 'any')));
    await assertFails(getDoc(doc(db, 'red_flag', 'any')));
    await assertFails(getDoc(doc(db, 'ahp', 'any')));
    await assertFails(getDocs(collection(db, 'konsultasi')));
    await assertFails(getDoc(doc(db, 'admins', 'any')));
  });
});

describe('Anon konsultasi create', () => {
  it('succeeds with valid payload', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertSucceeds(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields(),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when umur < 18', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({ umur: 15 }),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when umur > 120', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({ umur: 130 }),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when jenisKelamin is invalid', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({ jenisKelamin: 'X' }),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when hasil has more than 3 items', async () => {
    const db = env.unauthenticatedContext().firestore();
    const hasil = Array.from({ length: 4 }, (_, i) => ({
      penyakitId: `p${i}`,
      penyakitNama: `P${i}`,
      persen: 50,
    }));
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({ hasil }),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when persen is out of 0..100', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({
          hasil: [{ penyakitId: 'p1', penyakitNama: 'A', persen: 150 }],
        }),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when a required field is missing', async () => {
    const db = env.unauthenticatedContext().firestore();
    const payload = validKonsultasiFields();
    delete (payload as Record<string, unknown>).adaRedFlag;
    await assertFails(
      addDoc(collection(db, 'konsultasi'), { ...payload, waktu: serverTimestamp() }),
    );
  });

  it('fails when an extra field is included', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({ hackField: 'x' }),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when status is invalid', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({ status: 'bogus' }),
        waktu: serverTimestamp(),
      }),
    );
  });

  it('fails when diagnosisDokter is non-null on create', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(db, 'konsultasi'), {
        ...validKonsultasiFields({ diagnosisDokter: 'should be null on create' }),
        waktu: serverTimestamp(),
      }),
    );
  });
});

describe('Anon konsultasi update/delete', () => {
  it('cannot update or delete konsultasi', async () => {
    const db = env.unauthenticatedContext().firestore();
    const createdRef = await addDoc(collection(db, 'konsultasi'), {
      ...validKonsultasiFields(),
      waktu: serverTimestamp(),
    });
    await assertFails(updateDoc(createdRef, { diagnosisDokter: 'test' }));
    await assertFails(deleteDoc(createdRef));
  });
});

describe('Anon write to admin collections', () => {
  it('cannot create or write to config/penyakit/gejala/red_flag/ahp/kb/admins', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(db, 'config', 'app'), { aktif: true }));
    await assertFails(setDoc(doc(db, 'penyakit', 'p1'), { aktif: true }));
    await assertFails(setDoc(doc(db, 'gejala', 'g1'), { aktif: true }));
    await assertFails(setDoc(doc(db, 'red_flag', 'r1'), { aktif: true }));
    await assertFails(setDoc(doc(db, 'ahp', 'p1'), { aktif: true }));
    await assertFails(setDoc(doc(db, 'kb', 'current'), { version: 2 }));
    await assertFails(setDoc(doc(db, 'admins', 'me'), { aktif: true }));
  });
});
