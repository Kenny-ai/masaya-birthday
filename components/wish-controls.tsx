"use client";

import { useEffect, useRef } from "react";
import { siteContent as content } from "@/content/site";
import { useBlowMicrophone } from "./use-blow-microphone";

export function WishControls({ candles, onCandle, onBlowAll, onMicrophoneActive }: { candles: boolean[]; onCandle: (index: number) => void; onBlowAll: () => void; onMicrophoneActive: (active: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const remaining = candles.filter(Boolean).length;
  const mic = useBlowMicrophone(onBlowAll);
  useEffect(() => {
    onMicrophoneActive(mic.status === "listening" || mic.status === "requesting");
    return () => onMicrophoneActive(false);
  }, [mic.status, onMicrophoneActive]);
  useEffect(() => { if (!remaining) mic.stop(); }, [remaining, mic.stop]);
  useEffect(() => {
    const section = root.current?.closest("section");
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) mic.stop(); });
    observer.observe(section);
    return () => observer.disconnect();
  }, [mic.stop]);
  const listening = mic.status === "listening" || mic.status === "requesting";
  return <div ref={root}>
    <div className="candle-controls" role="group" aria-label={content.interactions.candlesLabel}>
      {candles.map((lit, index) => <button key={index} className={`candle-tap${lit ? " is-lit" : ""}`} aria-label={`${content.interactions.candle} ${index + 1}`} aria-pressed={!lit} disabled={!lit} onClick={() => onCandle(index)}><span aria-hidden="true">{lit ? "🕯️" : "♡"}</span><small>{index + 1}</small></button>)}
    </div>
    <p className="candles-remaining" aria-live="polite">{remaining ? `${remaining} ${content.interactions.candlesRemaining}` : content.ui.wishMade}</p>
    <button id="blow-all" disabled={!remaining} onClick={onBlowAll}>{content.interactions.blowAll}</button>
    {remaining > 0 && <div className="mic-controls">
      <p>{content.interactions.micPrivacy}</p>
      <button className="mic-button" onClick={listening ? mic.stop : mic.start}>{listening ? content.interactions.micStop : content.interactions.micStart}</button>
      <p role="status">{content.interactions.micStatus[mic.status]}</p>
      {mic.status === "listening" && <meter min={0} max={1} value={mic.level} aria-label={content.interactions.micLevel} />}
    </div>}
  </div>;
}
