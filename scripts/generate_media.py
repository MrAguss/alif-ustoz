import asyncio
import json
import os
import subprocess
import zipfile
from pathlib import Path

import arabic_reshaper
import edge_tts
from bidi.algorithm import get_display
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/home/antigravity/alif-ustoz")
DATA_FILE = ROOT / "src" / "data" / "letters.json"
AUDIO_DIR = ROOT / "public" / "media" / "audio"
WRITING_DIR = ROOT / "public" / "media" / "writing"
VIDEO_DIR = ROOT / "public" / "media" / "video"
TMP_DIR = ROOT / "scripts" / "_tmp"

FONT_AR = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_UZ = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_UZ_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

VOICE = "ar-SA-HamedNeural"


def shape_ar(text: str) -> str:
    reshaped = arabic_reshaper.reshape(text)
    return get_display(reshaped)


async def gen_tts_file(text: str, out_raw: Path, out_mp3: Path):
    if out_mp3.exists() and out_mp3.stat().st_size > 500:
        return
    comm = edge_tts.Communicate(text, VOICE, rate="-15%")
    await comm.save(str(out_raw))
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(out_raw),
            "-ac", "1", "-ar", "22050", "-b:a", "48k",
            str(out_mp3),
        ],
        check=True,
    )


async def generate_all_audio(letters: list[dict]):
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(5)

    async def task(letter: dict):
        async with sem:
            slug = letter["slug"]
            # Letter name
            raw_name = TMP_DIR / f"{slug}_raw.mp3"
            out_name = AUDIO_DIR / f"{slug}.mp3"
            await gen_tts_file(letter["nameAr"], raw_name, out_name)

            # Fatha sound
            raw_fatha = TMP_DIR / f"{slug}_fatha_raw.mp3"
            out_fatha = AUDIO_DIR / f"{slug}-fatha.mp3"
            await gen_tts_file(letter["vowels"]["fatha"], raw_fatha, out_fatha)

    await asyncio.gather(*(task(l) for l in letters))
    print(f"Generated audio for {len(letters)} letters.")


def draw_letter_card(letter: dict, highlight_idx: int = -1, size=(640, 360)) -> Image.Image:
    w, h = size
    img = Image.new("RGB", (w, h), (250, 248, 244))
    draw = ImageDraw.Draw(img)

    f_title = ImageFont.truetype(FONT_UZ_BOLD, 20)
    f_sub = ImageFont.truetype(FONT_UZ, 13)
    f_ar = ImageFont.truetype(FONT_AR, 58)
    f_label = ImageFont.truetype(FONT_UZ_BOLD, 12)

    # Header bar
    draw.rectangle([0, 0, w, 54], fill=(20, 62, 52))
    draw.text((20, 15), f"{letter['nameUz']} ({letter['soundUz']})", font=f_title, fill=(255, 255, 255))
    ar_title = shape_ar(letter["nameAr"])
    draw.text((w - 110, 12), ar_title, font=ImageFont.truetype(FONT_AR, 24), fill=(214, 240, 224))

    # Direction hint
    draw.text((20, 66), "Yozilish yo'nalishi: O'ngdan chapga  <---", font=f_sub, fill=(168, 74, 38))
    draw.text((w - 220, 66), f"Nuqta: {letter['writingGuide']['dots']}", font=f_sub, fill=(60, 75, 70))

    # 4 form boxes from RIGHT to LEFT: [Oxirida, O'rtasida, Boshida, Alohida]
    forms = [
        ("Oxirida", letter["final"]),
        ("O'rtasida", letter["medial"]),
        ("Boshida", letter["initial"]),
        ("Alohida", letter["isolated"]),
    ]

    margin_x = 20
    gap = 12
    box_w = (w - margin_x * 2 - gap * 3) // 4
    box_y = 96
    box_h = 185

    for idx, (label, glyph) in enumerate(forms):
        x0 = margin_x + idx * (box_w + gap)
        y0 = box_y
        x1 = x0 + box_w
        y1 = y0 + box_h

        is_active = (highlight_idx == idx)
        bg = (232, 246, 239) if is_active else (255, 255, 255)
        border = (20, 120, 88) if is_active else (218, 224, 220)
        bw = 3 if is_active else 1

        draw.rounded_rectangle([x0, y0, x1, y1], radius=12, fill=bg, outline=border, width=bw)

        # Baseline (satr chizig'i)
        baseline_y = y0 + 115
        draw.line([(x0 + 12, baseline_y), (x1 - 12, baseline_y)], fill=(210, 222, 218), width=2)

        # Label
        draw.text((x0 + 12, y0 + 10), label, font=f_label, fill=(70, 90, 82))

        # RTL arrow on top right of box
        draw.line([(x1 - 18, y0 + 18), (x1 - 44, y0 + 18)], fill=(190, 90, 50), width=2)
        draw.polygon([(x1 - 44, y0 + 18), (x1 - 37, y0 + 14), (x1 - 37, y0 + 22)], fill=(190, 90, 50))

        # Arabic glyph centered
        shaped = shape_ar(glyph)
        bbox = draw.textbbox((0, 0), shaped, font=f_ar)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        gx = x0 + (box_w - tw) // 2 - bbox[0]
        gy = baseline_y - th // 2 - bbox[1] - 6
        draw.text((gx, gy), shaped, font=f_ar, fill=(18, 36, 30))

    # Footer guide
    draw.rounded_rectangle([20, 295, w - 20, 345], radius=10, fill=(240, 244, 241), outline=(218, 226, 221))
    guide_text = letter["writingGuide"]["linePosition"]
    draw.text((34, 312), f"Satr holati: {guide_text}", font=f_sub, fill=(40, 58, 52))

    return img


def generate_visuals(letters: list[dict]):
    WRITING_DIR.mkdir(parents=True, exist_ok=True)
    VIDEO_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    for letter in letters:
        slug = letter["slug"]
        webp_path = WRITING_DIR / f"{slug}.webp"
        if not webp_path.exists():
            card = draw_letter_card(letter, highlight_idx=-1, size=(640, 360))
            card.save(webp_path, "WEBP", quality=82, method=6)

        mp4_path = VIDEO_DIR / f"{slug}.mp4"
        if not mp4_path.exists():
            # 4 frames highlighting from Right to Left: index 3 (Alohida), 2 (Boshida), 1 (O'rtasida), 0 (Oxirida)
            order = [3, 2, 1, 0]
            frame_dir = TMP_DIR / slug
            frame_dir.mkdir(parents=True, exist_ok=True)
            for step, h_idx in enumerate(order):
                frame = draw_letter_card(letter, highlight_idx=h_idx, size=(480, 270))
                frame.save(frame_dir / f"f_{step}.png")

            audio_path = AUDIO_DIR / f"{slug}.mp3"
            cmd = [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", "1",
                "-i", str(frame_dir / "f_%d.png"),
                "-i", str(audio_path),
                "-c:v", "libx264", "-preset", "fast", "-crf", "30",
                "-pix_fmt", "yuv420p", "-r", "12",
                "-c:a", "aac", "-b:a", "48k",
                "-shortest",
                str(mp4_path),
            ]
            subprocess.run(cmd, check=True)

    print(f"Generated WebP cards and compact MP4 videos for {len(letters)} letters.")


def create_zip_bundle():
    zip_path = ROOT / "public" / "media" / "alif-ustoz-media.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for folder in [AUDIO_DIR, WRITING_DIR, VIDEO_DIR]:
            for file in sorted(folder.glob("*")):
                zf.write(file, arcname=f"{folder.name}/{file.name}")
    size_kb = zip_path.stat().st_size / 1024
    print(f"Created compressed media bundle: {zip_path.name} ({size_kb:.1f} KB)")


async def main():
    letters = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    await generate_all_audio(letters)
    generate_visuals(letters)
    create_zip_bundle()


if __name__ == "__main__":
    asyncio.run(main())
