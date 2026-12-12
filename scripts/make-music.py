#!/usr/bin/env python3
"""Nhạc nền tổng hợp cho đấu trường. File wav giữ nguyên trong APK, không nén."""
import os
import wave

import numpy as np

SR = 44100
OUTS = [
    os.environ.get("MUSIC_DIR", ""),
]


def song(path, seconds, bpm, scale, kick_steps, gain):
    beat = int(SR * 60 / bpm)
    beats = int(seconds * SR) // beat
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if os.path.exists(path) and os.path.getsize(path) > seconds * SR * 3:
        print("keep", path, os.path.getsize(path))
        return
    rng = np.random.default_rng(abs(hash(path)) % (2**32))
    with wave.open(path, "w") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        for i in range(beats):
            n = beat
            t = np.arange(n, dtype=np.float32) / SR
            y = np.zeros(n, dtype=np.float32)
            step = i % 4
            if step in kick_steps:
                y += np.sin(2 * np.pi * (78 - 90 * np.clip(t, 0, 0.2)) * t) * np.exp(-t * 7) * 0.55
            if step == 2:
                y += rng.uniform(-1, 1, n).astype(np.float32) * np.exp(-t * 16) * 0.22
            root = scale[(i // 4) % len(scale)]
            y += np.sin(2 * np.pi * root * t) * (0.16 + 0.05 * np.sin(2 * np.pi * 2 * t))
            note = scale[(i * 2 + (i // 8)) % len(scale)] * 2
            att = np.minimum(1, t * 50) * np.exp(-t * (2.2 if step % 2 == 0 else 3.4))
            y += np.sin(2 * np.pi * note * t) * att * 0.14
            y += np.sin(2 * np.pi * note * 2 * t) * att * 0.04
            if step % 2 == 1:
                y += rng.uniform(-1, 1, n).astype(np.float32) * np.exp(-t * 36) * 0.07
            y *= gain
            y = np.clip(y, -1, 1)
            left = (y * 32000).astype(np.int16)
            right = np.empty_like(left)
            right[:18] = left[:18]
            right[18:] = (left[:-18] * 0.92 + left[18:] * 0.08).astype(np.int16)
            stereo = np.empty(n * 2, dtype=np.int16)
            stereo[0::2] = left
            stereo[1::2] = right
            handle.writeframes(stereo.tobytes())
    print(path, os.path.getsize(path))


def main():
    dirs = [p for p in os.environ.get("MUSIC_DIRS", "").split(":") if p]
    menu = [392, 440, 494, 523, 587, 659]
    fight = [330, 392, 440, 494, 587, 659]
    boss = [262, 311, 349, 392, 466, 523]
    jobs = [
        ("menu.wav", 147, 100, menu, (0,), 0.72),
        ("fight.wav", 238, 132, fight, (0, 2), 0.8),
        ("boss.wav", 181, 90, boss, (0, 3), 0.84),
    ]
    for folder in dirs:
        for name, seconds, bpm, scale, kicks, gain in jobs:
            song(os.path.join(folder, name), seconds, bpm, scale, kicks, gain)


if __name__ == "__main__":
    main()
