"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Image, Text, VideoTexture } from "@react-three/drei";
import { CatmullRomCurve3, DefaultLoadingManager, Group, MathUtils, Vector3, type VideoTexture as VideoTextureType } from "three";
import { siteContent as content, type MemoryMedia } from "@/content/site";
import { memoryDate } from "@/lib/media";
import { textureSource } from "@/lib/image-source";
import { useRenderQuality } from "./render-quality";

function Placeholder({ failed = false }: { failed?: boolean }) {
  return <mesh position={[0, 0.12, 0.08]}><planeGeometry args={[0.95, 0.82]} /><meshStandardMaterial color={failed ? "#e5c9e1" : "#d4c5ef"} /></mesh>;
}

class MediaBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <Placeholder failed /> : this.props.children; }
}

function VideoSurface({ texture, playing, onBlocked }: { texture: VideoTextureType; playing: boolean; onBlocked: () => void }) {
  useEffect(() => {
    const video = texture.image as HTMLVideoElement;
    video.muted = true; video.loop = true; video.playsInline = true;
    let cancelled = false;
    if (playing) void video.play().catch(() => { if (!cancelled) onBlocked(); });
    else video.pause();
    return () => { cancelled = true; video.pause(); };
  }, [texture, playing, onBlocked]);
  // The browser decodes frames only after a tap; a paused video never autoplays.
  const video = texture.image as HTMLVideoElement;
  const ratio = (video.videoWidth || 16) / (video.videoHeight || 9);
  const width = Math.min(0.95, 0.82 * ratio);
  return <mesh position={[0, 0.12, 0.08]}><planeGeometry args={[width, width / ratio]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}

function MemoryVideo({ item, playing }: { item: MemoryMedia; playing: boolean }) {
  const quality = useRenderQuality();
  const [requested, setRequested] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const textureRef = useRef<VideoTextureType>(null);
  const load = useRef<{ key: string; ended: boolean } | null>(null);
  const blockedCallback = useMemo(() => () => setBlocked(true), []);
  useEffect(() => {
    if (playing) { setRequested(true); setBlocked(false); }
  }, [playing]);
  useEffect(() => {
    if (!requested) return;
    const task = { key: `memory-video:${item.id}`, ended: false };
    load.current = task;
    DefaultLoadingManager.itemStart(task.key);
    const finish = () => { if (!task.ended) { task.ended = true; DefaultLoadingManager.itemEnd(task.key); } };
    const timeout = setTimeout(() => { if (!task.ended) { setFailed(true); finish(); } }, 15000);
    return () => {
      clearTimeout(timeout); finish();
      const video = textureRef.current?.image as HTMLVideoElement | undefined;
      video?.pause();
    };
  }, [requested, item.id]);
  function finishLoad(error = false) {
    const task = load.current;
    if (task && !task.ended) {
      task.ended = true;
      if (error) DefaultLoadingManager.itemError(task.key);
      DefaultLoadingManager.itemEnd(task.key);
    }
    if (error) setFailed(true);
  }
  // No video element or video request exists until the first explicit tap.
  return <>
    {!requested && (item.poster ? <Image url={textureSource(item.poster, quality.name === "low" ? 512 : 768)} position={[0, 0.12, 0.08]} scale={[0.95, 0.82]} toneMapped={false} /> : <Placeholder />)}
    {requested && !failed && <Suspense fallback={<Placeholder />}>
      <VideoTexture ref={textureRef} src={item.src} start={false} muted loop playsInline preload="metadata" onloadedmetadata={() => finishLoad()} onerror={() => finishLoad(true)}>
        {(texture) => <VideoSurface texture={texture} playing={playing} onBlocked={blockedCallback} />}
      </VideoTexture>
    </Suspense>}
    {failed && <Placeholder failed />}
    {(!playing || failed || blocked) && <Text font="/fonts/Fredoka.ttf" position={[0, 0.12, 0.1]} fontSize={0.22} color="#fff8ff">{failed ? "♡" : "▶"}</Text>}
  </>;
}

function onArtwork(event: ThreeEvent<PointerEvent | MouseEvent>) {
  const target = event.nativeEvent.target;
  return !(target instanceof Element && target.closest("button,a,input,dialog,.journey-panel,.journey-nav"));
}

function Polaroid({ item, position, rotation, active, playing, onOpen, onPlay, reducedMotion }: {
  item: MemoryMedia; position: Vector3; rotation: number; active: boolean; playing: boolean; reducedMotion: boolean;
  onOpen: (id: string) => void; onPlay: (id: string) => void;
}) {
  const quality = useRenderQuality();
  const group = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const lift = hovered && active && !reducedMotion ? 0.15 : 0;
    group.current.position.y = position.y + lift + (reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.7 + position.x) * 0.045);
    group.current.scale.setScalar(reducedMotion ? 1 : MathUtils.damp(group.current.scale.x, hovered && active ? 1.09 : 1, 8, delta));
  });
  useEffect(() => { if (!active) setHovered(false); }, [active]);
  return <group ref={group} position={position} rotation={[0.03, -position.x * 0.12, rotation]}
    onPointerOver={(event) => { if (active && onArtwork(event)) { event.stopPropagation(); setHovered(true); } }}
    onPointerOut={() => setHovered(false)}
    onClick={(event) => { if (!active || !onArtwork(event)) return; event.stopPropagation(); if (item.type === "video") onPlay(item.id); else onOpen(item.id); }}>
    <mesh><boxGeometry args={[1.13, 1.4, 0.07]} /><meshPhysicalMaterial color={hovered ? "#fffaff" : "#fff4fa"} roughness={0.35} clearcoat={0.5} /></mesh>
    <MediaBoundary><Suspense fallback={<Placeholder />}>
      {item.type === "photo" ? <Image url={textureSource(item.src, quality.name === "low" ? 512 : quality.name === "balanced" ? 768 : 1024)} position={[0, 0.12, 0.08]} scale={[0.95, 0.82]} toneMapped={false} /> : <MemoryVideo item={item} playing={playing && active} />}
    </Suspense></MediaBoundary>
    <Suspense fallback={null}>
      <Text font="/fonts/Fredoka.ttf" position={[0, -0.43, 0.08]} fontSize={0.075} maxWidth={0.98} textAlign="center" color="#725180" anchorY="middle">{item.caption.length > 42 ? `${item.caption.slice(0, 39)}…` : item.caption}</Text>
      <Text font="/fonts/Fredoka.ttf" position={[0, -0.59, 0.08]} fontSize={0.055} color="#947ba1">{memoryDate(item.date)}</Text>
    </Suspense>
  </group>;
}

export function MemoryGallery({ items, active, focusId, playing, onOpen, onPlay, reducedMotion }: {
  items: MemoryMedia[]; active: boolean; focusId: string | null; playing: string | null; onOpen: (id: string) => void; onPlay: (id: string) => void; reducedMotion: boolean;
}) {
  const curve = useMemo(() => new CatmullRomCurve3([new Vector3(-1.8, -0.3, -0.5), new Vector3(-0.95, 0.45, 0), new Vector3(0, 0.65, 0.4), new Vector3(0.95, 0.25, 0), new Vector3(1.8, -0.4, -0.65)]), []);
  const focus = Math.max(0, items.findIndex((item) => item.id === focusId));
  const start = Math.max(0, Math.min(focus - 2, items.length - 5));
  const visible = items.slice(start, start + 5);
  return <group>
    {visible.map((item, i) => <Polaroid key={item.id} item={item} position={curve.getPoint((i + 1) / (visible.length + 1))} rotation={(i % 2 ? 1 : -1) * 0.08} active={active} playing={playing === item.id} onOpen={onOpen} onPlay={onPlay} reducedMotion={reducedMotion} />)}
  </group>;
}
