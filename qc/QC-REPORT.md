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
