# QC v5 — Playwright headless (qc-v5.mjs)
52 PASS / 0 FAIL: viewport matrix (android/iphone/wide/tablet) logo->loading->cutscene->lobby,
canvas fills viewport, portrait overlay, fullscreenElement, L1+L2 natural run, grenade,
touch aim layout, POW rescue x2, checkpoint+save, pause/resume, resize preserves score,
boss1 Guardian + boss2 Crane, ending cutscene, end/high-score, reload persistence, 0 pageerrors.
FPS headless 37 (VM load-dependent; light mode auto-engaged). Realme C53 asli: BELUM terbukti.
Audio measured: music 96.4s -13.56 LUFS-I TP-1.34; voice ~-17 LUFS-I; SFX peak -14dBFS.

# QC v11 — Playwright headless 915x412 (qc-v11.mjs)
38 PASS / 0 FAIL: logo->loading->cutscene->lobby->gameplay, canvas fullscreen,
migrasi save v10 -> kunci stabil skema 2 + backup dua kunci, panel SAVE CODE
ekspor/impor (kode rusak ditolak checksum, kode valid diterima), cue ancaman luar
layar, analog multitouch, touch double jump, POW buff, peluru lambat+cap, pause
SAVE CODE+resume, boss snapshot retry tersimpan, progress HP boss 18/42 tersimpan,
mati respawn arena HP boss tetap, game over -> RETRY BOSS tap boss aktif <2 dtk,
lobby RETRY BOSS, 10 stage 32-59k boss di ujung + retry tersimpan tiap stage,
pixelmatch panel, 0 console/page error, 0 request gagal.
Cleanup: qc-v5..v10.mjs + artefak qc v9/v10 dihapus (6,18 MB), QC ulang ALL PASS.
Realme C53 asli: BELUM terbukti (headless saja).

# QC v12 — Playwright 915x412 tap + desktop 1280x720 (qc-v12.mjs) LOKAL, belum deploy
51 PASS / 0 FAIL (3 run, run terakhir sesudah cleanup): logo->loading->cutscene
4 beat ekspresi beda (worried|determined|shocked+furious|brave+crane-mech,
screenshot tiap beat) ->lobby premium grid 5x2 ->gameplay; hero 114px hitbox
20x67; culling 244/255 objek; banner antre 1 aktif + antrean; cue
enemy/bullet/mortar (stage2 special, types=[mortar x3])/boss; analog
multitouch; touch double jump vy -493 rotasi; POW buff; peluru <=192 cap<=13;
pause/save code ekspor-impor/migrasi v10; boss retry progress 18/42;
10 stage bg 6 gambar 10 tema, 10 pola boss unik + special terpicu tiap boss
(stomp/mortar/charge/hookdrop/rockrain/fan/fogteleport/laser/spikes/kala),
10 accessory unik; pixelmatch panel diff 0; desktop keyboard; 0 console/page
error, 0 request gagal (HP+desktop).
Cleanup: artefak qc v11 + qc-v11.mjs dihapus sesudah QC lolos; repo excl .git
10.001.424 (sebelum v12) -> 14.740.047 (v12+qc lama) -> ~11,5MB sesudah cleanup;
assets 5.855.608 byte.
Kekurangan jujur: realme C53 asli BELUM tes; voice Piper bukan aktor; sprite
dasar boss tetap 2 keluarga (pola/nama/gelar/tint/scale/accessory beda);
video Playwright tidak tersimpan (path ENOENT), bukti screenshot+log.
Skor jujur: Visual 9.3 Gameplay 9.3 Boss 9.2 UI 9.3 Audio 8.9 Performa 9.0
Polish 9.3 = ~9.2/10. Belum 10/10 karena kekurangan di atas.
