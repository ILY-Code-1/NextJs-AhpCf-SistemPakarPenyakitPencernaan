export interface AhpResult {
  readonly gejalaIds: readonly string[];
  readonly bobot: Readonly<Record<string, number>>;
  readonly lambdaMax: number;
  readonly ci: number;
  readonly cr: number;
  readonly konsisten: boolean;
}

export interface AhpWorstPair {
  readonly i: number;
  readonly j: number;
  readonly idI: string;
  readonly idJ: string;
  readonly actual: number;
  readonly ideal: number;
}

export type Matrix = readonly (readonly number[])[];
