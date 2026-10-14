import { doc, getDoc, setDoc, type Firestore } from 'firebase/firestore';
import { zodConverter } from '@/lib/firebase/converters';
import {
  ahpDocSchema,
  ahpPakarDocSchema,
  type AhpDoc,
  type AhpPakarDoc,
} from '@/schemas/ahp-doc';

const COLLECTION = 'ahp';
const PAKAR_SUBCOLLECTION = 'pakar';
export const DEFAULT_PAKAR_ID = 'utama';

export async function getAhpDoc(db: Firestore, penyakitId: string): Promise<AhpDoc | null> {
  const ref = doc(db, COLLECTION, penyakitId).withConverter(zodConverter(ahpDocSchema));
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function setAhpDoc(db: Firestore, penyakitId: string, data: AhpDoc): Promise<void> {
  const parsed = ahpDocSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload AHP tidak valid: ${parsed.error.message}`);
  }
  await setDoc(doc(db, COLLECTION, penyakitId), parsed.data);
}

export async function getAhpPakarDoc(
  db: Firestore,
  penyakitId: string,
  pakarId: string = DEFAULT_PAKAR_ID,
): Promise<AhpPakarDoc | null> {
  const ref = doc(db, COLLECTION, penyakitId, PAKAR_SUBCOLLECTION, pakarId).withConverter(
    zodConverter(ahpPakarDocSchema),
  );
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function setAhpPakarDoc(
  db: Firestore,
  penyakitId: string,
  data: AhpPakarDoc,
  pakarId: string = DEFAULT_PAKAR_ID,
): Promise<void> {
  const parsed = ahpPakarDocSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload AHP pakar tidak valid: ${parsed.error.message}`);
  }
  await setDoc(doc(db, COLLECTION, penyakitId, PAKAR_SUBCOLLECTION, pakarId), parsed.data);
}
