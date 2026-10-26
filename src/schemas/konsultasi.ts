import { z } from 'zod';
import {
  cfModeSchema,
  jenisKelaminReadSchema,
  jenisKelaminSchema,
  konsultasiStatusSchema,
  timestampLikeSchema,
} from './shared';

export const konsultasiHasilItemSchema = z.object({
  penyakitId: z.string().min(1).max(60),
  penyakitNama: z.string().min(1).max(80),
  persen: z.number().min(0).max(100),
});

export const konsultasiCreateSchema = z.object({
  waktu: timestampLikeSchema,
  umur: z.number().int().min(0).max(120),
  jenisKelamin: jenisKelaminSchema,
  lamaKeluhanHari: z.number().int().min(0).max(3650).nullable(),
  kbVersion: z.number().int().min(1),
  cfMode: cfModeSchema,
  jawabanGejala: z.record(z.string().min(1).max(60), z.number().min(0).max(1)),
  redFlagYa: z.array(z.string().min(1).max(60)).max(30),
  adaRedFlag: z.boolean(),
  hasil: z.array(konsultasiHasilItemSchema).max(3),
  status: konsultasiStatusSchema,
  diagnosisDokter: z.string().max(1000).nullable(),
});

export const konsultasiReadSchema = konsultasiCreateSchema.extend({
  jenisKelamin: jenisKelaminReadSchema,
});
export const konsultasiWithIdSchema = konsultasiReadSchema.extend({
  id: z.string().min(1).max(60),
});

export type KonsultasiHasilItem = z.infer<typeof konsultasiHasilItemSchema>;
export type KonsultasiCreate = z.infer<typeof konsultasiCreateSchema>;
export type Konsultasi = z.infer<typeof konsultasiReadSchema>;
export type KonsultasiWithId = z.infer<typeof konsultasiWithIdSchema>;
