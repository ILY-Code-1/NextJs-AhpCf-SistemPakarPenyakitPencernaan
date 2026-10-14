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
import { gejalaSchema, type Gejala, type GejalaWithId } from '@/schemas/gejala';

const COLLECTION = 'gejala';

function gejalaCollection(db: Firestore) {
  return collection(db, COLLECTION).withConverter(zodConverter(gejalaSchema));
}

export async function listGejala(db: Firestore): Promise<GejalaWithId[]> {
  const snap = await getDocs(query(gejalaCollection(db), orderBy('urutan', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getGejala(db: Firestore, id: string): Promise<GejalaWithId | null> {
  const ref = doc(db, COLLECTION, id).withConverter(zodConverter(gejalaSchema));
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function upsertGejala(db: Firestore, id: string, data: Gejala): Promise<void> {
  const parsed = gejalaSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload gejala tidak valid: ${parsed.error.message}`);
  }
  await setDoc(doc(db, COLLECTION, id), parsed.data);
}

export async function createGejala(db: Firestore, data: Gejala): Promise<string> {
  const parsed = gejalaSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload gejala tidak valid: ${parsed.error.message}`);
  }
  const ref = await addDoc(collection(db, COLLECTION), parsed.data);
  return ref.id;
}

export async function setGejalaAktif(db: Firestore, id: string, aktif: boolean): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { aktif });
}

export async function deleteGejala(db: Firestore, id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
