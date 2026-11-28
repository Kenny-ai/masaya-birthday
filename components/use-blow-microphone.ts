"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { audioLevel } from "@/lib/interactions";

export type MicrophoneState = "idle" | "requesting" | "listening" | "denied" | "unsupported" | "error";

export function useBlowMicrophone(onBlow: () => void) {
  const [status, setStatus] = useState<MicrophoneState>("idle");
  const [level, setLevel] = useState(0);
  const resources = useRef<{ stream?: MediaStream; context?: AudioContext; frame?: number; timeout?: ReturnType<typeof setTimeout>; token: number }>({ token: 0 });
  const onBlowRef = useRef(onBlow);
  useEffect(() => { onBlowRef.current = onBlow; }, [onBlow]);

  const release = useCallback(() => {
    const state = resources.current;
    state.token++;
    if (state.frame !== undefined) cancelAnimationFrame(state.frame);
    if (state.timeout) clearTimeout(state.timeout);
    state.stream?.getTracks().forEach((track) => track.stop());
    if (state.context && state.context.state !== "closed") void state.context.close().catch(() => {});
    state.stream = undefined; state.context = undefined;
  }, []);

  const stop = useCallback(() => { release(); setStatus("idle"); setLevel(0); }, [release]);
  const start = useCallback(async () => {
    release();
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) { setStatus("unsupported"); return; }
    setStatus("requesting");
    const token = resources.current.token;
    try {
      // This function is called only by the optional microphone button.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false });
      if (token !== resources.current.token) { stream.getTracks().forEach((track) => track.stop()); return; }
      resources.current.stream = stream;
      resources.current.timeout = setTimeout(stop, 12000);
      const context = new AudioContext();
      resources.current.context = context;
      await context.resume();
      if (token !== resources.current.token) return;
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      context.createMediaStreamSource(stream).connect(analyser);
      // No destination, recorder, upload, or retained audio is involved.
      const samples = new Float32Array(analyser.fftSize);
      const frequencies = new Uint8Array(analyser.frequencyBinCount);
      let baseline = 0, count = 0, sustained = 0, lastUI = 0;
      const started = performance.now();
      setStatus("listening");
      function listen(now: number) {
        if (token !== resources.current.token) return;
        analyser.getFloatTimeDomainData(samples);
        analyser.getByteFrequencyData(frequencies);
        const rms = audioLevel(samples);
        if (now - started < 650) { baseline += rms; count++; }
        const threshold = Math.max(0.045, baseline / Math.max(1, count) * 2.5);
        let total = 0, broadband = 0;
        const split = Math.floor(800 / (context.sampleRate / analyser.fftSize));
        frequencies.forEach((value, index) => { total += value; if (index >= split) broadband += value; });
        const blowing = now - started > 650 && rms > threshold && broadband / Math.max(1, total) > 0.3;
        sustained = blowing ? (sustained || now) : 0;
        if (now - lastUI > 100) { setLevel(Math.min(1, rms / threshold)); lastUI = now; }
        if (sustained && now - sustained > 220) { stop(); onBlowRef.current(); return; }
        resources.current.frame = requestAnimationFrame(listen);
      }
      resources.current.frame = requestAnimationFrame(listen);
    } catch (error) {
      if (token !== resources.current.token) return;
      release(); setLevel(0);
      setStatus(error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "SecurityError") ? "denied" : "error");
    }
  }, [release, stop]);

  useEffect(() => {
    const hidden = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", hidden);
    return () => { document.removeEventListener("visibilitychange", hidden); release(); };
  }, [release, stop]);
  return { status, level, start, stop };
}
