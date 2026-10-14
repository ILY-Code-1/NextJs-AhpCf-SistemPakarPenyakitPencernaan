import { z } from 'zod';

export const adminSchema = z.object({
  email: z.email().max(120),
  nama: z.string().min(1).max(80),
  aktif: z.boolean(),
});

export const adminWithUidSchema = adminSchema.extend({ uid: z.string().min(1).max(60) });

export type Admin = z.infer<typeof adminSchema>;
export type AdminWithUid = z.infer<typeof adminWithUidSchema>;
