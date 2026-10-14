import { z } from 'zod';
import { ahpStatusSchema } from './shared';

export const penyakitGejalaItemSchema = z.object({
  gejalaId: z.string().min(1).max(60),
  bobotAhp: z.number().min(0).max(1),
});

export const penyakitSchema = z.object({
  nama: z.string().min(1).max(80),
  deskripsi: z.string().max(2000),
  saran: z.string().max(4000),
  catatanHasil: z.string().max(1000).nullable(),
  urutan: z.number().int().min(0),
  aktif: z.boolean(),
  gejala: z.array(penyakitGejalaItemSchema).max(20),
  ahpStatus: ahpStatusSchema,
});

export const penyakitWithIdSchema = penyakitSchema.extend({ id: z.string().min(1).max(60) });

export type PenyakitGejalaItem = z.infer<typeof penyakitGejalaItemSchema>;
export type Penyakit = z.infer<typeof penyakitSchema>;
export type PenyakitWithId = z.infer<typeof penyakitWithIdSchema>;
