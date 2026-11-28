"""Generate the site's original ambient loop and short UI sounds (no dependencies)."""
from array import array
from math import sin, pi, exp
from pathlib import Path
import sys
import wave

RATE = 22050
OUT = Path(__file__).resolve().parents[1] / "public" / "audio"
OUT.mkdir(parents=True, exist_ok=True)


def tone(track, start, duration, frequency, amplitude, bell=False):
    count = min(int(duration * RATE), len(track) - int(start * RATE))
    for index in range(max(0, count)):
        time = index / RATE
        attack = min(1, time / (0.012 if bell else 0.35))
        release = min(1, (duration - time) / (0.12 if bell else 0.65))
        envelope = attack * release * (exp(-time * 4) if bell else 1)
        sound = sin(2 * pi * frequency * time)
        if bell:
            sound += 0.16 * sin(2 * pi * frequency * 2 * time)
        track[int(start * RATE) + index] += sound * amplitude * envelope


def save(name, track, target_peak):
    peak = max(abs(sample) for sample in track) or 1
    scale = target_peak / peak
    samples = array("h", (int(max(-1, min(1, sample * scale)) * 32767) for sample in track))
    if sys.byteorder != "little":
        samples.byteswap()
    with wave.open(str(OUT / name), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(samples.tobytes())


beat = 60 / 108
music = [0.0] * round(beat * 32 * RATE)
chords = [(130.81, 164.81, 196, 246.94), (110, 130.81, 164.81, 196), (130.81, 174.61, 220, 261.63), (123.47, 146.83, 196, 293.66)]
for bar, chord in enumerate(chords):
    for frequency in chord:
        tone(music, bar * beat * 8, beat * 8, frequency, 0.018)
melody = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 0,
          440, 523.25, 659.25, 783.99, 659.25, 523.25, 440, 0,
          523.25, 698.46, 880, 783.99, 698.46, 659.25, 523.25, 0,
          587.33, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 0]
for index, frequency in enumerate(melody):
    if frequency:
        tone(music, index * beat, beat * 1.7, frequency, 0.055, bell=True)
for index in range(len(music)):
    music[index] *= min(1, index / (RATE * 0.12), (len(music) - index - 1) / (RATE * 0.18))
save("birthday-ambient.wav", music, 0.35)
tap = [0.0] * int(RATE * 0.12)
tone(tap, 0, 0.09, 784, 0.16, bell=True)
save("tap.wav", tap, 0.16)
confetti = [0.0] * int(RATE * 0.65)
for index, frequency in enumerate([783.99, 987.77, 1174.66, 1567.98]):
    tone(confetti, index * 0.075, 0.4, frequency, 0.12, bell=True)
save("confetti.wav", confetti, 0.28)
print("Generated original ambient music, tap, and confetti WAVs.")
