# Masaya’s birthday

A Next.js App Router birthday experience with a full-screen 3D hero and a seven-stop scroll journey. The original reasons, memories, matcha replies, ice cream generator, dance toggle, candle wish, and letter remain editable and interactive.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Personalize

Edit `content/site.ts` for all site copy: metadata, greeting, signature, section headings, button labels, reasons, memories, letter, ice cream combinations, and matcha replies. The original placeholder signature, memory, and letter remain ready for your updates. The age badge and birthday greeting in the letter currently say 24, as in the original.

`app/globals.css` contains the original styling. `components/birthday-experience.tsx` manages the interactive sections, and `components/use-confetti.ts` handles the canvas animation with cleanup on unmount. Pacifico and Fredoka are served locally from `public/fonts`, with their OFL licenses included; system fonts serve as fallbacks.

## 3D foundation

```text
app/                         App Router page, layout, and pastel styles
content/site.ts              Single source for editable text
components/
  birthday-experience.tsx     HTML interface and Framer Motion reveal
  use-confetti.ts             Existing 2D celebration effect
  use-journey-scroll.ts       GSAP ScrollTrigger, panel fades, and scroll measurements
  memory-gallery-ui.tsx       Media list and accessible enlarge dialog
  wish-controls.tsx           Individual candle buttons and optional mic control
  audio-controls.tsx          Persistent mute control and local audio players
  use-birthday-audio.ts       Gesture unlock, sound preference, and audio cleanup
  use-motion-preference.ts    Hydration-safe reduced-motion subscription
  use-blow-microphone.ts      Local microphone analysis and resource cleanup
  three/
    birthday-canvas.tsx       next/dynamic boundary (ssr: false) and error fallback
    canvas-root.tsx           Browser-only React Three Fiber renderer
    hero-scene.tsx            Glass bubbles, stars, name, balloons, and burst
    hero-input.ts             Pointer and device-orientation input
    scene-effects.tsx         Subtle bloom and depth of field
    journey-scene.tsx         Spline camera, stop visibility, and stage platforms
    journey-sets.tsx          Seven 3D set pieces
    scoop-toy.tsx             Rapier scoop stacking and cone colliders
    disco-floor.tsx           Beat-driven dancer, mirror ball, floor, and lights
    birthday-cake.tsx         24 individually tappable 3D candles
    wish-celebration.tsx      Instanced fireworks and confetti
    memory-gallery.tsx        Curved polaroids and tap-to-play video textures
    asset-loading-screen.tsx  Drei useProgress loading overlay
lib/journey.ts               Stop coordinates and scroll-to-camera mapping
```

The full-screen hero uses physically based materials, a locally generated pastel background, and a Drei Environment built from Lightformers, so no remote HDRI is required. Her name is rendered with Drei Text using local Pacifico. Bubbles, stars, and balloons float around it; pointer movement and phone tilt gently rotate the name. Device pixel ratio is capped at 2 and adapts between 1, 1.5, and 2; 3D confetti and mirror tiles use instanced geometry.

“Open me” starts a 3D confetti and balloon burst, then moves the camera forward and reveals the existing HTML experience after 2.8 seconds. One fixed Canvas stays mounted through the journey so the camera can travel continuously between scenes. Reduced-motion users get a short reveal without the camera flight or burst; if WebGL fails, the HTML greeting and reveal remain available.

## Scroll journey

GSAP ScrollTrigger reads native document scrolling, smooths the camera progress, and fades the HTML panels in and out. A Catmull–Rom spline connects seven camera stops: a heart and pearls for reasons, a matcha cup, a memory arch with decorative frames, an ice cream machine, a disco floor, a 24-candle cake, and an envelope with a letter. The scoop, dance, and wish controls update the corresponding 3D set pieces.

The camera holds while each panel is read, including longer edited text, then eases to the next stop. Stop distances are measured from the actual DOM and refreshed after fonts load or content and viewport sizes change. Navigation links work in both directions without capturing wheel or touch scrolling. On mobile, scenes sit above the full-width panels; on desktop, scenes sit beside the panels. Reduced-motion mode uses stationary stops and opaque panels.

Edit labels and the scroll hint in `content/site.ts`. Camera coordinates live in `lib/journey.ts`; geometry and materials live in `components/three/journey-sets.tsx`. When `siteContent.media` is empty, decorative memory frames remain visible. Add your media to replace them with the interactive gallery.

On phones, “Enable phone tilt” requests orientation permission from browsers that require it (including iOS). Sensors typically require HTTPS in deployment. Touch dragging and pointer movement remain available without sensor access. Test physical tilt on a real phone.

Keep Three.js imports beneath the dynamic boundary. Next.js requires the `ssr: false` declaration to live in a Client Component: https://nextjs.org/docs/app/guides/lazy-loading#skipping-ssr.

## Interactive moments

Each scoop spin chooses a combo from `content/site.ts` and drops a new Rapier rigid body onto the cone. Gravity, sphere collisions, damping, and a fixed cone rim let the scoops bounce and settle. Horizontal movement is constrained to keep the toy stackable on phones. The stack holds five scoops; “Start a fresh cone” clears it. Physics pauses away from the ice cream stop, and reduced-motion mode places scoops directly into the stack.

The disco floor has a mirrored ball, colored point lights, glowing tiles, and a friendly 3D character. The start/stop button controls a shared 108 BPM visual beat that drives the dancer, mirror ball, tiles, and lighting. Motion stops outside the dance stop; reduced-motion mode uses steady lighting and a stationary character.

All 24 cake candles have individual 3D tap targets and accessible HTML buttons. A separate button blows them all out. Completing the wish triggers a single fireworks and confetti celebration. Reduced-motion mode shows the completed wish without particles.

The optional microphone button requests audio access only when tapped. A short calibration measures background sound, then detects sustained broadband blowing locally with Web Audio. No recorder, audio output, storage, or upload is used. The stream and AudioContext close after detection, after 12 seconds, when stopped, when leaving the section, when the page is hidden, or when the component unmounts. Permission rejection and unsupported browsers leave the tap controls available. Microphone access normally needs HTTPS or localhost; sensitivity depends on the phone and ambient noise, so verify blowing on her device. UI copy lives in `content/site.ts`; limits and candle state helpers live in `lib/interactions.ts`.

## Music, sound, and reduced motion

The site includes an original soft 17.78-second ambient chime loop at 108 BPM and short tap/confetti sounds, generated by `scripts/generate-audio.py` into `public/audio/`. No music service or additional audio package is required. Regenerate the source WAV files and compressed mobile music with:

```sh
python3 scripts/generate-audio.py
npm run optimize:media
```

Change file paths, volume levels (0–1), and sound control labels in `content/site.ts` under `audio`. Audio elements use `preload="none"` and have no autoplay attribute. The “Open me” handler calls playback synchronously inside the user gesture. Changing the sound preference before opening stays silent. Mute pauses and mutes music and both effects; the preference is remembered in localStorage when available. Effects are rate-limited so rapid taps cannot build up noise. Browser playback rejection exposes a Resume sound button without blocking the gift.

All sound pauses when the page is hidden and resumes only after audio has previously been unlocked and sound remains enabled. Microphone requesting/listening temporarily silences music and effects so they do not interfere with candle detection. Players pause on unmount, and no audio is fetched from an external service.

`useMotionPreference` starts with a calm server/first-hydration snapshot, then reads and subscribes to `prefers-reduced-motion`. Reduced-motion mode uses immediate scene cuts, opaque panels, stationary ornaments and dancer, a static scoop stack, and no 2D/3D confetti, fireworks, parallax, tilt, floating gallery hover, smooth scrolling, CSS animation, or transitions. Switching the preference while open cancels active confetti and pending rain timers. Music remains independently controlled by the sound toggle.

## Add photos and videos

1. Place photos in `public/media/photos/` and videos in `public/media/videos/`.
2. Edit the `media` array at the top of `content/site.ts`. Public URLs omit `/public`:

```ts
const media: MemoryMedia[] = [
  {
    id: "lake-day",
    type: "photo",
    src: "/media/photos/lake.webp",
    caption: "That afternoon at the lake",
    date: "2026-11-28",
    alt: "Us smiling beside the lake",
  },
  {
    id: "dance-night",
    type: "video",
    src: "/media/videos/dancing.mp4",
    caption: "Our little dance break",
    date: "2026-11-28",
    poster: "/media/photos/dancing-poster.webp", // Optional
  },
];
```

Use a unique `id` and an ISO `YYYY-MM-DD` date for each entry. Photos can use browser-supported formats such as JPEG, PNG, or WebP; MP4 with H.264 works across common mobile browsers. Keep filenames and capitalization identical to the actual files. Adding a file alone does not publish it in the gallery; the content list controls order, captions, and dates.

The 3D gallery begins loading when the camera approaches memory lane. Up to five polaroids appear along the curve; choosing an item from the HTML list brings its window into view. Hovering lifts a frame, tapping a photo enlarges it, and tapping a video starts or pauses its muted, looping, inline video texture. Videos are not requested until the first tap. Texture playback pauses when leaving memory lane or opening the enlarge dialog. The dialog offers native video controls, starts paused, and supports Escape, arrow-key navigation, focus restoration, and scroll locking.

Drei `useProgress` drives the pastel loading screen for texture loads. Video metadata loads are included in the same loading manager, with a timeout so a broken file cannot hold the screen indefinitely. Each 3D image has its own error boundary. The enlarged view has a loading placeholder and friendly missing-file message. The HTML gallery list stays usable without WebGL. No sample photos or videos are shipped; the folders and content list are ready for yours.

## Phone performance and asset optimization

The browser-only renderer starts phones at balanced quality and uses Drei `PerformanceMonitor` to move between three tiers based on sustained frame rate. Core/memory hints and Save-Data can cap the available tier. DPR never exceeds 2. Low quality uses DPR 1, opaque glossy bubbles, fewer particles/sparkles, a smaller environment map, fewer mirror tiles/lights, and no postprocessing. Balanced quality caps DPR at 1.5 with bloom and no depth of field; high quality allows DPR 2 and depth of field. Repeated real quality reversals lock to the conservative tier instead of oscillating. Renderer diagnostics are available as data attributes on `.world-renderer`.

Journey code and postprocessing load separately from the hero. Sets mount as the camera approaches, inactive physics and videos pause, and expensive pointer raycasting runs only near memory lane and the cake. The mirror tiles share one instanced draw call. The renderer stops when the document is hidden; timed bursts use a monotonic clock so returning to the page cannot rewind them.

HTML gallery images use `next/image` with responsive sizes and WebP/AVIF negotiation. WebGL image planes use Next's optimizer URLs with tier-based texture sizes (512–1024px). Mobile panels avoid backdrop blur, native scrolling remains enabled, and candle/navigation/sound controls have at least 44px tap targets at 375px width. The background loop is served as a 139KB AAC/M4A file instead of the 766KB WAV source.

Run this after adding media:

```sh
npm run optimize:media
```

The command preserves originals and writes:

- Photos: auto-oriented WebP, up to 1600px, under `public/media/photos/optimized/`.
- Videos: H.264/AAC MP4, up to 720px per dimension, 24fps, fast-start metadata, and at most 2.5MB each, under `public/media/videos/optimized/`. Two-pass encoding targets the size budget. Very long clips fail with an instruction to shorten them rather than silently truncating memories.
- Models: Draco-compressed GLB under `public/media/models/optimized/`.
- Large source WAVs: smaller AAC/M4A files beside the originals.

Use the resulting URLs listed in `public/media/optimized-manifest.json` in `content/site.ts`. The site currently uses procedural geometry and has no uploaded photos, videos, or model downloads; there were no personal model/media files to compress. The optimizer was validated with temporary image, video, and GLB fixtures, which were removed afterward.

For a future compressed model, render `DracoModel` from `components/three/draco-model.tsx` inside a Suspense boundary within the Canvas. The decoder and its Apache license are served locally from `public/draco/`, with no decoder CDN request. All optimizer packages are development dependencies and do not enter the client bundle.

## Verify and run in production

```sh
npm run typecheck
npm run build
npm start
```
