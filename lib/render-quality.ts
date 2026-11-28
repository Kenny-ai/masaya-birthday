export type QualityTier = 0 | 1 | 2;
export type DeviceHints = { width: number; cores?: number; memory?: number; saveData?: boolean };

export function deviceQuality(hints: DeviceHints): { initial: QualityTier; ceiling: QualityTier } {
  if (hints.saveData || (hints.cores !== undefined && hints.cores <= 2) || (hints.memory !== undefined && hints.memory <= 2)) return { initial: 0, ceiling: 0 };
  const modest = (hints.cores !== undefined && hints.cores <= 4) || (hints.memory !== undefined && hints.memory <= 4);
  return { initial: hints.width < 800 || modest ? 1 : 2, ceiling: modest ? 1 : 2 };
}

export const qualitySettings = [
  { name: "low", dpr: 1, segments: 16, environment: 64, particles: 45, sparkles: 8, transmission: 0, bloom: false, depthOfField: false },
  { name: "balanced", dpr: 1.5, segments: 24, environment: 128, particles: 90, sparkles: 14, transmission: 0.25, bloom: true, depthOfField: false },
  { name: "high", dpr: 2, segments: 32, environment: 128, particles: 150, sparkles: 24, transmission: 0.82, bloom: true, depthOfField: true },
] as const;

export function cappedDpr(devicePixelRatio: number, tier: QualityTier) {
  return Math.max(0.75, Math.min(2, devicePixelRatio || 1, qualitySettings[tier].dpr));
}

export type QualityController = { tier: QualityTier; direction: -1 | 0 | 1; reversals: number; locked: boolean };
export function adjustQuality(state: QualityController, direction: -1 | 1, ceiling: QualityTier): QualityController {
  if (state.locked) return state;
  const tier = Math.max(0, Math.min(ceiling, state.tier + direction)) as QualityTier;
  if (tier === state.tier) return state;
  const reversals = state.reversals + (state.direction !== 0 && state.direction !== direction ? 1 : 0);
  return reversals >= 3 ? { tier: 0, direction, reversals, locked: true } : { tier, direction, reversals, locked: false };
}
