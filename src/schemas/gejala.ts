import { z } from 'zod';

export const gejalaSchema = z.object({
  kode: z.string().min(1).max(20),
  nama: z.string().min(1).max(120),
  pertanyaanAwam: z.string().min(1).max(240),
  urutan: z.number().int().min(0),
  kelompok: z.string().max(40).nullable(),
  aktif: z.boolean(),
});

export const gejalaWithIdSchema = gejalaSchema.extend({ id: z.string().min(1).max(60) });

export type Gejala = z.infer<typeof gejalaSchema>;
export type GejalaWithId = z.infer<typeof gejalaWithIdSchema>;
