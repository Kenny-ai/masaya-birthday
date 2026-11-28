export const CANDLE_COUNT = 24;
export const MAX_SCOOPS = 5;
export type ScoopDrop = { id: number; flavor: number };
export type InteractiveWorldProps = {
  scoops: ScoopDrop[];
  candles: boolean[];
  onCandle: (index?: number) => void;
  celebration: number;
};

export function extinguishCandles(candles: boolean[], index?: number) {
  return candles.map((lit, i) => index === undefined || i === index ? false : lit);
}

export function audioLevel(samples: Float32Array) {
  if (!samples.length) return 0;
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return Math.sqrt(sum / samples.length);
}
