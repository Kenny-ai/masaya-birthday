"use client";

import { siteContent as content } from "@/content/site";
import type { useBirthdayAudio } from "./use-birthday-audio";

export function AudioControls({ audio }: { audio: ReturnType<typeof useBirthdayAudio> }) {
  const retry = audio.status === "blocked" || audio.status === "unavailable";
  const label = retry ? content.audio.resume : audio.muted ? content.audio.unmute : content.audio.mute;
  return <>
    <audio ref={audio.musicRef} data-birthday-audio="music" src={content.audio.musicSrc} preload="none" loop onError={audio.unavailable} />
    <audio ref={audio.tapRef} data-birthday-audio="tap" src={content.audio.tapSrc} preload="none" />
    <audio ref={audio.confettiRef} data-birthday-audio="confetti" src={content.audio.confettiSrc} preload="none" />
    <div className={`audio-controls${audio.started ? " is-started" : ""}`} data-audio-status={audio.status}>
      <button type="button" className="audio-toggle" data-no-tap-sound aria-label={label} aria-pressed={audio.muted} aria-describedby="audio-status" onClick={audio.toggle}>
        <span aria-hidden="true">{audio.muted ? "♪ ×" : "♫"}</span>
        <span>{audio.muted ? content.audio.off : !audio.started ? content.audio.ready : retry ? content.audio.resume : content.audio.on}</span>
      </button>
      <span id="audio-status" className="sr-only" role="status">{!audio.started ? content.audio.beforeOpen : content.audio.status[audio.status]}</span>
    </div>
  </>;
}
