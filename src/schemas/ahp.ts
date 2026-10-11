import { z } from 'zod';

const EPS = 1e-9;

export function isValidSaatyValue(v: number): boolean {
  if (!Number.isFinite(v)) return false;
  if (v <= 0) return false;
  if (v > 9 + EPS) return false;
  if (v < 1 / 9 - EPS) return false;
  const asInt = Math.round(v);
  if (Math.abs(v - asInt) < EPS && asInt >= 1 && asInt <= 9) return true;
  const inv = 1 / v;
  const invInt = Math.round(inv);
  return Math.abs(inv - invInt) < EPS && invInt >= 1 && invInt <= 9;
}

export const saatyValueSchema = z
  .number()
  .refine(isValidSaatyValue, { message: 'Nilai di luar skala Saaty (1/9..9)' });

export const pairKeySchema = z
  .string()
  .regex(/^[^_]+_[^_]+$/, 'Format kunci pasangan harus "idI_idJ"');

export const pairMapSchema = z.record(pairKeySchema, saatyValueSchema);

export const matrixInputSchema = z.object({
  gejalaIds: z
    .array(z.string().min(1))
    .min(2, 'Butuh minimal 2 gejala')
    .max(10, 'Maksimal 10 gejala'),
  pairs: pairMapSchema,
});

export type SaatyValue = z.infer<typeof saatyValueSchema>;
export type PairMap = z.infer<typeof pairMapSchema>;
export type MatrixInput = z.infer<typeof matrixInputSchema>;
