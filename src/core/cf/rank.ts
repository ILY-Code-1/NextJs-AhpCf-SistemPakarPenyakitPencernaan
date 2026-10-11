export interface PenyakitCf {
  readonly penyakitId: string;
  readonly penyakitNama: string;
  readonly cf: number;
  readonly persen: number;
}

export function rankByPersen(list: readonly PenyakitCf[]): PenyakitCf[] {
  return [...list]
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      if (b.item.persen !== a.item.persen) return b.item.persen - a.item.persen;
      return a.index - b.index;
    })
    .map(({ item }) => item);
}
