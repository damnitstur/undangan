import type { RefObject } from "react";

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

/**
 * Parse a beat notation string or number into a fractional beat value.
 *
 * Examples:
 *   parseBeat("0")    → 0
 *   parseBeat("1")    → 1
 *   parseBeat("1/2")  → 0.5
 *   parseBeat("1/16") → 0.0625
 */
export function parseBeat(value: string | number): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (value === "0") return 0;

  if (value.includes("/")) {
    const [rawNum, rawDen] = value.split("/");
    const num = Number(rawNum);
    const den = Number(rawDen);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return 0;
    return num / den;
  }

  const scalar = Number(value);
  return Number.isFinite(scalar) ? scalar : 0;
}

/**
 * Convert an absolute beat index to wall-clock seconds within the audio file.
 *
 * Formula: beatOffset + beatIndex * (60 / bpm)
 *
 * Examples at bpm=103.338, beatOffset=2.32:
 *   beatToSeconds(0) → 2.320s  (bar 1, beat 1)
 *   beatToSeconds(1) → 2.901s  (bar 1, beat 2)
 *   beatToSeconds(4) → 4.642s  (bar 2, beat 1)
 */
export function beatToSeconds(beatIndex: number, bpm: number, beatOffset: number): number {
  return beatOffset + beatIndex * (60 / bpm);
}

/**
 * Get the absolute start time (seconds) of an element in the audio file.
 *
 * @param sectionStartBeat - The beat index where the section starts (0-based)
 * @param startDelay       - Beat notation for the delay within the section (e.g. "1", "1/2")
 * @param bpm              - Beats per minute
 * @param beatOffset       - Seconds from audio start to beat 0 (bar 1, beat 1)
 *
 * Formula: beatOffset + (sectionStartBeat + parseBeat(startDelay)) * secondsPerBeat
 *
 * Examples at bpm=103.338, beatOffset=2.32, sectionStartBeat=0:
 *   getStartTime(0, "0",   103.338, 2.32) → 2.320s  (tagline)
 *   getStartTime(0, "1",   103.338, 2.32) → 2.901s  (label / name)
 *   getStartTime(0, "1/2", 103.338, 2.32) → 2.610s
 */
export function getStartTime(
  sectionStartBeat: number,
  startDelay: string | number,
  bpm: number,
  beatOffset: number,
): number {
  return beatToSeconds(sectionStartBeat + parseBeat(startDelay), bpm, beatOffset);
}

/**
 * Get bar number and beat-in-bar from an absolute beat index.
 *
 * Examples (beatsPerBar = 4):
 *   getBeatPosition(0)  → { bar: 1, beat: 1 }
 *   getBeatPosition(3)  → { bar: 1, beat: 4 }
 *   getBeatPosition(4)  → { bar: 2, beat: 1 }
 *   getBeatPosition(7)  → { bar: 2, beat: 4 }
 */
export function getBeatPosition(
  beatIndex: number,
  beatsPerBar = 4,
): { bar: number; beat: number } {
  return {
    bar:  Math.floor(beatIndex / beatsPerBar) + 1,
    beat: (beatIndex % beatsPerBar) + 1,
  };
}

/**
 * Convert audio.currentTime (seconds) back to an absolute beat index.
 * Inverse of beatToSeconds().
 *
 * Formula: max(0, floor((currentTime - beatOffset) / secondsPerBeat))
 *
 * Examples at bpm=103.338, beatOffset=2.32:
 *   secondsToBeatIndex(2.320) → 0   (bar 1, beat 1)
 *   secondsToBeatIndex(2.901) → 1   (bar 1, beat 2)
 *   secondsToBeatIndex(4.642) → 4   (bar 2, beat 1)
 */
export function secondsToBeatIndex(
  currentTime: number,
  bpm: number,
  beatOffset: number,
): number {
  const secondsPerBeat = 60 / bpm;
  return Math.max(0, Math.floor((currentTime - beatOffset) / secondsPerBeat));
}

/**
 * Compute float beats elapsed since a section entered view, derived directly
 * from audio.currentTime. This is the preferred precision source for per-card
 * slide-in timing — immune to BPM detection drift because the anchor is an
 * absolute audio position, not a beat index.
 *
 * Returns 0 if either value is non-finite (safe fallback).
 *
 * Usage:
 *   const beatsDiff = audioBeatsDiff(audioTimeRef, sectionEntryAudioTime, detectedBpm);
 *   const cardVisible = (slideInBeat: number) => isSectionInView && beatsDiff >= slideInBeat;
 */
export function audioBeatsDiff(
  audioTimeRef: RefObject<number>,
  sectionEntryAudioTime: number,
  bpm: number,
): number {
  const spb = 60 / bpm;
  if (
    !Number.isFinite(audioTimeRef.current) ||
    !Number.isFinite(sectionEntryAudioTime)
  ) {
    return 0;
  }
  return Math.max(0, (audioTimeRef.current - sectionEntryAudioTime) / spb);
}

/**
 * Parse a Bar:Beat notation string into an absolute beat count from song start.
 *
 * Format: "BAR:BEAT"  (both 1-indexed, like FL Studio)
 *   "1:1" → beat  0  (first beat of bar 1)
 *   "1:3" → beat  2  (third beat of bar 1)
 *   "2:1" → beat  4  (first beat of bar 2, 4/4)
 *   "6:1" → beat 20  (first beat of bar 6, 4/4)
 *   "7:1" → beat 24  (= 6 complete bars)
 *
 * Plain numbers are returned as-is (already in beats).
 *
 * @param value          - "BAR:BEAT" string or raw beat count
 * @param timeSignature  - beats per bar (default 4 for 4/4)
 */
export function parseBarBeat(value: string | number, timeSignature = 4): number {
  if (typeof value === "number") return value;
  const parts = value.split(":").map(Number);
  if (parts.length >= 2 && parts.every(Number.isFinite)) {
    const [bar, beat] = parts;
    return (bar - 1) * timeSignature + (beat - 1);
  }
  const scalar = parseFloat(String(value));
  return Number.isFinite(scalar) ? scalar : 0;
}
