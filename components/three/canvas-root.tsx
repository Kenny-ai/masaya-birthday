"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { adjustQuality, cappedDpr, deviceQuality, qualitySettings, type QualityController, type QualityTier } from "@/lib/render-quality";
import { RenderQualityContext } from "./render-quality";
import type { BirthdayCanvasProps } from "./birthday-canvas";
import { HeroScene } from "./hero-scene";
import { AssetLoadingScreen } from "./asset-loading-screen";

const JourneyScene = lazy(() => import("./journey-scene").then((module) => ({ default: module.JourneyScene })));
const SceneEffects = lazy(() => import("./scene-effects").then((module) => ({ default: module.SceneEffects })));

function InteractionBudget({ entered, journey, selectedMedia }: Pick<BirthdayCanvasProps, "entered" | "journey" | "selectedMedia">) {
  useFrame((state) => {
    const progress = journey.current.progress;
    const enabled = entered && !selectedMedia && (Math.abs(progress - 2) < 0.65 || Math.abs(progress - 5) < 0.65);
    if (state.events.enabled !== enabled) state.setEvents({ enabled });
  });
  return null;
}

function PageVisibility() {
  const setFrameloop = useThree((state) => state.setFrameloop);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const update = () => { setFrameloop(document.hidden ? "never" : "always"); if (!document.hidden) invalidate(); };
    document.addEventListener("visibilitychange", update); update();
    return () => document.removeEventListener("visibilitychange", update);
  }, [setFrameloop, invalidate]);
  return null;
}

export default function CanvasRoot(props: BirthdayCanvasProps) {
  const [device] = useState(() => {
    const info = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    return deviceQuality({ width: window.innerWidth, cores: info.hardwareConcurrency, memory: info.deviceMemory, saveData: info.connection?.saveData });
  });
  const [tier, setTier] = useState<QualityTier>(device.initial);
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const control = useRef<QualityController>({ tier: device.initial, direction: 0, reversals: 0, locked: false });
  const changeQuality = useCallback((direction: -1 | 1) => {
    control.current = adjustQuality(control.current, direction, device.ceiling);
    setTier(control.current.tier);
  }, [device.ceiling]);
  const settings = qualitySettings[tier];
  const [dpr, setDpr] = useState(() => cappedDpr(window.devicePixelRatio, tier));
  useEffect(() => {
    const update = () => setDpr(cappedDpr(window.devicePixelRatio, tier));
    window.addEventListener("resize", update); update();
    return () => window.removeEventListener("resize", update);
  }, [tier]);
  return (
    <div className="world-renderer" data-render-quality={settings.name} data-render-dpr={dpr}><Canvas
      aria-hidden="true"
      eventSource={document.body}
      eventPrefix="client"
      camera={{ position: [0, 0, 8], fov: 45, near: 0.1, far: 50 }}
      dpr={dpr}
      frameloop={visible ? "always" : "never"}
      gl={{ alpha: true, antialias: false, powerPreference: "default", stencil: false }}
      fallback={<div data-webgl-fallback="true" />}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.dataset.rendererReady = "true";
      }}
    >
      {/* Count real quality reversals, rather than repeated samples at a cap. */}
      <PerformanceMonitor ms={500} iterations={6} bounds={() => [32, 55]}
        onDecline={() => changeQuality(-1)}
        onIncline={() => changeQuality(1)} />
      <PageVisibility />
      <InteractionBudget entered={props.entered} journey={props.journey} selectedMedia={props.selectedMedia} />
      <RenderQualityContext.Provider value={tier}>
      <HeroScene {...props} />
      <Suspense fallback={null}>{props.entered && <JourneyScene journey={props.journey} reducedMotion={props.reducedMotion} scoopIndex={props.scoopIndex} dancing={props.dancing} lit={props.lit} scoops={props.scoops} candles={props.candles} onCandle={props.onCandle} celebration={props.celebration} media={props.media} selectedMedia={props.selectedMedia} playingMedia={props.playingMedia} focusedMedia={props.focusedMedia} onOpenMedia={props.onOpenMedia} onPlayMedia={props.onPlayMedia} />}</Suspense>
      {settings.bloom && <Suspense fallback={null}><SceneEffects journey={props.entered} depthOfField={settings.depthOfField && !props.reducedMotion} /></Suspense>}
      </RenderQualityContext.Provider>
    </Canvas><AssetLoadingScreen /></div>
  );
}
