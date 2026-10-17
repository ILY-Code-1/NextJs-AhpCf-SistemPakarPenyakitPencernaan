import { z } from 'zod';
import { cfModeSchema, skalaCfItemSchema, timestampLikeSchema } from './shared';

export const configAppSchema = z.object({
  cfPakarMode: cfModeSchema,
  batasUmur: z.number().int().min(0).max(120),
  umurWaspada: z.number().int().min(0).max(120),
  ambangMinimum: z.number().min(0).max(100),
  ambangSelisih: z.number().min(0).max(100),
  topN: z.number().int().min(1).max(10),
  skalaCfUser: z.array(skalaCfItemSchema).min(2).max(10),
  tanyaLamaKeluhan: z.boolean(),
  batasLamaKeluhanHari: z.number().int().min(0).max(3650).nullable(),
  teksDisclaimer: z.string().min(1).max(2000),
  teksTandaBahaya: z.string().min(1).max(2000),
  teksPeringatanUmur: z.string().min(1).max(2000),
  teksPeringatanLama: z.string().min(1).max(2000),
  kbVersion: z.number().int().min(0),
  updatedAt: timestampLikeSchema,
  updatedBy: z.string().nullable(),
});

export type ConfigApp = z.infer<typeof configAppSchema>;
