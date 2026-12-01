import math
import random
import struct
import subprocess
import wave
from pathlib import Path

SAMPLE_RATE = 44100
ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "assets" / "audio"
TMP_DIR = ROOT / "raw_recordings"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)


def write_stereo_wav(path: Path, left: list[float], right: list[float]):
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for l_val, r_val in zip(left, right):
            li = max(-32767, min(32767, int(l_val * 32767)))
            ri = max(-32767, min(32767, int(r_val * 32767)))
            frames.extend(struct.pack("<hh", li, ri))
        wf.writeframes(bytes(frames))


def run_ffmpeg(args: list[str]):
    subprocess.run(["npx", "remotion", "ffmpeg", "-y"] + args, cwd=str(ROOT), check=True)


def midi_to_hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def generate_soundtrack(duration_sec: float = 112.0):
    n_samples = int(duration_sec * SAMPLE_RATE)
    left = [0.0] * n_samples
    right = [0.0] * n_samples

    # 90 BPM -> 1 beat = 0.6667s, 1 bar (4 beats) = 2.6667s
    beat_sec = 60.0 / 90.0
    bar_sec = beat_sec * 4.0

    # Editorial warm progression: Dm9 -> Bbmaj7 -> Fmaj7 -> C6
    chords = [
        {"bass": 38, "pad": [50, 57, 60, 64, 69], "arp": [62, 69, 72, 76, 69, 72, 76, 81]},
        {"bass": 34, "pad": [46, 53, 57, 60, 65], "arp": [58, 65, 69, 72, 65, 69, 72, 77]},
        {"bass": 41, "pad": [53, 60, 64, 67, 72], "arp": [65, 72, 76, 79, 72, 76, 79, 84]},
        {"bass": 36, "pad": [48, 55, 60, 64, 69], "arp": [60, 67, 72, 76, 67, 72, 76, 79]},
    ]

    num_bars = int(math.ceil(duration_sec / bar_sec))
    for bar_idx in range(num_bars):
        chord = chords[bar_idx % len(chords)]
        bar_start = int(bar_idx * bar_sec * SAMPLE_RATE)
        bar_len = int(bar_sec * SAMPLE_RATE)

        # Warm detuned pad voices
        pad_freqs = [midi_to_hz(m) for m in chord["pad"]]
        for i in range(bar_len):
            idx = bar_start + i
            if idx >= n_samples:
                break
            t = i / SAMPLE_RATE
            # Smooth crossfade envelope per bar
            fade_in = min(1.0, t / 0.45)
            fade_out = min(1.0, max(0.0, (bar_sec - t) / 0.45))
            env = math.sin(fade_in * math.pi * 0.5) * math.sin(fade_out * math.pi * 0.5)

            l_pad = 0.0
            r_pad = 0.0
            for v_idx, f in enumerate(pad_freqs):
                # Subtle stereo detune
                f_l = f * (1.0 - 0.0018 * ((v_idx % 3) - 1))
                f_r = f * (1.0 + 0.0018 * ((v_idx % 3) - 1))
                l_pad += math.sin(2 * math.pi * f_l * t) + 0.14 * math.sin(4 * math.pi * f_l * t)
                r_pad += math.sin(2 * math.pi * f_r * t) + 0.14 * math.sin(4 * math.pi * f_r * t)

            # Warm sub-bass with gentle half-bar breathing pulse
            bass_f = midi_to_hz(chord["bass"])
            bass_pulse = 0.65 + 0.35 * math.sin(math.pi * (t / (beat_sec * 2.0)))
            bass_val = math.sin(2 * math.pi * bass_f * t) * bass_pulse * 0.28

            left[idx] += (l_pad * 0.055 * env) + bass_val * env
            right[idx] += (r_pad * 0.055 * env) + bass_val * env

        # Gentle felt-pluck eighth-note arpeggio (skipping first 2 bars for clean Hook intro)
        if bar_idx >= 2:
            arp_notes = chord["arp"]
            step_sec = beat_sec / 2.0
            for step_idx, midi_note in enumerate(arp_notes):
                step_start = bar_start + int(step_idx * step_sec * SAMPLE_RATE)
                note_len = int(0.85 * SAMPLE_RATE)
                f = midi_to_hz(midi_note)
                pan = 0.5 + 0.25 * math.sin(step_idx * 0.9)
                for j in range(note_len):
                    idx = step_start + j
                    if idx >= n_samples:
                        break
                    t = j / SAMPLE_RATE
                    attack = min(1.0, t / 0.008)
                    decay = math.exp(-t * 5.2)
                    tone = (
                        math.sin(2 * math.pi * f * t)
                        + 0.22 * math.sin(4 * math.pi * f * t) * math.exp(-t * 9.0)
                    )
                    amp = 0.065 * attack * decay
                    left[idx] += tone * amp * (1.0 - pan * 0.5)
                    right[idx] += tone * amp * (0.5 + pan * 0.5)

    # Subtle ambient delay echo (375ms) + global soft fade-in/out
    delay_samples = int(0.375 * SAMPLE_RATE)
    for i in range(delay_samples, n_samples):
        left[i] += right[i - delay_samples] * 0.22
        right[i] += left[i - delay_samples] * 0.22

    # Overall 2s fade in, 3s fade out
    fade_in_n = int(2.0 * SAMPLE_RATE)
    fade_out_n = int(3.0 * SAMPLE_RATE)
    for i in range(n_samples):
        g = 1.0
        if i < fade_in_n:
            g *= i / fade_in_n
        if i > n_samples - fade_out_n:
            g *= max(0.0, (n_samples - i) / fade_out_n)
        left[i] = math.tanh(left[i] * g * 0.9) * 0.85
        right[i] = math.tanh(right[i] * g * 0.9) * 0.85

    wav_path = TMP_DIR / "soundtrack_raw.wav"
    mp3_path = AUDIO_DIR / "soundtrack_v2.mp3"
    write_stereo_wav(wav_path, left, right)
    run_ffmpeg(
        [
            "-i",
            str(wav_path),
            "-af",
            "loudnorm=I=-20:TP=-2:LRA=6",
            "-b:a",
            "192k",
            str(mp3_path),
        ]
    )
    print(f"Generated {mp3_path}")


def generate_sfx():
    # 1. Soft UI pop click
    n_click = int(0.07 * SAMPLE_RATE)
    l_c, r_c = [], []
    phase = 0.0
    for i in range(n_click):
        t = i / SAMPLE_RATE
        freq = 920.0 * math.exp(-t * 28.0) + 280.0
        phase += 2 * math.pi * freq / SAMPLE_RATE
        env = math.sin(min(1.0, t / 0.004) * math.pi * 0.5) * math.exp(-t * 55.0)
        val = math.sin(phase) * env * 0.45
        l_c.append(val)
        r_c.append(val)
    write_stereo_wav(TMP_DIR / "sfx_click.wav", l_c, r_c)
    run_ffmpeg(["-i", str(TMP_DIR / "sfx_click.wav"), "-b:a", "160k", str(AUDIO_DIR / "sfx_click.mp3")])

    # 2. Silky transition whoosh
    n_whoosh = int(0.55 * SAMPLE_RATE)
    l_w, r_w = [0.0] * n_whoosh, [0.0] * n_whoosh
    rng = random.Random(42)
    lp_l, lp_r = 0.0, 0.0
    for i in range(n_whoosh):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * (t / 0.55)) ** 1.6
        alpha = 0.03 + 0.14 * math.sin(math.pi * (t / 0.55))
        lp_l += alpha * ((rng.uniform(-1, 1)) - lp_l)
        lp_r += alpha * ((rng.uniform(-1, 1)) - lp_r)
        l_w[i] = lp_l * env * 0.38
        r_w[i] = lp_r * env * 0.38
    write_stereo_wav(TMP_DIR / "sfx_whoosh.wav", l_w, r_w)
    run_ffmpeg(
        [
            "-i",
            str(TMP_DIR / "sfx_whoosh.wav"),
            "-af",
            "volume=0.85",
            "-b:a",
            "160k",
            str(AUDIO_DIR / "sfx_whoosh.mp3"),
        ]
    )

    # 3. Warm editorial bell chime (D5 + A5)
    n_chime = int(1.2 * SAMPLE_RATE)
    l_ch, r_ch = [], []
    for i in range(n_chime):
        t = i / SAMPLE_RATE
        attack = min(1.0, t / 0.012)
        env = attack * math.exp(-t * 3.8)
        v = (
            0.55 * math.sin(2 * math.pi * 587.33 * t)
            + 0.35 * math.sin(2 * math.pi * 880.0 * t)
            + 0.15 * math.sin(2 * math.pi * 1174.66 * t) * math.exp(-t * 7.0)
        ) * env * 0.35
        l_ch.append(v)
        r_ch.append(v * 0.96)
    write_stereo_wav(TMP_DIR / "sfx_chime.wav", l_ch, r_ch)
    run_ffmpeg(["-i", str(TMP_DIR / "sfx_chime.wav"), "-b:a", "160k", str(AUDIO_DIR / "sfx_chime.mp3")])

    # 4. Deep cinematic sub-drop impact
    n_boom = int(1.3 * SAMPLE_RATE)
    l_b, r_b = [], []
    phase = 0.0
    for i in range(n_boom):
        t = i / SAMPLE_RATE
        freq = 38.0 + 62.0 * math.exp(-t * 8.0)
        phase += 2 * math.pi * freq / SAMPLE_RATE
        attack = min(1.0, t / 0.015)
        env = attack * math.exp(-t * 3.1)
        val = math.sin(phase) * env * 0.55
        l_b.append(val)
        r_b.append(val)
    write_stereo_wav(TMP_DIR / "sfx_boom.wav", l_b, r_b)
    run_ffmpeg(["-i", str(TMP_DIR / "sfx_boom.wav"), "-b:a", "160k", str(AUDIO_DIR / "sfx_boom.mp3")])
    print("Generated SFX assets.")


if __name__ == "__main__":
    generate_soundtrack(145.0)
    print("Extended soundtrack generated.")
