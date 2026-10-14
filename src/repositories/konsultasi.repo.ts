import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit as limitFn,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  type DocumentSnapshot,
  type Firestore,
  type QueryConstraint,
} from 'firebase/firestore';
import { zodConverter } from '@/lib/firebase/converters';
import {
  konsultasiCreateSchema,
  konsultasiReadSchema,
  type KonsultasiCreate,
  type KonsultasiWithId,
} from '@/schemas/konsultasi';
import type { JenisKelamin } from '@/schemas/shared';

const COLLECTION = 'konsultasi';

function konsultasiCollection(db: Firestore) {
  return collection(db, COLLECTION).withConverter(zodConverter(konsultasiReadSchema));
}

export async function createKonsultasi(
  db: Firestore,
  data: Omit<KonsultasiCreate, 'waktu'>,
): Promise<string> {
  const payload = { ...data, waktu: serverTimestamp() };
  const parsed = konsultasiCreateSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(`Payload konsultasi tidak valid: ${parsed.error.message}`);
  }
  const ref = await addDoc(collection(db, COLLECTION), payload);
  return ref.id;
}

export interface ListKonsultasiOptions {
  readonly jenisKelamin?: JenisKelamin;
  readonly penyakitTeratasId?: string;
  readonly adaRedFlag?: boolean;
  readonly pageSize?: number;
  readonly cursor?: DocumentSnapshot | null;
}

export interface ListKonsultasiResult {
  readonly items: readonly KonsultasiWithId[];
  readonly nextCursor: DocumentSnapshot | null;
}

export async function listKonsultasi(
  db: Firestore,
  options: ListKonsultasiOptions = {},
): Promise<ListKonsultasiResult> {
  const { jenisKelamin, penyakitTeratasId, adaRedFlag, pageSize = 20, cursor = null } = options;
  const constraints: QueryConstraint[] = [];
  if (jenisKelamin) constraints.push(where('jenisKelamin', '==', jenisKelamin));
  if (adaRedFlag !== undefined) constraints.push(where('adaRedFlag', '==', adaRedFlag));
  if (penyakitTeratasId) constraints.push(where('hasil.0.penyakitId', '==', penyakitTeratasId));
  constraints.push(orderBy('waktu', 'desc'));
  constraints.push(limitFn(pageSize));
  if (cursor) constraints.push(startAfter(cursor));
  const q = query(konsultasiCollection(db), ...constraints);
  const snap = await getDocs(q);
  const items: KonsultasiWithId[] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const nextCursor = snap.docs.length === pageSize ? (snap.docs[snap.docs.length - 1] ?? null) : null;
  return { items, nextCursor };
}

export async function getKonsultasi(db: Firestore, id: string): Promise<KonsultasiWithId | null> {
  const ref = doc(db, COLLECTION, id).withConverter(zodConverter(konsultasiReadSchema));
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function updateDiagnosisDokter(
  db: Firestore,
  id: string,
  diagnosisDokter: string | null,
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { diagnosisDokter });
}
