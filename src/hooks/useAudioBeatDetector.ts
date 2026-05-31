/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from "react";

interface UseAudioBeatDetectorProps {
  musicUrl?: string;
  loop?: boolean;
}

export function useAudioBeatDetector({
  musicUrl = "/untitled.mp3",
  loop = true,
}: UseAudioBeatDetectorProps = {}) {
  const [beatCount, setBeatCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Direct DOM references for 60fps high-performance visual debugging
  const freqRef = useRef<HTMLSpanElement | null>(null);
  const bpmRef = useRef<HTMLSpanElement | null>(null);

  // Peak detection state
  const lastBeatTimeRef = useRef<number>(0);
  const bassHistoryRef = useRef<number[]>([]);
  const beatTimestampsRef = useRef<number[]>([]);
  const detectedBpmRef = useRef<number>(103.334);

  // RAF references
  const lastBeatRef = useRef(-1);
  const rafRef = useRef<number | null>(null);

  // Setup Web Audio Analyser safely on client user interaction
  const setupAudioAnalysis = useCallback((audio: HTMLAudioElement) => {
    if (audioContextRef.current) return;
    try {
      // Set CORS attribute before loading to allow Web Audio API extraction
      audio.crossOrigin = "anonymous";

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128; // highly optimized, low latency

      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
    } catch (err) {
      console.warn("Web Audio Analyser setup failed or blocked by browser:", err);
    }
  }, []);

  const resumeAudioContext = useCallback(() => {
    if (audioContextRef.current && audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }
  }, []);

  // RAF loop for real-time audio analysis, peak beat detection, and fallback timer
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
      if (audio && !audio.paused) {
        let isAudioDataActive = false;

        // 1. Update frequency display directly to DOM for high performance (no React re-renders)
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);

          let sum = 0;
          let maxVal = -1;
          let maxIndex = -1;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
            if (dataArray[i] > maxVal) {
              maxVal = dataArray[i];
              maxIndex = i;
            }
          }
          const average = dataArray.length > 0 ? sum / dataArray.length : 0;
          const sampleRate = audioContextRef.current?.sampleRate || 44100;
          const fftSize = analyserRef.current.fftSize;
          const peakFreq = maxIndex * (sampleRate / fftSize);

          if (maxVal > 10) {
            isAudioDataActive = true;
          }

          if (freqRef.current) {
            if (isAudioDataActive) {
              freqRef.current.innerText = `${Math.round(peakFreq)} Hz (${Math.round((average / 255) * 100)}%)`;
            } else {
              freqRef.current.innerText = "0 Hz (0%)";
            }
          }

          // 2. Real-time Peak Beat Detection & dynamic BPM calculation
          if (isAudioDataActive) {
            // Bass energy (kick drum) is usually in bins 0 and 1
            const bassEnergy = (dataArray[0] + dataArray[1]) / 2;
            const history = bassHistoryRef.current;
            history.push(bassEnergy);
            if (history.length > 60) { // ~1 second history at 60fps
              history.shift();
            }
            const averageBass = history.reduce((a, b) => a + b, 0) / (history.length || 1);

            const now = performance.now();
            const timeSinceLastBeat = now - lastBeatTimeRef.current;

            // Trigger beat on peak above history (with cooldown of 300ms to allow up to 200 BPM)
            if (bassEnergy > 60 && bassEnergy > averageBass * 1.3 && timeSinceLastBeat > 300) {
              lastBeatTimeRef.current = now;

              // Record timestamp for BPM calculation
              const beatTimestamps = beatTimestampsRef.current;
              beatTimestamps.push(now);
              if (beatTimestamps.length > 8) {
                beatTimestamps.shift();
              }

              if (beatTimestamps.length > 1) {
                let totalInterval = 0;
                for (let i = 1; i < beatTimestamps.length; i++) {
                  totalInterval += (beatTimestamps[i] - beatTimestamps[i - 1]) / 1000;
                }
                const avgInterval = totalInterval / (beatTimestamps.length - 1);
                const bpm = 60 / avgInterval;
                if (bpm >= 60 && bpm <= 200) {
                  detectedBpmRef.current = bpm;
                }
              }

              // Organic beat increment
              setBeatCount((prev) => prev + 1);
            }
          }
        }

        // 3. Fallback: if Web Audio is silent/blocked, use timer-based beat tracking
        if (!isAudioDataActive) {
          const currentBpm = detectedBpmRef.current || 103.334;
          const secondsPerBeat = 60 / currentBpm;
          const currentBeat = Math.floor(audio.currentTime / secondsPerBeat);
          if (currentBeat !== lastBeatRef.current) {
            lastBeatRef.current = currentBeat;
            setBeatCount(currentBeat);
          }
        }

        // Update BPM text directly to DOM
        if (bpmRef.current) {
          if (isAudioDataActive && detectedBpmRef.current && detectedBpmRef.current !== 103.334) {
            bpmRef.current.innerText = `BPM: ${Math.round(detectedBpmRef.current)} (Detected)`;
          } else {
            bpmRef.current.innerText = `BPM: ${Math.round(detectedBpmRef.current || 103)} (Timer)`;
          }
        }
      } else {
        if (freqRef.current) {
          freqRef.current.innerText = "0 Hz (0%)";
        }
        if (bpmRef.current) {
          bpmRef.current.innerText = `BPM: ${Math.round(detectedBpmRef.current || 103)} (Timer)`;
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

  const toggleMusic = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(musicUrl);
      audio.crossOrigin = "anonymous";
      audio.loop = loop;
      audioRef.current = audio;
      setupAudioAnalysis(audio);
      audio.play().then(() => {
        setIsPlaying(true);
        resumeAudioContext();
      }).catch((err) => {
        console.warn("Autoplay blocked:", err);
      });
      return;
    }

    const audio = audioRef.current;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
        resumeAudioContext();
      }).catch((err) => {
        console.error("Play failed:", err);
      });
    }
  }, [musicUrl, loop, isPlaying, setupAudioAnalysis, resumeAudioContext]);

  const initializeAndPlay = useCallback(() => {
    if (audioRef.current) return;
    const audio = new Audio(musicUrl);
    audio.crossOrigin = "anonymous";
    audio.loop = loop;
    audioRef.current = audio;

    setupAudioAnalysis(audio);

    audio.play().then(() => {
      setIsPlaying(true);
      resumeAudioContext();
    }).catch((err) => {
      console.warn("Autoplay was blocked by browser", err);
      audioRef.current = null;
    });
  }, [musicUrl, loop, setupAudioAnalysis, resumeAudioContext]);

  // Clean up audio element on hook unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  return {
    beatCount,
    isPlaying,
    audioRef,
    freqRef,
    bpmRef,
    detectedBpmRef,
    toggleMusic,
    initializeAndPlay,
    setupAudioAnalysis,
    resumeAudioContext,
  };
}
