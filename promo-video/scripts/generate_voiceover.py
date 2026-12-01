import asyncio
import json
import os
import subprocess
from pathlib import Path
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"
RATE = "+3%"

SEGMENTS = [
    (
        "01_hook",
        "Most job seekers spend months applying into the dark—sending resumes without knowing which skills they're missing, or how close they really are to ready.",
    ),
    (
        "02_intro",
        "Meet SIGNAL—a personal career intelligence workspace that turns vague job requirements into a clear, measurable plan.",
    ),
    (
        "03_role_decoder",
        "Start in the Role Decoder. Paste any job description, and SIGNAL's local rule-based parser extracts key technical requirements—scoring your exact matrix overlap in seconds.",
    ),
    (
        "04_skill_gap",
        "Your Skill Gap Matrix compares where you stand against what the role demands across six engineering domains—highlighting critical gaps before you ever hit apply.",
    ),
    (
        "05_sprint",
        "Next, generate a structured seven, thirty, or ninety-day sprint straight from your gaps—turning strategy into daily, trackable engineering tasks.",
    ),
    (
        "06_proof_vault",
        "Every project, repository, and write-up lives in your Proof Vault—linking real, verifiable outcomes directly to the skills they prove.",
    ),
    (
        "07_interview_analytics",
        "Rehearse with a live timer and STAR rubric in the Interview Lab, and watch your readiness compound in Analytics.",
    ),
    (
        "08_build_story",
        "Engineered with React, TypeScript, Tailwind, and Recharts, SIGNAL runs local-first in your browser—fast, private, and instantly responsive on desktop and mobile.",
    ),
    (
        "09_deployment",
        "From local workspace to live web app—SIGNAL was built and shipped straight to production at signal-career-intelligence.embarko.app with Embarko.",
    ),
    (
        "10_ending",
        "Know where you stand. Ship the proof. SIGNAL—built and deployed with Embarko.",
    ),
]


async def synth_segment(seg_id: str, text: str, out_dir: Path):
    mp3_path = out_dir / f"{seg_id}.mp3"
    if mp3_path.exists() and mp3_path.stat().st_size > 10000:
        return mp3_path, []
    for attempt in range(5):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
            words = []
            with open(mp3_path, "wb") as f:
                async for chunk in communicate.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        words.append(
                            {
                                "text": chunk["text"],
                                "offsetMs": chunk["offset"] / 10000.0,
                                "durationMs": chunk["duration"] / 10000.0,
                            }
                        )
            if mp3_path.stat().st_size > 5000:
                return mp3_path, words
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
    audio_dir = root / "public" / "assets" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    metadata = []
    for seg_id, text in SEGMENTS:
        mp3_path, words = await synth_segment(seg_id, text, audio_dir)
        dur = get_duration_sec(mp3_path, ["npx", "remotion", "ffprobe"])
        print(f"{seg_id}: {dur:.2f}s ({len(words)} words)")
        metadata.append(
            {
                "id": seg_id,
                "text": text,
                "file": f"assets/audio/{seg_id}.mp3",
                "durationSec": round(dur, 3),
                "words": words,
            }
        )

    meta_path = root / "src" / "voMetadata.json"
    meta_path.write_text(json.dumps(metadata, indent=2))
    print(f"Saved metadata to {meta_path}")


if __name__ == "__main__":
    asyncio.run(main())
