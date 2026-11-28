"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, InstancedMesh, Object3D } from "three";

import { useRenderQuality } from "./render-quality";

export function WishCelebration({ trigger, reducedMotion }: { trigger: number; reducedMotion: boolean }) {
  const quality = useRenderQuality();
  const mesh = useRef<InstancedMesh>(null), started = useRef<number | null>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const particles = useMemo(() => Array.from({ length: quality.particles + 40 }, (_, i) => {
    const angle = i * 2.39996, y = 1 - (i % 55) / 27.5;
    return { x: Math.cos(angle) * Math.sqrt(1 - y * y), y, z: Math.sin(angle) * Math.sqrt(1 - y * y), firework: i < 160, group: i % 3 };
  }), [quality.particles]);
  useEffect(() => {
    started.current = null;
    const colors = ["#ffb4db", "#bba6ff", "#c4f2e0", "#ffe3a6"];
    particles.forEach((_, i) => mesh.current?.setColorAt(i, new Color(colors[i % colors.length])));
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [trigger, particles]);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    if (!trigger || reducedMotion) { mesh.current.visible = false; return; }
    const now = performance.now() / 1000;
    if (started.current === null) started.current = now;
    const t = now - started.current;
    mesh.current.visible = t < 4.5;
    if (t >= 4.5) return;
    particles.forEach((p, i) => {
      const age = Math.max(0, t - p.group * 0.3);
      const spread = p.firework ? 1.7 * (1 - Math.exp(-age * 2)) : age * 1.1;
      dummy.position.set((p.group - 1) * 1.1 + p.x * spread, 1.4 + p.y * spread - age * age * (p.firework ? 0.1 : 0.65), p.z * spread);
      dummy.rotation.set(age * 2, age * 3, age * (i % 7));
      const size = Math.max(0, 1 - age / 4);
      dummy.scale.set(p.firework ? 0.025 * size : 0.045, p.firework ? 0.025 * size : 0.1, 0.018);
      dummy.updateMatrix(); mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, particles.length]} visible={false} frustumCulled={false}><boxGeometry /><meshBasicMaterial toneMapped={false} /></instancedMesh>;
}
