"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteContent } from "@/content/site";

export type AudioStatus = "idle" | "playing" | "muted" | "paused" | "blocked" | "unavailable";
const STORAGE_KEY = "masaya-birthday-muted";

export function useBirthdayAudio() {
  const musicRef = useRef<HTMLAudioElement>(null);
  const tapRef = useRef<HTMLAudioElement>(null);
  const confettiRef = useRef<HTMLAudioElement>(null);
  const unlocked = useRef(false), mutedRef = useRef(false), ducked = useRef(false);
  const mounted = useRef(false);
  const lastTap = useRef(-Infinity), lastConfetti = useRef(-Infinity);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<AudioStatus>("idle");

  const silence = useCallback(() => {
    for (const element of [musicRef.current, tapRef.current, confettiRef.current]) element?.pause();
  }, []);

  const resume = useCallback(() => {
    if (!mounted.current || !unlocked.current || mutedRef.current || ducked.current || document.hidden) return;
    const music = musicRef.current;
    if (!music) return;
    music.muted = false;
    void music.play().then(() => {
      if (!mounted.current || mutedRef.current || ducked.current || document.hidden) { music.pause(); return; }
      setStatus("playing");
    }).catch((error) => {
      if (mounted.current && !mutedRef.current && !ducked.current && !document.hidden && error?.name !== "AbortError") setStatus(music.error ? "unavailable" : "blocked");
    });
  }, []);

  useEffect(() => {
    mounted.current = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY) === "true";
      mutedRef.current = saved; setMuted(saved);
    } catch { /* Sound still works when storage is unavailable. */ }
    const music = musicRef.current, tap = tapRef.current, confetti = confettiRef.current;
    for (const element of [music, tap, confetti]) if (element) element.muted = mutedRef.current;
    if (music) music.volume = Math.max(0, Math.min(1, siteContent.audio.musicVolume));
    if (tap) tap.volume = Math.max(0, Math.min(1, siteContent.audio.effectsVolume));
    if (confetti) confetti.volume = Math.max(0, Math.min(1, siteContent.audio.effectsVolume));
    const visibility = () => {
      if (document.hidden) { silence(); if (unlocked.current && !mutedRef.current) setStatus("paused"); }
      else resume();
    };
    const hide = () => silence();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", visibility);
    return () => {
      mounted.current = false;
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", visibility);
      music?.pause(); tap?.pause(); confetti?.pause();
    };
  }, [resume, silence]);

  const sound = useCallback((kind: "tap" | "confetti") => {
    if (!mounted.current || !unlocked.current || mutedRef.current || ducked.current || document.hidden) return;
    const now = performance.now();
    const previous = kind === "tap" ? lastTap : lastConfetti;
    if (now - previous.current < (kind === "tap" ? 70 : 500)) return;
    const element = kind === "tap" ? tapRef.current : confettiRef.current;
    if (!element) return;
    previous.current = now;
    element.muted = false;
    try { element.currentTime = 0; } catch { /* First playback can precede metadata. */ }
    void element.play().catch(() => { /* Optional effects never block a gift interaction. */ });
  }, []);
  const tap = useCallback(() => sound("tap"), [sound]);
  const confetti = useCallback(() => sound("confetti"), [sound]);

  const unlock = useCallback(() => {
    // Called synchronously inside Open me; every play call retains user activation.
    unlocked.current = true; setStarted(true);
    if (mutedRef.current) setStatus("muted");
    else { resume(); confetti(); }
  }, [resume, confetti]);

  const toggle = useCallback(() => {
    if ((status === "blocked" || status === "unavailable") && unlocked.current && !mutedRef.current) { resume(); return; }
    const next = !mutedRef.current;
    mutedRef.current = next; setMuted(next);
    try { localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* Optional preference. */ }
    for (const element of [musicRef.current, tapRef.current, confettiRef.current]) if (element) element.muted = next;
    if (next) { silence(); if (unlocked.current) setStatus("muted"); }
    else if (unlocked.current) resume();
  }, [status, resume, silence]);

  const setMicrophoneActive = useCallback((active: boolean) => {
    ducked.current = active;
    if (active) { silence(); if (unlocked.current && !mutedRef.current) setStatus("paused"); }
    else resume();
  }, [resume, silence]);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest("button,a");
      if (!target || target.hasAttribute("disabled") || target.hasAttribute("data-no-tap-sound")) return;
      tap();
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [tap]);

  const unavailable = useCallback(() => setStatus("unavailable"), []);
  return { musicRef, tapRef, confettiRef, muted, started, status, toggle, unlock, tap, confetti, setMicrophoneActive, unavailable };
}
