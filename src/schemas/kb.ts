import { z } from 'zod';
import { cfModeSchema, skalaCfItemSchema, timestampLikeSchema } from './shared';

const publishedPenyakitGejalaSchema = z.object({
  gejalaId: z.string().min(1).max(60),
  bobotAhp: z.number().min(0).max(1),
});

export const publishedPenyakitSchema = z.object({
  id: z.string().min(1).max(60),
  nama: z.string().min(1).max(80),
  deskripsi: z.string().max(2000),
  saran: z.string().max(4000),
  catatanHasil: z.string().max(1000).nullable(),
  urutan: z.number().int().min(0),
  gejala: z.array(publishedPenyakitGejalaSchema).min(0).max(20),
});

export const publishedGejalaSchema = z.object({
  id: z.string().min(1).max(60),
  kode: z.string().min(1).max(20),
  nama: z.string().min(1).max(120),
  pertanyaanAwam: z.string().min(1).max(240),
  urutan: z.number().int().min(0),
  kelompok: z.string().max(40).nullable(),
});

export const publishedRedFlagSchema = z.object({
  id: z.string().min(1).max(60),
  nama: z.string().min(1).max(120),
  pertanyaanAwam: z.string().min(1).max(240),
  kelompok: z.string().max(40).nullable(),
  urutan: z.number().int().min(0),
});

export const kbConfigSchema = z.object({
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
});

export const kbSchema = z.object({
  version: z.number().int().min(1),
  publishedAt: timestampLikeSchema,
  config: kbConfigSchema,
  penyakit: z.array(publishedPenyakitSchema).max(50),
  gejala: z.array(publishedGejalaSchema).max(60),
  redFlag: z.array(publishedRedFlagSchema).max(30),
  skalaCfUser: z.array(skalaCfItemSchema).min(2).max(10),
});

export type PublishedPenyakit = z.infer<typeof publishedPenyakitSchema>;
export type PublishedGejala = z.infer<typeof publishedGejalaSchema>;
export type PublishedRedFlag = z.infer<typeof publishedRedFlagSchema>;
export type KbConfig = z.infer<typeof kbConfigSchema>;
export type Kb = z.infer<typeof kbSchema>;
