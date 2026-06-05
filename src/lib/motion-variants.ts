/**
 * Shared stable motion constants untuk semua section invitation.
 *
 * Menggunakan module-level constants (bukan inline objects di JSX) agar
 * referensi props tidak berubah setiap render, mencegah framer-motion
 * menganggap props "berubah" dan melakukan re-render yang tidak perlu.
 *
 * Usage:
 *   import { MV } from "@/lib/motion-variants";
 *   <motion.div initial={MV.fadeUp.initial} animate={MV.fadeUp.animate} transition={MV.t55} />
 */

// ── Transitions ───────────────────────────────────────────────────────────────
export const MV_T = {
  instant:   { duration: 0 },
  t05:       { duration: 0.05, ease: "easeInOut" },
  t08:       { duration: 0.08, ease: "linear" },
  t15:       { duration: 0.15 },
  t28:       { duration: 0.28, ease: "easeOut" },
  t30:       { duration: 0.3,  ease: "easeOut" },
  t32:       { duration: 0.32, ease: "easeInOut" },
  t50:       { duration: 0.5,  ease: "easeOut" },
  t55:       { duration: 0.55, ease: "easeOut" },
  t55d1:     { duration: 0.55, ease: "easeOut", delay: 0.1 },
  t55cubic:  { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  t58:       { duration: 0.58 },
  t60cubic:  { duration: 0.6,  ease: [0.22, 1, 0.36, 1] as const },
  t60cubicd5:{ duration: 0.6,  ease: [0.22, 1, 0.36, 1] as const, delay: 0.5 },
  t70cubic:  { duration: 0.7,  ease: [0.22, 1, 0.36, 1] as const, delay: 0.38 },
  t85cubic:  { duration: 0.85, ease: [0.76, 0, 0.24, 1] as const },
} as const;

// ── Initial states ────────────────────────────────────────────────────────────
export const MV_I = {
  hidden:        { opacity: 0 },
  hiddenUp8:     { opacity: 0, y: 8  },
  hiddenUp12:    { opacity: 0, y: 12 },
  hiddenUp15:    { opacity: 0, y: 15 },
  hiddenUp16:    { opacity: 0, y: 16 },
  hiddenUp18:    { opacity: 0, y: 18 },
  hiddenUp24:    { opacity: 0, y: 24 },
  hiddenUp32:    { opacity: 0, y: 32 },
  hiddenUp35:    { opacity: 0, y: 35 },
  hiddenDown35:  { opacity: 1, y: 35 },
  hiddenRight50: { opacity: 0, x: 50 },
  hiddenLeft50:  { opacity: 0, x: -50 },
  hiddenScaleRot:{ opacity: 0, scale: 0, rotate: -45 },
  hiddenScaleSm: { opacity: 0, scale: 0.9, y: -4 },
  hiddenScaleX:  { opacity: 0, scaleX: 0.6 },
  hiddenUp10:    { opacity: 0, y: -10 },
  hiddenUp14:    { opacity: 0, y: 14 },
  hiddenUp30:    { opacity: 0, y: 30 },
  hiddenUp36:    { opacity: 0, y: 36 },
  widthZero:     { width: "0%" },
  widthZeroPx:   { width: 0 },
  visible:       { opacity: 1 },
  visibleDown:   { y: 0, opacity: 1 },
  scaleOpacity:  { scale: 1, opacity: 0.35 },
  scaleOpacity5: { scale: 1, opacity: 0.5 },
} as const;

// ── Animate states ────────────────────────────────────────────────────────────
export const MV_A = {
  visible:       { opacity: 1 },
  visibleUp:     { opacity: 1, y: 0 },
  visibleScale:  { opacity: 1, scale: 1, y: 0 },
  scalePulse:    { scale: [1, 1.18, 1] as const },
  scaleOut18:    { scale: 1.8, opacity: 0 },
  scaleOut25:    { scale: 2.5, opacity: 0 },
} as const;

/**
 * Helper: kembalikan initial yang tepat berdasarkan animationsDisabled.
 * Gunakan untuk menghindari ternary inline yang membuat object baru tiap render.
 *
 * Karena ternary ini bergantung pada nilai boolean yang stabil (animationsDisabled
 * jarang berubah), object references-nya akan stabil di antara render normal.
 *
 * Cached per boolean value agar referensi benar-benar stable.
 */
export function motionInitial(
  animationsDisabled: boolean,
  whenEnabled: Record<string, unknown>,
): Record<string, unknown> | false {
  return animationsDisabled ? false : whenEnabled;
}

/**
 * Helper: transition instant kalau animationsDisabled, pakai `t` kalau tidak.
 */
export function motionTransition(
  animationsDisabled: boolean,
  t: Record<string, unknown>,
): Record<string, unknown> {
  return animationsDisabled ? MV_T.instant : t;
}
