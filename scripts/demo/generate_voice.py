from __future__ import annotations

import json
import math
import random
import re
import subprocess
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCENES_PATH = ROOT / "demo" / "scenes.json"
PUBLIC_DIR = ROOT / "public" / "demo"
VOICE_DIR = PUBLIC_DIR / "voice"
VIDEO_MANIFEST = ROOT / "video" / "manifest.generated.json"
EDGE_TTS = ROOT / ".venv" / "Scripts" / "python.exe"


def generate_meme_beat(path: Path, duration: float) -> None:
    sample_rate = 44100
    total_samples = int((duration + 0.5) * sample_rate)
    beat_seconds = 60 / 150
    random.seed(2026)
    notes = [73.42, 87.31, 98.00, 110.00]
    melody = [293.66, 349.23, 392.00, 440.00, 392.00, 349.23, 523.25, 440.00]
    samples = [0.0] * total_samples

    def add_tone(start: float, length: float, frequency: float, gain: float, kind: str = "sine") -> None:
        first = int(start * sample_rate)
        count = min(int(length * sample_rate), total_samples - first)
        phase = 0.0
        for index in range(max(0, count)):
            t = index / sample_rate
            envelope = math.exp(-5.5 * t / max(length, 0.01))
            if kind == "kick":
                freq = frequency * (1.7 - 0.7 * min(1, t / 0.09))
                phase += 2 * math.pi * freq / sample_rate
                value = math.sin(phase)
            elif kind == "square":
                value = 1.0 if math.sin(2 * math.pi * frequency * t) >= 0 else -1.0
            else:
                value = math.sin(2 * math.pi * frequency * t) + 0.25 * math.sin(4 * math.pi * frequency * t)
            samples[first + index] += value * envelope * gain

    def add_noise(start: float, length: float, gain: float) -> None:
        first = int(start * sample_rate)
        count = min(int(length * sample_rate), total_samples - first)
        previous = 0.0
        for index in range(max(0, count)):
            t = index / sample_rate
            raw = random.uniform(-1, 1)
            bright = raw - previous * 0.72
            previous = raw
            envelope = math.exp(-11 * t / max(length, 0.01))
            samples[first + index] += bright * envelope * gain

    beats = math.ceil(duration / beat_seconds)
    for beat in range(beats):
        start = beat * beat_seconds
        bar_step = beat % 4
        add_tone(start, 0.23, 62, 0.34, "kick")
        add_tone(start, beat_seconds * 0.92, notes[(beat // 4) % len(notes)], 0.075, "square")
        if bar_step in (1, 3):
            add_noise(start, 0.16, 0.19)
            add_tone(start, 0.18, 135, 0.14, "kick")
        for half in (0, 0.5):
            add_noise(start + half * beat_seconds, 0.045, 0.055)
        if beat % 2 == 0:
            note = melody[(beat // 2) % len(melody)]
            add_tone(start + 0.5 * beat_seconds, 0.22, note, 0.075)

    peak = max(max(abs(value) for value in samples), 0.001)
    scale = 0.88 / peak
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as audio:
        audio.setnchannels(1)
        audio.setsampwidth(2)
        audio.setframerate(sample_rate)
        frames = bytearray()
        for value in samples:
            frames.extend(int(max(-1, min(1, value * scale)) * 32767).to_bytes(2, "little", signed=True))
        audio.writeframes(frames)


def timestamp_seconds(value: str) -> float:
    hours, minutes, rest = value.replace(",", ".").split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(rest)


def parse_srt(path: Path) -> tuple[list[dict], float]:
    text = path.read_text(encoding="utf-8-sig")
    blocks = re.split(r"\r?\n\s*\r?\n", text.strip())
    cues: list[dict] = []
    duration = 0.0
    for block in blocks:
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        timing_index = next((i for i, line in enumerate(lines) if "-->" in line), None)
        if timing_index is None:
            continue
        start_raw, end_raw = [part.strip() for part in lines[timing_index].split("-->")]
        start = timestamp_seconds(start_raw)
        end = timestamp_seconds(end_raw)
        caption = " ".join(lines[timing_index + 1 :]).strip()
        if caption:
            cues.append({"text": caption, "start": start, "end": end})
        duration = max(duration, end)
    return cues, duration


def main() -> None:
    config = json.loads(SCENES_PATH.read_text(encoding="utf-8"))
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    VIDEO_MANIFEST.parent.mkdir(parents=True, exist_ok=True)

    absolute_captions: list[dict] = []
    rendered_scenes: list[dict] = []
    cursor = 0.0
    voice_offset = float(config.get("voiceOffset", 0.45))

    for scene in config["scenes"]:
        media_path = VOICE_DIR / f"{scene['id']}.mp3"
        subtitle_path = VOICE_DIR / f"{scene['id']}.srt"
        command = [
            str(EDGE_TTS),
            "-m",
            "edge_tts",
            "--voice",
            config["voice"],
            "--rate",
            config.get("rate", "+0%"),
            "--pitch",
            config.get("pitch", "+0Hz"),
            "--text",
            scene["narration"],
            "--write-media",
            str(media_path),
            "--write-subtitles",
            str(subtitle_path),
        ]
        print(f"Generating English voice: {scene['id']}")
        subprocess.run(command, cwd=ROOT, check=True)
        cues, audio_duration = parse_srt(subtitle_path)
        duration = max(float(scene.get("minDuration", 0)), audio_duration + voice_offset + 0.9)

        output_scene = {
            **scene,
            "start": round(cursor, 3),
            "duration": round(duration, 3),
            "audioDuration": round(audio_duration, 3),
            "voiceOffset": voice_offset,
            "audio": f"demo/voice/{scene['id']}.mp3",
        }
        rendered_scenes.append(output_scene)
        for cue in cues:
            absolute_captions.append(
                {
                    "text": cue["text"],
                    "start": round(cursor + voice_offset + cue["start"], 3),
                    "end": round(cursor + voice_offset + cue["end"], 3),
                    "scene": scene["id"],
                }
            )
        cursor += duration

    manifest = {
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "totalDuration": round(cursor, 3),
        "videoTrimStart": 0,
        "video": "demo/raw/demo.webm",
        "voice": config["voice"],
        "music": "demo/music/meme-beat.wav",
        "scenes": rendered_scenes,
        "captions": absolute_captions,
    }
    generate_meme_beat(PUBLIC_DIR / "music" / "meme-beat.wav", cursor)
    VIDEO_MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (PUBLIC_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Voice and timing manifest ready: {cursor:.1f}s")


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
