import os
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "https://signal-career-intelligence.embarko.app"
ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "raw_recordings"
OUT_DIR = ROOT / "public" / "assets" / "clips"
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)


def smooth_scroll(page, y_target: int, steps: int = 24, delay: float = 0.03):
    current = page.evaluate("window.scrollY")
    delta = (y_target - current) / steps
    for i in range(1, steps + 1):
        page.evaluate(f"window.scrollTo(0, {int(current + delta * i)})")
        time.sleep(delay)


def convert_webm_to_mp4(webm_path: Path, mp4_path: Path):
    cmd = [
        "npx",
        "remotion",
        "ffmpeg",
        "-y",
        "-i",
        str(webm_path),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "18",
        "-preset",
        "fast",
        "-r",
        "30",
        "-an",
        str(mp4_path),
    ]
    subprocess.run(cmd, cwd=str(ROOT), check=True)


def record_clip(p, name: str, width: int, height: int, is_mobile: bool, actions):
    clip_raw_dir = RAW_DIR / name
    clip_raw_dir.mkdir(parents=True, exist_ok=True)
    for f in clip_raw_dir.glob("*.webm"):
        f.unlink()

    browser = p.chromium.launch(
        executable_path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        headless=True,
    )
    context = browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=1,
        is_mobile=is_mobile,
        has_touch=is_mobile,
        record_video_dir=str(clip_raw_dir),
        record_video_size={"width": width, "height": height},
    )
    page = context.new_page()
    page.goto(URL, wait_until="networkidle")
    time.sleep(1.0)
    actions(page)
    time.sleep(0.8)

    video_path = Path(page.video.path())
    context.close()
    browser.close()

    mp4_path = OUT_DIR / f"{name}.mp4"
    convert_webm_to_mp4(video_path, mp4_path)
    print(f"Recorded & converted: {mp4_path}")


def act_workspace(page):
    time.sleep(1.2)
    smooth_scroll(page, 380, steps=28, delay=0.04)
    time.sleep(0.7)
    # Click first priority task checkbox
    task_btn = page.locator("text=Build ViT Patch Embedding & Class Token Encoder in PyTorch").first
    if task_btn.is_visible():
        task_btn.click()
        time.sleep(1.6)
    smooth_scroll(page, 820, steps=24, delay=0.04)
    time.sleep(1.0)


def act_role_decoder(page):
    page.get_by_role("button", name="Role Decoder").first.click()
    time.sleep(1.2)
    preset = page.locator("text=LLM & RAG Systems Engineer").first
    preset.click()
    time.sleep(0.9)
    parse_btn = page.get_by_role("button", name="Parse & Compare with Matrix")
    parse_btn.click()
    time.sleep(1.8)
    smooth_scroll(page, 260, steps=24, delay=0.04)
    time.sleep(1.8)
    smooth_scroll(page, 620, steps=24, delay=0.04)
    time.sleep(1.2)


def act_skill_gap(page):
    page.get_by_role("button", name="Skill Gap").first.click()
    time.sleep(1.5)
    smooth_scroll(page, 220, steps=24, delay=0.04)
    time.sleep(1.2)
    critical_btn = page.locator("button:has-text('Critical')").first
    if critical_btn.is_visible():
        critical_btn.click()
        time.sleep(1.2)
    smooth_scroll(page, 540, steps=24, delay=0.04)
    time.sleep(1.4)


def act_sprint(page):
    page.get_by_role("button", name="Sprint", exact=True).first.click()
    time.sleep(1.3)
    smooth_scroll(page, 280, steps=24, delay=0.04)
    time.sleep(1.0)
    # Toggle a task checkbox in Sprint Planner
    task_card = page.locator("text=Build ViT Patch Embedding & Class Token Encoder in PyTorch").first
    if task_card.is_visible():
        task_card.click()
        time.sleep(1.5)
    smooth_scroll(page, 600, steps=24, delay=0.04)
    time.sleep(1.2)


def act_proof_vault(page):
    page.get_by_role("button", name="Proof Vault").first.click()
    time.sleep(1.4)
    smooth_scroll(page, 280, steps=26, delay=0.04)
    time.sleep(1.6)
    smooth_scroll(page, 680, steps=26, delay=0.04)
    time.sleep(1.4)


def act_interview_analytics(page):
    page.get_by_role("button", name="Interview Lab").first.click()
    time.sleep(1.2)
    # Click timer play button
    play_btn = page.locator("button:has(svg.lucide-play)").first
    if play_btn.is_visible():
        play_btn.click()
        time.sleep(1.0)
    # Expand STAR reference guide
    guide_btn = page.locator("text=Reveal Reference Study Guide").first
    if guide_btn.is_visible():
        guide_btn.click()
        time.sleep(1.2)
    smooth_scroll(page, 280, steps=20, delay=0.03)
    time.sleep(1.2)
    # Switch to Analytics
    smooth_scroll(page, 0, steps=12, delay=0.02)
    page.get_by_role("button", name="Analytics").first.click()
    time.sleep(1.8)
    smooth_scroll(page, 240, steps=20, delay=0.04)
    time.sleep(1.4)


def act_mobile(page):
    time.sleep(1.2)
    smooth_scroll(page, 420, steps=26, delay=0.04)
    time.sleep(1.0)
    smooth_scroll(page, 0, steps=18, delay=0.03)
    time.sleep(0.7)
    menu_btn = page.locator("button:has(svg.lucide-menu)").first
    if menu_btn.is_visible():
        menu_btn.click()
        time.sleep(1.0)
        page.locator("button:visible:has-text('Role Decoder')").first.click()
        time.sleep(1.4)
        smooth_scroll(page, 300, steps=22, delay=0.04)
        time.sleep(1.2)


def act_deploy(page):
    time.sleep(1.8)
    smooth_scroll(page, 180, steps=20, delay=0.04)
    time.sleep(1.8)


def main():
    with sync_playwright() as p:
        clips = [
            ("01_workspace", 1280, 800, False, act_workspace),
            ("02_role_decoder", 1280, 800, False, act_role_decoder),
            ("03_skill_gap", 1280, 800, False, act_skill_gap),
            ("04_sprint", 1280, 800, False, act_sprint),
            ("05_proof_vault", 1280, 800, False, act_proof_vault),
            ("06_interview_analytics", 1280, 800, False, act_interview_analytics),
            ("07_mobile", 430, 932, True, act_mobile),
            ("08_deploy", 1280, 800, False, act_deploy),
        ]
        for name, w, h, mob, fn in clips:
            out_file = OUT_DIR / f"{name}.mp4"
            if out_file.exists() and out_file.stat().st_size > 10000:
                print(f"Skipping existing {name}.mp4")
                continue
            record_clip(p, name, w, h, mob, fn)


if __name__ == "__main__":
    main()
