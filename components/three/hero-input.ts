"use client";

import { useEffect, useRef } from "react";

export function useHeroInput(reducedMotion: boolean) {
  const input = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (reducedMotion) return;
    const pointer = (event: PointerEvent) => {
      input.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      input.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const orientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      input.current.x = Math.max(-1, Math.min(1, event.gamma / 30));
      input.current.y = Math.max(-1, Math.min(1, (event.beta - 45) / 35));
    };
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("deviceorientation", orientation);
    return () => {
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("deviceorientation", orientation);
    };
  }, [reducedMotion]);
  return input;
}
