"use client";

import { useCallback, useEffect, useRef } from "react";

type Particle = { x: number; y: number; vx: number; vy: number; s: number; c: string; r: number; life: number };
const colors = ["#ff9ccf", "#b896ff", "#fff0b3", "#c4f2e0", "#ffc4e1", "#d4f0ff"];

export function useConfetti(reducedMotion = false) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const frame = useRef<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!reducedMotion) return;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    particles.current = [];
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      timers.current.forEach(clearTimeout);
      timers.current = [];
      particles.current = [];
    };
  }, []);

  const burst = useCallback((x: number, y: number, count: number) => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 3 + Math.random() * 7;
      particles.current.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - 4, s: 5 + Math.random() * 7, c: colors[i % colors.length], r: Math.random() * 6, life: 100 + Math.random() * 50 });
    }
    if (frame.current !== null) return;
    function tick() {
      if (!canvas || !context) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      particles.current = particles.current.filter((p) => p.life > 0 && p.y < canvas.height + 20);
      particles.current.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.vx *= 0.99; p.r += 0.2; p.life--;
        context.save(); context.translate(p.x, p.y); context.rotate(p.r);
        context.fillStyle = p.c; context.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.6); context.restore();
      });
      if (particles.current.length) frame.current = requestAnimationFrame(tick);
      else { frame.current = null; context.clearRect(0, 0, canvas.width, canvas.height); }
    }
    frame.current = requestAnimationFrame(tick);
  }, [reducedMotion]);

  const rain = useCallback(() => {
    if (reducedMotion) return;
    for (let i = 0; i < 90; i++) {
      const timer = setTimeout(() => {
        timers.current = timers.current.filter((pending) => pending !== timer);
        burst(Math.random() * window.innerWidth, -10, 3);
      }, i * 25);
      timers.current.push(timer);
    }
  }, [burst, reducedMotion]);

  return { canvasRef, burst, rain };
}
