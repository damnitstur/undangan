/**
 * Beat subdivision parser.
 *
 * Converts a beat notation string + current BPM into milliseconds.
 *
 * Supported notation:
 *   "0"    → 0 ms          (instant, no delay)
 *   "1/64" → beatMs / 64   (very fast, ~9 ms at 103 BPM)
 *   "1/32" → beatMs / 32
 *   "1/16" → beatMs / 16
 *   "1/8"  → beatMs / 8    (standard char speed)
 *   "1/4"  → beatMs / 4
 *   "1/2"  → beatMs / 2    (half-beat delay)
 *   "1"    → beatMs        (one full beat)
 *   "2"    → beatMs * 2    (two beats)
 *
 * Examples:
 *   parseBeatMs("1/8",  103)  → 72.7 ms per char
 *   parseBeatMs("1/16", 103)  → 36.4 ms per char
 *   parseBeatMs("1/64", 103)  → 9.1  ms per char
 *   parseBeatMs("1/2",  103)  → 290.9 ms delay
 */
export function parseBeatMs(notation: string, bpm: number): number {
  const beatMs = (60 / bpm) * 1000;

  if (notation === "0") return 0;

  if (notation.includes("/")) {
    const parts = notation.split("/");
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!den || isNaN(num) || isNaN(den)) return beatMs;
    return (beatMs * num) / den;
  }

  const scalar = Number(notation);
  return isNaN(scalar) ? beatMs : beatMs * scalar;
}
