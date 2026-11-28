"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { siteContent as content } from "@/content/site";
import { motion } from "framer-motion";
import { BirthdayCanvas } from "./three/birthday-canvas";
import { useConfetti } from "./use-confetti";
import { useJourneyScroll } from "./use-journey-scroll";
import { journeyStops } from "@/lib/journey";
import { localMedia } from "@/lib/media";
import { CANDLE_COUNT, MAX_SCOOPS, extinguishCandles, type ScoopDrop } from "@/lib/interactions";
import { WishControls } from "./wish-controls";
import { MemoryGalleryList, MemoryLightbox } from "./memory-gallery-ui";
import { useBirthdayAudio } from "./use-birthday-audio";
import { AudioControls } from "./audio-controls";
import { useMotionPreference } from "./use-motion-preference";

const media = localMedia(content.media);

const cones = ["🍦", "🍨", "🍧", "🍡"];

export default function BirthdayExperience() {
  const reduceMotion = useMotionPreference();
  const audio = useBirthdayAudio();
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [tiltSupported, setTiltSupported] = useState(false);
  const [tiltStatus, setTiltStatus] = useState("");
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const [matchaIndex, setMatchaIndex] = useState(0);
  const [scoop, setScoop] = useState<string>(content.ui.scoopPrompt);
  const [scoopIndex, setScoopIndex] = useState(0);
  const [cone, setCone] = useState("🍨");
  const [dancing, setDancing] = useState(false);
  const [candles, setCandles] = useState<boolean[]>(() => Array(CANDLE_COUNT).fill(true));
  const lit = candles.some(Boolean);
  const [scoops, setScoops] = useState<ScoopDrop[]>([]);
  const nextScoopId = useRef(0);
  const [celebration, setCelebration] = useState(0);
  const wishCelebrated = useRef(false);
  const blowCandle = useCallback((index?: number) => { audio.tap(); setCandles((current) => extinguishCandles(current, index)); }, [audio.tap]);
  const blowAll = useCallback(() => blowCandle(), [blowCandle]);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [playingMedia, setPlayingMedia] = useState<string | null>(null);
  const [focusedMedia, setFocusedMedia] = useState<string | null>(null);
  const openMedia = useCallback((id: string) => { audio.tap(); setSelectedMedia(id); setFocusedMedia(id); }, [audio.tap]);
  const playMedia = useCallback((id: string) => { audio.tap(); setPlayingMedia((current) => current === id ? null : id); setFocusedMedia(id); }, [audio.tap]);
  const closeMedia = useCallback(() => setSelectedMedia(null), []);
  const restRef = useRef<HTMLDivElement>(null);
  const journey = useRef({ progress: 0 });
  useJourneyScroll(restRef, journey, opened, !!reduceMotion);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { canvasRef, burst, rain } = useConfetti(reduceMotion);

  useEffect(() => {
    setTiltSupported("DeviceOrientationEvent" in window && window.matchMedia("(pointer: coarse)").matches);
    return () => { if (scrollTimer.current !== null) clearTimeout(scrollTimer.current); };
  }, []);

  useEffect(() => {
    if (lit || wishCelebrated.current) return;
    wishCelebrated.current = true;
    setCelebration((current) => current + 1);
    audio.confetti();
    if (!reduceMotion) { burst(window.innerWidth / 2, window.innerHeight / 2, 140); rain(); }
  }, [lit, reduceMotion, burst, rain, audio.confetti]);

  function burstAtButton(event: MouseEvent<HTMLButtonElement>, count: number, offset = 0) {
    const rect = event.currentTarget.getBoundingClientRect();
    audio.confetti();
    burst(rect.left + rect.width / 2, rect.top + offset, count);
  }

  function openSurprise() {
    if (opening || opened) return;
    audio.unlock();
    setOpening(true);
    // Use a DOM celebration only if WebGL/font initialization was unavailable.
    if (!sceneReady && !reduceMotion) {
      burst(window.innerWidth / 2, window.innerHeight / 3, 120);
      rain();
    }
    scrollTimer.current = setTimeout(() => {
      setOpened(true);
      requestAnimationFrame(() => restRef.current?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" }));
    }, reduceMotion ? 250 : 2800);
  }

  async function enableTilt() {
    const Orientation = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<string>;
    };
    try {
      const permission = Orientation.requestPermission ? await Orientation.requestPermission() : "granted";
      setTiltStatus(permission === "granted" ? content.hero.tiltEnabled : content.hero.tiltUnavailable);
    } catch {
      setTiltStatus(content.hero.tiltUnavailable);
    }
  }

  return (
    <>
      <AudioControls audio={audio} />
      <BirthdayCanvas opening={opening} entered={opened} reducedMotion={!!reduceMotion} onReady={handleSceneReady} journey={journey} scoopIndex={scoopIndex} dancing={dancing} lit={lit} scoops={scoops} candles={candles} onCandle={blowCandle} celebration={celebration} media={media} selectedMedia={selectedMedia} playingMedia={playingMedia} focusedMedia={focusedMedia} onOpenMedia={openMedia} onPlayMedia={playMedia} />
      <MemoryLightbox items={media} selected={selectedMedia} onSelect={openMedia} onClose={closeMedia} />
      <canvas id="fx" ref={canvasRef} aria-hidden="true" />
      <main className={`birthday-page${opened ? " journey-entered" : ""}`} data-reduced-motion={reduceMotion}>
        <section className={`hero${opening ? " is-opening" : ""}${opened ? " is-entered" : ""}`} aria-label={content.greeting}>
          <motion.div className="hero-copy" animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: reduceMotion ? 0 : 0.5 }}>
            <p className="hero-eyebrow">{content.hero.eyebrow}</p>
            <h1 id="nm">{content.hero.heading}<span className="sr-only"> {content.name}!</span></h1>
          </motion.div>
          {!sceneReady && !opened && <div className="hero-name-fallback" aria-hidden="true">{content.name}</div>}
          <motion.div className="hero-actions" animate={{ opacity: opening ? 0 : 1, y: opening && !reduceMotion ? 15 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }}>
            <p className="sub">{content.subtitle}</p>
            <button id="open" onClick={openSurprise} disabled={opening || opened} aria-expanded={opened} aria-controls="rest">{content.ui.open}</button>
            {tiltSupported && !reduceMotion && <button className="tilt-button" onClick={enableTilt} disabled={!!tiltStatus}>{content.hero.tilt}</button>}
            <p className="tilt-status" aria-live="polite">{tiltStatus}</p>
          </motion.div>
          <p className="opening-status" role="status">{opening && !opened ? content.hero.opening : ""}</p>
        </section>

        {opened && <nav className="journey-nav" aria-label={content.journey.navigation}>
          {journeyStops.map((stop, index) => <a key={stop.id} href={`#${stop.id}`} aria-label={content.journey.stops[index]}>{content.journey.stops[index]}</a>)}
        </nav>}
        <motion.div id="rest" initial={false} animate={{ opacity: opened ? 1 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.45 }} ref={restRef} className={opened ? undefined : "hidden"}>
          <p className="journey-hint">{content.journey.scrollHint}</p>
          <section id="reasons" className="journey-stop" aria-labelledby="reasons-title">
            <div className="journey-panel">
            <h2 id="reasons-title">{content.ui.reasonsTitle}</h2>
            <p className="sub">{content.ui.reasonsHint}</p>
            <div className="grid" id="reason-cards">
              {content.reasons.map(([emoji, title, description]) => (
                <button type="button" className="card reason" key={title} onClick={(event) => burstAtButton(event, 30, 40)}>
                  <span className="e">{emoji}</span><b>{title}</b><p>{description}</p>
                </button>
              ))}
            </div>
            </div>
          </section>

          <section id="matcha" className="journey-stop" aria-labelledby="matcha-title">
            <div className="journey-panel">
            <h2 id="matcha-title">{content.ui.matchaTitle}</h2>
            <div className="card">
              <p style={{ fontSize: "1.15rem", margin: "0 0 12px" }}>{content.ui.matchaIntro}<b>{content.ui.matchaEmphasis}</b>{content.ui.matchaEnd}<br />{content.ui.matchaExplanation}<i>{content.ui.matchaWordplay}</i>{content.ui.matchaEmoji}</p>
              <button id="matcha-reply" onClick={(event) => { setMatchaIndex((index) => index + 1); burstAtButton(event, 40); }}>{content.ui.matchaButton}</button>
              <div id="mout" aria-live="polite" style={{ marginTop: 12, fontSize: "1.1rem", minHeight: "1.6em" }}>{matchaIndex > 0 ? content.matchaLines[(matchaIndex - 1) % content.matchaLines.length] : ""}</div>
            </div>
            </div>
          </section>

          <section id="memories" className="journey-stop" aria-labelledby="memories-title">
            <div className="journey-panel">
            <h2 id="memories-title">{content.ui.memoriesTitle}</h2>
            <MemoryGalleryList items={media} onOpen={openMedia} playing={playingMedia} onPlay={playMedia} />
            <div className="tl card" id="tl">
              {content.memories.map(([emoji, title, description]) => <div className="item" data-e={emoji} key={title}><b>{title}</b><span>{description}</span></div>)}
            </div>
            </div>
          </section>

          <section id="ice-cream" className="journey-stop" aria-labelledby="ice-cream-title">
            <div className="journey-panel">
            <h2 id="ice-cream-title">{content.ui.scoopsTitle}</h2>
            <div className="card">
              <div className="cone" id="cone">{cone}</div>
              <div className="scoop" id="scoop" aria-live="polite">{scoop}</div>
              <button id="spin" disabled={scoops.length >= MAX_SCOOPS} onClick={(event) => {
                if (scoops.length >= MAX_SCOOPS) return;
                const nextScoop = Math.floor(Math.random() * content.scoops.length);
                setScoopIndex(nextScoop);
                const drop = { id: nextScoopId.current++, flavor: nextScoop };
                setScoops((current) => [...current, drop]);
                const combo = content.scoops[nextScoop];
                setScoop(`${combo[0]}${content.ui.scoopJoin}${combo[1]}${content.ui.scoopEmoji}`);
                setCone(cones[Math.floor(Math.random() * cones.length)]);
                burstAtButton(event, 25);
              }}>{content.ui.scoopButton}</button>
              <p aria-live="polite">{scoops.length} {content.interactions.scoopCount}</p>
              {scoops.length >= MAX_SCOOPS && <p>{content.interactions.scoopLimit}</p>}
              {scoops.length > 0 && <button className="secondary-button" onClick={() => { setScoops([]); setScoop(content.ui.scoopPrompt); }}>{content.interactions.scoopReset}</button>}
            </div>
            </div>
          </section>

          <section id="dance" className="journey-stop" aria-labelledby="dance-title">
            <div className={`journey-panel${dancing ? " dance" : ""}`}>
            <h2 id="dance-title">{content.ui.danceTitle}</h2>
            <div className="card">
              <p className="sub" style={{ marginTop: 0 }}>{content.ui.danceDescription}</p>
              <p className="beat-label">{content.interactions.danceBeat}</p>
              <div><span className="dancer">💃</span>{" "}<span className="dancer" style={{ animationDelay: ".15s" }}>🪩</span>{" "}<span className="dancer" style={{ animationDelay: ".3s" }}>🕺</span></div>
              <br /><button id="dance-toggle" aria-pressed={dancing} onClick={() => {
                setDancing(!dancing);
                if (!dancing) audio.confetti();
                if (!dancing) burst(window.innerWidth / 2, window.innerHeight / 2, 60);
              }}>{dancing ? content.ui.danceStop : content.ui.danceStart}</button>
            </div>
            </div>
          </section>

          <section id="wish" className="journey-stop" aria-labelledby="wish-title">
            <div className="journey-panel">
            <h2 id="wish-title">{content.ui.wishTitle}</h2>
            <div className="card">
              <WishControls candles={candles} onCandle={blowCandle} onBlowAll={blowAll} onMicrophoneActive={audio.setMicrophoneActive} />
            </div>
            </div>
          </section>

          <section id="letter" className="journey-stop" aria-labelledby="letter-title">
            <div className="journey-panel">
            <h2 id="letter-title">{content.ui.letterTitle}</h2>
            <div className="card">
              <div className="letter" id="letter-message">{content.letter}</div>
              <div className="sig" id="sig">— {content.from}</div>
            </div>
            </div>
          </section>
          <footer>{content.ui.footer}</footer>
        </motion.div>
      </main>
    </>
  );
}
