# Provenance — RIMBA STRIKE v5

All art/audio below was produced for this game; no third-party game assets.

## Images (Muse media image generation tool, processed locally with PIL)
- `assets/logo-emblem.png` — painted brass jungle badge (rifle + machete), black-keyed, quantized.
- `assets/poster.jpg` — painted key art: Arka on rope bridge, Guardian, drones, port (loading/lobby/ending).
- `assets/boss2*.png` — Kala's crane mech sprite sheet (idle/fire/mortar/damaged), magenta-keyed (`tools/process_v5.py`).
- `assets/hero-grenade.png`, `soldier2/3.png`, `pow-tied/free.png`, `grenade.png`, `mortar.png`, `medcrate.png` — extra sprite sheet, magenta-keyed.
- Earlier v1–v4 sprites/backgrounds: AI-generated sprite sheets, magenta-keyed (`tools/process_sprites.py`).
- Raw generations are NOT shipped in the Pages repo (removed `assets-raw/`, `assets-raw-v5/` after deploy verification).

## Audio
- Music: original procedural chiptune composition, 96.4 s, sectioned arrangement
  (`tools/make_audio_v5.py`, numpy synth), mastered with ffmpeg loudnorm:
  measured **-13.56 LUFS-I, TP -1.34 dBTP** on the shipped MP3.
- Voice: Piper TTS (local) — en_US-ryan (Arka), en_GB-alan pitch-shifted (Kala),
  en_US-amy (narrator); 16 lines, loudnorm to about **-17 LUFS-I**, TP ≤ -1.6 dBTP.
- SFX: procedural synth WAVs, peak-normalized to **-14 dBFS**.
- In-game gain order (measured files × gain): music (.92) > voice (.78) > SFX (.42);
  voice ducks music to .38 and restores after.

## Fonts (SIL Open Font License 1.1, license files shipped in `assets/fonts/`)
- Big Shoulders Bold (display), Instrument Sans Regular/Bold (UI).

## Engine
- Phaser 3.90 (`phaser.min.js`, MIT license — see LICENSE).
