export function deriveCfPakar(
  bobotAhp: Readonly<Record<string, number>>,
): Record<string, number> {
  const entries = Object.entries(bobotAhp);
  if (entries.length === 0) return {};
  let max = -Infinity;
  for (const [, v] of entries) {
    if (v > max) max = v;
  }
  if (!(max > 0)) {
    throw new Error('bobotAhp maksimum harus > 0');
  }
  const out: Record<string, number> = {};
  for (const [k, v] of entries) out[k] = v / max;
  return out;
}
