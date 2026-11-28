"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, InstancedMesh, MeshStandardMaterial, Object3D, PointLight, Vector3 } from "three";
import { useRenderQuality } from "./render-quality";

const colors = ["#f1a7d3", "#b6a2ed", "#afe9d7", "#fff0b3"];

function Limb({ position, side, arm = false }: { position: [number, number, number]; side: number; arm?: boolean }) {
  return <group position={position} userData={{ limb: true, side, arm }}>
    <mesh position={[0, -0.25, 0]}><capsuleGeometry args={[arm ? 0.07 : 0.09, 0.38, 4, 12]} /><meshPhysicalMaterial color={arm ? "#f5cdbd" : "#a68cce"} roughness={0.45} /></mesh>
    {!arm && <mesh position={[0, -0.5, 0.07]} scale={[1, 0.6, 1.5]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#fff5fc" /></mesh>}
  </group>;
}

export function DiscoFloor({ dancing, reducedMotion, active }: { dancing: boolean; reducedMotion: boolean; active: boolean }) {
  const quality = useRenderQuality();
  const mirror = useRef<InstancedMesh>(null);
  const mirrorCount = quality.name === "low" ? 16 : quality.name === "balanced" ? 40 : 80;
  useEffect(() => {
    const dummy = new Object3D();
    for (let i = 0; i < mirrorCount; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / mirrorCount), theta = i * 2.4;
      dummy.position.set(0.435 * Math.sin(phi) * Math.cos(theta), 0.435 * Math.cos(phi), 0.435 * Math.sin(phi) * Math.sin(theta));
      dummy.lookAt(new Vector3().copy(dummy.position).multiplyScalar(2));
      dummy.updateMatrix(); mirror.current?.setMatrixAt(i, dummy.matrix);
    }
    if (mirror.current) mirror.current.instanceMatrix.needsUpdate = true;
  }, [mirrorCount]);
  const dancer = useRef<Group>(null), ball = useRef<Group>(null);
  const lights = useRef<(PointLight | null)[]>([]);
  const tiles = useRef<(MeshStandardMaterial | null)[]>([]);
  const time = useRef(0);
  useFrame((_, delta) => {
    const moving = dancing && active && !reducedMotion;
    if (moving) time.current += delta;
    const beat = time.current * 108 / 60 * Math.PI * 2;
    const bounce = moving ? Math.sin(beat) : 0;
    if (dancer.current) {
      dancer.current.position.y = -0.1 + Math.abs(bounce) * 0.12;
      dancer.current.rotation.z = bounce * 0.08;
      dancer.current.children.forEach((limb) => { if (limb.userData.limb) limb.rotation.z = limb.userData.side * (limb.userData.arm ? 0.5 + bounce * 0.65 : bounce * 0.28); });
    }
    if (ball.current && moving) ball.current.rotation.y += delta * 0.45;
    lights.current.forEach((light, i) => { if (light) light.intensity = dancing && active ? 1.8 + (reducedMotion ? 0 : Math.sin(beat * 0.5 + i) * 0.6) : 0.25; });
    tiles.current.forEach((material, i) => { if (material) material.emissiveIntensity = dancing ? 0.2 + (reducedMotion ? 0 : (Math.sin(beat * 0.5 + i * 0.7) + 1) * 0.16) : 0.06; });
  });
  return <group>
    <group position={[0, 1.75, -0.3]} ref={ball}>
      <mesh><sphereGeometry args={[0.43, 24, 16]} /><meshPhysicalMaterial color="#f6edff" metalness={1} roughness={0.09} flatShading /></mesh>
      <instancedMesh key={mirrorCount} ref={mirror} args={[undefined, undefined, mirrorCount]}><planeGeometry args={[0.075, 0.075]} /><meshStandardMaterial color="#f6edff" metalness={0.95} roughness={0.12} side={2} /></instancedMesh>
      <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.008, 0.008, 0.5, 6]} /><meshStandardMaterial color="#ac8fc3" /></mesh>
    </group>
    {colors.slice(0, quality.name === "low" ? 1 : quality.name === "balanced" ? 2 : 3).map((color, i) => <pointLight key={color} ref={(light) => { lights.current[i] = light; }} position={[(i - 1) * 1.5, 1.2, 1.3]} color={color} distance={5} decay={2} />)}
    <group position={[0, -0.1, 0]} ref={dancer}>
      <mesh position={[0, 0.63, 0]}><sphereGeometry args={[0.23, 24, 16]} /><meshPhysicalMaterial color="#f5cdbd" roughness={0.5} /></mesh>
      <mesh position={[0, 0.76, -0.015]} scale={[1.05, 0.6, 1.05]}><sphereGeometry args={[0.23, 20, 12]} /><meshStandardMaterial color="#654268" /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.075, 0.66, 0.207]}><sphereGeometry args={[0.021, 10, 8]} /><meshBasicMaterial color="#53325d" /></mesh>)}
      <mesh position={[0, 0.56, 0.215]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.052, 0.011, 6, 16, Math.PI]} /><meshBasicMaterial color="#9f5680" /></mesh>
      <mesh position={[0, 0.16, 0]}><capsuleGeometry args={[0.18, 0.3, 6, 16]} /><meshPhysicalMaterial color="#f2a5cd" roughness={0.3} clearcoat={0.5} /></mesh>
      <Limb position={[-0.21, 0.35, 0]} side={-1} arm /><Limb position={[0.21, 0.35, 0]} side={1} arm />
      <Limb position={[-0.1, -0.12, 0]} side={-1} /><Limb position={[0.1, -0.12, 0]} side={1} />
    </group>
    {Array.from({ length: 25 }, (_, i) => <mesh key={i} position={[(i % 5 - 2) * 0.55, -0.9, (Math.floor(i / 5) - 2) * 0.55]}><boxGeometry args={[0.52, 0.08, 0.52]} /><meshStandardMaterial ref={(material) => { tiles.current[i] = material; }} color={colors[i % 4]} emissive={colors[i % 4]} metalness={0.3} roughness={0.25} /></mesh>)}
  </group>;
}
