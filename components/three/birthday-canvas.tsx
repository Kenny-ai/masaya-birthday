"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, type RefObject } from "react";
import type { JourneyState } from "@/lib/journey";
import type { InteractiveWorldProps } from "@/lib/interactions";
import type { MemoryMedia } from "@/content/site";

// Keep WebGL and every Three.js import behind this browser-only boundary.
const CanvasRoot = dynamic(() => import("./canvas-root"), {
  ssr: false,
  loading: () => null,
});

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    // The CSS pastel background and HTML experience also work without WebGL.
    return this.state.failed ? null : this.props.children;
  }
}

export type BirthdayCanvasProps = InteractiveWorldProps & {
  opening: boolean;
  reducedMotion: boolean;
  onReady: () => void;
  entered: boolean;
  journey: RefObject<JourneyState>;
  scoopIndex: number;
  dancing: boolean;
  lit: boolean;
  media: MemoryMedia[];
  selectedMedia: string | null;
  playingMedia: string | null;
  focusedMedia: string | null;
  onOpenMedia: (id: string) => void;
  onPlayMedia: (id: string) => void;
};

export function BirthdayCanvas(props: BirthdayCanvasProps) {
  return (
    <div className="birthday-canvas">
      <CanvasBoundary>
        <CanvasRoot {...props} />
      </CanvasBoundary>
    </div>
  );
}
