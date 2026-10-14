import { doc, getDoc, setDoc, updateDoc, type Firestore } from 'firebase/firestore';
import { zodConverter } from '@/lib/firebase/converters';
import { configAppSchema, type ConfigApp } from '@/schemas/config';

const COLLECTION = 'config';
const APP_DOC_ID = 'app';

export async function getAppConfig(db: Firestore): Promise<ConfigApp | null> {
  const ref = doc(db, COLLECTION, APP_DOC_ID).withConverter(zodConverter(configAppSchema));
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function setAppConfig(db: Firestore, data: ConfigApp): Promise<void> {
  const parsed = configAppSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Payload konfigurasi tidak valid: ${parsed.error.message}`);
  }
  await setDoc(doc(db, COLLECTION, APP_DOC_ID), parsed.data);
}

export async function patchAppConfig(
  db: Firestore,
  patch: Partial<ConfigApp>,
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, APP_DOC_ID), patch);
}
