export interface PeringatanThresholds {
  readonly umurWaspada: number;
  readonly batasLamaKeluhanHari: number;
}

export interface PeringatanInput {
  readonly umur: number;
  readonly lamaKeluhanHari: number | null;
}

export interface PeringatanResult {
  readonly umurWaspada: boolean;
  readonly lamaKeluhan: boolean;
}

export function computePeringatan(
  input: PeringatanInput,
  thresholds: PeringatanThresholds,
): PeringatanResult {
  return {
    umurWaspada: Number.isFinite(input.umur) && input.umur >= thresholds.umurWaspada,
    lamaKeluhan:
      input.lamaKeluhanHari !== null &&
      Number.isFinite(input.lamaKeluhanHari) &&
      input.lamaKeluhanHari >= thresholds.batasLamaKeluhanHari,
  };
}
