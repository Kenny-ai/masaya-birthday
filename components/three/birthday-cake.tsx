"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { WishCelebration } from "./wish-celebration";

const colors = ["#ffb6d9", "#c6acfa", "#bcebd8", "#fff0b3"];

export function BirthdayCake({ candles, onCandle, celebration, reducedMotion, active }: { candles: boolean[]; onCandle: (index?: number) => void; celebration: number; reducedMotion: boolean; active: boolean }) {
  function tap(event: ThreeEvent<MouseEvent>, index: number) {
    if (!active) return;
    if (event.nativeEvent.target instanceof Element && event.nativeEvent.target.closest("button,a,dialog,.journey-panel,.journey-nav")) return;
    event.stopPropagation(); onCandle(index);
  }
  return <group>
    <mesh position={[0, -0.9, 0]}><cylinderGeometry args={[1.35, 1.35, 0.12, 48]} /><meshPhysicalMaterial color="#c9b5ef" roughness={0.23} clearcoat={1} /></mesh>
    <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[1.08, 1.08, 0.7, 48]} /><meshPhysicalMaterial color="#f5b5d5" roughness={0.23} clearcoat={1} /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.8, 0.8, 0.45, 48]} /><meshPhysicalMaterial color="#fff2e6" roughness={0.23} clearcoat={1} /></mesh>
    {candles.map((lit, i) => {
      const angle = i * Math.PI / 12, radius = i % 2 ? 0.63 : 0.42;
      return <group key={i} position={[Math.cos(angle) * radius, 0.45, Math.sin(angle) * radius]} onClick={(event) => tap(event, i)}>
        <mesh><cylinderGeometry args={[0.028, 0.028, 0.35, 8]} /><meshStandardMaterial color={colors[i % 4]} /></mesh>
        <mesh position={[0, 0.14, 0]}><sphereGeometry args={[0.1, 8, 6]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
        {lit && <mesh position={[0, 0.25, 0]} scale={[0.035, 0.08, 0.035]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#ffdc8f" emissive="#ffba5e" emissiveIntensity={2} toneMapped={false} /></mesh>}
      </group>;
    })}
    <WishCelebration trigger={celebration} reducedMotion={reducedMotion} />
  </group>;
}
