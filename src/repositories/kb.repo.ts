import { doc, getDoc, setDoc, type Firestore } from 'firebase/firestore';
import { zodConverter } from '@/lib/firebase/converters';
import { kbSchema, type Kb } from '@/schemas/kb';

const KB_COLLECTION = 'kb';
const KB_CURRENT_ID = 'current';

function kbRef(db: Firestore) {
  return doc(db, KB_COLLECTION, KB_CURRENT_ID).withConverter(zodConverter(kbSchema));
}

export async function getCurrentKb(db: Firestore): Promise<Kb | null> {
  const snap = await getDoc(kbRef(db));
  return snap.exists() ? snap.data() : null;
}

export async function setCurrentKb(db: Firestore, kb: Kb): Promise<void> {
  await setDoc(kbRef(db), kb);
}
