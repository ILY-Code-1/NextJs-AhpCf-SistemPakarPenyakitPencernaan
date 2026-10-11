import { describe, expect, it } from 'vitest';
import { rankByPersen, type PenyakitCf } from './rank';

const make = (id: string, persen: number): PenyakitCf => ({
  penyakitId: id,
  penyakitNama: id,
  cf: persen / 100,
  persen,
});

describe('rankByPersen', () => {
  it('sorts descending by persen', () => {
    const sorted = rankByPersen([make('A', 10), make('B', 90), make('C', 50)]);
    expect(sorted.map((x) => x.penyakitId)).toEqual(['B', 'C', 'A']);
  });

  it('is stable for ties (preserves input order)', () => {
    const sorted = rankByPersen([make('A', 50), make('B', 50), make('C', 90)]);
    expect(sorted.map((x) => x.penyakitId)).toEqual(['C', 'A', 'B']);
  });

  it('does not mutate the input', () => {
    const input = [make('A', 10), make('B', 90)];
    const snapshot = input.map((x) => x.penyakitId);
    rankByPersen(input);
    expect(input.map((x) => x.penyakitId)).toEqual(snapshot);
  });
});
