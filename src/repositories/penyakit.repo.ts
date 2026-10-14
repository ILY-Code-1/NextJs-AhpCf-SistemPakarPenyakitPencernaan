import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { zodConverter } from '@/lib/firebase/converters';
import { penyakitSchema, type Penyakit, type PenyakitWithId } from '@/schemas/penyakit';

const COLLECTION = 'penyakit';

function penyakitCollection(db: Firestore) {
  return collection(db, COLLECTION).withConverter(zodConverter(penyakitSchema));
}

export async function listPenyakit(db: Firestore): Promise<PenyakitWithId[]> {
  const snap = await getDocs(query(penyakitCollection(db), orderBy('urutan', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getPenyakit(db: Firestore, id: string): Promise<PenyakitWithId | null> {
  const ref = doc(db, COLLECTION, id).withConverter(zodConverter(penyakitSchema));
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function upsertPenyakit(db: Firestore, id: string, data: Penyakit): Promise<void> {
  const parsed = penyakitSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload penyakit tidak valid: ${parsed.error.message}`);
  }
  await setDoc(doc(db, COLLECTION, id), parsed.data);
}

export async function createPenyakit(db: Firestore, data: Penyakit): Promise<string> {
  const parsed = penyakitSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload penyakit tidak valid: ${parsed.error.message}`);
  }
  const ref = await addDoc(collection(db, COLLECTION), parsed.data);
  return ref.id;
}

export async function patchPenyakit(
  db: Firestore,
  id: string,
  patch: Partial<Penyakit>,
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), patch);
}

export async function setPenyakitAktif(db: Firestore, id: string, aktif: boolean): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { aktif });
}

export async function deletePenyakit(db: Firestore, id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
