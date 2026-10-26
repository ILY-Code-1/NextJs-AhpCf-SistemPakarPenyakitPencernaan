import { z } from 'zod';

export const cfModeSchema = z.enum(['A', 'B']);
export const ahpStatusSchema = z.enum([
  'belum_diisi',
  'konsisten',
  'tidak_konsisten',
  'kedaluwarsa',
]);
export const jenisKelaminSchema = z.enum(['L', 'P']);
export const jenisKelaminReadSchema = z.enum(['L', 'P', 'T']).catch('T');
export const konsultasiStatusSchema = z.enum(['ok', 'belum_cukup', 'tumpang_tindih']);

export const skalaCfItemSchema = z.object({
  label: z.string().min(1).max(40),
  nilai: z.number().min(0).max(1),
});

export const timestampLikeSchema = z.unknown();

export type CfMode = z.infer<typeof cfModeSchema>;
export type AhpStatus = z.infer<typeof ahpStatusSchema>;
export type JenisKelamin = z.infer<typeof jenisKelaminSchema>;
export type JenisKelaminRead = z.infer<typeof jenisKelaminReadSchema>;
export type KonsultasiStatus = z.infer<typeof konsultasiStatusSchema>;
export type SkalaCfItem = z.infer<typeof skalaCfItemSchema>;
