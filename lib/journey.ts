export const journeyStops = [
  { id: "reasons", position: [0, 0, -10] },
  { id: "matcha", position: [3, 1, -26] },
  { id: "memories", position: [-2, -0.5, -42] },
  { id: "ice-cream", position: [2, 0.5, -58] },
  { id: "dance", position: [-3, 0, -74] },
  { id: "wish", position: [1, 1, -90] },
  { id: "letter", position: [0, 0, -106] },
] as const;

export type JourneyState = { progress: number };

// Hold the camera at each set while its text is being read, then ease onward.
export function progressAtOffset(offset: number, anchors: number[], transitionDistance = Infinity) {
  if (anchors.length < 2 || offset <= anchors[0]) return 0;
  for (let i = 0; i < anchors.length - 1; i++) {
    if (offset <= anchors[i + 1]) {
      const span = Math.max(1, anchors[i + 1] - anchors[i]);
      const travel = Math.max(1, Math.min(span * 0.5, transitionDistance));
      const t = Math.max(0, Math.min(1, (offset - anchors[i + 1] + travel) / travel));
      return i + t * t * (3 - 2 * t);
    }
  }
  return anchors.length - 1;
}
