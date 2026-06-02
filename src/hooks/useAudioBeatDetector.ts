/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from "react";

interface UseAudioBeatDetectorProps {
  musicUrl?: string;
  loop?: boolean;
  /** When > 0: skip auto-detection and use this exact BPM. */
  manualBpm?: number;
  /** Seconds from audio start to the first downbeat (phase offset). Default 0. */
  beatOffset?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Onset-energy auto-correlation BPM estimator
// Collects an energy-flux onset envelope, then finds the lag (period) that
// maximises auto-correlation → converts to BPM.
// ─────────────────────────────────────────────────────────────────────────────
function estimateBpmFromOnsets(onsets: number[], sampleRate: number): number | null {
  if (onsets.length < 64) return null;

  // Auto-correlate the onset envelope
  // We search lags corresponding to 50–220 BPM
  const minLag = Math.floor((60 / 220) * sampleRate);
  const maxLag = Math.ceil((60 / 50) * sampleRate);

  let bestLag = 0;
  let bestCorr = -Infinity;

  for (let lag = minLag; lag <= maxLag && lag < onsets.length; lag++) {
    let corr = 0;
    const len = onsets.length - lag;
    for (let i = 0; i < len; i++) {
      corr += onsets[i] * onsets[i + lag];
    }
    corr /= len;
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  if (bestLag === 0) return null;
  return (60 / bestLag) * sampleRate;
}

// Auto-correlation onset buffer — accumulate at ~60fps → 1 sample per frame
// We treat each frame's bass energy as one "onset sample"
// The "sample rate" of this buffer is the RAF call rate (≈60 fps)
const ONSET_SAMPLE_RATE = 60; // fps ≈ Hz
const ONSET_BUFFER_SIZE = ONSET_SAMPLE_RATE * 8; // 8 seconds of data

export function useAudioBeatDetector({
  musicUrl = "/audio-proxy/untitled.mp3",
  loop = true,
  manualBpm = 0,
  beatOffset = 0,
}: UseAudioBeatDetectorProps = {}) {
  const [beatCount, setBeatCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string>("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Direct DOM refs — zero-re-render debug display
  const freqRef = useRef<HTMLSpanElement | null>(null);
  const bpmRef = useRef<HTMLSpanElement | null>(null);
  const bpmConfRef = useRef<HTMLSpanElement | null>(null); // confidence indicator

  const onsetBufferRef = useRef<number[]>([]);


  const detectedBpmRef = useRef<number>(0);      // 0 = unknown / not yet detected
  const bpmConfidenceRef = useRef<string>("—");  // "low" | "ok" | "good"

  // Manual override refs — updated via useEffect so RAF always reads latest
  const manualBpmRef = useRef<number>(manualBpm);
  const beatOffsetRef = useRef<number>(beatOffset);
  useEffect(() => { manualBpmRef.current = manualBpm; }, [manualBpm]);
  useEffect(() => { beatOffsetRef.current = beatOffset; }, [beatOffset]);

  // RAF references
  const lastBeatRef = useRef(-1);
  const rafRef = useRef<number | null>(null);
  const frameCountRef = useRef(0);

  // Sub-beat float precision refs — updated every RAF, never trigger re-renders.
  // beatFloatRef: float beat position (e.g. 4.73). For debug / global beat display.
  // audioTimeRef: raw audio.currentTime. Use as anchor for section-relative timing.
  const beatFloatRef = useRef<number>(0);
  const audioTimeRef = useRef<number>(0);

  // Helper to create Audio element with graceful CORS fallback
  const createAudio = useCallback((url: string, loopSetting: boolean) => {
    const audio = new Audio(url);
    audio.crossOrigin = "anonymous";
    audio.loop = loopSetting;
    audio.preload = "auto";

    // Graceful CORS fallback: if browser blocks load because of CORS, retry without crossOrigin
    audio.addEventListener("error", () => {
      if (audio.crossOrigin === "anonymous") {
        console.warn("CORS block or loading error with crossOrigin='anonymous'. Retrying without crossOrigin...");
        audio.removeAttribute("crossorigin");
        audio.load();
        
        audio.play().then(() => {
          setIsPlaying(true);
          if (audioContextRef.current?.state === "suspended") {
            audioContextRef.current.resume();
          }
        }).catch((playErr) => {
          console.error("Fallback play failed:", playErr);
        });
      }
    });

    return audio;
  }, []);

  // ── Setup Web Audio Analyser ──────────────────────────────────────────────
  const setupAudioAnalysis = useCallback((audio: HTMLAudioElement) => {
    if (audioContextRef.current) return;
    try {
      audio.crossOrigin = "anonymous";

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;        // 128 bins — enough for bass isolation
      analyser.smoothingTimeConstant = 0.6; // reduce jitter without smearing peaks

      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
    } catch (err) {
      console.warn("Web Audio Analyser setup failed:", err);
    }
  }, []);

  const resumeAudioContext = useCallback(() => {
    if (audioContextRef.current?.state === "suspended") {
      audioContextRef.current.resume();
    }
  }, []);

  // Preload audio as blob using fetch to get real-time progress
  useEffect(() => {
    let active = true;
    let localBlobUrl = "";

    const preload = async () => {
      try {
        setLoadProgress(0);

        const response = await fetch(musicUrl);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        if (!response.body) throw new Error("ReadableStream not supported");

        const contentLength = response.headers.get("content-length");
        if (!contentLength) {
          // If content-length is missing, load directly but set progress to 100
          setLoadProgress(100);
          if (active) setAudioUrl(musicUrl);
          return;
        }

        const totalBytes = parseInt(contentLength, 10);
        const reader = response.body.getReader();
        let loadedBytes = 0;
        const chunks: Uint8Array<ArrayBuffer>[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            loadedBytes += value.length;
            if (active) {
              const percent = Math.min(99, Math.round((loadedBytes / totalBytes) * 100));
              setLoadProgress(percent);
            }
          }
        }

        if (!active) return;
        const blob = new Blob(chunks, { type: "audio/mpeg" });
        localBlobUrl = URL.createObjectURL(blob);
        setAudioUrl(localBlobUrl);
        setLoadProgress(100);
      } catch (err) {
        console.warn("Preload fetch failed, falling back to direct stream:", err);
        if (active) {
          setAudioUrl(musicUrl);
          setLoadProgress(100);
        }
      }
    };

    preload();

    return () => {
      active = false;
      if (localBlobUrl) {
        URL.revokeObjectURL(localBlobUrl);
      }
    };
  }, [musicUrl]);

  // Instantiate the Audio element once the preloaded/stream URL is resolved
  useEffect(() => {
    if (audioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      const audio = createAudio(audioUrl, loop);
      audioRef.current = audio;
      setupAudioAnalysis(audio);

      // Sync isPlaying when audio ends naturally (loop:false) or browser pauses it
      const handleEnded = () => setIsPlaying(false);
      const handlePause = () => {
        // Only reset if the audio actually stopped (not mid-seek)
        if (!audio.seeking) setIsPlaying(false);
      };
      const handlePlay = () => setIsPlaying(true);

      audio.addEventListener("ended", handleEnded);
      audio.addEventListener("pause", handlePause);
      audio.addEventListener("play", handlePlay);

      return () => {
        audio.removeEventListener("ended", handleEnded);
        audio.removeEventListener("pause", handlePause);
        audio.removeEventListener("play", handlePlay);
        audio.pause();
        audioRef.current = null;
      };
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [audioUrl, loop, createAudio, setupAudioAnalysis]);

  // ── RAF tick: frequency analysis + beat detection + BPM estimation ────────
  useEffect(() => {
    if (!isPlaying || !audioRef.current) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      const audio = audioRef.current;
      if (!audio || audio.paused) {
        if (freqRef.current) freqRef.current.innerText = "0 Hz (0%)";
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      frameCountRef.current++;

      // ═══════════════════════════════════════════════════════════════════
      // VISUAL — Bass energy + BPM estimation
      // Used ONLY for: frequency display, auto-detect BPM, future visualizer.
      // NOT the source of beatCount / application clock.
      // ═══════════════════════════════════════════════════════════════════
      if (analyserRef.current && audioContextRef.current) {
        const binCount = analyserRef.current.frequencyBinCount; // 128
        const dataArray = new Uint8Array(binCount);
        analyserRef.current.getByteFrequencyData(dataArray);

        // ── Peak frequency display ──────────────────────────────────────────
        let maxVal = 0;
        let maxIndex = 0;
        let sum = 0;
        for (let i = 0; i < binCount; i++) {
          sum += dataArray[i];
          if (dataArray[i] > maxVal) { maxVal = dataArray[i]; maxIndex = i; }
        }
        const average = sum / binCount;
        const sampleRate = audioContextRef.current.sampleRate;
        const fftSize = analyserRef.current.fftSize;
        const peakFreq = maxIndex * (sampleRate / fftSize);

        const isAudioDataActive = maxVal > 8;

        if (freqRef.current) {
          freqRef.current.innerText = isAudioDataActive
            ? `${Math.round(peakFreq)} Hz (${Math.round((average / 255) * 100)}%)`
            : "0 Hz (0%)";
        }

        // ── Bass energy (bins 0-3 = 0–517 Hz at 44100 Hz / fftSize 256) ────
        const bassEnergy = (dataArray[0] + dataArray[1] + dataArray[2] + dataArray[3]) / 4;

        // ── Onset envelope accumulation for auto-correlation ────────────────
        const onsets = onsetBufferRef.current;
        onsets.push(isAudioDataActive ? bassEnergy : 0);
        if (onsets.length > ONSET_BUFFER_SIZE) onsets.shift();

        // ── Re-estimate BPM every 2 seconds (120 frames) — SKIP in manual mode
        if (manualBpmRef.current === 0 && frameCountRef.current % 120 === 0 && onsets.length >= 64) {
          const estimated = estimateBpmFromOnsets(onsets, ONSET_SAMPLE_RATE);
          if (estimated !== null && estimated >= 50 && estimated <= 220) {
            detectedBpmRef.current = estimated;

            // Confidence: based on how stable the window is
            if (onsets.length >= ONSET_BUFFER_SIZE * 0.75) {
              bpmConfidenceRef.current = "good";
            } else if (onsets.length >= 120) {
              bpmConfidenceRef.current = "ok";
            } else {
              bpmConfidenceRef.current = "low";
            }
          }
        }

        // In manual mode: always lock detectedBpmRef to the user-supplied value
        if (manualBpmRef.current > 0) {
          detectedBpmRef.current = manualBpmRef.current;
          bpmConfidenceRef.current = "manual";
        }

      }

      // ═══════════════════════════════════════════════════════════════════
      // CLOCK — Deterministic beat counter
      // Source of truth for beatCount.
      // Formula: floor((audio.currentTime - beatOffset) / secondsPerBeat)
      // Guaranteed to advance every beat regardless of bass detection quality.
      // beatOffset = seconds from audio start to bar 1 beat 1.
      // ═══════════════════════════════════════════════════════════════════
      if (audio) {
        const isManual = manualBpmRef.current > 0;
        const bpm = isManual
          ? manualBpmRef.current
          : (detectedBpmRef.current > 0 ? detectedBpmRef.current : 103.334);
        const offset = isManual ? beatOffsetRef.current : 0;
        const spb = 60 / bpm;                                    // seconds per beat
        const currentBeat = Math.max(0, Math.floor((audio.currentTime - offset) / spb));

        if (currentBeat !== lastBeatRef.current) {
          lastBeatRef.current = currentBeat;
          setBeatCount(currentBeat);
        }

        // Sub-beat float precision — write every RAF, no setState, no re-render
        beatFloatRef.current = Math.max(0, (audio.currentTime - offset) / spb);
        audioTimeRef.current = audio.currentTime;
      }

      // ── BPM display ────────────────────────────────────────────────────────
      if (bpmRef.current) {
        const bpm = detectedBpmRef.current;
        if (bpm > 0) {
          const label = manualBpmRef.current > 0 ? "(manual)" : bpmConfidenceRef.current;
          bpmRef.current.innerText = `BPM: ${bpm.toFixed(3)}`;
          if (bpmConfRef.current) bpmConfRef.current.innerText = label;
        } else {
          bpmRef.current.innerText = "BPM: detecting…";
          if (bpmConfRef.current) bpmConfRef.current.innerText = "—";
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying]);

  // ── Toggle play / pause ───────────────────────────────────────────────────
  const toggleMusic = useCallback(() => {
    if (!audioRef.current) {
      const audio = createAudio(musicUrl, loop);
      audioRef.current = audio;
      setupAudioAnalysis(audio);
    }
    
    const audio = audioRef.current;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
        resumeAudioContext();
      }).catch((err) => console.error("Play failed:", err));
    }
  }, [musicUrl, loop, isPlaying, setupAudioAnalysis, resumeAudioContext, createAudio]);

  // ── Auto-play on invitation open ─────────────────────────────────────────
  const initializeAndPlay = useCallback(() => {
    if (!audioRef.current) {
      const audio = createAudio(musicUrl, loop);
      audioRef.current = audio;
      setupAudioAnalysis(audio);
    }
    
    const audio = audioRef.current;
    audio.play().then(() => {
      setIsPlaying(true);
      resumeAudioContext();
    }).catch((err) => {
      console.warn("Autoplay blocked by browser:", err);
    });
  }, [musicUrl, loop, setupAudioAnalysis, resumeAudioContext, createAudio]);



  // ── Cleanup ───────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
      audioContextRef.current?.close();
      audioContextRef.current = null;
    };
  }, []);

  return {
    beatCount,
    isPlaying,
    audioRef,
    freqRef,
    bpmRef,
    bpmConfRef,
    detectedBpmRef,
    toggleMusic,
    initializeAndPlay,
    setupAudioAnalysis,
    resumeAudioContext,
    loadProgress,
    // Sub-beat precision refs (read-only from consumers, updated every RAF)
    beatFloatRef,
    audioTimeRef,
  };
}
