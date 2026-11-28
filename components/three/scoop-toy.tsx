"use client";

import { Suspense } from "react";
import { Physics, RigidBody, BallCollider, CuboidCollider } from "@react-three/rapier";
import { RoundedBox } from "@react-three/drei";
import type { ScoopDrop } from "@/lib/interactions";

const colors = ["#c5dfac", "#f1aacb", "#fff1c5", "#c5a5e4", "#ffc782", "#aa816e", "#efaadd", "#f3dbc2", "#baa8df", "#bae4cd", "#f5e2a6", "#fff5e9"];

export function ScoopToy({ scoops, active, reducedMotion }: { scoops: ScoopDrop[]; active: boolean; reducedMotion: boolean }) {
  return <group>
    <RoundedBox args={[1.6, 2.4, 0.8]} position={[-1.1, 0, -0.6]} radius={0.16}><meshPhysicalMaterial color="#c5b0ed" roughness={0.25} clearcoat={1} /></RoundedBox>
    <RoundedBox args={[1.25, 0.6, 0.1]} position={[-1.1, 0.7, -0.14]} radius={0.06}><meshStandardMaterial color="#f9dcf0" /></RoundedBox>
    <mesh position={[0.1, 1.7, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 0.8, 20]} /><meshPhysicalMaterial color="#e5daf2" metalness={0.6} roughness={0.2} /></mesh>
    <mesh position={[-0.35, 1.4, 0.3]}><cylinderGeometry args={[0.12, 0.12, 0.6, 20]} /><meshPhysicalMaterial color="#e5daf2" metalness={0.6} roughness={0.2} /></mesh>
    <mesh position={[0.55, -0.97, 0.3]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.4, 1.1, 32]} /><meshPhysicalMaterial color="#e8b98d" roughness={0.65} /></mesh>
    <mesh position={[0.55, -0.44, 0.3]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.035, 8, 32]} /><meshStandardMaterial color="#d7a87e" /></mesh>
    <Suspense fallback={null}>
      <Physics gravity={[0, -6.5, 0]} timeStep={1 / 60} paused={!active || reducedMotion} interpolate>
        <RigidBody type="fixed" colliders={false} position={[0.55, -0.48, 0.3]}><CuboidCollider args={[0.38, 0.04, 0.38]} /></RigidBody>
        {scoops.map((scoop, index) => <RigidBody key={scoop.id} name={`scoop-${scoop.id}`} colliders={false} position={[0.55, reducedMotion ? -0.13 + index * 0.59 : 2.1 + index * 0.65, 0.3]} enabledTranslations={[false, true, false]} enabledRotations={[false, false, false]} restitution={0.15} friction={0.85} linearDamping={0.35} ccd>
          <BallCollider args={[0.3]} />
          <mesh><sphereGeometry args={[0.31, 28, 20]} /><meshPhysicalMaterial color={colors[scoop.flavor % colors.length]} roughness={0.45} clearcoat={0.35} /></mesh>
          {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.sin(i * 2.4) * 0.26, Math.cos(i * 2.4) * 0.2, 0.14 + Math.sin(i) * 0.05]} rotation={[0, 0, i]}><boxGeometry args={[0.015, 0.06, 0.015]} /><meshStandardMaterial color={colors[(scoop.flavor + i + 2) % colors.length]} /></mesh>)}
        </RigidBody>)}
      </Physics>
    </Suspense>
  </group>;
}
