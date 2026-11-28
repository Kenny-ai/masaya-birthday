"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Text } from "@react-three/drei";
import { CanvasTexture, Color, Group, InstancedMesh, MathUtils, Object3D, Shape, SRGBColorSpace } from "three";
import { siteContent } from "@/content/site";
import { useRenderQuality } from "./render-quality";
import { useHeroInput } from "./hero-input";

const palette = ["#ffb8dc", "#c5adff", "#c4f2e0", "#fff0b3", "#fce8ff"];
const random = (n: number) => { const value = Math.sin(n * 127.1 + 311.7) * 43758.5453; return value - Math.floor(value); };

type Props = { opening: boolean; reducedMotion: boolean; onReady: () => void; entered: boolean };

function PastelBackground() {
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 32; canvas.height = 512;
    const context = canvas.getContext("2d");
    if (!context) return;
    const gradient = context.createLinearGradient(0, 0, 32, 512);
    gradient.addColorStop(0, "#ffe4f2");
    gradient.addColorStop(0.55, "#e8dafa");
    gradient.addColorStop(1, "#d9f4eb");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 32, 512);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    scene.background = texture;
    return () => { scene.background = null; texture.dispose(); };
  }, [scene]);
  return null;
}

function Star({ position, size, color }: { position: [number, number, number]; size: number; color: string }) {
  const quality = useRenderQuality();
  const shape = useMemo(() => {
    const path = new Shape();
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 === 0 ? 1 : 0.46;
      const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
      if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
    }
    path.closePath();
    return path;
  }, []);
  return (
    <mesh position={position} scale={size} rotation={[0.15, -0.25, position[0] * 0.2]}>
      <extrudeGeometry args={[shape, { depth: 0.22, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.09, bevelThickness: 0.09 }]} />
      <meshPhysicalMaterial color={color} metalness={0.28} roughness={0.18} clearcoat={1} iridescence={0.65} transmission={quality.transmission ? 0.12 : 0} thickness={0.3} />
    </mesh>
  );
}

function Balloon({ position, color, scale = 1, label }: { position: [number, number, number]; color: string; scale?: number; label?: string }) {
  const quality = useRenderQuality();
  return (
    <group position={position} scale={scale}>
      <mesh scale={[0.62, 0.8, 0.5]}>
        <sphereGeometry args={[1, quality.segments, Math.round(quality.segments * 0.75)]} />
        <meshPhysicalMaterial color={color} metalness={0.4} roughness={0.16} clearcoat={1} iridescence={0.7} transmission={quality.transmission ? 0.08 : 0} thickness={0.4} />
      </mesh>
      <mesh position={[0, -0.8, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.08, 0.13, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, -1.42, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 1.2, 6]} />
        <meshStandardMaterial color="#b49ac9" />
      </mesh>
      {label && <Text font="/fonts/Fredoka.ttf" fontSize={0.6} position={[0, 0, 0.51]} color="#694778" anchorX="center" anchorY="middle">{label}</Text>}
    </group>
  );
}

function Confetti({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  const quality = useRenderQuality();
  const mesh = useRef<InstancedMesh>(null);
  const started = useRef<number | null>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const pieces = useMemo(() => Array.from({ length: quality.particles }, (_, i) => ({
    x: (random(i + 1) - 0.5) * 10,
    y: 3 + random(i + 201) * 5,
    z: (random(i + 401) - 0.5) * 5,
    spin: random(i + 601) * 8,
  })), [quality.particles]);
  useEffect(() => {
    if (!mesh.current) return;
    pieces.forEach((_, i) => mesh.current!.setColorAt(i, new Color(palette[i % palette.length])));
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [pieces]);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    mesh.current.visible = active && !reducedMotion;
    if (!active || reducedMotion) return;
    const now = performance.now() / 1000;
    if (started.current === null) started.current = now;
    const t = now - started.current;
    pieces.forEach((p, i) => {
      dummy.position.set(p.x * t * 0.65, -1 + p.y * t - 3 * t * t, p.z * t);
      dummy.rotation.set(t * p.spin, t * (p.spin + 1), t * 3);
      dummy.scale.set(0.035 + random(i + 801) * 0.035, 0.09, 0.015);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, pieces.length]} frustumCulled={false} visible={false}>
    <boxGeometry />
    <meshStandardMaterial metalness={0.4} roughness={0.25} />
  </instancedMesh>;
}

function BalloonBurst({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  const group = useRef<Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.visible = active && !reducedMotion;
    if (!active || reducedMotion) return;
    const now = performance.now() / 1000;
    if (started.current === null) started.current = now;
    const t = now - started.current;
    group.current.children.forEach((balloon, i) => {
      const direction = (i - 2) * 0.9;
      balloon.position.set(direction * t, -3.5 + t * (3.3 + random(i + 900) * 2), -1 - random(i + 950));
      balloon.rotation.z = -direction * 0.15;
    });
  });
  return <group ref={group} visible={false}>
    {palette.map((color, i) => <group key={color}><Balloon color={color} position={[0, 0, 0]} scale={0.35 + i * 0.035} /></group>)}
  </group>;
}

function Name({ input, reducedMotion, onReady, fontSize }: { input: RefObject<{ x: number; y: number }>; reducedMotion: boolean; onReady: () => void; fontSize: number }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }, delta) => {
    if (!group.current || reducedMotion) return;
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, input.current.x * 0.16, 3, delta);
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, input.current.y * 0.09, 3, delta);
    group.current.position.y = 0.08 + Math.sin(clock.elapsedTime * 0.75) * 0.09;
  });
  return <group ref={group} position={[0, 0.08, 0.6]}>
    <Text font="/fonts/Pacifico-Regular.ttf" fontSize={fontSize} anchorX="center" anchorY="middle" letterSpacing={0.01} onSync={onReady}>
      {siteContent.name}
      <meshPhysicalMaterial color="#b571bf" roughness={0.2} metalness={0.28} clearcoat={1} iridescence={0.5} />
    </Text>
  </group>;
}

export function HeroScene({ opening, reducedMotion, onReady, entered }: Props) {
  const quality = useRenderQuality();
  const world = useRef<Group>(null);
  const started = useRef<number | null>(null);
  const input = useHeroInput(reducedMotion);
  const { viewport } = useThree();
  const width = Math.min(viewport.width, 13);
  const nameSize = Math.min(width / 4.4, 1.55);
  const ornaments = useMemo(() => Array.from({ length: 15 }, (_, i) => ({
    x: (random(i + 40) - 0.5) * 0.95,
    y: (random(i + 90) - 0.5) * 5.3,
    z: -1.5 + random(i + 120) * 2.4,
    size: 0.12 + random(i + 160) * 0.37,
  })), []);

  useFrame(({ clock, camera }, delta) => {
    if (entered) return;
    const now = performance.now() / 1000;
    if (opening && started.current === null) started.current = now;
    const elapsed = started.current === null ? 0 : now - started.current;
    const progress = opening && !reducedMotion ? MathUtils.smoothstep(elapsed, 0.65, 2.6) : 0;
    camera.position.z = MathUtils.lerp(8, 3.7, progress);
    camera.position.y = MathUtils.lerp(0, -0.7, progress);
    if (world.current) {
      world.current.rotation.y = reducedMotion ? 0 : MathUtils.damp(world.current.rotation.y, input.current.x * 0.045, 2, delta);
      world.current.children.forEach((child, i) => {
        // Individual ornament groups have a stable resting position stored in userData.
        if (!child.userData.floating) return;
        const base = child.userData.baseY as number;
        child.position.y = base + (reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.5 + i) * 0.14) + (opening && !reducedMotion ? elapsed * elapsed * (0.8 + i * 0.07) : 0);
      });
    }
  });

  return <>
    <PastelBackground />
    <ambientLight intensity={0.7} />
    <directionalLight position={[3, 5, 5]} intensity={2.5} color="#fff1fa" />
    <Environment resolution={quality.environment} frames={1}>
      <Lightformer form="rect" intensity={4} position={[0, 4, 3]} scale={[8, 3, 1]} target={[0, 0, 0]} />
      <Lightformer form="circle" intensity={3} color="#ffd0e9" position={[-4, 0, 2]} scale={4} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={3} color="#c4f2e0" position={[4, 1, -2]} scale={[3, 6, 1]} target={[0, 0, 0]} />
    </Environment>
    <group ref={world} visible={!entered}>
      {ornaments.slice(0, quality.name === "low" ? 8 : quality.name === "balanced" ? 11 : 15).map((item, i) => <group key={i} position={[item.x * width, item.y, item.z]} userData={{ floating: true, baseY: item.y }}>
        {i % 3 === 0 ? <Star position={[0, 0, 0]} size={item.size * 0.8} color={palette[i % palette.length]} /> : <mesh scale={item.size}>
          <sphereGeometry args={[1, quality.segments, Math.round(quality.segments * 0.75)]} />
          <meshPhysicalMaterial color={palette[i % palette.length]} transmission={quality.transmission} thickness={0.45} roughness={0.08} ior={1.35} iridescence={1} iridescenceIOR={1.3} clearcoat={1} envMapIntensity={1.5} />
        </mesh>}
      </group>)}
      <group position={[width * 0.32, 1.4, -0.3]} userData={{ floating: true, baseY: 1.4 }}>
        <Suspense fallback={null}><Balloon position={[0, 0, 0]} color="#d2b3fa" scale={Math.min(width / 6, 0.9)} label={siteContent.hero.balloonNumber} /></Suspense>
      </group>
      <group position={[-width * 0.34, -1.45, -0.7]} userData={{ floating: true, baseY: -1.45 }}>
        <Balloon position={[0, 0, 0]} color="#ffb9d9" scale={0.55} />
      </group>
      <Suspense fallback={null}><Name input={input} reducedMotion={reducedMotion} onReady={onReady} fontSize={nameSize} /></Suspense>
    </group>
    <Confetti active={opening && !entered} reducedMotion={reducedMotion} />
    <BalloonBurst active={opening && !entered} reducedMotion={reducedMotion} />
  </>;
}
