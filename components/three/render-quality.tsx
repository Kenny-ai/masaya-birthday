"use client";

import { createContext, useContext } from "react";
import { qualitySettings, type QualityTier } from "@/lib/render-quality";

export const RenderQualityContext = createContext<QualityTier>(1);
export function useRenderQuality() {
  return qualitySettings[useContext(RenderQualityContext)];
}
