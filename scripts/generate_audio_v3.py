import asyncio
import json
import subprocess
import zipfile
from pathlib import Path

import edge_tts

ROOT = Path("/home/antigravity/alif-ustoz")
RULES_DIR = ROOT / "public" / "media" / "audio" / "rules"
TMP_DIR = ROOT / "scripts" / "_tmp_rules"
VOICE = "ar-SA-HamedNeural"

CLIPS = {
    "fatha-ex": "دَ ... رَ",
    "kasra-ex": "دِ ... رِ",
    "zamma-ex": "دُ ... رُ",
    "sukun-ex": "أَبْ ... مَرْ",
    "tashdid-ex": "رَبَّ ... مُحَمَّد",
    "tanvin-ex": "كِتَابًا ... كِتَابٌ",
    "mad-ex": "بَا ... بِي ... بُو",
    "pair-da": "دَ",
    "pair-ro": "رَ",
    "pair-sa": "سَ",
    "pair-so": "صَ",
    "pair-ta": "تَ",
    "pair-to": "طَ",
    "pair-do": "ضَ",
    "pair-ka": "كَ",
    "pair-qo": "قَ",
    "sign-marbuta": "مَدْرَسَة",
    "sign-maqsura": "مُوسَى",
    "sign-hamza": "سَأَلَ",
    "sign-al": "الشَّمْس ... الْقَمَر",
}


async def gen_clip(key: str, text: str, sem: asyncio.Semaphore):
    async with sem:
        out_mp3 = RULES_DIR / f"{key}.mp3"
        if out_mp3.exists() and out_mp3.stat().st_size > 1000:
            return
        raw = TMP_DIR / f"{key}_raw.mp3"
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, VOICE, rate="-38%")
                await comm.save(str(raw))
                break
            except Exception:
                if attempt == 3:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))

        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(raw),
                "-af", "atempo=0.82,apad=pad_dur=0.25",
                "-ac", "1", "-ar", "22050", "-b:a", "48k",
                str(out_mp3),
            ],
            check=True,
        )


async def main():
    RULES_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(2)
    await asyncio.gather(*(gen_clip(k, v, sem) for k, v in CLIPS.items()))
    print(f"Generated {len(CLIPS)} rule & comparison audio clips.")


if __name__ == "__main__":
    asyncio.run(main())
