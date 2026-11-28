export type MemoryMedia = {
  id: string;
  type: "photo" | "video";
  src: string;
  caption: string;
  /** Use YYYY-MM-DD; dates display consistently across time zones. */
  date: string;
  alt?: string;
  /** Optional local thumbnail for a video, under /media/photos/. */
  poster?: string;
};

// Add files to public/media/photos or public/media/videos, then list them here.
const media: MemoryMedia[] = [
  // { id: "lake", type: "photo", src: "/media/photos/lake.jpg", caption: "A day by the lake", date: "2026-11-28", alt: "Us by the lake" },
  // { id: "dancing", type: "video", src: "/media/videos/dancing.mp4", caption: "Our dance break", date: "2026-11-28" },
];

// Personalize the birthday message, memories, and activities here.
export const siteContent = {
  name: "Masaya",
  ageLabel: "🎂 24 today! 🎂",
  title: "Happy Birthday Masaya 💖",
  greeting: "Happy Birthday, Masaya!",
  subtitle: "a tiny pastel universe made just for you 💗",
  audio: {
    musicSrc: "/audio/birthday-ambient.m4a",
    tapSrc: "/audio/tap.wav",
    confettiSrc: "/audio/confetti.wav",
    musicVolume: 0.25,
    effectsVolume: 0.28,
    mute: "Mute sound",
    unmute: "Unmute sound",
    resume: "Resume sound",
    on: "Sound on",
    off: "Sound off",
    ready: "Sound ready",
    beforeOpen: "Music starts only when you tap Open me.",
    status: {
      idle: "Music is ready when you open your gift.",
      playing: "Soft birthday music and sounds are on.",
      muted: "Music and sound effects are muted.",
      paused: "Sound is temporarily paused.",
      blocked: "Tap Resume sound to allow music in your browser.",
      unavailable: "Music couldn’t load. The birthday surprises are still here 💗",
    },
  },
  hero: {
    eyebrow: "A little universe, just for you",
    heading: "Happy birthday,",
    balloonNumber: "24",
    opening: "A little birthday magic…",
    tilt: "Enable phone tilt",
    tiltEnabled: "Tilt your phone gently ✨",
    tiltUnavailable: "Tilt isn’t available here — swipe or move your mouse ✨",
  },
  journey: {
    scrollHint: "Scroll gently. There’s a little more love around every corner.",
    navigation: "Explore your birthday universe",
    stops: ["All about you", "Matcha love", "Our memories", "A weird little scoop", "Dance with me", "Make a wish", "With love"],
  },
  media,
  gallery: {
    title: "Little moments, big feelings 💗",
    hint: "Tap a floating memory to take a closer look.",
    empty: "So many more moments to make together 💗",
    open: "Open memory",
    play: "Play video",
    pause: "Pause video",
    close: "Close memory",
    previous: "Previous memory",
    next: "Next memory",
    loading: "Gathering a little birthday magic…",
    loadingVideo: "Getting this little moment ready…",
    unavailable: "This memory couldn’t load. You can still enjoy the rest 💗",
    retryVideo: "Tap play to try again",
    muted: "A little moment, playing quietly 💗",
  },
  interactions: {
    scoopReset: "Start a fresh cone 🍦",
    scoopLimit: "Five scoops! Time for a fresh cone 💗",
    scoopCount: "scoops on your cone",
    danceBeat: "A little 108 BPM birthday groove",
    candlesLabel: "24 birthday candles — tap each one to blow it out",
    candle: "Blow out candle",
    candlesRemaining: "candles still glowing ✨",
    blowAll: "Blow them all out 💨",
    micStart: "Try blowing into the mic 🎙️",
    micStop: "Stop microphone",
    micPrivacy: "Optional: allow your microphone to blow out the candles. Sound stays on this device, and listening stops after 12 seconds.",
    micLevel: "Blowing strength",
    micStatus: {
      idle: "You can always tap the candles instead.",
      requesting: "Waiting for microphone permission…",
      listening: "Give it a moment, then blow gently for a second 💨",
      denied: "Microphone permission wasn’t granted. Tapping works too 💗",
      unsupported: "Your browser can’t use the microphone here. Tap the candles instead 💗",
      error: "The microphone couldn’t start. You can still tap the candles 💗",
    },
  },
  ui: {
    open: "Open me ✨",
    opened: "Surprise!! 🎉",
    reasonsTitle: "Why you’re the best 💕",
    reasonsHint: "(tap the cards!)",
    matchaTitle: "I love you matcha 🍵",
    matchaIntro: "“I love you.” “I love you ",
    matchaEmphasis: "matcha",
    matchaEnd: ".”",
    matchaExplanation: "aka… I love you ",
    matchaWordplay: "mucher",
    matchaEmoji: " 💚",
    matchaButton: "Say it back 🍵",
    memoriesTitle: "Our little memory lane 🌸",
    scoopsTitle: "Weird Ice Cream Machine 🍦",
    scoopPrompt: "Press the button for a Masaya-approved combo…",
    scoopJoin: " ice cream + ",
    scoopEmoji: " 😳",
    scoopButton: "Spin a weird scoop 🎰",
    danceTitle: "Dance break 💃",
    danceDescription: "Doesn’t matter if you know how. The vibes are immaculate.",
    danceStart: "Start dancing 🎶",
    danceStop: "Stop dancing ✋",
    wishTitle: "Make a wish 🕯️",
    wishPrompt: "Tap the flame to blow it out!",
    wishMade: "Wish made! 🌟 It’s going to come true, I’ll make sure of it.",
    candleLabel: "Blow out the birthday candle",
    candleDoneLabel: "Birthday wish made",
    letterTitle: "A little note 💌",
    footer: "made with love, glitter & way too much matcha 💖",
  },
  from: "Your Name Here",
  reasons: [
    ["😍","Absolutely gorgeous","I can’t stress this enough. You’re so freaking pretty it’s unfair."],
    ["📈","Bad-ass marketer","You could sell ice to a penguin, and the penguin would say thank you."],
    ["🧠","Psychologist brain","You understand people (and me) better than anyone."],
    ["📓","Journal queen","Your thoughts, your pages, your world. I love that about you."],
    ["🗣️","Shanice, the yapper","Never stop talking. I could listen to you yap all day."],
    ["🏴‍☠️","Official colonizer","You’ve colonized my stuff and honestly? Keep it all."],
    ["🦋","Friend magnet","You walk into a room and leave with five new friends."],
    ["🍦","Weird food genius","Somehow your strange food combos always work. Annoying."]
  ],
  memories: [
    ["🎬","Watching The Odyssey","Popcorn, big screen, my favourite company."],
    ["🧟","Resident Evil","You screamed. I screamed. We survived."],
    ["🪩","My first rave","You got me out there dancing. I’ll never forget it."],
    ["🌿","Eleyele Lake","Fresh air, good vibes, a swell time."],
    ["🍽️","Buffet at Bon Hotel","We ate like royalty. Zero regrets."],
    ["💫","And all the fights","We’ve had a lot of those too, but we always find our way back to each other."],
    ["🌷","[Add your own memory]","Replace this with a favourite moment only you two know about."]
  ],
  letter: "Masaya,\n\nHappy 24th birthday! You’re so smart, so loud (in the best way), so beautiful, and so fun to be around.\n\nThank you for the memories, the chaos, the yapping, and for colonizing my things.\n\n[Write your real message here, from the heart.]\n\nI love you matcha. 💗",
  scoops: [
    ["Matcha","pickles"],["Strawberry","chilli flakes"],["Vanilla","suya spice"],["Ube","plantain"],["Mango","cheese"],["Chocolate","groundnuts"],["Bubblegum","shawarma sauce"],["Cookies & cream","pineapple"],["Lavender","fries"],["Mint","jollof rice"],["Pink lemonade","popcorn"],["Coconut","boli (roasted plantain)"]
  ],
  matchaLines: ["I love you matcha! 🍵💚","I love you mucher!! 💗","Matcha matcha matcha 🍵✨","Infinity matcha 🌈"]
}
