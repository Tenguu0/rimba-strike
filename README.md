# RIMBA STRIKE — Jungle Run-and-Gun

![Rimba Strike cover](cover.jpg)

Original run-and-gun game by Zulfan Amin Taufiq (Tenguu_0) + muse.ai.
Arka, the last runner of the Kapuas, fights Warlord Kala: free the prisoners,
drop the Rimba Guardian as it wakes, then break Kala's crane mech at Pelabuhan Senja.

Play: https://tenguu0.github.io/rimba-strike/ (landscape, full screen)

- Flow: logo → loading poster → voiced cutscene → lobby → gameplay → ending cutscene.
- 10 epic-long stages (32,000-59,000 px, boss only at the far end), 4 checkpoints
  per stage, save + Continue, progressive stage unlock, high score.
- v12 (LOCAL, not deployed): 10 bosses with 10 different patterns/gimmicks
  (stomp, mortar+shield, crocodile charge, hook crate-drop, rock rain, neon
  fan spiral, fog teleport slam, laser sweep, spike columns, Kala combined
  phases + enrage), unique name/title/tint/accessory per boss; 6 backgrounds /
  10 stage themes; banner queue anti-overlap; premium glass lobby with 5x2
  stage grid; cutscene expressions change every beat; bigger figures;
  world culling + sustained-FPS light mode for weak phones.
- v11: versioned save (stable key + two-key backup + migration from v5-v10 saves),
  export/import SAVE CODE (lobby/pause/end, move progress between phones),
  off-screen threat cues (edge arrows for enemies/bullets/mortars/boss + audio pair),
  fast boss retry with saved boss-HP progress (floor 30%, score snapshot anti-farm).
- v10: easings.net/GSAP-Motion juice (recoil, hit-flash pop, capsule pop, stage
  transitions) via Phaser tweens; Phaser particle emitters (muzzle/hit/dust/
  explosion/splash, capped + light mode); FLASH/SHAKE: LOW accessibility toggle
  (lobby + pause, defaults from prefers-reduced-motion) and high-contrast HUD;
  new pop/hit/stage SFX synthesized with FFmpeg, peak-normalized under the music.
- Grenades, POW rescue, weapon pickups, exploding barrels, moving platforms,
  swinging crane hook, mortar volleys, shield phases, stomp shockwave.
- Controls: arrows/AD move, up/down aim, Space/Z jump, X/J fire, K grenade,
  P pause, M mute. Phone: on-screen buttons, left-hand mirror option in lobby/pause.
- Built with Phaser 3.90; generated sprite/poster/logo art; 96 s procedural
  chiptune loop + Piper character voices, loudness-measured (see PROVENANCE.md).
