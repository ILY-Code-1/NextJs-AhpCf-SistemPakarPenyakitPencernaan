import { z } from 'zod';
import { saatyValueSchema } from './ahp';
import { timestampLikeSchema } from './shared';

export const ahpDocSchema = z.object({
  n: z.number().int().min(0).max(10),
  gejalaIds: z.array(z.string().min(1).max(60)).min(0).max(10),
  lambdaMax: z.number().finite(),
  ci: z.number().finite(),
  cr: z.number().finite(),
  konsisten: z.boolean(),
  bobot: z.record(z.string(), z.number().min(0).max(1)),
  updatedAt: timestampLikeSchema,
});

export const ahpPakarDocSchema = z.object({
  pakarNama: z.string().min(1).max(80),
  pairs: z.record(z.string(), saatyValueSchema),
  draft: z.boolean(),
  cr: z.number().finite(),
  updatedAt: timestampLikeSchema,
});

export type AhpDoc = z.infer<typeof ahpDocSchema>;
export type AhpPakarDoc = z.infer<typeof ahpPakarDocSchema>;
