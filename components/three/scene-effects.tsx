"use client";

import { Bloom, DepthOfField, EffectComposer } from "@react-three/postprocessing";

export function SceneEffects({ journey = false, depthOfField = true }: { journey?: boolean; depthOfField?: boolean }) {
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.25} luminanceThreshold={1.1} mipmapBlur />
      {depthOfField ? <DepthOfField worldFocusDistance={journey ? 9 : 7.4} worldFocusRange={4} bokehScale={0.8} resolutionScale={0.5} /> : <></>}
    </EffectComposer>
  );
}
