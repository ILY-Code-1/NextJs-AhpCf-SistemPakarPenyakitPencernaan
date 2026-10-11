export interface AhpFixture {
  readonly name: string;
  readonly gejalaIds: readonly string[];
  readonly pairs: Readonly<Record<string, number>>;
  readonly expected: {
    readonly bobot: Readonly<Record<string, number>>;
    readonly lambdaMax: number;
    readonly ci: number;
    readonly cr: number;
    readonly konsisten: boolean;
  };
}

export const FIXTURE_X: AhpFixture = {
  name: 'Penyakit X',
  gejalaIds: ['G1', 'G3', 'G2', 'G4'],
  pairs: {
    G1_G3: 3,
    G1_G2: 5,
    G1_G4: 4,
    G3_G2: 2,
    G3_G4: 2,
    G2_G4: 1,
  },
  expected: {
    bobot: { G1: 0.5541, G3: 0.2148, G2: 0.1121, G4: 0.1191 },
    lambdaMax: 4.0232,
    ci: 0.0077,
    cr: 0.0086,
    konsisten: true,
  },
};

export const FIXTURE_Y: AhpFixture = {
  name: 'Penyakit Y',
  gejalaIds: ['G5', 'G6', 'G2', 'G7'],
  pairs: {
    G5_G6: 2,
    G5_G2: 3,
    G5_G7: 5,
    G6_G2: 2,
    G6_G7: 3,
    G2_G7: 2,
  },
  expected: {
    bobot: { G5: 0.4824, G6: 0.2718, G2: 0.1575, G7: 0.0883 },
    lambdaMax: 4.0197,
    ci: 0.0066,
    cr: 0.0073,
    konsisten: true,
  },
};

export const FIXTURE_INCONSISTENT_3: AhpFixture = {
  name: 'Matriks 3x3 tidak konsisten',
  gejalaIds: ['A', 'B', 'C'],
  pairs: {
    A_B: 7,
    A_C: 1 / 5,
    B_C: 5,
  },
  expected: {
    bobot: {},
    lambdaMax: 0,
    ci: 0,
    cr: 0,
    konsisten: false,
  },
};
