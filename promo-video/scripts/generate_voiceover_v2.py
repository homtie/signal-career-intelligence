import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"
RATE = "+3%"

SEGMENTS = [
    (
        "01_hook",
        "Every job description lists dozens of tools and requirements—but turning that wall of text into a real preparation plan is exhausting.",
    ),
    (
        "02_who_why",
        "I'm a computer science and engineering student exploring AI and software development, and I built SIGNAL because I kept guessing what to learn next instead of measuring where I actually stood.",
    ),
    (
        "03a_decoder_gap",
        "SIGNAL is a local-first career workspace. Paste any job description into the Role Decoder, and it extracts technical requirements and scores your matrix overlap—then maps every critical gap across six engineering domains.",
    ),
    (
        "03b_sprint_proof",
        "From those gaps, SIGNAL generates a structured seven, thirty, or ninety-day sprint with concrete daily tasks, while the Proof Vault links your real projects, repositories, and write-ups directly to the skills they prove.",
    ),
    (
        "03c_lab_analytics",
        "You can also rehearse timed answers with a STAR rubric in the Interview Lab and track your progress in Analytics.",
    ),
    (
        "04_embarko_exp",
        "Once SIGNAL was working locally, I wanted it live online without wrestling with servers or cloud configs. On embarko.ai, I simply clicked Copy deployment prompt—and honestly, that one prompt replaced an entire deployment pipeline.",
    ),
    (
        "05_deploy_process",
        "I pasted the Embarko prompt straight into my AI coding agent. Following Embarko's quickstart workflow, my agent bundled the Vite app, registered the project in embarko.json, and shipped SIGNAL live onto its own Embarko URL.",
    ),
    (
        "06_wow_factor",
        "What makes SIGNAL click is the closed loop: paste a real role, spot exact missing skills in seconds, generate a focused sprint, and ship verifiable proof—fast and responsive on both desktop and mobile.",
    ),
    (
        "07_live_product",
        "And here it is running live in production at signal-career-intelligence.embarko.app—hosted and ready to share through Embarko.",
    ),
    (
        "08_ending",
        "SIGNAL—Career Intelligence, live on Embarko. Deploy With Embarko.",
    ),
]


async def synth_segment(seg_id: str, text: str, out_dir: Path):
    mp3_path = out_dir / f"{seg_id}.mp3"
    for attempt in range(5):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
            with open(mp3_path, "wb") as f:
                async for chunk in communicate.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
            if mp3_path.stat().st_size > 5000:
                return mp3_path
        except Exception as e:
            print(f"Retry {attempt+1} for {seg_id}: {e}")
            if mp3_path.exists():
                mp3_path.unlink()
            await asyncio.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"Failed to synthesize {seg_id}")


def get_duration_sec(path: Path, ffprobe_bin: list[str]) -> float:
    cmd = ffprobe_bin + [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())


async def main():
    root = Path(__file__).resolve().parent.parent
    audio_dir = root / "public" / "assets" / "audio_v2"
    audio_dir.mkdir(parents=True, exist_ok=True)

    metadata = []
    for seg_id, text in SEGMENTS:
        mp3_path = await synth_segment(seg_id, text, audio_dir)
        dur = get_duration_sec(mp3_path, ["npx", "remotion", "ffprobe"])
        print(f"{seg_id}: {dur:.2f}s")
        metadata.append(
            {
                "id": seg_id,
                "text": text,
                "file": f"assets/audio_v2/{seg_id}.mp3",
                "durationSec": round(dur, 3),
            }
        )

    meta_path = root / "src" / "voMetadataV2.json"
    meta_path.write_text(json.dumps(metadata, indent=2))
    print(f"Saved metadata to {meta_path}")


if __name__ == "__main__":
    asyncio.run(main())
