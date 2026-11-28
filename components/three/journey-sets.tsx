"use client";

import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { Shape, Vector2 } from "three";

import { ScoopToy } from "./scoop-toy";
import { DiscoFloor } from "./disco-floor";
import { BirthdayCake } from "./birthday-cake";
import type { InteractiveWorldProps } from "@/lib/interactions";

const colors = ["#ffb6d9", "#c6acfa", "#bcebd8", "#fff0b3"];
const finish = { roughness: 0.23, metalness: 0.18, clearcoat: 1 };

function Heart({ scale = 1, color = "#f3a8cf" }: { scale?: number; color?: string }) {
  const shape = useMemo(() => {
    const s = new Shape();
    s.moveTo(0, -0.6);
    s.bezierCurveTo(-1.6, 0.4, -0.8, 1.4, 0, 0.6);
    s.bezierCurveTo(0.8, 1.4, 1.6, 0.4, 0, -0.6);
    return s;
  }, []);
  return <mesh scale={scale} position={[0, -0.15, 0]}>
    <extrudeGeometry args={[shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 3, steps: 1 }]} />
    <meshPhysicalMaterial color={color} {...finish} iridescence={0.5} />
  </mesh>;
}

function ReasonsSet() {
  return <group>
    <Heart scale={1.1} />
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 1.6, Math.sin(i * Math.PI / 4) * 1.6, -0.2]}>
      <sphereGeometry args={[0.14 + (i % 2) * 0.05, 20, 16]} />
      <meshPhysicalMaterial color={colors[i % 4]} {...finish} />
    </mesh>)}
  </group>;
}

function MatchaSet() {
  const profile = useMemo(() => [new Vector2(0.5, -0.65), new Vector2(0.66, -0.58), new Vector2(0.8, 0.55), new Vector2(0.83, 0.62), new Vector2(0.74, 0.62), new Vector2(0.68, -0.48), new Vector2(0, -0.48)], []);
  return <group rotation={[0.12, 0, -0.08]}>
    <mesh><latheGeometry args={[profile, 48]} /><meshPhysicalMaterial color="#f6e9ff" {...finish} side={2} /></mesh>
    <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.72, 48]} /><meshPhysicalMaterial color="#9abd88" roughness={0.25} clearcoat={1} /></mesh>
    <mesh position={[0.85, 0, 0]}><torusGeometry args={[0.43, 0.11, 12, 40]} /><meshPhysicalMaterial color="#f6e9ff" {...finish} /></mesh>
    <mesh position={[0, -0.73, 0]}><cylinderGeometry args={[1.15, 1.05, 0.1, 48]} /><meshPhysicalMaterial color="#cfb6eb" {...finish} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[(i - 1) * 0.35, 1.05 + i * 0.13, 0]} rotation={[0, 0.3, 0.8]}><torusGeometry args={[0.27, 0.018, 8, 24, Math.PI]} /><meshStandardMaterial color="#fff8ff" transparent opacity={0.65} /></mesh>)}
  </group>;
}

function MemoriesSet() {
  return <group rotation={[0.04, -0.15, 0]}>
    <mesh position={[0, 0.2, -0.5]}><torusGeometry args={[1.55, 0.07, 12, 64, Math.PI]} /><meshPhysicalMaterial color="#c5a9e5" {...finish} /></mesh>
    {[-1, 0, 1].map((i) => <group key={i} position={[i * 1.05, Math.abs(i) * -0.35 + 0.3, Math.abs(i) * -0.15]} rotation={[0, i * -0.16, i * -0.12]}>
      <RoundedBox args={[0.9, 1.18, 0.1]} radius={0.045}><meshPhysicalMaterial color="#fff7fb" {...finish} /></RoundedBox>
      <mesh position={[0, 0.08, 0.06]}><planeGeometry args={[0.72, 0.78]} /><meshStandardMaterial color={colors[i + 1]} /></mesh>
      <group position={[0, 0.06, 0.08]} scale={0.27}><Heart color="#fff3fa" /></group>
    </group>)}
  </group>;
}

function LetterSet() {
  return <group rotation={[0.1, -0.12, -0.08]}>
    <RoundedBox args={[2.5, 1.6, 0.12]} radius={0.08}><meshPhysicalMaterial color="#efd1eb" {...finish} /></RoundedBox>
    <mesh position={[0, 0.25, 0.09]} rotation={[0, 0, Math.PI / 4]} scale={[1, 0.65, 1]}><planeGeometry args={[1.55, 1.55]} /><meshStandardMaterial color="#fff2fa" /></mesh>
    <RoundedBox args={[1.8, 1.4, 0.05]} position={[0, 0.75, -0.08]} radius={0.04}><meshPhysicalMaterial color="#fff9ee" {...finish} /></RoundedBox>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 1.15 - i * 0.22, -0.045]}><boxGeometry args={[1.15 - (i % 2) * 0.25, 0.025, 0.01]} /><meshStandardMaterial color="#d4b7de" /></mesh>)}
    <group position={[0, -0.05, 0.2]} scale={0.35}><Heart color="#d98dbc" /></group>
  </group>;
}

export function JourneySet({ index, dancing, reducedMotion, active, scoops, candles, onCandle, celebration }: InteractiveWorldProps & { index: number; scoopIndex: number; dancing: boolean; lit: boolean; reducedMotion: boolean; active: boolean }) {
  switch (index) {
    case 0: return <ReasonsSet />;
    case 1: return <MatchaSet />;
    case 2: return <MemoriesSet />;
    case 3: return <ScoopToy scoops={scoops} active={active} reducedMotion={reducedMotion} />;
    case 4: return <DiscoFloor dancing={dancing} reducedMotion={reducedMotion} active={active} />;
    case 5: return <BirthdayCake candles={candles} onCandle={onCandle} celebration={celebration} reducedMotion={reducedMotion} active={active} />;
    default: return <LetterSet />;
  }
}
