#!/usr/bin/env python3
"""Build the public CC0 「罐头笑声」 pack from the verified Freesound pack.

Usage:
    python tools/import_cc0_canned_laughter.py --source "<path-to-罐头笑声素材-CC0>"

Requirements: Python 3.10+, numpy, and ffmpeg (or the pip package imageio-ffmpeg).
All 26 raw audience-laughter HQ preview MP3s are decoded to 44.1 kHz / 16-bit /
stereo PCM WAV. Each track is normalised to roughly -20 dBFS RMS with a -1 dBFS
peak ceiling; no trimming, EQ or noise reduction is applied. The original
license evidence and source manifest are copied beside the generated pack.

The source recordings are all verified CC0 1.0 Universal on their Freesound
sound pages. See SOURCE-来源与许可.md inside the generated pack for attribution
and provenance.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "packs" / "canned-laughter"
PACK_ID = "canned-laughter"
PACK_NAME = "罐头笑声"
TARGET_RMS_DBFS = -20.0
PEAK_CEILING_DBFS = -1.0

# Curated Chinese display names for the 26 verified Freesound cues, in the order
# schroedel (8) then ShangusBurger / GameSoundCon 2024 (18).
NAMES = {
    337716: "观众笑声·突出女声咯咯笑",
    337717: "中量观众笑声",
    337718: "较低声量观众笑声",
    337719: "很轻的观众笑声",
    337720: "带热烈掌声的观众笑声",
    337721: "笑到逐渐转为掌声",
    337722: "经典观众席笑声",
    337723: "悠长版观众笑声",
    764166: "稀疏人群咯咯笑",
    764167: "短暂稀疏咯咯笑",
    764168: "人群爆笑反应 01",
    764169: "人群爆笑反应 02",
    764170: "人群爆笑反应 03",
    764171: "人群笑声夹杂交谈",
    764172: "小声的人群爆笑反应",
    764173: "真实哄堂大笑",
    764174: "短促真笑 01",
    764175: "短促真笑",
    764176: "短促真笑后的反应",
    764177: "短促爽朗的大笑",
    764178: "礼貌轻笑 01",
    764179: "礼貌轻笑 02",
    764180: "礼貌轻笑 03",
    764181: "搞怪假笑引发全场真笑",
    764182: "搞怪假笑",
    764183: "稀疏交谈与笑声",
}

# Pools use the generated cue ids 001..026. Every cue belongs to at least one
# themed pool and all 26 are in "all".
POOLS = [
    ("audience", "经典观众席", "schroedel 的 8 条礼堂观众笑声：从轻笑到掌声和悠长余笑", list(range(1, 9))),
    ("giggle", "咯咯轻笑", "礼貌轻笑、稀疏咯咯笑、带交谈的笑声与小声起笑", [1, 3, 4, 9, 10, 14, 15, 21, 22, 23, 26]),
    ("burst", "爆笑反应", "包袱抖响后的短促爆笑、真笑与爽朗大笑", [10, 11, 12, 13, 15, 16, 17, 18, 19, 20]),
    ("roar", "哄堂大笑", "全场真实大笑、笑到鼓掌、悠长余笑和假笑破功", [5, 6, 7, 8, 11, 16, 19, 20, 24]),
    ("fake", "假笑整活", "搞怪假笑，以及假笑破功引发全场真笑", [24, 25]),
]
DEFAULTS = {
    "taskStart": "giggle",
    "taskEnd": "roar",
    "tool.shell": "burst",
    "tool.write": "fake",
    "tool.read": "giggle",
    "tool.research": "roar",
    "tool.delegate": "audience",
    "tool.other": "all",
}


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def ffmpeg_path(explicit: str | None) -> str:
    if explicit:
        return explicit
    try:
        import imageio_ffmpeg  # type: ignore
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        found = shutil.which("ffmpeg")
        if found:
            return found
    raise SystemExit("ffmpeg not found: install ffmpeg or pip install imageio-ffmpeg")


def decode_float_stereo(ffmpeg: str, source: Path) -> np.ndarray:
    result = subprocess.run(
        [ffmpeg, "-hide_banner", "-loglevel", "error", "-i", str(source),
         "-vn", "-ar", "44100", "-ac", "2", "-f", "f32le", "-"],
        capture_output=True, check=True,
    )
    samples = np.frombuffer(result.stdout, dtype="<f4").reshape(-1, 2)
    if samples.size == 0 or not np.isfinite(samples).all():
        raise ValueError(f"empty or non-finite decoded samples: {source}")
    return samples


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True, help="verified 罐头笑声素材-CC0 folder")
    parser.add_argument("--ffmpeg", default=None, help="optional explicit ffmpeg executable")
    args = parser.parse_args()
    source: Path = args.source
    ffmpeg = ffmpeg_path(args.ffmpeg)

    source_manifest = json.loads((source / "manifest.json").read_text(encoding="utf-8"))
    tracks = source_manifest["tracks"]
    if len(tracks) != 26 or any(t["license"] != "CC0 1.0 Universal" or not t["cc0VerifiedOnSoundPage"] for t in tracks):
        raise SystemExit("expected 26 CC0-verified tracks in source manifest")
    if set(NAMES) != {int(t["id"]) for t in tracks}:
        raise SystemExit("display-name map does not match source track ids")
    ordered = sorted(tracks, key=lambda t: (0 if t["uploader"] == "schroedel" else 1, int(t["id"])))
    audio_dir = TARGET / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    for old in audio_dir.glob("*.wav"):
        old.unlink()

    max_peak = 10 ** (PEAK_CEILING_DBFS / 20)
    sounds = []
    build_tracks = []
    for index, track in enumerate(ordered, start=1):
        cue_id = f"{index:03d}"
        source_file = source / track["rawFile"]
        if sha256(source_file.read_bytes()) != track["sha256"]:
            raise SystemExit(f"source hash mismatch: {source_file}")
        samples = decode_float_stereo(ffmpeg, source_file)
        peak = float(np.max(np.abs(samples)))
        rms = float(np.sqrt(np.mean(samples.astype(np.float64) ** 2)))
        peak_dbfs = 20 * math.log10(peak)
        rms_dbfs = 20 * math.log10(rms)
        gain = 10 ** ((TARGET_RMS_DBFS - rms_dbfs) / 20)
        if peak * gain > max_peak:
            gain = max_peak / peak
        gain_db = 20 * math.log10(gain)
        pcm = np.clip(samples.astype(np.float64) * gain, -1.0, 1.0)
        pcm16 = np.round(pcm * 32767.0).astype("<i2")
        out_file = audio_dir / f"{cue_id}.wav"
        with wave.open(str(out_file), "wb") as wav:
            wav.setnchannels(2)
            wav.setsampwidth(2)
            wav.setframerate(44100)
            wav.writeframes(pcm16.tobytes())
        raw_wav = out_file.read_bytes()
        sounds.append({"id": cue_id, "name": f"{cue_id} {NAMES[int(track['id'])]}", "file": f"audio/{cue_id}.wav", "gain": 1.0})
        build_tracks.append({
            "cueId": cue_id,
            "freesoundId": int(track["id"]),
            "title": track["title"],
            "titleZh": NAMES[int(track["id"])],
            "uploader": track["uploader"],
            "pageUrl": track["pageUrl"],
            "license": track["license"],
            "licenseUrl": track["licenseUrl"],
            "sourceRawFile": track["rawFile"],
            "sourceRawSha256": track["sha256"],
            "wavSha256": sha256(raw_wav),
            "wavBytes": len(raw_wav),
            "durationSec": round(len(samples) / 44100, 4),
            "originalPeakDbfs": round(peak_dbfs, 3),
            "originalRmsDbfs": round(rms_dbfs, 3),
            "appliedGainDb": round(gain_db, 3),
            "peakAfterGainDbfs": round(peak_dbfs + gain_db, 3),
            "rmsAfterGainDbfs": round(rms_dbfs + gain_db, 3),
        })
    if len(sounds) != 26:
        raise SystemExit("unexpected cue count")

    pools = []
    covered = set()
    for pid, name, description, ids in POOLS:
        covered.update(ids)
        pools.append({"id": pid, "name": name, "description": description, "sounds": [f"{n:03d}" for n in ids]})
    if covered != set(range(1, 27)):
        raise SystemExit(f"themed pool coverage mismatch: missing {sorted(set(range(1, 27)) - covered)}")
    if any(DEFAULTS[key] not in ({p["id"] for p in pools} | {"all"}) for key in DEFAULTS):
        raise SystemExit("defaults point at an unknown pool")
    pools.append({"id": "all", "name": "全部罐头笑声", "description": "26 条 CC0 观众笑声全池随机", "sounds": [f"{n:03d}" for n in range(1, 27)]})
    manifest = {
        "version": 1,
        "id": PACK_ID,
        "name": PACK_NAME,
        "badge": "26 条 · CC0 1.0 观众笑声",
        "description": "26 条真实观众笑声录音，全部在各自 Freesound 页面核验为 CC0 1.0。含 schroedel 的经典观众席笑声 8 条，以及 ShangusBurger / GameSoundCon 2024 现场 Walla 录制 18 条；转成 44.1 kHz / 16-bit PCM WAV 并按 RMS 统一响度。",
        "sounds": sounds,
        "pools": pools,
        "defaults": DEFAULTS,
    }
    (TARGET / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # Keep complete provenance beside the generated pack.
    for src_rel, dst_name in [
        ("来源与许可.md", "SOURCE-来源与许可.md"),
        ("素材清单.csv", "SOURCE-素材清单.csv"),
        ("manifest.json", "SOURCE-原始manifest.json"),
        ("许可证据/逐条核验记录.json", "SOURCE-许可核验.json"),
    ]:
        shutil.copyfile(source / src_rel, TARGET / dst_name)
    build = {
        "generatedBy": "tools/import_cc0_canned_laughter.py",
        "packId": PACK_ID,
        "packName": PACK_NAME,
        "sourcePackage": "罐头笑声素材-CC0",
        "sourceManifestSha256": sha256((source / "manifest.json").read_bytes()),
        "licenseSummary": source_manifest["licenseSummary"],
        "licenseUrl": source_manifest["licenseUrl"],
        "conversion": {
            "targetFormat": "WAV PCM s16le, 44100 Hz, stereo",
            "decoder": "ffmpeg",
            "targetRmsDbfs": TARGET_RMS_DBFS,
            "peakCeilingDbfs": PEAK_CEILING_DBFS,
            "processing": "gain normalisation only; no trimming, EQ or noise reduction",
        },
        "tracks": build_tracks,
    }
    (TARGET / "BUILD.json").write_text(json.dumps(build, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total_bytes = sum(t["wavBytes"] for t in build_tracks)
    print(f"wrote {len(sounds)} WAVs ({total_bytes} bytes), {len(pools)} pools; every cue in a themed pool and all")


if __name__ == "__main__":
    main()
