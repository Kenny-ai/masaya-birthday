"use client";

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { CatmullRomCurve3, Group, MathUtils, Vector3 } from "three";
import { journeyStops, type JourneyState } from "@/lib/journey";
import { useRenderQuality } from "./render-quality";
import { JourneySet } from "./journey-sets";
import { MemoryGallery } from "./memory-gallery";
import type { InteractiveWorldProps } from "@/lib/interactions";
import type { MemoryMedia } from "@/content/site";

export type JourneySceneProps = InteractiveWorldProps & { journey: RefObject<JourneyState>; reducedMotion: boolean; scoopIndex: number; dancing: boolean; lit: boolean;
  media: MemoryMedia[]; selectedMedia: string | null; playingMedia: string | null; focusedMedia: string | null; onOpenMedia: (id: string) => void; onPlayMedia: (id: string) => void;
};

export function JourneyScene({ journey, reducedMotion, media, selectedMedia, playingMedia, focusedMedia, onOpenMedia, onPlayMedia, ...interactions }: JourneySceneProps) {
  const quality = useRenderQuality();
  const [visited, setVisited] = useState([0, 1]);
  const [activeStop, setActiveStop] = useState(0);
  const [galleryVisited, setGalleryVisited] = useState(false);
  const [galleryActive, setGalleryActive] = useState(false);
  const groups = useRef<(Group | null)[]>([]);
  const look = useRef(new Vector3(0, 0, -10));
  const compact = useThree((state) => state.size.width < 800);
  const path = useMemo(() => new CatmullRomCurve3(journeyStops.map(({ position: [x, y, z] }) => new Vector3(x, y, z + (compact ? 10 : 8))), false, "catmullrom", 0.35), [compact]);
  const point = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  useFrame(({ camera, clock }, delta) => {
    const progress = MathUtils.clamp(journey.current.progress, 0, journeyStops.length - 1);
    const nearest = Math.round(progress);
    if (activeStop !== nearest) {
      setActiveStop(nearest);
      setVisited((current) => [...new Set([...current, nearest, Math.min(6, nearest + 1)])]);
    }
    const nearGallery = Math.abs(progress - 2) < 0.65;
    if (nearGallery !== galleryActive) setGalleryActive(nearGallery);
    if (nearGallery && !galleryVisited) setGalleryVisited(true);
    const normalized = progress / (journeyStops.length - 1);
    // getPoint passes exactly through each stop, including after a resize.
    path.getPoint(normalized, point);
    target.copy(point); target.z -= compact ? 10 : 8;
    if (reducedMotion) {
      const stop = journeyStops[Math.round(progress)].position;
      camera.position.set(stop[0], stop[1], stop[2] + (compact ? 10 : 8));
      look.current.set(stop[0], stop[1], stop[2]);
    } else {
      const damping = 1 - Math.exp(-delta * 5);
      camera.position.lerp(point, damping);
      look.current.lerp(target, damping);
    }
    camera.lookAt(look.current);
    groups.current.forEach((group, index) => {
      if (!group) return;
      group.visible = Math.abs(index - progress) < (compact ? 0.85 : 1.3);
      if (reducedMotion) group.rotation.y = 0;
      else if (index !== 3) group.rotation.y = Math.sin(clock.elapsedTime * 0.3 + index) * 0.07;
    });
  });
  return <>
    <fog attach="fog" args={["#e8dafa", 15, 34]} />
    {journeyStops.map(({ id, position: [x, y, z] }, index) => <group key={id} position={[x, y, z]} ref={(group) => { groups.current[index] = group; }}>
      <group position={[compact ? 0 : -1.8, compact ? 1.8 : 0.25, 0]} scale={compact ? 0.85 : 1}>
        {index === 2 && media.length > 0
          ? galleryVisited && <MemoryGallery items={media} active={galleryActive && !selectedMedia} focusId={focusedMedia} playing={playingMedia} onOpen={onOpenMedia} onPlay={onPlayMedia} reducedMotion={reducedMotion} />
          : visited.includes(index) && <JourneySet key={index === 3 ? String(compact) : index} active={activeStop === index} index={index} reducedMotion={reducedMotion} {...interactions} />}
        <mesh position={[0, -1.6, -0.4]}>
          <cylinderGeometry args={[2, 1.8, 0.16, 48]} />
          <meshPhysicalMaterial color={index % 2 ? "#d9c5f2" : "#f2cbe3"} roughness={0.25} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.2, -1.2]}>
          <torusGeometry args={[2.15, 0.025, 8, 64]} />
          <meshStandardMaterial color="#fff3fc" emissive="#e1b5d8" emissiveIntensity={0.4} />
        </mesh>
      </group>
      <Sparkles count={quality.sparkles} scale={[10, 7, 12]} size={2} speed={reducedMotion ? 0 : 0.15} color="#fff4fa" />
    </group>)}
  </>;
}
