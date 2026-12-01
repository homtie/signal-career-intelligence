import time
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "raw_recordings" / "09_embarko_prompt"
OUT_PATH = ROOT / "public" / "assets" / "clips" / "09_embarko_prompt.mp4"
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)


def smooth_scroll(page, y_target: int, steps: int = 24, delay: float = 0.03):
    current = page.evaluate("window.scrollY")
    delta = (y_target - current) / steps
    for i in range(1, steps + 1):
        page.evaluate(f"window.scrollTo(0, {int(current + delta * i)})")
        time.sleep(delay)


def main():
    for f in RAW_DIR.glob("*.webm"):
        f.unlink()

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            headless=True,
        )
        context = browser.new_context(
            viewport={"width": 1280, "height": 800},
            device_scale_factor=1,
            record_video_dir=str(RAW_DIR),
            record_video_size={"width": 1280, "height": 800},
        )
        page = context.new_page()
        page.goto("https://embarko.ai", wait_until="networkidle")
        time.sleep(1.3)

        # Click "Copy deployment prompt" button on hero -> flips to "Paste in your agent"
        copy_btn = page.get_by_role("button", name="Copy deployment prompt").first
        if copy_btn.is_visible():
            copy_btn.click()
            time.sleep(1.5)

        # Scroll down smoothly using wheel events so nested scroll containers also scroll
        for _ in range(12):
            page.mouse.wheel(0, 90)
            time.sleep(0.06)
        time.sleep(2.0)

        # Scroll back up and open the Cursor / Agent modal if clickable
        for _ in range(12):
            page.mouse.wheel(0, -90)
            time.sleep(0.05)
        time.sleep(0.8)
        cursor_btn = page.locator("button[title*='Cursor' i], button[aria-label*='Cursor' i]").first
        if cursor_btn.count() > 0 and cursor_btn.is_visible():
            cursor_btn.click()
            time.sleep(2.0)

        video_path = Path(page.video.path())
        context.close()
        browser.close()

    subprocess.run(
        [
            "npx",
            "remotion",
            "ffmpeg",
            "-y",
            "-i",
            str(video_path),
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
            str(OUT_PATH),
        ],
        cwd=str(ROOT),
        check=True,
    )
    print(f"Recorded & converted: {OUT_PATH}")


if __name__ == "__main__":
    main()
