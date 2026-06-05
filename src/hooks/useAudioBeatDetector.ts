/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/exhaustive-deps */
import { useState, useEffect, useRef, useCallback } from "react";

interface UseAudioBeatDetectorProps {
  musicUrl?: string;
  loop?: boolean;
  /** When > 0: skip auto-detection and use this exact BPM. */
  manualBpm?: number;
  /** Seconds from audio start to the first downbeat (phase offset). Default 0. */
  beatOffset?: number;
  /** Whether to trigger state updates (re-renders) on every beat */
  enableBeatCountState?: boolean;
}

export function useAudioBeatDetector({
  musicUrl = "/audio-proxy/untitled.mp3",
  loop = true,
  manualBpm = 0,
  beatOffset = 0,
  enableBeatCountState = false,
}: UseAudioBeatDetectorProps = {}) {
  const [beatCount, setBeatCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string>("");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Direct DOM refs — placeholder untuk debug display agar kompatibel dengan DebugMetronome
  const freqRef = useRef<HTMLSpanElement | null>(null);
  const bpmRef = useRef<HTMLSpanElement | null>(null);
  const bpmConfRef = useRef<HTMLSpanElement | null>(null);

  const detectedBpmRef = useRef<number>(manualBpm > 0 ? manualBpm : 113.994);

  // Manual override refs — updated via useEffect so RAF always reads latest
  const manualBpmRef = useRef<number>(manualBpm);
  const beatOffsetRef = useRef<number>(beatOffset);
  useEffect(() => { manualBpmRef.current = manualBpm; }, [manualBpm]);
  useEffect(() => { beatOffsetRef.current = beatOffset; }, [beatOffset]);

  // RAF references
  const lastBeatRef = useRef(-1);
  const rafRef = useRef<number | null>(null);

  // Sub-beat float precision refs — updated every RAF, never trigger re-renders.
  const beatFloatRef = useRef<number>(0);
  const audioTimeRef = useRef<number>(0);
  const beatCountRef = useRef<number>(0);

  const audioCleanupRef = useRef<(() => void) | null>(null);

  // Helper to create Audio element with graceful CORS fallback
  const createAudio = useCallback((url: string, loopSetting: boolean) => {
    const audio = new Audio(url);
    audio.crossOrigin = "anonymous";
    audio.loop = loopSetting;
    audio.preload = "auto";
    audio.preservesPitch = true; // Preserve music pitch when speed changes

    // Graceful CORS fallback: if browser blocks load because of CORS, retry without crossOrigin
    audio.addEventListener("error", () => {
      if (audio.crossOrigin === "anonymous") {
        console.warn("CORS block or loading error with crossOrigin='anonymous'. Retrying without crossOrigin...");
        audio.removeAttribute("crossorigin");
        audio.load();
        
        audio.play().then(() => {
          setIsPlaying(true);
        }).catch((playErr) => {
          console.error("Fallback play failed:", playErr);
        });
      }
    });

    return audio;
  }, []);

  // ── Register Audio Event Listeners ─────────────────────────────────────────
  const registerAudioListeners = useCallback((audio: HTMLAudioElement) => {
    const handleEnded = () => setIsPlaying(false);
    const handlePause = () => {
      // Only reset if the audio actually stopped (not mid-seek)
      if (!audio.seeking) setIsPlaying(false);
    };
    const handlePlay = () => setIsPlaying(true);
    const handleSeeked = () => {
      // Sync clock immediately on user seek
      audioTimeRef.current = audio.currentTime;
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("seeked", handleSeeked);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("seeked", handleSeeked);
    };
  }, []);

  // Clean up audio element and its event listeners
  const cleanupAudio = useCallback(() => {
    if (audioCleanupRef.current) {
      audioCleanupRef.current();
      audioCleanupRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, []);

  // Instantiate and prepare audio
  const initAudio = useCallback((url: string) => {
    cleanupAudio();
    const audio = createAudio(url, loop);
    audioRef.current = audio;

    const cleanupListeners = registerAudioListeners(audio);
    audioCleanupRef.current = cleanupListeners;
    return audio;
  }, [cleanupAudio, createAudio, loop, registerAudioListeners]);

  // Resets the virtual clock and seeks the audio element
  const resetVirtualClock = useCallback((time = 0) => {
    audioTimeRef.current = time;

    const bpm = manualBpmRef.current > 0
      ? manualBpmRef.current
      : (detectedBpmRef.current > 0 ? detectedBpmRef.current : 113.994);
    const offset = manualBpmRef.current > 0 ? beatOffsetRef.current : 0;
    const spb = 60 / bpm;
    const beatFloat = Math.max(0, (time - offset) / spb);

    beatFloatRef.current = beatFloat;
    beatCountRef.current = Math.floor(beatFloat);
    lastBeatRef.current = Math.floor(beatFloat);
    if (enableBeatCountState) {
      setBeatCount(Math.floor(beatFloat));
    }

    const audio = audioRef.current;
    if (audio && audio.readyState >= 1) {
      try {
        audio.currentTime = time;
      } catch (err) {
        console.warn("Failed to seek audio on virtual clock reset:", err);
      }
    }
  }, [enableBeatCountState]);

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
      if (audioRef.current && (isPlaying || !audioRef.current.paused)) {
        return;
      }
      initAudio(audioUrl);
    }
  }, [audioUrl, initAudio]);

  // ── RAF tick: read currentTime directly to update the Beat Clock (No Drift Correction) ──
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        const t = audio.currentTime;
        audioTimeRef.current = t;

        const bpm = manualBpmRef.current > 0
          ? manualBpmRef.current
          : (detectedBpmRef.current > 0 ? detectedBpmRef.current : 113.994);
        const offset = manualBpmRef.current > 0 ? beatOffsetRef.current : 0;
        const spb = 60 / bpm; // seconds per beat

        const beatFloat = Math.max(0, (t - offset) / spb);
        beatFloatRef.current = beatFloat;

        const currentBeat = Math.floor(beatFloat);
        beatCountRef.current = currentBeat;

        if (currentBeat !== lastBeatRef.current) {
          lastBeatRef.current = currentBeat;
          if (enableBeatCountState) {
            setBeatCount(currentBeat);
          }
        }

        // Debug DOM refs update
        if (bpmRef.current) {
          const displayBpm = detectedBpmRef.current > 0 ? detectedBpmRef.current : bpm;
          bpmRef.current.innerText = `BPM: ${displayBpm.toFixed(3)}`;
        }
        if (bpmConfRef.current) {
          bpmConfRef.current.innerText = manualBpmRef.current > 0 ? "(manual)" : "production";
        }
        if (freqRef.current) {
          freqRef.current.innerText = "Audio timeline active";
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
      initAudio(musicUrl);
    }
    
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      audio.play().catch((err) => console.error("Play failed:", err));
    }
  }, [musicUrl, isPlaying, initAudio]);

  // ── Auto-play on invitation open ─────────────────────────────────────────
  const initializeAndPlay = useCallback(() => {
    setIsPlaying(true);
    if (!audioRef.current) {
      initAudio(musicUrl);
    }
    
    const audio = audioRef.current;
    audio?.play().catch((err) => {
      console.warn("Autoplay blocked by browser:", err);
    });
  }, [musicUrl, initAudio]);

  // ── Cleanup ───────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      cleanupAudio();
    };
  }, [cleanupAudio]);

  // Placeholders for audio analysis API to prevent consumer errors
  const setupAudioAnalysis = useCallback(() => {}, []);
  const resumeAudioContext = useCallback(() => {}, []);

  return {
    beatCount,
    beatCountRef,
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
    resetVirtualClock,
    beatFloatRef,
    audioTimeRef,
  };
}
