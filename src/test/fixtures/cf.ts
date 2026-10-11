export const USER_ANSWERS_SPEC: Readonly<Record<string, number>> = {
  G1: 0.8,
  G2: 0.8,
  G3: 0.6,
  G4: 0.6,
  G5: 0,
  G6: 0.4,
  G7: 0,
};

export const EXPECTED_MODE_A = {
  xPersen: 59.0,
  yPersen: 22.1,
} as const;

export const EXPECTED_MODE_B = {
  xPersen: 88.79,
  yPersen: 42.77,
} as const;

export const PERSEN_TOLERANCE = 0.2;
