import { doc, getDoc, type Firestore } from 'firebase/firestore';
import { zodConverter } from '@/lib/firebase/converters';
import { adminSchema, type Admin } from '@/schemas/admin';

const COLLECTION = 'admins';

export async function getAdmin(db: Firestore, uid: string): Promise<Admin | null> {
  const ref = doc(db, COLLECTION, uid).withConverter(zodConverter(adminSchema));
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function isActiveAdmin(db: Firestore, uid: string): Promise<boolean> {
  const admin = await getAdmin(db, uid);
  return admin?.aktif === true;
}
