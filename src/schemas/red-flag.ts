import { z } from 'zod';

export const redFlagSchema = z.object({
  nama: z.string().min(1).max(120),
  pertanyaanAwam: z.string().min(1).max(240),
  kelompok: z.string().max(40).nullable(),
  urutan: z.number().int().min(0),
  aktif: z.boolean(),
});

export const redFlagWithIdSchema = redFlagSchema.extend({ id: z.string().min(1).max(60) });

export type RedFlag = z.infer<typeof redFlagSchema>;
export type RedFlagWithId = z.infer<typeof redFlagWithIdSchema>;
