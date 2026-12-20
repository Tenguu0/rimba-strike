# Provenance — RIMBA STRIKE v10 (local build, not deployed)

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

## v10 additions (20 Dec 2026, local only)
- Juice curves: easings.net / GSAP-Motion patterns implemented with Phaser 3.90
  tweens (Back/Cubic/Expo/Sine easeOut) — recoil squash, hit-flash scale pop,
  POW capsule pop, stage/checkpoint/clear banner transitions. No new library.
- Particles: Phaser built-in ParticleEmitter (tsparticles pattern from
  animation-repos-avery; Phaser sufficient, no tsparticles install) for
  muzzle/hit/ground dust/explosion/splash, maxParticles cap 220 (90 light),
  counts cut in light mode and FLASH/SHAKE: LOW.
- Accessibility (gameaccessibilityguidelines via game-dev-sites-ozgur):
  FLASH/SHAKE: LOW toggle in lobby + pause, default from
  prefers-reduced-motion, saved; dark backing panel + brighter text for HUD
  contrast; telegraph lines stay visible when flashes are reduced.
- SFX pop.wav / hit.wav / stage.wav: FFmpeg 8.1.2 lavfi synth (sfxr.me
  reference style: pitch sweeps + pink-noise whoosh), loudnorm pass then
  peak-normalized to -14.0 dBFS (volumedetect measured), same ceiling as
  existing SFX, below music (.92) and voice (.78) at in-game gain .42.
- QC: Playwright 1.66.1 + pixelmatch 8.0.0 (pinned in
  ~/workspace/qc-tools-2026-12-20), FFmpeg contact sheet + slideshow.
- v11 cover.jpg (1280x720) + icon.png (512) + icon-192.png: PIL composite dari
  poster/emblem generated yang sudah ada + font game (BigShoulders/InstrumentSans
  OFL); cue chevron tekstur prosedural Phaser Graphics per tipe ancaman.

## v12 additions (21 Dec 2026, LOCAL ONLY — not deployed)
- Backgrounds bg-river/bg-stone/bg-market/bg-fortress.jpg: Muse media image
  generation tool (staging webp 960x544), PIL converted 960x540 JPEG q82
  (105-126 KB each). Stages 4/7/8/9 reuse bg-city/bg-jungle/bg-river with
  flip + colour grade + theme FX (fog/searchlight/lanterns/embers/fireflies).
- Cutscene expression variants arka-{worried,determined,brave,shocked,
  relieved,proud}.png + kala-{furious,menacing,enraged}.png: media image
  generation character sheets (Arka from poster reference), cropped per cell,
  rembg u2netp transparent, PIL trimmed/quantized. Every cutscene beat uses a
  different expression/pose/gaze, crossfaded.
- Boss accessories acc-{mask,hook,croc,magnet,crown,lantern,fog,laser,spike,
  cap}.png: media image generation icon sheet, rembg u2netp, one unique
  accessory per boss. Boss base sprites remain 2 families (guardian/crane)
  differentiated by pattern/name/title/tint/scale/accessory — stated honestly.
- cover.jpg 1280x720 + icon.png 512 + icon-192: PIL composite from the v12
  generated figures/backgrounds + game fonts.
- Cleanup v12: qc v11 artifacts + qc-v11.mjs removed after v12 QC pass.
