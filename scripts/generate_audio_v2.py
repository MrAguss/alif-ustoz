import asyncio
import json
import subprocess
import zipfile
from pathlib import Path

import edge_tts

ROOT = Path("/home/antigravity/alif-ustoz")
DATA_FILE = ROOT / "src" / "data" / "letters.json"
AUDIO_DIR = ROOT / "public" / "media" / "audio"
WORDS_DIR = AUDIO_DIR / "words"
WRITING_DIR = ROOT / "public" / "media" / "writing"
VIDEO_DIR = ROOT / "public" / "media" / "video"
TMP_DIR = ROOT / "scripts" / "_tmp"

VOICE = "ar-SA-HamedNeural"


async def gen_tts_file(
    text: str,
    out_raw: Path,
    out_mp3: Path,
    rate: str = "-38%",
    tempo: float = 0.78,
    pad_sec: float = 0.35,
):
    if out_mp3.exists() and out_mp3.stat().st_size > 1000:
        return
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(text, VOICE, rate=rate)
            await comm.save(str(out_raw))
            break
        except Exception:
            if attempt == 3:
                raise
            await asyncio.sleep(1.5 * (attempt + 1))

    af = f"atempo={tempo},apad=pad_dur={pad_sec}"
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(out_raw),
            "-af", af,
            "-ac", "1", "-ar", "22050", "-b:a", "48k",
            str(out_mp3),
        ],
        check=True,
    )


async def generate_all_audio(letters: list[dict]):
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    WORDS_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(2)

    async def task(letter: dict):
        async with sem:
            slug = letter["slug"]
            name_text = f"{letter['nameAr']} ... {letter['nameAr']}"
            await gen_tts_file(
                name_text,
                TMP_DIR / f"{slug}_raw.mp3",
                AUDIO_DIR / f"{slug}.mp3",
                rate="-42%",
                tempo=0.75,
                pad_sec=0.35,
            )

            for v_key in ("fatha", "kasra", "zamma"):
                v_text = letter["vowels"][v_key]
                await gen_tts_file(
                    v_text,
                    TMP_DIR / f"{slug}_{v_key}_raw.mp3",
                    AUDIO_DIR / f"{slug}-{v_key}.mp3",
                    rate="-40%",
                    tempo=0.78,
                    pad_sec=0.35,
                )

            for idx, ex in enumerate(letter["examples"]):
                await gen_tts_file(
                    ex["word"],
                    TMP_DIR / f"{slug}_w{idx}_raw.mp3",
                    WORDS_DIR / f"{slug}-{idx}.mp3",
                    rate="-30%",
                    tempo=0.88,
                    pad_sec=0.25,
                )

    await asyncio.gather(*(task(l) for l in letters))
    print(f"Generated slow letter, vowel, and example word audios for {len(letters)} letters.")


def create_zip_bundle():
    zip_path = ROOT / "public" / "media" / "alif-ustoz-media.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for folder in [AUDIO_DIR, WORDS_DIR, WRITING_DIR, VIDEO_DIR]:
            for file in sorted(folder.glob("*")):
                if file.is_file():
                    rel = file.relative_to(ROOT / "public" / "media")
                    zf.write(file, arcname=str(rel))
    size_kb = zip_path.stat().st_size / 1024
    print(f"Updated media bundle: {zip_path.name} ({size_kb:.1f} KB)")


async def main():
    letters = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    await generate_all_audio(letters)
    create_zip_bundle()


if __name__ == "__main__":
    asyncio.run(main())
