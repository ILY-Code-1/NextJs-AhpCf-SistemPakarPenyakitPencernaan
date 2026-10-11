export function combineCf(ks: readonly number[]): number {
  let cf = 0;
  for (const k of ks) {
    if (k === 0) continue;
    cf = cf + k * (1 - cf);
  }
  return cf;
}
