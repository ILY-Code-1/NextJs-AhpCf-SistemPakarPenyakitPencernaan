export type CfMode = 'A' | 'B';

export function deriveCfPakar(
  bobotAhp: Readonly<Record<string, number>>,
  mode: CfMode,
): Record<string, number> {
  const entries = Object.entries(bobotAhp);
  if (entries.length === 0) return {};
  if (mode === 'A') {
    const out: Record<string, number> = {};
    for (const [k, v] of entries) out[k] = v;
    return out;
  }
  let max = -Infinity;
  for (const [, v] of entries) {
    if (v > max) max = v;
  }
  if (!(max > 0)) {
    throw new Error('bobotAhp maksimum harus > 0 untuk Mode B');
  }
  const out: Record<string, number> = {};
  for (const [k, v] of entries) out[k] = v / max;
  return out;
}
