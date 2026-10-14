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
import { redFlagSchema, type RedFlag, type RedFlagWithId } from '@/schemas/red-flag';

const COLLECTION = 'red_flag';

function redFlagCollection(db: Firestore) {
  return collection(db, COLLECTION).withConverter(zodConverter(redFlagSchema));
}

export async function listRedFlag(db: Firestore): Promise<RedFlagWithId[]> {
  const snap = await getDocs(query(redFlagCollection(db), orderBy('urutan', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getRedFlag(db: Firestore, id: string): Promise<RedFlagWithId | null> {
  const ref = doc(db, COLLECTION, id).withConverter(zodConverter(redFlagSchema));
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function upsertRedFlag(db: Firestore, id: string, data: RedFlag): Promise<void> {
  const parsed = redFlagSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload tanda bahaya tidak valid: ${parsed.error.message}`);
  }
  await setDoc(doc(db, COLLECTION, id), parsed.data);
}

export async function createRedFlag(db: Firestore, data: RedFlag): Promise<string> {
  const parsed = redFlagSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload tanda bahaya tidak valid: ${parsed.error.message}`);
  }
  const ref = await addDoc(collection(db, COLLECTION), parsed.data);
  return ref.id;
}

export async function setRedFlagAktif(db: Firestore, id: string, aktif: boolean): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { aktif });
}

export async function deleteRedFlag(db: Firestore, id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
