import type {
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
  SnapshotOptions,
  WithFieldValue,
} from 'firebase/firestore';
import type { z } from 'zod';

export function zodConverter<T extends DocumentData>(
  schema: z.ZodType<T>,
): FirestoreDataConverter<T> {
  return {
    toFirestore(data: WithFieldValue<T>): DocumentData {
      return data as DocumentData;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot, options?: SnapshotOptions): T {
      const raw = snapshot.data(options);
      const parsed = schema.safeParse(raw);
      if (!parsed.success) {
        throw new Error(
          `Dokumen ${snapshot.ref.path} tidak sesuai schema: ${parsed.error.message}`,
        );
      }
      return parsed.data;
    },
  };
}
