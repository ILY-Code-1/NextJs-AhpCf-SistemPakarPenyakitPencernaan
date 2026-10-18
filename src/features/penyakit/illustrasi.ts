// Pemetaan kosmetik id/nama penyakit ke berkas ilustrasi di /public.
// Bukan data medis; aman diubah/dihapus. Penyakit tanpa padanan → null (UI fallback ke ikon).
const BY_ID: Readonly<Record<string, string>> = {
  'p-diare-akut': '/diare.png',
  'p-maag': '/maag.png',
  'p-gastritis': '/gastritis.png',
  'p-gerd': '/gerd.png',
  'p-tifoid': '/tifoid.png',
  'p-hemoroid': '/hemoroid.png',
};

const BY_NAMA_KEYWORD: ReadonlyArray<readonly [string, string]> = [
  ['diare', '/diare.png'],
  ['tifoid', '/tifoid.png'],
  ['gerd', '/gerd.png'],
  ['gastritis', '/gastritis.png'],
  ['hemoroid', '/hemoroid.png'],
  ['maag', '/maag.png'],
];

export function getPenyakitIllustrasi(id: string, nama: string): string | null {
  const direct = BY_ID[id];
  if (direct) return direct;
  const key = nama.toLowerCase();
  const match = BY_NAMA_KEYWORD.find(([kw]) => key.includes(kw));
  return match ? match[1] : null;
}
