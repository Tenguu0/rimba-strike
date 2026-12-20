// RIMBA STRIKE v12 — 10 boss pola beda + accessory unik, 10 tema background,
// banner antre anti-overlap, lobby premium, cutscene ekspresi berubah tiap beat,
// figur besar, culling + LIGHT HP lemah. Lokal, belum deploy.
// RIMBA STRIKE v11 — original run-and-gun. Phaser 3.90, generated sprite art, landscape.
// v11 (analisa scan 24 jam): save berversi kunci stabil + backup dua kunci + ekspor/impor
// save code, cue ancaman luar layar (musuh/peluru/mortar/boss), retry boss cepat dengan
// progress HP boss tersimpan. v10: easings.net/GSAP-Motion juice curves via Phaser tweens,
// Phaser particle emitters (pola tsparticles, tanpa library baru), aksesibilitas
// gameaccessibilityguidelines (kurangi flash/shake + kontras HUD), SFX FFmpeg synth.
// Story: Arka, last runner of the Kapuas, vs Warlord Kala who seized Pelabuhan Senja
// and woke the Rimba Guardian. Logo -> loading -> cutscene -> lobby -> gameplay.
let W=960,H=540,GROUND=478; const VERSION='v12';
const FONT='BigShoulders',UIFONT='InstrumentSans';
function computeSize(){const vv=window.visualViewport;const aw=(vv?vv.width:innerWidth)||960,ah=(vv?vv.height:innerHeight)||540;const ar=aw/Math.max(1,ah);
 if(ar>=16/9){H=460;W=Math.min(990,Math.max(820,Math.round(460*ar)));}else{W=820;H=Math.min(590,Math.max(460,Math.round(820/ar)));}
 // PERF (kritik Zulfan 22:16): internal resolution capped ~1080x640 max; canvas CSS fills screen
 GROUND=H-62; return{w:W,h:H};}
computeSize();
// 10 EPIC-LONG stages (kritik Zulfan 20 Des 10:14: v6 masih kependekan, baru jalan
// sebentar sudah ketemu boss): world 32.000-59.000px, traverse murni 118-217 dtk pada
// speed 272, main nyata +-7-15 menit/stage. Boss HANYA di ujung sesudah perjalanan
// panjang: banyak gelombang musuh, obstacle, pit, POW, checkpoint berkala tiap ~8.000px.
const BOSSES=[
 {pattern:'stomp',family:'guardian',name:'RIMBA GUARDIAN',title:'The Waking Root',acc:'acc-mask',tint:0xffffff,scale:1.02,spread:.16,shot:1850,special:4400},
 {pattern:'mortar',family:'crane',name:"KALA'S CRANE MECH",title:'Iron Rain of the Port',acc:'acc-hook',tint:0xffffff,scale:1.26,spread:.14,shot:1850,special:4400},
 {pattern:'charge',family:'guardian',name:'BUAYA SUNGAI',title:'River Warden',acc:'acc-croc',tint:0xb9ffb0,scale:1.0,spread:.1,shot:2100,special:4200},
 {pattern:'hookdrop',family:'crane',name:'DEREK BESI',title:'Iron Pier Crane',acc:'acc-magnet',tint:0xffd9a3,scale:1.22,spread:.08,shot:2000,special:4300},
 {pattern:'rockrain',family:'guardian',name:'PENJAGA BATU',title:'Stone Warden',acc:'acc-crown',tint:0xd8d2ff,scale:1.06,spread:.2,shot:1950,special:4500},
 {pattern:'fan',family:'crane',name:'RAJA PASAR MALAM',title:'Neon Crane',acc:'acc-lantern',tint:0xffc2dd,scale:1.24,spread:.3,shot:2200,special:4600},
 {pattern:'fogteleport',family:'guardian',name:'PENJAGA RAWA',title:'Fog Warden',acc:'acc-fog',tint:0xbfe8ff,scale:1.0,spread:.12,shot:2000,special:4400},
 {pattern:'laser',family:'crane',name:'MENARA DEREK',title:'Tower Crane',acc:'acc-laser',tint:0xffe9a3,scale:1.28,spread:.06,shot:2150,special:4700},
 {pattern:'spikes',family:'guardian',name:'PENJAGA JEMBATAN',title:'Bridge Warden',acc:'acc-spike',tint:0xffc9a3,scale:1.04,spread:.18,shot:1900,special:4300},
 {pattern:'kala',family:'crane',name:'WARLORD KALA',title:'The Last Stand',acc:'acc-cap',tint:0xffb3ab,scale:1.32,spread:.24,shot:1650,special:3800}];
const STAGE_BG=['bg-jungle','bg-city','bg-river','bg-city','bg-stone','bg-market','bg-jungle','bg-city','bg-river','bg-fortress'];
const STAGE_THEME=['fireflies','gulls','crocfin','weld','leaves','lanterns','fog','searchlight','ropes','embers'];
function makeLevel(i){
 const city=i%2===1, world=32000+i*3000;
 const names=['RIMBA KAPUAS','PELABUHAN SENJA','SUNGAI BUAYA','DERMAGA BESI','HUTAN BATU','PASAR MALAM','RAWA KABUT','MENARA DEREK','JEMBATAN PUTUS','BENTENG KALA'];
 const subs=['The Guardian wakes at the river','Break the dock patrol','Cross the crocodile current','Hold the iron pier','Stone traps in the deep green','Neon ambush at the night market','Fog, spikes and silent turrets','Climb under the crane guns','One bridge. No retreat.','Warlord Kala makes his last stand'];
 const pits=[],plats=[],covers=[],spikes=[],turrets=[],pows=[],decor=[];
 const coverKinds=[['sandbag','crate','barrel'],['barrier','barrel','crate'],['sandbag','barrel','crate'],['barrier','crate','barrel'],['rock','crate','sandbag'],['crate','barrel','barrier'],['sandbag','rock','crate'],['barrier','barrel','barrier'],['crate','sandbag','barrel'],['barrier','sandbag','crate']][i];
 const pitN=Math.floor(world/2600);for(let seg=0;seg<pitN;seg++){const a=1600+seg*Math.floor((world-3400)/pitN)+((i*137+seg*211)%260);pits.push([a,a+170+((i+seg)%3)*35]);}
 for(let x=560;x<world-1500;x+=620){const k=Math.floor(x/620);
  plats.push([x,392-(k%2)*74,220+(k%3)*30]);
  covers.push([x+300,coverKinds[(k+i)%3]]);
  if(k%2===0)spikes.push(x+470);
  if(k%3===1)turrets.push([x,392-(k%2)*74-45]);
  decor.push([x-180,(k+i)%3===0?'sign':(k+i)%3===1?'rock':coverKinds[(k+1)%3]]);
 }
 for(let x=2100;x<world-1800;x+=2600)pows.push(x);
 const boss=BOSSES[i];
 return{name:'STAGE '+(i+1)+' — '+names[i],short:names[i],sub:subs[i],bg:STAGE_BG[i],theme:STAGE_THEME[i],
  bgFlip:i===3||i===7,world,
  tint:[0xfff2d8,0xffffff,0xd8ffd0,0xffd9b0,0xe8e0ff,0xffd1dc,0xa9c8e8,0x8fa3c7,0xffb98a,0xffb3ab][i],
  bossKind:boss.family,bossPattern:boss.pattern,bossName:boss.name,bossTitle:boss.title,bossAcc:boss.acc,
  bossTint:boss.tint,bossScale:boss.scale,bossSpread:boss.spread,bossShot:boss.shot,bossSpecialMs:boss.special,
  bossHp:42+i*9,
  pits,bridge:1,mover:3,moverAxis:i%2?'y':'x',checkpoint:Math.floor(world*.25),checkpoints:[.2,.4,.6,.8].map(f=>Math.floor(world*f)),
  plats,covers,stacks:city?[.16,.34,.52,.7,.86].map(f=>Math.floor(world*f)):[],spikes,turrets,pows,
  craneHook:city?Math.floor(world*.62):0,decor};
}
const LEVELS=Array.from({length:10},(_,i)=>makeLevel(i));
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
const QC=new URLSearchParams(location.search).has('qc');
// ---- save / progress (v11: skema berversi, kunci stabil tanpa nomor build,
// backup dua kunci + rotasi tervalidasi, migrasi berantai dari kunci lama,
// ekspor/impor save code — analisa scan 24 jam fondasi lintas game) ----
const SAVE_KEY='rimba-strike-save',SAVE_BACKUP_KEY='rimba-strike-save-backup',SAVE_SCHEMA=2;
const LEGACY_SAVE_KEYS=['rimba-strike-save-v10','rimba-strike-save-v9','rimba-strike-save-v8','rimba-strike-save-v7','rimba-strike-save-v6','rimba-strike-save-v5'];
const PREF_REDUCED=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const clampInt=(v,lo,hi,d)=>{v=Math.round(+v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d;};
function sanitizeCheckpoint(cp){if(!cp||typeof cp!=='object')return null;
 const level=clampInt(cp.level,0,9,-1),x=+cp.x;if(level<0||!Number.isFinite(x)||x<=0)return null;
 return{level,x:Math.round(x),score:clampInt(cp.score,0,99999999,0),lives:clampInt(cp.lives,0,9,3),
  kills:clampInt(cp.kills,0,999999,0),hp:clampInt(cp.hp,1,3,3),
  weapon:['rifle','spread','rapid','laser'].includes(cp.weapon)?cp.weapon:'rifle',
  grenades:clampInt(cp.grenades,0,99,3)};}
function sanitizeBossRetry(br){if(!br||typeof br!=='object')return null;
 const level=clampInt(br.level,0,9,-1),bossHp=+br.bossHp;
 if(level<0||!Number.isFinite(bossHp)||bossHp<=0)return null;
 return{level,bossHp:Math.round(bossHp),bestFrac:Math.max(0,Math.min(1,+br.bestFrac||1)),
  score:clampInt(br.score,0,99999999,0),kills:clampInt(br.kills,0,999999,0),
  weapon:['rifle','spread','rapid','laser'].includes(br.weapon)?br.weapon:'rifle',
  grenades:clampInt(br.grenades,0,99,3)};}
function sanitizeSave(raw){const d={schema:SAVE_SCHEMA,version:VERSION,unlocked:1,high:0,cleared:false,
  rescued:0,checkpoint:null,bossRetry:null,leftHand:false,muted:false,
  reduceFlash:PREF_REDUCED,reduceShake:PREF_REDUCED};
 if(!raw||typeof raw!=='object')return d;
 // migrasi berantai: skema <2 (kunci v5-v10) -> tambah bossRetry; field lama tidak dihapus
 return Object.assign(d,{unlocked:clampInt(raw.unlocked,1,10,1),high:clampInt(raw.high,0,99999999,0),
  cleared:!!raw.cleared,rescued:clampInt(raw.rescued,0,999999,0),
  checkpoint:sanitizeCheckpoint(raw.checkpoint),bossRetry:sanitizeBossRetry(raw.bossRetry),
  leftHand:!!raw.leftHand,muted:!!raw.muted,
  reduceFlash:raw.reduceFlash===undefined?PREF_REDUCED:!!raw.reduceFlash,
  reduceShake:raw.reduceShake===undefined?PREF_REDUCED:!!raw.reduceShake});}
function parseSave(str){if(!str)return null;try{const o=JSON.parse(str);
 return(o&&typeof o==='object')?sanitizeSave(o):null;}catch(e){return null;}}
let SAVE_MIGRATED_FROM=null;
function loadSave(){
 const primary=parseSave(localStorage.getItem(SAVE_KEY));if(primary)return primary;
 const backup=parseSave(localStorage.getItem(SAVE_BACKUP_KEY));
 if(backup){SAVE_MIGRATED_FROM='backup';return backup;}
 for(const k of LEGACY_SAVE_KEYS){const old=parseSave(localStorage.getItem(k));
  if(old){SAVE_MIGRATED_FROM=k;return old;}}
 return sanitizeSave(null);}
let SAVE=loadSave();let LIGHT=false; // auto light mode for weak phones
let _persistAsked=false;
function writeSave(){try{
  SAVE=sanitizeSave(SAVE);SAVE.savedAt=Date.now();
  const json=JSON.stringify(SAVE);
  if(!parseSave(json))return false; // jangan pernah tulis save tidak valid
  const prev=localStorage.getItem(SAVE_KEY);
  if(prev&&prev!==json&&parseSave(prev))localStorage.setItem(SAVE_BACKUP_KEY,prev); // rotasi backup
  else if(!parseSave(localStorage.getItem(SAVE_BACKUP_KEY)))localStorage.setItem(SAVE_BACKUP_KEY,json);
  localStorage.setItem(SAVE_KEY,json);
  if(localStorage.getItem(SAVE_KEY)!==json){ // verifikasi baca-balik, pulihkan bila gagal
   const bak=localStorage.getItem(SAVE_BACKUP_KEY);if(bak)localStorage.setItem(SAVE_KEY,bak);return false;}
  if(!_persistAsked&&(SAVE.unlocked>1||SAVE.high>0)){_persistAsked=true;
   try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});}catch(e){}}
  return true;}catch(e){return false;}}
if(SAVE_MIGRATED_FROM)writeSave(); // hasil migrasi langsung ditulis ke kunci stabil+backup
addEventListener('pagehide',()=>writeSave());
// ---- ekspor/impor save code (pindah HP tanpa akun/server) ----
function saveChecksum(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
 return h.toString(16).padStart(8,'0');}
function exportSaveCode(){const payload=JSON.stringify(sanitizeSave(SAVE));
 const b64=btoa(unescape(encodeURIComponent(payload))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return 'RIMBA1.'+b64+'.'+saveChecksum(b64);}
function importSaveCode(code){try{
  const parts=String(code||'').trim().split('.');
  if(parts.length!==3||parts[0]!=='RIMBA1')return{ok:false,msg:'Code not recognized (must start with RIMBA1.)'};
  if(saveChecksum(parts[1])!==parts[2])return{ok:false,msg:'Checksum mismatch — code is damaged or incomplete.'};
  const b64=parts[1].replace(/-/g,'+').replace(/_/g,'/');
  const raw=JSON.parse(decodeURIComponent(escape(atob(b64))));
  const clean=sanitizeSave(raw);
  SAVE=clean;if(!writeSave())return{ok:false,msg:'Storage write failed on this device.'};
  return{ok:true,msg:'Save imported: '+clean.unlocked+' stage(s) unlocked, high '+clean.high+'.'};
 }catch(e){return{ok:false,msg:'Import failed: '+e.message};}}
// Panel SAVE CODE (DOM, tap besar HP): ekspor salin kode, impor tempel kode.
function openSavePanel(scene,onImported){
 if(document.getElementById('savepanel'))return;
 const ov=document.createElement('div');ov.id='savepanel';
 ov.style.cssText='position:fixed;inset:0;z-index:80;background:rgba(4,10,5,.88);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;font-family:InstrumentSans,system-ui,sans-serif';
 ov.innerHTML='<div style="background:#10240f;border:2px solid #ffd23e;border-radius:14px;padding:16px;width:min(560px,94vw);color:#fff;box-sizing:border-box">'
  +'<div style="font-family:BigShoulders,sans-serif;font-size:26px;color:#ffd23e;letter-spacing:1px">SAVE CODE</div>'
  +'<div style="font-size:14px;color:#d7e8d0;margin:6px 0 10px">Export copies your progress as a code. Paste a code on another phone and Import to continue there. Import replaces current progress and returns to the lobby.</div>'
  +'<textarea id="savecode" rows="4" placeholder="RIMBA1.…" style="width:100%;box-sizing:border-box;border-radius:8px;border:1px solid #ffd23e;background:#071008;color:#ffe9a8;padding:10px;font-size:13px;word-break:break-all"></textarea>'
  +'<div id="savemsg" style="min-height:20px;font-size:14px;color:#b7ffb0;margin:8px 0"></div>'
  +'<div style="display:flex;gap:10px;flex-wrap:wrap">'
  +'<button id="saveexport" style="flex:1;min-height:48px;border-radius:10px;border:2px solid #ffd23e;background:#c62828;color:#fff;font-size:17px;font-family:BigShoulders,sans-serif;letter-spacing:1px">EXPORT</button>'
  +'<button id="saveimport" style="flex:1;min-height:48px;border-radius:10px;border:2px solid #ffd23e;background:#274d27;color:#fff;font-size:17px;font-family:BigShoulders,sans-serif;letter-spacing:1px">IMPORT</button>'
  +'<button id="saveclose" style="flex:1;min-height:48px;border-radius:10px;border:2px solid #ffd23e;background:#274d27;color:#fff;font-size:17px;font-family:BigShoulders,sans-serif;letter-spacing:1px">CLOSE</button>'
  +'</div></div>';
 document.body.appendChild(ov);
 const ta=ov.querySelector('#savecode'),msg=ov.querySelector('#savemsg');
 ['pointerdown','pointerup','touchstart','keydown','keyup'].forEach(ev=>
  ov.addEventListener(ev,e=>e.stopPropagation()));
 const close=()=>ov.remove();
 ov.querySelector('#saveclose').addEventListener('click',close);
 ov.querySelector('#saveexport').addEventListener('click',()=>{
  ta.value=exportSaveCode();ta.focus();ta.select();
  msg.textContent='Code ready — copy it somewhere safe.';
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(ta.value).then(()=>msg.textContent='Code copied to clipboard. Keep it safe!')
    .catch(()=>{});});
 ov.querySelector('#saveimport').addEventListener('click',()=>{
  const r=importSaveCode(ta.value);msg.textContent=r.msg;
  msg.style.color=r.ok?'#b7ffb0':'#ff8a80';
  if(r.ok)setTimeout(()=>{close();if(onImported)onImported();},650);});
}
// Aksesibilitas (gameaccessibilityguidelines): kurangi flash/shake, default ikut
// prefers-reduced-motion perangkat, bisa diubah di lobby/pause, tersimpan di save.
const reduceFlash=()=>!!SAVE.reduceFlash, reduceShake=()=>!!SAVE.reduceShake;
function camShake(scene,dur,intensity){if(reduceShake()){dur=Math.round(dur*.55);intensity*=.22;}
 scene.cameras.main.shake(dur,intensity);}
function camFlash(scene,dur,r,g,b){if(reduceFlash())return;scene.cameras.main.flash(dur,r,g,b);}
function goLandscape(){
 try{const el=document.documentElement;const req=el.requestFullscreen||el.webkitRequestFullscreen;
  if(req&&!document.fullscreenElement){const p=req.call(el,{navigationUI:'hide'});if(p&&p.catch)p.catch(()=>{});}}catch(e){}
 try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(e){}
}
// ---- shared audio: music loudest > voice > sfx (measured files, see PROVENANCE) ----
const VOL={music:.92,voice:.78,sfx:.42};
function ensureMusic(scene){
 if(!scene.cache.audio.exists('music'))return null;
 let m=scene.registry.get('music');
 if(!m||m.pendingRemove){m=scene.sound.add('music',{loop:true,volume:VOL.music});scene.registry.set('music',m);}
 return m;
}
function startMusic(scene){const m=ensureMusic(scene);if(m&&!m.isPlaying&&!scene.sound.mute)m.play();return m;}
function duckMusic(scene,on){
 const m=scene.registry.get('music');if(!m)return;
 scene.tweens.killTweensOf(m);
 scene.tweens.add({targets:m,volume:on?.38:VOL.music,duration:on?120:380});
}
function playVoice(scene,key){
 if(!scene.cache.audio.exists('voice-'+key)||scene.sound.mute)return;
 let v=scene.registry.get('voice');if(v&&v.isPlaying)v.stop();
 v=scene.sound.add('voice-'+key,{volume:VOL.voice});scene.registry.set('voice',v);
 duckMusic(scene,true);v.play();
 v.once('complete',()=>duckMusic(scene,false));
}
function playSfx(scene,key,vol){if(scene.cache.audio.exists(key))scene.sound.play(key,{volume:vol??VOL.sfx});}
function txt(scene,x,y,s,size,color='#fff',font=FONT){
 return scene.add.text(x,y,s,{fontFamily:font,fontSize:size+'px',color,stroke:'#000',strokeThickness:Math.max(3,size/9),align:'center'}).setOrigin(.5);
}
function mkButton(scene,x,y,w,h,label,fn,opts={}){
 const depth=opts.depth??0;
 const g=scene.add.graphics().setDepth(depth);
 const draw=(hover)=>{g.clear();
  const base=opts.locked?0x2c302c:opts.gold?(hover?0xffd23e:0xf5a623)
   :(opts.color??0x274d27)===0xc62828?(hover?0xe53935:0xc62828):(hover?0x356b35:0x274d27);
  const dark=opts.locked?0x1c201c:opts.gold?0xc62828:(opts.color??0x274d27)===0xc62828?0x6d0f0f:0x142a14;
  g.fillStyle(dark,1);g.fillRoundedRect(x-w/2,y-h/2,w,h,Math.min(14,h/3));
  g.fillStyle(base,1);g.fillRoundedRect(x-w/2,y-h/2,w,h*.72,Math.min(14,h/3));
  g.fillStyle(0xffffff,.16);g.fillRoundedRect(x-w/2+3,y-h/2+3,w-6,h*.3,Math.min(10,h/4));
  g.lineStyle(2,opts.locked?0x777777:0xffd23e,opts.locked?.7:.95);
  g.strokeRoundedRect(x-w/2,y-h/2,w,h,Math.min(14,h/3));};
 draw(false);
 const b=scene.add.rectangle(x,y,w,h,0xffffff,0).setDepth(depth+1).setInteractive({useHandCursor:!opts.locked});
 const t=txt(scene,x+(opts.textDx||0),y,label,opts.size||20,opts.locked?'#9e9e9e':(opts.gold?'#2a1400':'#fff')).setDepth(depth+2);
 if(opts.gold)t.setStroke('#ffe9a8',2);
 if(!opts.locked){b.on('pointerover',()=>draw(true));b.on('pointerout',()=>draw(false));
  b.on('pointerdown',()=>{playSfx(scene,'click',.3);scene.tweens.add({targets:[g,t],scale:.96,duration:80,yoyo:true,ease:'Back.easeOut'});fn();});}
 return{b,t,g};
}

// ================= LOGO =================
class Logo extends Phaser.Scene{
 constructor(){super('logo');}
 preload(){this.load.image('logo-emblem','assets/logo-emblem.png');this.load.image('poster','assets/poster.jpg');this.load.audio('sting','assets/sting.wav');}
 create(){
  this.cameras.main.setBackgroundColor('#071008');
  this.sound.mute=!!SAVE.muted;
  const emblem=this.add.image(W/2,H*.40,'logo-emblem');
  emblem.setDisplaySize(H*.62,H*.62);
  const name=txt(this,W/2,H*.78,'RIMBA STRIKE',Math.round(H*.105),'#ffd23e');
  const sub=txt(this,W/2,H*.88,'TENGUU_0  •  MUSE.AI',Math.round(H*.034),'#b7ffb0',UIFONT);
  const tap=txt(this,W/2,H*.95,'TAP TO START',Math.round(H*.032),'#ffe9a8');
  [emblem,name,sub].forEach(o=>o.setAlpha(0));
  const esx=emblem.scaleX,esy=emblem.scaleY;emblem.setScale(esx*.8,esy*.8);
  this.tweens.add({targets:emblem,alpha:1,scaleX:esx,scaleY:esy,duration:650,ease:'Back.easeOut',
   onComplete:()=>this.tweens.add({targets:emblem,scaleX:esx*1.04,scaleY:esy*1.04,duration:900,yoyo:true,ease:'Sine.easeInOut'})});
  this.tweens.add({targets:[name,sub],alpha:1,duration:600,delay:150,ease:'Cubic.easeOut'});
  this.tweens.add({targets:tap,alpha:.25,duration:650,yoyo:true,repeat:-1});
  window.RS={scene:this,state:()=>({screen:'logo',version:VERSION,viewW:W,viewH:H})};
  const next=(gesture)=>{if(this.done)return;this.done=true;
   if(gesture)playSfx(this,'sting',.5);
   this.cameras.main.fadeOut(260,0,0,0);this.time.delayedCall(280,()=>this.scene.start('boot'));};
  this.input.once('pointerdown',()=>next(true));
  this.input.keyboard.once('keydown',()=>next(true));
  this.time.delayedCall(4200,()=>next(false));
 }
}
// ================= LOADING =================
class Boot extends Phaser.Scene{
 constructor(){super('boot');}
 preload(){
  const a='assets/';
  this.load.atlas('hero',a+'hero-atlas.png',a+'hero-atlas.json');
  ['soldier0','soldier1','soldier2','soldier3','soldier-kneel','soldier-death','drone','turret','boss','boss-fire','boss-stomp','boss-damaged',
   'boss2','boss2-fire','boss2-mortar','boss2-damaged','pow-tied','pow-free','grenade','mortar','medcrate',
   'crate','barrel','sandbag','spikes','bridge','rock','barrier','sign']
   .forEach(k=>this.load.image(k,a+k+'.png'));
  ['bg-jungle','bg-city','bg-river','bg-stone','bg-market','bg-fortress'].forEach(k=>this.load.image(k,a+k+'.jpg'));
  ['arka-worried','arka-determined','arka-brave','arka-shocked','arka-relieved','arka-proud',
   'kala-furious','kala-menacing','kala-enraged',
   'acc-mask','acc-hook','acc-croc','acc-magnet','acc-crown','acc-lantern','acc-fog','acc-laser','acc-spike','acc-cap']
   .forEach(k=>this.load.image(k,a+k+'.png'));
  this.load.image('poster',a+'poster.jpg');
  this.load.audio('music',a+'music.mp3');
  ['shoot','boom','jump','hurt','power','click','rescue','whistle','shock','throw','pop','hit','stage'].forEach(k=>this.load.audio(k,a+k+'.wav'));
  ['start','boss','boss2','clear','win','hurt','power','grenade','rescue','checkpoint','intro1','intro2','intro3','intro4','ending1','ending2']
   .forEach(k=>this.load.audio('voice-'+k,a+'voice-'+k+'.mp3'));
  this.cameras.main.setBackgroundColor('#071008');
  const poster=this.add.image(W/2,H/2,'poster');
  const cover=()=>{const s=Math.max(W/poster.width,H/poster.height);poster.setDisplaySize(poster.width*s,poster.height*s);};
  if(poster.width>32)cover();else this.load.once('filecomplete-image-poster',cover);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.28);
  const emblem=this.add.image(W/2,H*.24,'logo-emblem');emblem.setDisplaySize(H*.26,H*.26);
  txt(this,W/2,H*.55,'RIMBA STRIKE',Math.round(H*.085),'#ffd23e');
  txt(this,W/2,H*.65,'LOADING THE JUNGLE…',Math.round(H*.036),'#b7ffb0');
  const bw=Math.min(520,W*.62);
  this.add.rectangle(W/2,H*.76,bw,20,0x14240f,.85).setStrokeStyle(2,0xffd23e);
  const fill=this.add.rectangle(W/2-bw/2+3,H*.76,4,12,0xffd23e).setOrigin(0,.5);
  const pct=txt(this,W/2,H*.83,'0%',Math.round(H*.04),'#fff');this._loadErrors=[];this._loaded=0;const fileTxt=txt(this,W/2,H*.895,'',Math.round(H*.03),'#ffe9a8',UIFONT);this._fileTxt=fileTxt;
  const tips=['TIP: Aim up + fire for drones.','TIP: Grenades (K) clear cover and crowds.','TIP: Rescue prisoners for score + grenades.',
   'TIP: Jump the Guardian shockwave.','TIP: Red target = mortar incoming. Move!','TIP: Crouch under turret fire.','TIP: Double jump! Tap JUMP again mid-air to dodge bullets.','TIP: FLASH/SHAKE: LOW in the lobby calms flashes and screen shake.','TIP: Edge arrows warn of off-screen enemies and bullets.','TIP: Die to a boss? Retry fast — boss damage progress is saved.','TIP: SAVE CODE in the lobby moves progress to another phone.','TIP: Every boss fights differently — watch the telegraph!','TIP: Crocodile charge? Double-jump over it.','TIP: Laser sweep: jump or take a platform.'];
  txt(this,W/2,H*.945,tips[Math.floor(Math.random()*tips.length)],Math.round(H*.033),'#ffe9a8',UIFONT);
  this.load.on('progress',p=>{fill.width=Math.max(4,(bw-6)*p);pct.setText(Math.round(p*100)+'%');});
  this.load.on('filecomplete',f=>{this._loaded++;fileTxt.setText(this._loaded+' files loaded');});
  this.load.on('loaderror',f=>{this._loadErrors.push(f.key);fileTxt.setText('FAILED: '+this._loadErrors.join(', ')+' — tap to retry');});
  window.RS={scene:this,state:()=>({screen:'loading',version:VERSION,viewW:W,viewH:H})};
 }
 create(){
  const need=['hero','soldier0','drone','turret','boss','boss2','pow-tied','crate','barrel','sandbag','spikes','bridge','rock','barrier','sign','bg-jungle','bg-city','bg-river','bg-stone','bg-market','bg-fortress','arka-worried','arka-determined','arka-brave','arka-shocked','arka-relieved','arka-proud','kala-furious','kala-menacing','kala-enraged','acc-mask','acc-hook','acc-croc','acc-magnet','acc-crown','acc-lantern','acc-fog','acc-laser','acc-spike','acc-cap','poster','logo-emblem'];
  const missing=need.filter(k=>!this.textures.exists(k));
  if(missing.length||this._loadErrors.length){txt(this,W/2,H*.5,'ASSETS FAILED: '+(missing.concat(this._loadErrors).join(', ')),20,'#ff8a80');
   mkButton(this,W/2,H*.62,260,48,'RETRY LOADING',()=>location.reload(),{color:0xc62828});return;}
  const g=this.make.graphics({x:0,y:0},false);
  g.fillStyle(0xffe27a,1);g.fillCircle(6,6,5);g.fillStyle(0xffffff,1);g.fillCircle(6,6,2);g.generateTexture('bullet',12,12);g.clear();
  g.fillStyle(0xff5a4e,1);g.fillCircle(7,7,6);g.fillStyle(0xffd23e,1);g.fillCircle(7,7,3);g.generateTexture('ebullet',14,14);g.clear();
  g.fillStyle(0xffffff,1);g.fillCircle(16,16,15);g.generateTexture('glow',32,32);g.clear();
  g.fillStyle(0xd8c9a3,1);g.fillRect(0,0,10,4);g.generateTexture('dust',10,4);g.clear();
  g.fillStyle(0xffb03a,1);g.fillRoundedRect(0,0,38,26,6);g.lineStyle(3,0x7a3c00,1);g.strokeRoundedRect(1,1,36,24,6);g.generateTexture('capsule',38,26);g.clear();
  // cue berwarna per tipe sebagai tekstur (tint tidak andal di renderer Canvas HP lemah)
  [[0xffb03a,'cue-enemy'],[0xff5252,'cue-bullet'],[0xff1744,'cue-boss']].forEach(([col,key])=>{
   g.fillStyle(0x000000,.85);g.fillTriangle(1,1,33,16,1,31);
   g.fillStyle(col,1);g.fillTriangle(5,5,29,16,5,27);g.generateTexture(key,34,32);g.clear();});
  g.destroy();
  const A=this.anims;
  if(!A.exists('run'))A.create({key:'run',frames:[0,1,2,3].map(i=>({key:'hero',frame:'run'+i})),frameRate:13,repeat:-1});
  if(!A.exists('erun'))A.create({key:'erun',frames:['soldier0','soldier2','soldier1','soldier3'].map(k=>({key:k})),frameRate:11,repeat:-1});
  if(!A.exists('bossidle'))A.create({key:'bossidle',frames:['boss','boss-stomp','boss','boss-fire'].map(k=>({key:k})),frameRate:2.6,repeat:-1});
  if(!A.exists('boss2idle'))A.create({key:'boss2idle',frames:['boss2','boss2-fire','boss2','boss2-mortar'].map(k=>({key:k})),frameRate:2.2,repeat:-1});
  this.sound.mute=!!SAVE.muted;
  this.scene.start('cutscene',{mode:'intro'});
 }
}
// ================= CUTSCENE (intro + ending) =================
// Kritik Zulfan 21 Des 00:33: ekspresi+pose+gaze BERUBAH tiap beat, dilarang reuse
// berurutan. Varian Arka/Kala generate tool + rembg u2netp, crossfade halus.
class Cutscene extends Phaser.Scene{
 constructor(){super('cutscene');}
 init(d){this.mode=(d&&d.mode)||'intro';this.endData=d||{};}
 create(){
  const intro=[
   {bg:'poster',who:'RIMBA KAPUAS — DAWN',line:'The jungle radio went silent at sunrise.\nWarlord Kala seized Pelabuhan Senja.',voice:'intro1',figs:[['arka-worried',.24,'worried']]},
   {bg:'bg-jungle',who:'ARKA — THE LAST RUNNER',line:'“Kala took the port and our prisoners.\nI am going in. Alone.”',voice:'intro2',figs:[['arka-determined',.30,'determined']]},
   {bg:'bg-river',who:'WARLORD KALA',line:'“Hold the river! When the bridge falls,\nthe Rimba Guardian wakes!”',voice:'intro3',figs:[['arka-shocked',.18,'shocked'],['kala-furious',.76,'furious']]},
   {bg:'bg-city',who:'THE MISSION',line:'Free the prisoners. Break the crane mech.\nRun. Jump. Strike.',voice:'intro4',figs:[['arka-brave',.26,'brave'],['boss2',.78,'crane-mech']]}];
  const ending=[
   {bg:'bg-city',who:'PELABUHAN SENJA — DUSK',line:'The crane mech fell. The port bells rang again,\nand the prisoners walked free.',voice:'ending1',figs:[['arka-relieved',.28,'relieved'],['pow-free',.68,'prisoner-free']]},
   {bg:'poster',who:'ARKA',line:'“The river is ours. The rimba remembers.”\n— RIMBA STRIKE —',voice:'ending2',figs:[['arka-proud',.34,'proud'],['kala-enraged',.78,'defeated-enraged']]}];
  this.panels=this.mode==='ending'?ending:intro;
  this.i=0;this.done=false;this.expr='';this.beatExprs=[];
  this.bgImg=this.add.image(W/2,H/2,'bg-jungle');
  this.add.rectangle(W/2,H/2,W,H,0x000000,.26);
  const bandH=Math.max(118,H*.26);this.feetY=H-bandH+10;
  this.figLayer=this.add.container(0,0);
  this.add.rectangle(W/2,H-bandH/2,W,bandH,0x000000,.80);
  this.add.rectangle(W/2,H-bandH,W,3,0xffd23e,.9);
  this.who=this.add.text(34,H-bandH+16,'',{fontFamily:FONT,fontSize:Math.round(H*.045)+'px',color:'#ffd23e',stroke:'#000',strokeThickness:4});
  this.line=this.add.text(34,H-bandH+16+Math.round(H*.066),'',{fontFamily:UIFONT,fontSize:Math.round(H*.044)+'px',color:'#fff',stroke:'#000',strokeThickness:3,lineSpacing:5});
  this.dots=this.panels.map((_,di)=>this.add.circle(W-30-(this.panels.length-1-di)*22,H-bandH+30,6,0xffd23e,.35));
  mkButton(this,86,42,132,42,'SKIP >>',()=>this.finish(),{size:18});
  txt(this,W-110,H-26,'TAP >',18,'#b7ffb0').setOrigin(1,.5);
  this.show(0);
  startMusic(this);
  this.input.on('pointerdown',p=>{startMusic(this);if(p.x<170&&p.y<80)return;this.next();});
  this.input.keyboard.on('keydown-SPACE',()=>this.next());
  this.input.keyboard.on('keydown-ENTER',()=>this.next());
  window.RS={scene:this,state:()=>({screen:'cutscene',mode:this.mode,panel:this.i,version:VERSION,viewW:W,viewH:H,
   expression:this.expr,beatExprs:[...this.beatExprs],
   musicPlaying:!!(this.registry.get('music')&&this.registry.get('music').isPlaying)})};
 }
 show(i){
  const p=this.panels[i];this.i=i;
  this.expr=p.figs.map(f=>f[2]).join('+');this.beatExprs.push(this.expr);
  this.bgImg.setTexture(p.bg);
  const sc=Math.max(W/this.bgImg.width,H/this.bgImg.height);
  this.bgImg.setDisplaySize(this.bgImg.width*sc,this.bgImg.height*sc);
  // crossfade figur lama -> figur beat baru (ekspresi/pose/gaze beda)
  const old=this.figLayer.list.slice();
  old.forEach(o=>this.tweens.add({targets:o,alpha:0,x:o.x-26,duration:300,ease:'Cubic.easeIn',
   onComplete:()=>o.destroy()}));
  p.figs.forEach(([key,fx],fi)=>{
   const h=H*(key.startsWith('kala')?.66:key==='boss2'?.60:key==='pow-free'?.46:.64);
   const sp=this.add.sprite(W*fx,this.feetY,key).setOrigin(.5,1).setAlpha(0);
   sp.setDisplaySize(h*sp.width/sp.height,h);
   if(key==='boss2')sp.play('boss2idle');
   const sh=this.add.ellipse(W*fx,this.feetY+4,sp.displayWidth*.6,15,0x000000,.42).setAlpha(0);
   this.figLayer.add([sh,sp]);
   sp.x+=34;
   this.tweens.add({targets:[sp,sh],alpha:1,duration:380,delay:fi*90,ease:'Cubic.easeOut'});
   this.tweens.add({targets:sp,x:W*fx,duration:460,delay:fi*90,ease:'Back.easeOut'});
   this.tweens.add({targets:sp,y:this.feetY-5,duration:1500+fi*300,yoyo:true,repeat:-1,ease:'Sine.easeInOut',delay:600});
  });
  this.dots.forEach((d,di)=>d.setAlpha(di===i?1:.35));
  this.who.setText(p.who);this.line.setText(p.line);
  this.who.setAlpha(0);this.line.setAlpha(0);
  this.tweens.add({targets:[this.who,this.line],alpha:1,duration:260,ease:'Cubic.easeOut'});
  playVoice(this,p.voice);
  clearTimeout(this._auto);this._auto=setTimeout(()=>this.next(),4600);
 }
 next(){if(this.done)return;if(this.i>=this.panels.length-1)this.finish();else this.show(this.i+1);}
 finish(){if(this.done)return;this.done=true;clearTimeout(this._auto);
  if(this.mode==='ending')this.scene.start('end',this.endData);else this.scene.start('title');}
}
// ================= LOBBY =================
// v12 premium: panel kaca tengah, tombol gradasi emas, stage grid 5x2 nama+kunci,
// teks >=18px, figur Arka/Kala utuh di sisi (tidak kepotong tepi).
class Title extends Phaser.Scene{
 constructor(){super('title');}
 create(){
  this.add.image(W/2,H/2,'poster').setDisplaySize(W,H);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.38);
  const feetY=H*.965;
  const hero=this.add.sprite(W*.115,feetY,'arka-brave').setOrigin(.5,1).setDepth(2);
  hero.setDisplaySize(H*.66*hero.width/hero.height,H*.66);
  const boss=this.add.sprite(W*.885,feetY,'kala-menacing').setOrigin(.5,1).setDepth(2);
  boss.setDisplaySize(H*.68*boss.width/boss.height,H*.68);
  [hero,boss].forEach((sp,i)=>{
   this.add.ellipse(sp.x,feetY+3,sp.displayWidth*.62,14,0x000000,.45).setDepth(1);
   this.tweens.add({targets:sp,y:feetY-6,duration:1700+i*350,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});});
  // panel kaca
  const pw=Math.min(600,W*.60),ph=H*.92,px=W/2,py=H*.49;
  const glass=this.add.graphics().setDepth(1);
  glass.fillStyle(0x0d2010,.80);
  glass.fillRoundedRect(px-pw/2,py-ph/2,pw,ph,22);
  glass.lineStyle(2,0xffd23e,.85);glass.strokeRoundedRect(px-pw/2,py-ph/2,pw,ph,22);
  glass.lineStyle(1,0xffffff,.18);glass.strokeRoundedRect(px-pw/2+5,py-ph/2+5,pw-10,ph-10,18);
  const emblem=this.add.image(px-pw/2+52,H*.115,'logo-emblem').setDepth(3);
  emblem.setDisplaySize(H*.125,H*.125);
  txt(this,px+26,H*.105,'RIMBA STRIKE',Math.round(H*.088),'#ffd23e').setDepth(3);
  txt(this,px+26,H*.175,'JUNGLE RUN-AND-GUN • '+VERSION+' • HIGH '+SAVE.high+(SAVE.cleared?' • PORT LIBERATED':''),
   18,'#b7ffb0',UIFONT).setDepth(3);
  const bw=pw-56,bh=Math.max(44,H*.088),cx=px;
  let y=H*.255;const step=bh+H*.018;
  const cp=SAVE.checkpoint,br=SAVE.bossRetry;
  if(br){mkButton(this,cx,y,bw,bh,'RETRY BOSS — STAGE '+(br.level+1)+' ('+Math.round(br.bestFrac*100)+'% LEFT)',
   ()=>this.startBossRetry(),{gold:true,size:21,depth:3});y+=step;}
  else if(cp){mkButton(this,cx,y,bw,bh,'CONTINUE — STAGE '+(cp.level+1),()=>this.start(cp.level,cp),{gold:true,size:23,depth:3});y+=step;}
  mkButton(this,cx,y,bw,bh,cp?'NEW GAME — STAGE 1':'START — STAGE 1',()=>this.start(0),{gold:true,size:23,depth:3});y+=step;
  // stage grid 5x2 nama + kunci + accessory boss
  const short=['RIMBA','SENJA','BUAYA','BESI','BATU','PASAR','RAWA','DEREK','PUTUS','KALA'];
  const gw=(bw-32)/5,gh=Math.max(46,H*.098);
  for(let i=0;i<10;i++){const un=SAVE.unlocked>i;
   const gx=cx-bw/2+gw/2+(i%5)*(gw+8),gy=y+Math.floor(i/5)*(gh+8);
   mkButton(this,gx,gy,gw,gh,un?(i+1)+' '+short[i]:(i+1)+' LOCK',
    ()=>this.start(i),{locked:!un,size:18,color:i===9?0xc62828:0x274d27,depth:3,textDx:-11});
   const acc=this.add.image(gx+gw/2-14,gy,LEVELS[i].bossAcc).setDepth(6);
   acc.setDisplaySize(24,24*acc.height/acc.width);if(!un)acc.setAlpha(.35).setTint(0x666666);}
  y+=2*gh+16+H*.014;
  const tw=(bw-16)/3;
  mkButton(this,cx-tw-8,y,tw,bh*.92,'STORY',()=>this.scene.start('cutscene',{mode:'intro'}),{size:19,depth:3});
  mkButton(this,cx,y,tw,bh*.92,this.sound.mute?'SOUND OFF':'SOUND ON',()=>{
   this.sound.mute=!this.sound.mute;SAVE.muted=this.sound.mute;writeSave();
   if(!this.sound.mute)startMusic(this);this.scene.restart();},{size:19,depth:3});
  mkButton(this,cx+tw+8,y,tw,bh*.92,'SAVE CODE',()=>openSavePanel(this,()=>this.scene.restart()),{size:19,depth:3});y+=step*.94;
  const sw=(bw-12)/2;
  mkButton(this,cx-sw/2-6,y,sw,bh*.92,'CONTROLS '+(SAVE.leftHand?'LEFT':'RIGHT'),()=>{
   SAVE.leftHand=!SAVE.leftHand;writeSave();this.scene.restart();},{size:19,depth:3});
  mkButton(this,cx+sw/2+6,y,sw,bh*.92,'FLASH/SHAKE '+((SAVE.reduceFlash&&SAVE.reduceShake)?'LOW':'FULL'),()=>{
   const low=!(SAVE.reduceFlash&&SAVE.reduceShake);SAVE.reduceFlash=low;SAVE.reduceShake=low;writeSave();this.scene.restart();},{size:19,depth:3});
  txt(this,W/2,H*.972,isTouch?'Landscape • Analog stick move/aim • JUMP / FIRE / BOMB'
   :'Arrows/AD move • Up/Down aim • SPACE jump • X fire • K grenade • P pause',
   18,'#ffe9a8',UIFONT).setDepth(3);
  startMusic(this);
  this.input.on('pointerdown',()=>startMusic(this));
  this.input.keyboard.once('keydown-SPACE',()=>this.start(cp?cp.level:0,cp));
  this.input.keyboard.once('keydown-ENTER',()=>this.start(cp?cp.level:0,cp));
  window.RS={scene:this,state:()=>({screen:'lobby',version:VERSION,viewW:W,viewH:H,unlocked:SAVE.unlocked,
   high:SAVE.high,checkpoint:!!SAVE.checkpoint,bossRetry:SAVE.bossRetry?{level:SAVE.bossRetry.level,bestFrac:SAVE.bossRetry.bestFrac}:null,
   saveSchema:SAVE.schema,saveMigratedFrom:SAVE_MIGRATED_FROM,stageGrid:'5x2',minTextPx:18,
   leftHand:SAVE.leftHand,reduceFlash:reduceFlash(),reduceShake:reduceShake(),
   musicPlaying:!!(this.registry.get('music')&&this.registry.get('music').isPlaying)})};
 }
 start(level=0,cp=null){goLandscape();startMusic(this);
  if(SAVE.bossRetry){SAVE.bossRetry=null;writeSave();}
  if(cp)this.scene.start('play',{level,score:cp.score||0,lives:cp.lives??3,kills:cp.kills||0,shots:0,hits:0,
   resume:{x:cp.x,hp:cp.hp||3,weapon:cp.weapon||'rifle',grenades:cp.grenades??3}});
  else this.scene.start('play',{level,score:0,lives:3,kills:0,shots:0,hits:0});}
 startBossRetry(){const br=SAVE.bossRetry;if(!br)return;goLandscape();startMusic(this);
  this.scene.start('play',{level:br.level,score:br.score,lives:3,kills:br.kills,shots:0,hits:0,
   resume:{x:LEVELS[br.level].world-840,hp:3,weapon:br.weapon,grenades:br.grenades,
    atBoss:true,bossHp:br.bossHp}});}
}

// ================= GAMEPLAY =================
class Play extends Phaser.Scene{
 constructor(){super('play');}
 init(d){this.level=d.level||0;this.score=d.score||0;this.lives=d.lives??3;this.kills=d.kills||0;
  this.shots=d.shots||0;this.hits=d.hits||0;this.resume=d.resume||null;this.rescuedRun=d.rescuedRun||0;}
 create(){
  const L=LEVELS[this.level];this.L=L;
  this.hp=this.resume?this.resume.hp:3;this.weapon=this.resume?this.resume.weapon:'rifle';
  this.grenades=this.resume?(this.resume.grenades??3):3;
  this.facing=1;this.invulnUntil=0;this.lastShot=0;this.lastGrenade=0;
  this.bossActive=false;this.bossDead=false;this.over=false;this.dying=false;this.pose='';
  this.coyoteUntil=0;this.jumpBufferUntil=0;this.jumps=0;this.wasGround=false;this.dropUntil=0;this.recoilUntil=0;
  this.cpIndex=L.checkpoints.filter(x=>this.resume&&this.resume.x>=x).length;this.checkpointDone=this.cpIndex>0;
  this.physics.world.setBounds(0,0,L.world,H+240);
  this.cameras.main.setBounds(0,0,L.world,H);
  // parallax: far + mid layers + foreground silhouettes
  // PERF: two cover images wrapped for parallax (no tileSprite pattern redraw)
  this.cullables=[];this.ambients=[];this.bannerQ=[];this.bannerActive=null;this.specialCount=0;this.lastSpecial='';
  this.bgImgs=[0,1].map(i=>{const im=this.add.image(0,H/2,L.bg).setOrigin(0,.5).setScrollFactor(0).setDepth(-3);
   const sc=Math.max(W/im.width,H/im.height)*1.02;im.setDisplaySize(im.width*sc,im.height*sc);
   im.setTint(L.tint||0xffffff);if(L.bgFlip)im.setFlipX(true);return im;});
  this.bgW=this.bgImgs[0].displayWidth;
  this.makeThemeFx();
  // terrain with pits, textured ground (bridge planks / port concrete crates)
  this.groundBodies=this.physics.add.staticGroup();
  const segs=[];let segStart=0;
  L.pits.forEach(([a,b])=>{segs.push([segStart,a]);segStart=b;});segs.push([segStart,L.world]);
  const groundTint=[0x6f7d5a,0x8d8378,0x5f7d6a,0x7d7468,0x6a7d5e,0x8d7a68,0x54685e,0x6d7683,0x7d6a52,0x6e5a52][this.level];
  segs.forEach(([a,b],segI)=>{
   const w=b-a;if(w<=0)return;
   // TANAH TIDAK BOLEH ILANG (kritik Zulfan 20 Des 11:48): base tanah solid dulu,
   // baru tekstur art di atasnya — tile batu punya celah transparan antar batu,
   // tanpa base solid background tembus = tanah kelihatan hilang.
   const base1=this.add.rectangle(a+w/2,GROUND+31,w,62,this.level%2?0x4a4238:0x3d3220).setDepth(-2);
   const base2=this.add.rectangle(a+w/2,GROUND+52,w,20,this.level%2?0x332c24:0x2a2114).setDepth(-2);
   const gt=this.add.tileSprite(a+w/2,GROUND+31,w,62,this.level%2?'barrier':'rock').setDepth(-1);
   const ts=.32+((segI*37+this.level*13)%4)*.06;
   gt.setTileScale(ts,ts);gt.tilePositionX=(segI*173)%300;gt.setTint(groundTint);gt.setAlpha(.5);
   const top=this.add.tileSprite(a+w/2,GROUND+3,w,14,this.level%2?'barrier':'bridge').setDepth(-1);
   top.setTileScale(.42+((segI+this.level)%3)*.07,.22);top.tilePositionX=(segI*211)%300;
   top.setTint(this.level%2?0xcbb59a:0xa8c686);
   [base1,base2,gt,top].forEach(o=>this.cullables.push({o,x:a+w/2,half:w/2+80}));
   for(let x=a+90;x<b-40;x+=1440){const d=this.add.image(x,GROUND-14,this.level%2?'barrier':'rock')
    .setScale(.3+((x/720+this.level)%3)*.05).setDepth(-1).setAlpha(.8);
    if((x/720)%2)d.setFlipX(true);this.cullables.push({o:d,x,half:160});}
   const gb=this.add.rectangle(a+w/2,GROUND+31,w,62,0,0);
   this.physics.add.existing(gb,true);this.groundBodies.add(gb);
  });
  L.pits.forEach(([a,b])=>{
   const water=this.add.rectangle((a+b)/2,H-14,b-a,30,this.level?0x1565c0:0x1b7a6e,.85).setDepth(-1);
   this.tweens.add({targets:water,alpha:.55,duration:700,yoyo:true,repeat:-1});
   this.add.rectangle(a+4,GROUND+28,8,56,0x4e342e).setDepth(-1);
   this.add.rectangle(b-4,GROUND+28,8,56,0x4e342e).setDepth(-1);
  });
  this.platforms=this.physics.add.staticGroup();
  L.plats.forEach(([x,y0,w])=>{
   const y=GROUND-(478-y0); // plats defined for H=540/GROUND=478, anchored relative to GROUND
   const pimg=this.add.image(x,y+4,this.level%2?'barrier':'bridge').setDisplaySize(w,34).setDepth(-1);
   pimg.setTint([0xa8c686,0xb0a89a,0x9fc6a8,0xc0a888,0xaebfa0,0xd8a8b8,0x8fae9e,0x9aa8bc,0xc6a878,0xb89890][this.level]);
   const p=this.add.rectangle(x,y,w,14,0,0);this.physics.add.existing(p,true);p.setData('oneway',true);this.platforms.add(p);
   this.cullables.push({o:pimg,x,half:w/2+160,body:p});
  });
  this.covers=this.physics.add.staticGroup();
  const addCover=(x,kind,yOff=38)=>{
   const c=this.covers.create(x,GROUND-yOff,kind).setScale(.5).setDepth(2);this.cullables.push({o:c,x,half:220,body:c});
   c.setData({kind,hp:kind==='barrel'?1:kind==='medcrate'?2:4});c.refreshBody();
   c.body.setSize(125,108).setOffset(32,42);return c;};
  L.covers.forEach(([x,kind])=>addCover(x,kind));
  (L.stacks||[]).forEach(x=>{addCover(x,'crate');addCover(x,'crate',88);});
  L.checkpoints.forEach(x=>addCover(x+120,'medcrate'));
  this.spikeGroup=this.physics.add.staticGroup();
  L.spikes.forEach(x=>{
   const sp=this.spikeGroup.create(x,GROUND-20,'spikes').setScale(.47).setDepth(2);
   this.cullables.push({o:sp,x,half:220,body:sp});
   if(this.level%2)sp.setTint(0xffcc80);
   sp.refreshBody();sp.body.setSize(120,62).setOffset(35,88);
  });
  const[ba,bb]=L.pits[L.bridge];
  for(let x=ba+42;x<bb;x+=84)this.add.image(x,GROUND-16,'bridge').setScale(.5).setDepth(1);
  const bridgeBody=this.add.rectangle((ba+bb)/2,GROUND+7,bb-ba,14,0,0);
  this.physics.add.existing(bridgeBody,true);this.groundBodies.add(bridgeBody);
  const[ma,mb]=L.pits[L.mover];
  this.mover=this.physics.add.image((ma+mb)/2,GROUND-58,this.level?'barrier':'bridge').setScale(.5).setDepth(2);
  this.mover.body.setAllowGravity(false);this.mover.setImmovable(true);
  this.mover.body.setSize(this.mover.width*.8,26).setOffset(this.mover.width*.1,this.mover.height*.42);
  this.moverBaseX=(ma+mb)/2;this.moverBaseY=GROUND-58;this.moverPrevX=this.mover.x;this.moverPrevY=this.mover.y;
  L.decor.forEach(([x,kind],di)=>{const d=this.add.image(x,GROUND-34,kind)
   .setScale(.52+(di%3)*.07).setDepth(-1).setAlpha(.95);if(di%2)d.setFlipX(true);
   this.cullables.push({o:d,x,half:200});});
  // checkpoint flag (sign + glow)
  this.cpSigns=L.checkpoints.map(x=>this.add.image(x,GROUND-46,'sign').setScale(.62).setDepth(1));
  this.cpGlows=L.checkpoints.map((x,ci)=>this.add.image(x,GROUND-96,'glow').setTint(0xffd23e).setScale(.8).setDepth(1).setAlpha(ci<this.cpIndex?.85:0));
  // swinging crane hook hazard (level 2)
  if(L.craneHook){
   this.hook=this.physics.add.image(L.craneHook,150,'barrier').setScale(.45).setDepth(3);
   this.hook.body.setAllowGravity(false);this.hook.setImmovable(true);
   this.hookLine=this.add.rectangle(L.craneHook,60,4,180,0x222222).setDepth(2);
  }
  this.lastSafeX=this.resume?this.resume.x:200;
  this.hero=this.physics.add.sprite(this.resume?this.resume.x:200,GROUND-70,'hero','idle').setScale(.58).setDepth(5); // v12 figur besar ~114px H460, hitbox ramping tetap
  this.setHeroBody(false);
  this.hero.setCollideWorldBounds(true);this.hero.body.setMaxVelocity(320,900);
  this.physics.add.collider(this.hero,this.groundBodies);
  this.physics.add.collider(this.hero,this.covers);
  this.physics.add.collider(this.hero,this.mover);
  this.physics.add.collider(this.hero,this.platforms,null,(a,b)=>{
   const h=a===this.hero?a:b,p=a===this.hero?b:a;
   if(this.time.now<this.dropUntil)return false;
   return h.body.velocity.y>=-10&&(h.body.bottom-p.body.top)<28;
  });
  this.cameras.main.startFollow(this.hero,true,.14,.14);this.cameras.main.setDeadzone(200,110);this.cameras.main.setFollowOffset(-70,0);
  this.juice={recoil:0,hitFlash:0,capsulePop:0,transitions:0,muzzleParticles:0,hitParticles:0,dustParticles:0};
  this.makeParticles();
  this.bullets=this.physics.add.group({maxSize:80});
  this.ebullets=this.physics.add.group({maxSize:80});
  this.grenadeGroup=this.physics.add.group({maxSize:6});
  this.enemies=this.physics.add.group();
  this.pickups=this.physics.add.group();
  this.pows=this.physics.add.group();
  L.pows.forEach(x=>{
   const p=this.pows.create(x,GROUND-34,'pow-tied').setScale(.6).setDepth(3);
   p.body.setAllowGravity(false);p.setImmovable(true);p.setData({rescued:false});
   const help=txt(this,x,GROUND-96,'HELP!',17,'#ffe082');help.setDepth(3);
   p.setData('help',help);
   this.tweens.add({targets:p,y:GROUND-40,duration:420,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  });
  this.physics.add.collider(this.enemies,this.groundBodies);
  this.physics.add.collider(this.pickups,this.groundBodies);
  this.physics.add.collider(this.pickups,this.platforms);
  this.physics.add.collider(this.grenadeGroup,this.groundBodies,g=>this.explodeGrenade(g));
  this.physics.add.overlap(this.bullets,this.enemies,(b,e)=>this.hitEnemy(b,e));
  this.physics.add.overlap(this.ebullets,this.hero,(hero,b)=>{b.destroy();this.hurtHero();});
  this.physics.add.overlap(this.enemies,this.hero,(hero,e)=>{
   if(e.getData('kind')!=='boss'&&!e.getData('dead'))this.killEnemy(e,false);
   this.hurtHero();});
  this.physics.add.overlap(this.pickups,this.hero,(hero,p)=>this.takePickup(p));
  this.physics.add.overlap(this.pows,this.hero,(hero,p)=>this.rescuePow(p));
  this.physics.add.overlap(this.bullets,this.groundBodies,b=>b.destroy());
  this.physics.add.overlap(this.ebullets,this.groundBodies,b=>{this.spark(b.x,b.y,0xff7043,4);b.destroy();});
  this.physics.add.overlap(this.bullets,this.covers,(b,c)=>{b.destroy();this.hitCover(c);});
  this.physics.add.overlap(this.ebullets,this.covers,b=>{this.spark(b.x,b.y,0xffd23e,4);b.destroy();});
  this.physics.add.overlap(this.hero,this.spikeGroup,()=>{if(!this.dying){this.invulnUntil=Math.min(this.invulnUntil,this.time.now);this.hurtHero();this.hero.setVelocityY(-430);}});
  if(this.hook)this.physics.add.overlap(this.hero,this.hook,()=>this.hurtHero());
  this.spawns=[];const S=(x,kind,n=1)=>this.spawns.push({x,kind,n,done:false});
  const step=Math.max(560,680-this.level*12); // v9: gelombang tidak menumpuk
  for(let x=700;x<L.world-1100;x+=step){S(x,'runner',2);S(x+190,'drone',1);if(x>1300)S(x+310,'kneel',1);if(x>2200)S(x+95,'turret',1);}
  L.turrets.forEach(([x,y])=>this.spawns.push({x:x-40,kind:'turretHigh',n:1,done:false,ty:GROUND-(478-y)}));
  S(L.world-820,'boss',1);
  if(this.resume)this.spawns.forEach(s=>{if(s.kind!=='boss'&&s.x<this.hero.x-500)s.done=true;});
  this.mortarShells=[];this.cueInfo={count:0,types:[]};this.bossBestFrac=null;
  if(this.resume&&this.resume.atBoss){ // retry boss cepat: langsung di arena, boss sudah bangun
   this.spawns.forEach(s=>{if(s.kind==='boss')s.done=true;});
   this.spawn('boss');}
  this.keys=this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,SPACE,Z,X,J,K,L,P,M,ESC');
  this.input.addPointer(4);
  this.touch={left:false,right:false,up:false,down:false,fire:false,jump:false,grenade:false};
  this.makeTouch();
  const pause=()=>{if(!this.over&&!this.dying){const m=this.registry.get('music');if(m)m.pause();this.scene.pause();this.scene.launch('pause');}};
  this.keys.P.on('down',pause);this.keys.ESC.on('down',pause);
  this.keys.M.on('down',()=>this.toggleMute());
  this.onVis=()=>{if(document.hidden)pause();};
  document.addEventListener('visibilitychange',this.onVis);
  this.events.once('shutdown',()=>document.removeEventListener('visibilitychange',this.onVis));
  startMusic(this);
  this.sfx={};['shoot','boom','jump','hurt','power','rescue','whistle','shock','throw','pop','hit','stage'].forEach(k=>{
   this.sfx[k]=this.sound.add(k,{volume:VOL.sfx});});
  if(!this.resume)this.time.delayedCall(400,()=>playVoice(this,'start'));
  const hud=(x,y,s,size=20,color='#fff')=>this.add.text(x,y,s,{fontFamily:FONT,fontSize:size+'px',color,stroke:'#000',strokeThickness:6})
   .setScrollFactor(0).setDepth(50);
  // kontras HUD (aksesibilitas): panel gelap di belakang teks kiri + label boss
  this.add.rectangle(8,6,308,112,0x000000,.55).setOrigin(0,0).setScrollFactor(0).setDepth(49)
   .setStrokeStyle(2,0xffd23e,.5);
  this.hudScore=hud(18,10,'SCORE 0',23);this.hudHp=hud(18,42,'',27,'#ffb3ab');
  this.weaponPill=this.add.rectangle(14,80,284,30,0x274d27,.85).setOrigin(0,0).setScrollFactor(0).setDepth(49)
   .setStrokeStyle(2,0xffd23e,.6);
  this.hudWeapon=hud(22,83,'RIFLE',19,'#fff176');
  this.hudLevel=hud(W-150,12,L.name,16,'#b7ffb0').setOrigin(1,0);
  this.bossBarBg=this.add.rectangle(W/2,60,420,18,0x000000,.65).setScrollFactor(0).setDepth(50).setVisible(false);
  this.bossBar=this.add.rectangle(W/2-206,60,412,12,0xe53935).setScrollFactor(0).setDepth(51).setOrigin(0,.5).setVisible(false);
  this.bossLabel=hud(W/2,78,'',16,'#ffb3ab').setOrigin(.5,0);
  this.juice.transitions++;playSfx(this,'stage',.32);
  this.queueBanner({kind:'stage',text:L.name,sub:L.sub+'  •  BOSS: '+L.bossName,size:42,dur:2100,prio:2});
  if(isTouch){
   this.pauseBtn=this.add.circle(W-42,116,23,0x000000,.4).setScrollFactor(0).setDepth(60).setInteractive();
   this.pauseTxt=this.add.text(W-42,116,'❚❚',{fontSize:'15px',color:'#fff'}).setOrigin(.5).setScrollFactor(0).setDepth(61);
   this.pauseBtn.on('pointerdown',pause);
  }
  // cue ancaman luar layar: pool chevron tepi layar (musuh/peluru/mortar/boss)
  this.cuePool=[];
  for(let i=0;i<8;i++){
   const img=this.add.image(0,0,'cue-enemy').setScrollFactor(0).setDepth(57).setVisible(false);
   const lab=this.add.text(0,0,'',{fontFamily:FONT,fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4})
    .setOrigin(.5).setScrollFactor(0).setDepth(58).setVisible(false);
   this.cuePool.push({img,lab});}
  this.updateHud();
  this.stateFn=()=>({screen:'play',version:VERSION,level:this.level,
   x:Math.round(this.hero.x),y:Math.round(this.hero.y),pose:this.pose,texture:this.hero.frame.name,
   hp:this.hp,lives:this.lives,jumps:this.jumps,heroH:Math.round(this.hero.displayHeight),heroBodyW:Math.round(this.hero.body.width),heroBodyH:Math.round(this.hero.body.height),score:this.score,kills:this.kills,weapon:this.weapon,grenades:this.grenades,
   enemies:this.enemies.countActive(),ebullets:this.ebullets.countActive(),rotation:+this.hero.rotation.toFixed(2),bossActive:this.bossActive,bossKind:this.L.bossKind,bossPattern:this.L.bossPattern,bossName:this.L.bossName,bossAcc:this.L.bossAcc,bg:this.L.bg,theme:this.L.theme,specialCount:this.specialCount,lastSpecial:this.lastSpecial,banner:{active:this.bannerActive?this.bannerActive.kind:null,queued:this.bannerQ.map(b=>b.kind)},culled:(this.cullables||[]).filter(c=>!c.o.visible).length,cullTotal:(this.cullables||[]).length,world:this.L.world,stageName:this.L.name,analog:this.analog?{x:+this.analog.x.toFixed(2),y:+this.analog.y.toFixed(2)}:null,
   bossHp:this.boss&&this.boss.active?this.boss.getData('hp'):null,bossDead:this.bossDead,over:this.over,
   checkpoint:this.checkpointDone,cpIndex:this.cpIndex,checkpoints:this.L.checkpoints.length,spawnTotal:this.spawns?this.spawns.length:0,rescuedRun:this.rescuedRun,unlocked:SAVE.unlocked,high:SAVE.high,
   musicVol:this.registry.get('music')?this.registry.get('music').volume:0,
   musicPlaying:!!(this.registry.get('music')&&this.registry.get('music').isPlaying),
   voiceVol:VOL.voice,sfxVol:VOL.sfx,viewW:W,viewH:H,muted:this.sound.mute,
   fps:Math.round(this.game.loop.actualFps),light:LIGHT,reduceFlash:reduceFlash(),reduceShake:reduceShake(),
   cues:this.cueInfo,bossBestFrac:this.bossBestFrac,saveSchema:SAVE.schema,
   bossRetrySaved:!!(SAVE.bossRetry&&SAVE.bossRetry.level===this.level),
   juice:{...this.juice},particleCap:this._particleCap||0,
   particlesAlive:[this.fxMuzzle,this.fxHit,this.fxDust,this.fxBoom,this.fxSplash]
    .reduce((a,e)=>a+(e&&e.getAliveParticleCount?e.getAliveParticleCount():0),0)});
  window.RS={scene:this,state:this.stateFn};
  if(QC){this.debugFn={warp:x=>{this.hero.setPosition(x,GROUND-120);this.hero.setVelocity(0,0);},
   god:()=>{this.invulnUntil=this.time.now+600000;},giveGrenades:n=>{this.grenades=n;this.updateHud();},
   bossSpecial:()=>{if(this.boss&&this.boss.active)this.bossSpecial(this.boss);},
   banner:(kind,text)=>this.queueBanner({kind:kind||'checkpoint',text:text||'QC BANNER',size:30,dur:900,prio:1}),
   light:()=>{if(!LIGHT){LIGHT=true;this.applyLight();}}};window.RS.debug=this.debugFn;}
 }
 queueBanner(b){
  // antrean banner satu-satu anti-overlap (stage/checkpoint/light/boss/clear)
  b.prio=b.prio??1;
  const idx=this.bannerQ.findIndex(q=>q.prio<b.prio);
  if(idx<0)this.bannerQ.push(b);else this.bannerQ.splice(idx,0,b);
  if(!this.bannerActive)this.nextBanner();
 }
 nextBanner(){
  const b=this.bannerQ.shift();this.bannerActive=b||null;if(!b)return;
  const pill=b.kind==='checkpoint'||b.kind==='light';
  const y=b.kind==='light'?H-118:b.kind==='checkpoint'?136:H*.35;
  const size=b.size||34;
  const t=this.add.text(W/2,y,b.text,{fontFamily:FONT,fontSize:size+'px',color:b.color||'#ffd23e',
   stroke:'#000',strokeThickness:6,align:'center'}).setOrigin(.5).setScrollFactor(0).setDepth(56).setAlpha(0).setScale(.8);
  const sub=b.sub?this.add.text(W/2,y+size*.85,b.sub,{fontFamily:UIFONT,fontSize:'19px',color:'#fff',
   stroke:'#000',strokeThickness:4,align:'center'}).setOrigin(.5).setScrollFactor(0).setDepth(56).setAlpha(0):null;
  const pw=Math.max(t.width,sub?sub.width:0)+44,ph=(sub?size+42:size+22);
  const bg=this.add.graphics().setScrollFactor(0).setDepth(55).setAlpha(0);
  bg.fillStyle(0x0d2010,pill?.85:.72);
  bg.fillRoundedRect(W/2-pw/2,y-ph/2+(sub?8:0),pw,ph,pill?ph/2:16);
  bg.lineStyle(2,0xffd23e,.8);bg.strokeRoundedRect(W/2-pw/2,y-ph/2+(sub?8:0),pw,ph,pill?ph/2:16);
  const objs=[bg,t,...(sub?[sub]:[])];
  this.tweens.add({targets:objs,alpha:1,duration:300,ease:'Cubic.easeOut'});
  this.tweens.add({targets:t,scale:1,duration:420,ease:'Back.easeOut'});
  this.time.delayedCall(b.dur||1500,()=>{
   this.tweens.add({targets:objs,alpha:0,duration:380,ease:'Cubic.easeIn',
    onComplete:()=>{objs.forEach(o=>o.destroy());this.bannerActive=null;this.nextBanner();}});});
 }
 makeThemeFx(){
  const theme=this.L.theme;const n=LIGHT?0:14;
  const addAmb=(o,kind,seed)=>{o.setScrollFactor(0);this.ambients.push({o,kind,seed,x:o.x,y:o.y});return o;};
  if(theme==='fog'||theme==='fireflies'||theme==='embers'||theme==='leaves'){
   for(let i=0;i<n;i++){const o=this.add.image(Math.random()*W,60+Math.random()*(H-160),'glow')
    .setDepth(-2).setScale(theme==='fog'?3.2:.16).setAlpha(theme==='fog'?.10:.75)
    .setTint(theme==='embers'?0xff8a3d:theme==='leaves'?0xa8c686:theme==='fog'?0xcfe8ff:0xffe082);
    addAmb(o,theme,i*1.7);}}
  if(theme==='lanterns'){for(let i=0;i<5;i++){const o=this.add.image(90+i*(W-180)/4,64,'acc-lantern')
    .setDepth(-2).setDisplaySize(42,58).setAlpha(.92);addAmb(o,'lanterns',i*1.3);}}
  if(theme==='searchlight'||theme==='embers'){
   const beam=this.add.triangle(W*.82,40,0,0,-190,H*.72,190,H*.72,0xfff3b0,.13)
    .setOrigin(.5,0).setDepth(-2);addAmb(beam,'searchlight',0);}
  if(theme==='gulls'){for(let i=0;i<6;i++){const o=this.add.text(Math.random()*W,50+i*22,'⌄⌄',
    {fontSize:'22px',color:'#263238'}).setDepth(-2).setAlpha(.7);addAmb(o,'gulls',i*2.1);}}
  if(theme==='crocfin'){const o=this.add.image(W*.7,GROUND-8,'acc-croc').setDepth(-1)
    .setDisplaySize(90,42).setAlpha(.85);addAmb(o,'crocfin',0);}
  if(theme==='weld'){for(let i=0;i<10;i++){const o=this.add.image(Math.random()*W,90+Math.random()*180,'glow')
    .setDepth(-2).setScale(.12).setTint(0xffd23e).setAlpha(.8);addAmb(o,'weld',i*2.3);}}
  if(theme==='ropes'){for(let i=0;i<4;i++){const o=this.add.rectangle(W*(.15+i*.23),H*.3,5,H*.55,0x4e342e,.55)
    .setDepth(-2);addAmb(o,'ropes',i);}}
 }
 applyLight(){
  this.ambients.forEach(a=>a.o.setVisible(false));
  this._particleCap=74;
  this.queueBanner({kind:'light',text:'LIGHT MODE ON',size:22,color:'#b7ffb0',dur:1300,prio:0});
 }
 updateCull(time){
  if(time-(this._cullAt||0)<240||!this.cullables)return;this._cullAt=time;
  const l=this.cameras.main.scrollX-260,r=this.cameras.main.scrollX+W+260;
  this.cullables.forEach(c=>{
   const vis=c.x+c.half>l&&c.x-c.half<r;
   if(c.o.visible!==vis)c.o.setVisible(vis);
   if(c.body&&c.body.body)c.body.body.enable=vis;});
 }
 layout(){if(this.bgImgs)this.bgImgs.forEach(im=>{const sc=Math.max(W/im.width,H/im.height)*1.02;
   im.setDisplaySize(im.width*sc,im.height*sc);im.y=H/2;});if(this.bgImgs)this.bgW=this.bgImgs[0].displayWidth;
  if(this.hudLevel)this.hudLevel.setPosition(W-150,12);
  if(this.bossBarBg)this.bossBarBg.setPosition(W/2,60);
  if(this.bossBar)this.bossBar.setPosition(W/2-206,60);
  if(this.bossLabel)this.bossLabel.setPosition(W/2,78);
  if(this.pauseBtn)this.pauseBtn.setPosition(W-42,116);
  if(this.pauseTxt)this.pauseTxt.setPosition(W-42,116);
  (this.touchBtns||[]).forEach(b=>{if(b.ax){b.c.setPosition(b.ax(),b.ay());b.t.setPosition(b.ax(),b.ay());}});
  if(this.cameras&&this.L)this.cameras.main.setBounds(this.bossActive?this.L.world-W:0,0,this.bossActive?W:this.L.world,H);
  if(this.physics&&this.L)this.physics.world.setBounds(0,0,this.L.world,H+240);
 }
 setHeroBody(crouch){
  // frame animasi bisa me-reset body ke ukuran frame penuh; kunci ulang bila melar
  const targetW=crouch?33:20;
  if(this.crouchBody===crouch&&Math.abs(this.hero.body.width-targetW)<=2)return;this.crouchBody=crouch;
  if(crouch)this.hero.body.setSize(57,83).setOffset(63,77);
  else this.hero.body.setSize(35,116).setOffset(74,43); // hitbox kecil 20x67px display (v9) di scale .58
 }
 toggleMute(){this.sound.mute=!this.sound.mute;SAVE.muted=this.sound.mute;writeSave();
  if(!this.sound.mute)startMusic(this);}
 makeTouch(){
  if(!isTouch)return;
  this.touchBtns=[];const mirror=SAVE.leftHand;
  const btn=(label,key,r,ax,ay)=>{
   const c=this.add.circle(ax(),ay(),r,0x000000,.5).setStrokeStyle(3,0xffffff,.6).setScrollFactor(0).setDepth(60).setInteractive();
   const tx=this.add.text(ax(),ay(),label,{fontSize:label.length>2?'14px':'22px',color:'#fff',fontFamily:FONT})
    .setOrigin(.5).setScrollFactor(0).setDepth(61);
   const on=()=>{this.touch[key]=true;c.setFillStyle(0xffd23e,.45);
    if(key==='jump')this.tryJump();
    if(key==='grenade')this.throwGrenade();};
   const off=()=>{this.touch[key]=false;c.setFillStyle(0x000000,.5);};
   c.on('pointerdown',on);c.on('pointerup',off);c.on('pointerout',off);c.on('pointerupoutside',off);
   this.touchBtns.push({c,t:tx,ax,ay});
  };
  // ANALOG STICK (kritik Zulfan): drag knob, proportional speed + aim up/down/diagonal
  const Fx=mirror?()=>62:()=>W-62, Jx=mirror?()=>158:()=>W-158, Gx=mirror?()=>110:()=>W-110;
  const bx=()=>mirror?W-104:104, by=()=>H-104, R=58;
  const base=this.add.circle(bx(),by(),R,0x000000,.44).setStrokeStyle(3,0xffffff,.6).setScrollFactor(0).setDepth(60);
  // floating joystick: sentuh di mana saja zona kiri-bawah, base mengikuti jempol
  const zone=this.add.rectangle(mirror?W*.79:W*.21,H*.72,W*.42,H*.56,0x000000,0).setScrollFactor(0).setDepth(59).setInteractive();
  this._analogHome={x:bx(),y:by()}; this._analogBasePos={x:bx(),y:by()};
  const knob=this.add.circle(bx(),by(),27,0xffd23e,.78).setStrokeStyle(3,0xffffff,.85).setScrollFactor(0).setDepth(61);
  const lbl=this.add.text(bx(),by(),'MOVE',{fontSize:'13px',color:'#fff',fontFamily:FONT}).setOrigin(.5).setScrollFactor(0).setDepth(62);
  this.analog={x:0,y:0,id:null};
  const setAnalog=(p)=>{
   const cx0=this._analogBasePos.x,cy0=this._analogBasePos.y;
   let dx=p.x-cx0,dy=p.y-cy0;const d=Math.hypot(dx,dy);
   if(d>R){dx*=R/d;dy*=R/d;}
   knob.setPosition(cx0+dx,cy0+dy);lbl.setPosition(cx0+dx,cy0+dy);
   const dead=6;
   this.analog.x=Math.abs(dx)<dead?0:dx/R; this.analog.y=Math.abs(dy)<dead?0:dy/R;
   this.touch.left=this.analog.x<-.18;this.touch.right=this.analog.x>.18;
   this.touch.up=this.analog.y<-.38;this.touch.down=this.analog.y>.38;
  };
  const resetAnalog=()=>{this.analog={x:0,y:0,id:null};this._analogBasePos={...this._analogHome};
   base.setPosition(bx(),by()).setAlpha(.75);knob.setPosition(bx(),by());lbl.setPosition(bx(),by());
   this.touch.left=this.touch.right=this.touch.up=this.touch.down=false;};
  zone.on('pointerdown',p=>{this.analog.id=p.id;this._analogBasePos={x:p.x,y:p.y};
   base.setPosition(p.x,p.y).setAlpha(1);setAnalog(p);});
  this.input.on('pointermove',p=>{if(this.analog.id===p.id&&p.isDown)setAnalog(p);});
  this.input.on('pointerup',p=>{if(this.analog.id===p.id)resetAnalog();});
  this.touchBtns.push({c:base,t:lbl,ax:bx,ay:by,knob});
  btn('FIRE','fire',48,Fx,()=>H-66);btn('JUMP','jump',54,Jx,()=>H-66);
  // zona sentuh JUMP ekstra besar (v9): tap kedua di udara tidak boleh kelewat
  const jz=this.add.rectangle(Jx(),H-66,132,132,0x000000,0).setScrollFactor(0).setDepth(63).setInteractive();
  jz.on('pointerdown',()=>{this.touch.jump=true;this.tryJump();});
  jz.on('pointerup',()=>{this.touch.jump=false;});jz.on('pointerout',()=>{this.touch.jump=false;});
  this.touchBtns.push({c:jz,t:jz,ax:Jx,ay:()=>H-66});
  btn('BOMB','grenade',38,Gx,()=>H-172);
 }
 tryJump(){
  // DOUBLE JUMP Contra (kritik Zulfan 11:56): langsung saat tombol ditekan,
  // bukan buffer yang bisa kelewat. Tap 1 = lompat, tap 2 di udara = muter.
  if(this.over||this.dying)return;
  const h=this.hero,now=this.time.now;
  const onGround=h.body.blocked.down||h.body.touching.down;
  const inp=this.inputState();
  if(onGround||now<this.coyoteUntil){
   if(inp.down&&!inp.left&&!inp.right){this.dropUntil=now+240;h.y+=8;return;}
   h.setVelocityY(-640);this.jumps=1;this.coyoteUntil=0;this.sfx&&this.sfx.jump.play();
   this.dust(h.x,h.body.bottom,4);
  }else if(this.jumps<2){
   this.jumps=2;h.setVelocityY(-600);this.sfx&&this.sfx.jump.play({rate:1.3});
   this.dust(h.x,h.body.bottom,7);this.spark(h.x,h.body.bottom,0xb7ffb0,6);
   this.tweens.killTweensOf(h);h.setRotation(0);
   this.tweens.add({targets:h,rotation:this.facing*Math.PI*2,duration:420,ease:'Quad.easeOut',
    onComplete:()=>h.setRotation(0)});
   if(!this._djHint){this._djHint=true;this.scorePop(h.x,h.y-86,'DOUBLE JUMP!');}
  }
 }
 updateHud(){
  this.hudScore.setText('SCORE '+this.score+'   LIVES '+Math.max(0,this.lives));
  this.hudHp.setText('HP '+'♥'.repeat(Math.max(0,this.hp))+'♡'.repeat(Math.max(0,3-this.hp)));
  this.hudWeapon.setText({rifle:'RIFLE',spread:'★ SPREAD BUFF',rapid:'★ RAPID BUFF',laser:'★ LASER BUFF'}[this.weapon]+'  BOMB x'+this.grenades);
  if(this.weaponPill)this.weaponPill.setFillStyle({rifle:0x274d27,spread:0x8a4b00,rapid:0x1b5e20,laser:0x01579b}[this.weapon],.9);
 }
 inputState(){
  const k=this.keys,t=this.touch;
  return{left:k.LEFT.isDown||k.A.isDown||t.left,right:k.RIGHT.isDown||k.D.isDown||t.right,
   up:k.UP.isDown||k.W.isDown||t.up,down:k.DOWN.isDown||k.S.isDown||t.down,
   fire:k.X.isDown||k.J.isDown||t.fire,jumpHeld:k.SPACE.isDown||k.Z.isDown||t.jump};
 }
 aimDir(inp,onGround){
  let dx=inp.left?-1:inp.right?1:0,dy=inp.up?-1:inp.down?1:0;
  if(dx===0&&dy===0)dx=this.facing;
  if(dx===0&&dy===1&&onGround)dx=this.facing;
  if(dx===0&&dy===-1)dx=0;
  const len=Math.hypot(dx,dy)||1;
  return{dx:dx/len,dy:dy/len,rawX:dx,rawY:dy};
 }
 shoot(time,inp,onGround){
  const rate={rifle:165,spread:215,rapid:62,laser:110}[this.weapon];
  if(time-this.lastShot<rate)return;this.lastShot=time;
  const a=this.aimDir(inp,onGround),crouch=inp.down&&onGround&&!inp.left&&!inp.right;
  const mx=this.hero.x+a.dx*34,my=this.hero.y+(crouch?2:-16)+a.dy*30;
  const angles=this.weapon==='spread'?[-.34,-.17,0,.17,.34]:this.weapon==='rapid'?[-.03,.03]:[0];
  const base=Math.atan2(a.dy,a.dx);
  angles.forEach(off=>{
   const b=this.bullets.create(mx,my,'bullet');if(!b)return;
   b.setDepth(6);b.body.setAllowGravity(false);b.body.setSize(10,10);
   const sp=this.weapon==='laser'?1020:800;
   b.setVelocity(Math.cos(base+off)*sp,Math.sin(base+off)*sp);b.setRotation(base+off);
   b.setData('wpn',this.weapon);
   if(this.weapon==='laser')b.setTint(0x7df9ff).setScale(2.4,1.2);
   else if(this.weapon==='spread')b.setTint(0xffab40).setScale(1.35);
   else if(this.weapon==='rapid')b.setTint(0xb7ffb0).setScale(1.15);
   this.time.delayedCall(850,()=>b.active&&b.destroy());this.shots++;
  });
  const flash=this.add.image(mx+a.dx*14,my+a.dy*14,'glow').setTint(0xffd23e).setDepth(7)
   .setScale(reduceFlash()?.3:.22).setAlpha(reduceFlash()?.45:1);
  this.tweens.add({targets:flash,alpha:0,scale:reduceFlash()?.42:.62,duration:85,ease:'Back.easeOut',onComplete:()=>flash.destroy()});
  this.juice.muzzleParticles+=this.burst(this.fxMuzzle,mx+a.dx*18,my+a.dy*18,this.weapon==='laser'?7:5);
  this.juice.recoil++;
  if(this.hero.rotation===0&&this.jumps<2){if(this._recoilTween)this._recoilTween.stop();
   this._recoilTween=this.tweens.add({targets:this.hero,scaleX:.61,scaleY:.535,duration:55,yoyo:true,ease:'Sine.easeOut',
    onComplete:()=>this.hero.setScale(.58)});}
  this.recoilUntil=time+90;
  this.sfx.shoot.play({rate:.94+Math.random()*.12,volume:VOL.sfx});
 }
 throwGrenade(){
  const now=this.time.now;
  if(this.over||this.dying||this.grenades<=0||now-this.lastGrenade<450)return;
  this.lastGrenade=now;this.grenades--;this.updateHud();
  this.pose='grenade';this.hero.stop();this.hero.setFrame('grenade');
  this.time.delayedCall(320,()=>{if(this.pose==='grenade')this.pose='';});
  const g=this.grenadeGroup.create(this.hero.x+this.facing*22,this.hero.y-42,'grenade');
  if(!g)return;
  g.setDepth(6).setScale(.62);g.body.setSize(40,40);
  g.setVelocity(this.facing*430,-430);g.setAngularVelocity(this.facing*540);g.setBounce(.35);
  this.sfx.throw.play();playVoice(this,'grenade');
  this.time.delayedCall(1400,()=>this.explodeGrenade(g));
 }
 explodeGrenade(g){
  if(!g||!g.active)return;
  const{x,y}=g;g.destroy();
  this.explosion(x,y,1.9);this.sfx.boom.play();
  this.enemies.getChildren().slice().forEach(e=>{
   if(e.active&&Math.hypot(e.x-x,e.y-y)<230){
    if(e.getData('kind')==='boss'){e.setData('hp',e.getData('hp')-6);this.afterBossHit(e);}
    else this.killEnemy(e,true);}});
  this.covers.getChildren().slice().forEach(c=>{if(c.active&&Math.hypot(c.x-x,c.y-y)<190)this.hitCover(c,true);});
 }
 rescuePow(p){
  if(!p.active||p.getData('rescued'))return;
  p.setData('rescued',true);this.rescuedRun++;SAVE.rescued=(SAVE.rescued||0)+1;writeSave();
  this.score+=500;this.grenades+=2;
  const buffs=['spread','rapid','laser'];this.weapon=buffs[(this.rescuedRun-1)%3];
  this.scorePop(p.x,p.y-118,this.weapon.toUpperCase()+' BUFF!');
  this.sfx.pop.play();this.burst(this.fxHit,p.x,p.y-40,14);
  this.sfx.power.play();this.updateHud();
  const help=p.getData('help');if(help)help.destroy();
  p.stop();p.setTexture('pow-free');p.body.enable=false;
  this.scorePop(p.x,p.y-80,'RESCUED +500');
  this.sfx.rescue.play();playVoice(this,'rescue');
  this.tweens.add({targets:p,x:p.x-420,y:GROUND-52,duration:1700,ease:'Quad.easeIn',onComplete:()=>p.destroy()});
 }
 reachCheckpoint(cpX){
  this.checkpointDone=true;const ci=this.cpIndex;this.cpIndex++;
  if(this.cpGlows[ci])this.cpGlows[ci].setAlpha(.85);
  SAVE.checkpoint={level:this.level,x:cpX,score:this.score,lives:this.lives,kills:this.kills,
   hp:this.hp,weapon:this.weapon,grenades:this.grenades};
  SAVE.unlocked=Math.max(SAVE.unlocked,Math.min(10,this.level+1));
  writeSave();playVoice(this,'checkpoint');
  this.queueBanner({kind:'checkpoint',text:'✓ CHECKPOINT '+(ci+1)+'/'+this.L.checkpoints.length,size:26,dur:1300,prio:1});
 }
 spawn(kind,x){
  let e;const lvl=this.level;
  if(kind==='runner'){e=this.enemies.create(x,GROUND-56,'soldier0').setScale(.62);e.setData({kind,hp:1,score:100,dir:-1,turnAt:0});e.play('erun');}
  else if(kind==='kneel'){e=this.enemies.create(x,GROUND-56,'soldier-kneel').setScale(.62);e.setData({kind,hp:2,score:150,nextShot:this.time.now+900});}
  else if(kind==='drone'){e=this.enemies.create(x,Math.round(H*.34),'drone').setScale(.8);
   e.setData({kind,hp:lvl?3:2,score:200,nextShot:this.time.now+1100,baseY:Math.round(H*.34),seed:Math.random()*9});e.body.setAllowGravity(false);}
  else if(kind==='turret'||kind==='turretHigh'){e=this.enemies.create(x,kind==='turretHigh'?(this.spawnY||GROUND-120):GROUND-42,'turret').setScale(.56);
   e.setData({kind:'turret',hp:5,score:300,nextShot:this.time.now+1000});e.setImmovable(true);e.body.setAllowGravity(false);e.setPushable(false);}
  else if(kind==='boss'){
   const crane=this.L.bossKind==='crane';
   e=this.enemies.create(this.L.world-330,GROUND-(crane?185:128),crane?'boss2':'boss').setScale(this.L.bossScale);
   if(this.L.bossTint&&this.L.bossTint!==0xffffff)e.setTint(this.L.bossTint);
   const maxHp=this.L.bossHp||(crane?72:42);
   const retryHp=(this.resume&&this.resume.atBoss&&this.resume.bossHp)
    ?Math.max(Math.ceil(maxHp*.3),Math.min(maxHp,Math.round(this.resume.bossHp))):maxHp;
   const hp=retryHp;this.bossBestFrac=hp/maxHp;
   e.setData({kind,hp,maxHp,score:2000,nextShot:this.time.now+(this.resume&&this.resume.atBoss?1700:1500),
    summonAt:0,specialAt:this.time.now+2600,
    shieldUntil:0,shieldPhase:0,busy:false,kalaStep:0,waking:!crane&&!(this.resume&&this.resume.atBoss),homeX:this.L.world-330});
   e.setImmovable(true);e.body.setAllowGravity(false);e.setPushable(false);
   e.play(crane?'boss2idle':'bossidle');this.boss=e;this.bossActive=true;
   playVoice(this,crane?'boss2':'boss');
   this.bossBarBg.setVisible(true);this.bossBar.setVisible(true);this.bossBar.width=412*hp/maxHp;
   if(!(this.resume&&this.resume.atBoss)){ // snapshot masuk arena: retry dari sini, skor anti-farm
    SAVE.bossRetry={level:this.level,bossHp:hp,bestFrac:hp/maxHp,score:this.score,kills:this.kills,
     weapon:this.weapon,grenades:this.grenades};writeSave();}
   this.bossLabel.setText(this.L.bossName+' — '+this.L.bossTitle);
   const acc=this.add.image(e.x-70,e.y-150,this.L.bossAcc).setDepth(6);
   acc.setDisplaySize(118,118*acc.height/acc.width);e.setData('acc',acc);
   this.queueBanner({kind:'boss',text:this.L.bossName,sub:this.L.bossTitle+'  •  STAGE '+(this.level+1)+' BOSS',
    size:40,color:'#ffb3ab',dur:1900,prio:3});
   camShake(this,460,.007);
   this.cameras.main.setBounds(this.L.world-W,0,W,H);
   if(!crane){ // Guardian wakes: rises from the earth (cutscene promise, kept)
    const targetY=e.y;e.y=targetY+190;e.setData('wakeY',targetY);
    for(let i=0;i<22;i++)this.dust(e.x+Phaser.Math.Between(-110,110),GROUND-6,2);
    this.tweens.add({targets:e,y:targetY,duration:1900,ease:'Quad.easeOut',
     onComplete:()=>{e.setData('waking',false);this.sfx.shock.play();camShake(this,300,.008);}});
   }
  }
  if(e){e.setDepth(4);e.setData('baseScale',e.scaleX);const bw=kind==='boss'?.5:.42,bh=kind==='drone'?.7:.86;
   e.body.setSize(e.width*bw,e.height*bh).setOffset(e.width*(1-bw)/2,e.height*(1-bh)-4);}
  return e;
 }
 telegraph(e){
  // telegraf jelas 450ms (v9): kilau merah besar + garis bidik ke arah tembakan
  const gl=this.add.image(e.x-40,e.y-16,'glow').setTint(0xff5252).setScale(reduceFlash()?.42:.6).setAlpha(reduceFlash()?.65:1).setDepth(7);
  const dx=this.hero.x-e.x,dy=(this.hero.y-18)-(e.y-16),len=Math.hypot(dx,dy)||1;
  const line=this.add.line(0,0,e.x-40,e.y-16,e.x-40+dx/len*300,e.y-16+dy/len*300,0xff5252,.55)
   .setOrigin(0,0).setDepth(6).setLineWidth(3);if(reduceFlash())line.setAlpha(.4);
  this.tweens.add({targets:[gl,line],alpha:.1,duration:450,onComplete:()=>{gl.destroy();line.destroy();}});
  this.tweens.add({targets:gl,scale:1.6,duration:450});
 }
 enemyShoot(e,spread=0){
  if(!e.active||this.over||this.dying||e.getData('waking'))return;
  if(this.ebullets.countActive()>=13)return; // cap peluru musuh bersamaan <=13
  const boss=e.getData('kind')==='boss';
  const sx=e.x-(boss?95:36),sy=e.y-(boss?10:16);
  const dx=this.hero.x-sx,dy=(this.hero.y-18+Phaser.Math.Between(-46,46))-sy,len=Math.hypot(dx,dy)||1; // bidikan tidak sempurna
  (spread?[-spread,0,spread]:[0]).forEach(off=>{
   const b=this.ebullets.create(sx,sy,'ebullet');if(!b)return;
   b.setDepth(6);b.body.setAllowGravity(false);b.body.setSize(8,8);b.setScale(.85);
   const c=Math.cos(off),s=Math.sin(off),sp=boss?228:192; // peluru jauh lebih lambat (v9)
   b.setVelocity(((dx/len)*c-(dy/len)*s)*sp,((dx/len)*s+(dy/len)*c)*sp);
   this.time.delayedCall(3400,()=>b.active&&b.destroy());
  });
  if(boss){e.stop();e.setTexture(this.L.bossKind==='crane'?'boss2-fire':'boss-fire');
   this.time.delayedCall(280,()=>{if(e.active&&!e.getData('dead'))e.play(this.L.bossKind==='crane'?'boss2idle':'bossidle');});}
 }
 bossSpecial(e){
  if(!e.active||this.dying||e.getData('busy'))return;
  let pattern=this.L.bossPattern;
  if(pattern==='kala'){ // fase gabungan berputar + enrage di update
   const seq=['mortar','stomp','charge','fan'];
   pattern=seq[e.getData('kalaStep')%seq.length];
   e.setData('kalaStep',e.getData('kalaStep')+1);}
  this.specialCount++;this.lastSpecial=pattern;
  const arenaL=this.L.world-W+70,arenaR=this.L.world-90;
  const groundWave=(speed=198)=>{
   const w=this.ebullets.create(e.x-110,GROUND-22,'glow');
   if(w){w.setTint(0xff7043).setScale(1.5,1).setDepth(6);w.body.setAllowGravity(false);w.body.setSize(34,40);
    w.setVelocity(-speed,0);this.time.delayedCall(2600,()=>w.active&&w.destroy());}};
  const mortarVolley=(offs)=>{
   e.stop();e.setTexture('boss2-mortar');
   this.time.delayedCall(500,()=>{if(e.active&&!e.getData('dead'))e.play('boss2idle');});
   this.sfx.whistle.play();
   offs.forEach((off,i)=>{
    const tx=Phaser.Math.Clamp(this.hero.x+off,arenaL,arenaR);
    const mark=this.add.circle(tx,GROUND-8,44,0xff2222,.4).setDepth(3).setStrokeStyle(3,0xff5252);
    this.tweens.add({targets:mark,alpha:.12,duration:210,yoyo:true,repeat:3});
    const m=this.add.image(tx,-40,'mortar').setScale(.55).setDepth(7).setRotation(.5);
    this.mortarShells.push(m);
    this.time.delayedCall(i*190,()=>{
     this.tweens.add({targets:m,y:GROUND-16,duration:820,ease:'Quad.easeIn',onComplete:()=>{
      this.mortarShells=this.mortarShells.filter(x=>x!==m);
      m.destroy();mark.destroy();this.explosion(tx,GROUND-30,1.5);this.sfx.boom.play();
      if(Math.abs(this.hero.x-tx)<78&&this.hero.y>GROUND-120)this.hurtHero();}});});
   });};
  if(pattern==='stomp'){
   e.stop();e.setTexture('boss-stomp');
   const gl=this.add.image(e.x-90,GROUND-30,'glow').setTint(0xff5252).setScale(1.4).setDepth(7);
   this.time.delayedCall(500,()=>{gl.destroy();if(!e.active)return;
    e.play('bossidle');this.sfx.shock.play();camShake(this,260,.007);
    for(let i=0;i<16;i++)this.dust(e.x-90-i*8,GROUND-4,1);groundWave(198);});
  }else if(pattern==='mortar'){
   mortarVolley([-190,-40,110]);
  }else if(pattern==='charge'){
   e.setData('busy',true);
   const line=this.add.rectangle((arenaL+e.x)/2,GROUND-10,e.x-arenaL,10,0xff5252,.5).setDepth(3);
   this.tweens.add({targets:line,alpha:.12,duration:180,yoyo:true,repeat:3});
   this.sfx.whistle.play();
   this.time.delayedCall(720,()=>{line.destroy();if(!e.active){return;}
    const tx=Math.max(arenaL+90,this.hero.x+130);
    this.tweens.add({targets:e,x:tx,duration:620,ease:'Quad.easeIn',
     onUpdate:()=>e.body&&e.body.reset(e.x,e.y),
     onComplete:()=>{this.sfx.shock.play();camShake(this,240,.008);
      if(Math.abs(this.hero.x-e.x)<190&&this.hero.y>GROUND-130)this.hurtHero();
      this.time.delayedCall(650,()=>{if(!e.active)return;
       this.tweens.add({targets:e,x:e.getData('homeX'),duration:1500,ease:'Sine.easeInOut',
        onUpdate:()=>e.body&&e.body.reset(e.x,e.y),
        onComplete:()=>e.setData('busy',false)});});}});});
  }else if(pattern==='hookdrop'){
   const tx=Phaser.Math.Clamp(this.hero.x,arenaL,arenaR);
   const shadow=this.add.ellipse(tx,GROUND-8,90,20,0xff2222,.45).setDepth(3);
   this.tweens.add({targets:shadow,alpha:.15,duration:200,yoyo:true,repeat:3});
   this.time.delayedCall(650,()=>{
    const crate=this.add.image(tx,-50,Math.random()<.5?'barrel':'crate').setScale(.62).setDepth(7);
    const hook=this.add.image(tx,-120,'acc-magnet').setDisplaySize(54,74).setDepth(7);
    this.tweens.add({targets:[crate,hook],y:'+='+(GROUND+20),duration:620,ease:'Quad.easeIn',
     onComplete:()=>{crate.destroy();hook.destroy();shadow.destroy();
      this.explosion(tx,GROUND-34,1.7);this.sfx.boom.play();
      if(Math.abs(this.hero.x-tx)<92&&this.hero.y>GROUND-130)this.hurtHero();}});});
   mortarVolley([170]);
  }else if(pattern==='rockrain'){
   this.sfx.shock.play();
   [-320,-160,0,160,320].forEach((off,i)=>{
    const tx=Phaser.Math.Clamp(this.hero.x+off,arenaL,arenaR);
    const mark=this.add.circle(tx,GROUND-8,40,0xff2222,.38).setDepth(3).setStrokeStyle(3,0xff5252);
    this.time.delayedCall(520+i*170,()=>{
     const rock=this.add.image(tx,-40,'rock').setScale(.55).setDepth(7);
     this.tweens.add({targets:rock,y:GROUND-24,rotation:2.4,duration:560,ease:'Quad.easeIn',
      onComplete:()=>{rock.destroy();mark.destroy();this.explosion(tx,GROUND-26,1.1);this.sfx.boom.play();
       if(Math.abs(this.hero.x-tx)<70&&this.hero.y>GROUND-115)this.hurtHero();}});});});
   this.time.delayedCall(1500,()=>{if(e.active)groundWave(185);});
  }else if(pattern==='fan'){
   e.stop();e.setTexture('boss2-fire');
   this.time.delayedCall(400,()=>{if(e.active&&!e.getData('dead'))e.play('boss2idle');});
   let shot=0;const baseA=Math.PI;
   const ev=this.time.addEvent({delay:150,repeat:11,callback:()=>{
    if(!e.active||this.ebullets.countActive()>=13)return;
    const a=baseA+Math.sin(shot*.85)*.62;shot++;
    const b=this.ebullets.create(e.x-95,e.y-10,'ebullet');if(!b)return;
    b.setDepth(6);b.body.setAllowGravity(false);b.body.setSize(8,8);b.setScale(.85);b.setTint(0xff8ae2);
    b.setVelocity(Math.cos(a)*185,Math.sin(a)*185);
    this.time.delayedCall(3400,()=>b.active&&b.destroy());}});
  }else if(pattern==='fogteleport'){
   e.setData('busy',true);
   const fog=this.add.rectangle(W/2,H/2,W,H,0xcfe8ff,0).setScrollFactor(0).setDepth(40);
   this.tweens.add({targets:fog,alpha:.55,duration:500,yoyo:true,hold:250,
    onComplete:()=>fog.destroy()});
   this.tweens.add({targets:e,alpha:0,duration:480,onComplete:()=>{
    if(!e.active)return;
    e.x=Phaser.Math.Clamp(this.hero.x+430,arenaL+260,arenaR);
    e.body.reset(e.x,e.y);
    this.tweens.add({targets:e,alpha:1,duration:420,onComplete:()=>{
     e.setData('busy',false);this.sfx.shock.play();camShake(this,280,.008);
     groundWave(205);}});}});
  }else if(pattern==='laser'){
   const startX=arenaR-140,endX=arenaL+90;
   const tele=this.add.rectangle(startX,GROUND-190,4,380,0xff5252,.65).setDepth(6);
   this.tweens.add({targets:tele,alpha:.15,duration:170,yoyo:true,repeat:3});
   this.sfx.whistle.play();
   this.time.delayedCall(700,()=>{tele.destroy();if(!e.active)return;
    const beam=this.add.rectangle(startX,GROUND-190,34,380,0xff1744,.82).setDepth(6)
     .setStrokeStyle(3,0xffd23e);
    const core=this.add.rectangle(startX,GROUND-190,10,380,0xffffff,.95).setDepth(7);
    this.sfx.shock.play();
    const tick=this.time.addEvent({delay:60,repeat:26,callback:()=>{
     if(Math.abs(this.hero.x-beam.x)<34&&this.hero.y>GROUND-105)this.hurtHero();}});
    this.tweens.add({targets:[beam,core],x:endX,duration:1650,ease:'Sine.easeInOut',
     onComplete:()=>{beam.destroy();core.destroy();tick.remove();}});});
  }else if(pattern==='spikes'){
   for(let i=0;i<6;i++){
    const tx=Phaser.Math.Clamp(arenaL+80+i*((arenaR-arenaL-160)/5),arenaL,arenaR);
    const mark=this.add.circle(tx,GROUND-6,34,0xff5252,.4).setDepth(3);
    this.time.delayedCall(500+i*240,()=>{
     mark.destroy();
     const sp=this.add.image(tx,GROUND+34,'spikes').setScale(.62).setDepth(6);
     this.tweens.add({targets:sp,y:GROUND-30,duration:170,ease:'Back.easeOut',
      onComplete:()=>{this.sfx.shock.play();
       if(Math.abs(this.hero.x-tx)<58&&this.hero.y>GROUND-105)this.hurtHero();
       this.time.delayedCall(650,()=>this.tweens.add({targets:sp,y:GROUND+40,alpha:0,duration:300,
        onComplete:()=>sp.destroy()}));}});});}
   this.time.delayedCall(2100,()=>{if(e.active)groundWave(190);});
  }
 }
 afterBossHit(e){
  const frac=Math.max(0,e.getData('hp')/e.getData('maxHp'));
  this.bossBar.width=412*frac;
  if(this.bossBestFrac===null||frac<this.bossBestFrac)this.bossBestFrac=frac;
  const br=SAVE.bossRetry;
  if(br&&br.level===this.level&&frac<br.bestFrac&&e.getData('hp')>0){
   br.bestFrac=frac;br.bossHp=Math.max(Math.ceil(e.getData('maxHp')*.3),e.getData('hp'));
   if(this.time.now-(this._brWriteAt||0)>800){this._brWriteAt=this.time.now;writeSave();}}
  if(frac<.4&&e.texture.key!==(this.L.bossKind==='crane'?'boss2-damaged':'boss-damaged')&&!e.getData('busy')){
   e.stop();e.setTexture(this.L.bossKind==='crane'?'boss2-damaged':'boss-damaged');}
  if(['mortar','fan','kala'].includes(this.L.bossPattern)){ // shield phases 66% / 33%
   const phase=frac<.33?2:frac<.66?1:0;
   if(phase>e.getData('shieldPhase')){
    e.setData('shieldPhase',phase);e.setData('shieldUntil',this.time.now+2600);
    e.setTint(0x7df9ff);this.scorePop(e.x,e.y-150,'SHIELD UP!');
    this.time.delayedCall(2600,()=>{if(e.active){e.clearTint();if(this.L.bossTint!==0xffffff)e.setTint(this.L.bossTint);}});
    this.spawn('runner',e.x-330);this.spawn('drone',e.x-300);
   }
  }
  if(this.L.bossPattern==='kala'&&frac<.3&&frac>0&&!e.getData('enraged')){
   e.setData('enraged',true);e.setTint(0xff5252);
   this.queueBanner({kind:'boss',text:'KALA ENRAGED!',size:34,color:'#ff5252',dur:1200,prio:3});}
  if(e.getData('hp')<=0)this.killEnemy(e,true);
 }
 hitEnemy(b,e){
  const wpn=b.getData('wpn');if(wpn!=='laser')b.destroy(); // laser menembus
  if(!e.active||e.getData('dead'))return;this.hits++;
  if(e.getData('kind')==='boss'&&(e.getData('waking')||this.time.now<e.getData('shieldUntil'))){
   this.spark(b.x,b.y,0x7df9ff,4);return;}
  const hp=e.getData('hp')-(wpn==='laser'?3:1);e.setData('hp',hp);
  this.juice.hitFlash++;this.sfx.hit.play({rate:.92+Math.random()*.2,volume:.3});
  if(reduceFlash())e.setTint(0xffe9a8);else e.setTintFill(0xffffff);
  this.time.delayedCall(reduceFlash()?90:55,()=>{if(!e.active)return;e.clearTint();
   if(e.getData('kind')==='boss'&&this.L.bossTint!==0xffffff&&!e.getData('enraged'))e.setTint(this.L.bossTint);});
  const bs=e.getData('baseScale')||e.scaleX,pop=e.getData('kind')==='boss'?1.03:1.11;
  if(!e.getData('dead'))this.tweens.add({targets:e,scaleX:bs*pop,scaleY:bs*pop,duration:80,yoyo:true,ease:'Back.easeOut',
   onComplete:()=>e.active&&e.setScale(bs)});
  this.spark(b.x,b.y,0xffd23e,5);
  if(e.getData('kind')==='boss')this.afterBossHit(e);
  else if(hp<=0)this.killEnemy(e,true);
 }
 killEnemy(e,byPlayer){
  if(!e.active||e.getData('dead'))return;
  const kind=e.getData('kind');e.setData('dead',true);
  if(byPlayer){this.score+=e.getData('score')||100;this.kills++;this.hitstop(kind==='boss'?90:38);
   this.scorePop(e.x,e.y-64,'+'+(e.getData('score')||100));}
  this.sfx.boom.play();
  if(kind==='runner'||kind==='kneel'){
   e.stop();e.setTexture('soldier-death');e.body.enable=false;
   this.tweens.add({targets:e,y:e.y+16,alpha:0,duration:520,ease:'Quad.easeIn',onComplete:()=>e.destroy()});
   this.explosion(e.x,e.y,.55);
  }else{this.explosion(e.x,e.y,kind==='boss'?2.6:1);e.destroy();}
  if(byPlayer&&(kind==='drone'||kind==='turret'||kind==='kneel'||Math.random()<.25)){
   const p=this.pickups.create(e.x,Math.min(e.y,GROUND-90),'capsule');p.setDepth(6);
   const wpn=['spread','rapid','laser'][Math.floor(Math.random()*3)];
   p.setData('weapon',wpn);
   const label=txt(this,p.x,p.y,wpn[0].toUpperCase(),17,'#5d2c00');label.setDepth(7);
   p.setData('label',label);
   p.setVelocity(Phaser.Math.Between(-35,35),-170);p.setBounce(.35);p.body.setSize(34,22);
   p.setScale(.15);label.setScale(.15);this.juice.capsulePop++;this.sfx.pop.play({volume:.34});
   this.tweens.add({targets:[p,label],scale:1,duration:360,ease:'Back.easeOut'});
   this.tweens.add({targets:[p,label],alpha:.2,duration:280,yoyo:true,repeat:-1,delay:6500});
   this.time.delayedCall(9000,()=>{if(p.active){label.destroy();p.destroy();}});
  }
  this.updateHud();
  if(kind==='boss'){const acc=e.getData('acc');if(acc)acc.destroy();this.bossDead=true;this.bossActive=false;this.levelClear();}
 }
 // Partikel Phaser emitter nyata (pola tsparticles animation-repos; Phaser cukup,
 // tanpa library baru). Cap per emitter + mode ringan/reduceFlash memangkas jumlah.
 makeParticles(){
  this._particleCap=LIGHT?90:220;
  const mk=(tex,cfg)=>this.add.particles(0,0,tex,Object.assign({emitting:false,maxParticles:this._particleCap},cfg)).setDepth(8);
  this.fxMuzzle=mk('glow',{lifespan:{min:90,max:230},speed:{min:70,max:280},scale:{start:.34,end:0},
   alpha:{start:.95,end:0},tint:[0xffd23e,0xff7043,0xffffff],blendMode:'ADD'});
  this.fxHit=mk('glow',{lifespan:{min:140,max:360},speed:{min:55,max:260},scale:{start:.3,end:0},
   alpha:{start:1,end:0},tint:[0xffd23e,0xffffff,0xff7043],blendMode:'ADD',gravityY:340});
  this.fxBoom=mk('glow',{lifespan:{min:260,max:660},speed:{min:80,max:350},scale:{start:.58,end:0},
   alpha:{start:1,end:0},tint:[0xffd23e,0xff7043,0xe53935],blendMode:'ADD',gravityY:280});
  this.fxSplash=mk('glow',{lifespan:{min:260,max:560},speedX:{min:-90,max:90},speedY:{min:-190,max:-60},
   scale:{start:.42,end:0},alpha:{start:.95,end:0},tint:[0x4fc3f7,0xb3e5fc],gravityY:520});
  this.fxDust=mk('dust',{lifespan:{min:300,max:660},speedX:{min:-75,max:28},speedY:{min:-58,max:-8},
   scale:{start:.7,end:2},alpha:{start:.55,end:0},gravityY:-26});
 }
 burst(emitter,x,y,n){if(!emitter)return 0;
  let c=n;if(reduceFlash())c=Math.ceil(c/3);if(LIGHT)c=Math.min(c,Math.ceil(n/3));
  c=Math.max(1,c);emitter.explode(c,x,y);return c;}
 explosion(x,y,scale=1){
  this.burst(this.fxBoom,x,y,Math.round(16*scale));
  this.burst(this.fxDust,x,Math.min(y+30,GROUND-4),Math.round(6*scale));
  if(!LIGHT)camShake(this,110,.0035*scale);
 }
 spark(x,y,tint,n){this.juice.hitParticles+=this.burst(this.fxHit,x,y,n*2);}
 splash(x){this.burst(this.fxSplash,x,H-26,16);}
 dust(x,y,n=4){this.juice.dustParticles+=this.burst(this.fxDust,x,y,n*2);}
 scorePop(x,y,s){const t=txt(this,x,y,s,19,'#ffe082');t.setDepth(20);t.setScale(.55);
  this.tweens.add({targets:t,scale:1,duration:300,ease:'Back.easeOut'});
  this.tweens.add({targets:t,y:y-48,alpha:0,duration:820,ease:'Cubic.easeOut',onComplete:()=>t.destroy()});}
 hitstop(ms){if(this._hitstop)return;this._hitstop=true;this.physics.world.timeScale=6;
  setTimeout(()=>{this.physics.world.timeScale=1;this._hitstop=false;},ms);}
 takePickup(p){
  if(!p.active)return;
  this.weapon=p.getData('weapon');
  const label=p.getData('label');if(label)label.destroy();
  p.destroy();this.sfx.power.play();playVoice(this,'power');this.score+=250;this.updateHud();
  this.scorePop(this.hero.x,this.hero.y-72,this.weapon.toUpperCase()+'!');
 }
 hitCover(c,force){
  if(!c.active)return;
  const hp=c.getData('hp')-(force?4:1);c.setData('hp',hp);
  c.setTintFill(0xffffff);this.time.delayedCall(55,()=>c.active&&c.clearTint());
  if(hp>0)return;
  const kind=c.getData('kind');
  this.explosion(c.x,c.y,kind==='barrel'?1.7:.8);this.sfx.boom.play();
  this.score+=kind==='barrel'?200:100;
  if(kind==='barrel'){
   this.enemies.getChildren().slice().forEach(e=>{if(e.active&&Math.abs(e.x-c.x)<190&&Math.abs(e.y-c.y)<150)this.killEnemy(e,true);});
   if(Math.abs(this.hero.x-c.x)<110)this.hurtHero();
  }
  if(kind==='medcrate'){this.hp=Math.min(3,this.hp+1);this.scorePop(c.x,c.y-70,'+HP');}
  c.destroy();this.updateHud();
 }
 hurtHero(){
  const now=this.time.now;
  if(this.over||this.dying||now<this.invulnUntil)return;
  this.invulnUntil=now+1700;this.hp--; // buff senjata TIDAK hilang kena hit (v9)
  this.sfx.hurt.play();playVoice(this,'hurt');
  if(navigator.vibrate&&!reduceShake())navigator.vibrate(45);
  this.updateHud();
  if(reduceFlash())this.hero.setTint(0xff8a80);else this.hero.setTintFill(0xff5252);
  camShake(this,170,.007);
  this.hero.setVelocity(-this.facing*150,-260);
  this.time.delayedCall(90,()=>this.hero.active&&this.hero.clearTint());
  if(reduceFlash()){this.hero.alpha=.62;this.time.delayedCall(650,()=>{if(this.hero.active)this.hero.alpha=1;});}
  else this.tweens.add({targets:this.hero,alpha:.25,duration:105,yoyo:true,repeat:5,onComplete:()=>{this.hero.alpha=1;}});
  if(this.hp<=0)this.heroDeath();
 }
 heroDeath(){
  this.dying=true;this.lives--;this.explosion(this.hero.x,this.hero.y,1.3);
  this.hero.stop();this.hero.setFrame('death');this.hero.setVelocity(-this.facing*90,-300);
  this.updateHud();
  const inBoss=this.bossActive&&this.boss&&this.boss.active&&!this.bossDead;
  if(inBoss){const br=SAVE.bossRetry,frac=Math.max(0,this.boss.getData('hp')/this.boss.getData('maxHp'));
   if(br&&br.level===this.level){br.bestFrac=Math.min(br.bestFrac,frac);
    br.bossHp=Math.max(Math.ceil(this.boss.getData('maxHp')*.3),this.boss.getData('hp'));}
   writeSave();}
  this.time.delayedCall(inBoss?700:1150,()=>{ // retry boss cepat, HP boss tetap (progress)
   if(this.lives<0){this.gameOver(false);return;}
   this.hp=3;this.dying=false;this.weapon='rifle';
   const rx=this.bossActive?this.L.world-W+150:Math.max(120,this.cameras.main.scrollX+150);
   this.hero.setPosition(rx,GROUND-170);this.hero.setVelocity(0,0);this.hero.setFrame('fall');this.hero.alpha=1;
   this.invulnUntil=this.time.now+2300;this.updateHud();
   if(inBoss&&this.boss&&this.boss.active){
    this.ebullets.getChildren().slice().forEach(b=>b.destroy());
    this.enemies.getChildren().slice().forEach(e=>{if(e.active&&e.getData('kind')!=='boss')e.destroy();});
    this.boss.setData('nextShot',this.time.now+1600);
    this.boss.setData('specialAt',this.time.now+2200);
    const pct=Math.round(this.boss.getData('hp')/this.boss.getData('maxHp')*100);
    this.queueBanner({kind:'bossleft',text:'BOSS '+pct+'% LEFT — GO!',size:32,dur:1100,prio:2});}
  });
 }
 levelClear(){
  if(this.over)return;this.over=true;
  const last=this.level>=9;
  playVoice(this,last?'win':'clear');this.hitstop(90);
  SAVE.unlocked=Math.max(SAVE.unlocked,Math.min(10,this.level+2));SAVE.checkpoint=null;SAVE.bossRetry=null;
  if(last)SAVE.cleared=true;
  SAVE.high=Math.max(SAVE.high,this.score);writeSave();
  this.queueBanner({kind:'clear',text:this.level>=9?'FINAL BOSS DOWN!':'STAGE '+(this.level+1)+' CLEAR!',
   sub:this.L.bossName+' defeated',size:46,dur:1500,prio:4});
  this.juice.transitions++;playSfx(this,'stage',.36);
  if(!reduceFlash())this.time.delayedCall(1250,()=>this.cameras.main.fadeOut(420,0,0,0));
  this.time.delayedCall(1700,()=>{
   if(this.level<9)this.scene.start('play',{level:this.level+1,score:this.score,lives:this.lives,kills:this.kills,
    shots:this.shots,hits:this.hits,rescuedRun:this.rescuedRun});
   else this.scene.start('cutscene',{mode:'ending',won:true,score:this.score,kills:this.kills,
    shots:this.shots,hits:this.hits,rescuedRun:this.rescuedRun});
  });
 }
 gameOver(won){
  this.over=true;SAVE.high=Math.max(SAVE.high,this.score);writeSave();
  const br=(!won&&SAVE.bossRetry&&SAVE.bossRetry.level===this.level)?{...SAVE.bossRetry}:null;
  this.scene.start('end',{won,score:this.score,kills:this.kills,shots:this.shots,hits:this.hits,
   rescuedRun:this.rescuedRun,bossRetry:br});
 }
 setPose(pose,texture){
  if(this.pose===pose)return;this.pose=pose;
  if(pose==='run'){if(!this.hero.anims.isPlaying||this.hero.anims.currentAnim.key!=='run')this.hero.play('run');}
  else{this.hero.stop();this.hero.setFrame(texture.replace('hero-',''));}
 }
 updateCues(time){
  if(time-(this._cueAt||0)<70||!this.cuePool)return;this._cueAt=time;
  const cam=this.cameras.main,vx=cam.scrollX,vy=cam.scrollY,h=this.hero;
  const outside=(x,y,m)=>x<vx-m||x>vx+W+m||y<vy-m||y>vy+H+m;
  const threats=[];
  this.ebullets.getChildren().forEach(b=>{if(!b.active)return;
   const d=Math.hypot(b.x-h.x,b.y-h.y);
   if(d<1300&&outside(b.x,b.y,6))threats.push({x:b.x,y:b.y,type:'bullet',prio:0,dist:d});});
  (this.mortarShells||[]).forEach(m=>{if(!m.active)return;
   if(m.y<vy+4)threats.push({x:m.x,y:m.y,type:'mortar',prio:0,dist:Math.abs(m.x-h.x)});});
  this.enemies.getChildren().forEach(e=>{if(!e.active||e.getData('dead'))return;
   const d=Math.hypot(e.x-h.x,e.y-h.y),boss=e.getData('kind')==='boss';
   if(d<1500&&outside(e.x,e.y,10))threats.push({x:e.x,y:e.y,type:boss?'boss':'enemy',prio:boss?1:2,dist:d});});
  threats.sort((a,b)=>a.prio-b.prio||a.dist-b.dist);
  const shown=threats.slice(0,8);
  const style={bullet:{tex:'cue-bullet',label:'!',scale:1.05},mortar:{tex:'cue-bullet',label:'!',scale:1.05},
   boss:{tex:'cue-boss',label:'BOSS',scale:1.5},enemy:{tex:'cue-enemy',label:'',scale:1}};
  this.cuePool.forEach((c,i)=>{
   const t=shown[i];
   if(!t){c.img.setVisible(false);c.lab.setVisible(false);return;}
   let sx=Phaser.Math.Clamp(t.x-vx,38,W-38),sy=Phaser.Math.Clamp(t.y-vy,56,H-56);
   if((sx<=40||sx>=W-40)&&sy>H-185)sy=H-185; // jangan ketutup analog/tombol aksi
   const dx=(t.x-vx)-sx,dy=(t.y-vy)-sy,st=style[t.type];
   c.img.setTexture(st.tex).setPosition(sx,sy).setRotation(Math.atan2(dy,dx))
    .setScale(st.scale*1.3).setAlpha(.78+.22*Math.sin(time/140+i*1.3)).setVisible(true);
   c.lab.setPosition(sx,sy-24).setText(st.label).setVisible(!!st.label);});
  this.cueInfo={count:shown.length,types:shown.map(t=>t.type)};
  if(shown.some(t=>t.type==='bullet'||t.type==='mortar')&&time>(this._cueSndAt||0)){
   this._cueSndAt=time+1100;playSfx(this,'whistle',.1);} // pasangan audio, visual tetap utama
 }
 update(time,delta){
  if(this.over)return;
  this.updateCues(time);
  // auto light mode: sustained low FPS -> cut effects/spawns (kritik Zulfan 22:16)
  if(!LIGHT&&delta>0){this._fpsEma=this._fpsEma?this._fpsEma*.96+(1000/delta)*.04:1000/delta;
   if(time>6000&&this._fpsEma<38){if(!this._lightSince)this._lightSince=time;
    if(time-this._lightSince>2000){LIGHT=true;this.applyLight();}}
   else this._lightSince=0;}
  this.updateCull(time);
  if(!LIGHT)this.ambients.forEach(a=>{
   if(a.kind==='searchlight'){a.o.setRotation(Math.sin(time/2600)*.5);}
   else if(a.kind==='lanterns'){a.o.setRotation(Math.sin(time/900+a.seed)*.16);}
   else if(a.kind==='crocfin'){a.o.x=W*.72+Math.sin(time/1700)*90;a.o.y=GROUND-8+Math.sin(time/500)*3;}
   else if(a.kind==='gulls'){a.o.x=((a.x+time*.018*(1+a.seed*.05))%(W+80))-40;a.o.y=a.y+Math.sin(time/420+a.seed)*7;}
   else if(a.kind==='embers'){a.o.y=a.y-((time*.03+a.seed*40)%(H*.7));a.o.x=a.x+Math.sin(time/700+a.seed)*16;}
   else{a.o.x=a.x+Math.sin(time/1100+a.seed)*22;a.o.y=a.y+Math.cos(time/900+a.seed)*12;}});
  const h=this.hero,inp=this.inputState();
  const bgOff=-(this.cameras.main.scrollX*(LIGHT?.18:.42))%this.bgW; // LIGHT: parallax 1 lapis lambat
  this.bgImgs[0].x=bgOff;this.bgImgs[1].x=bgOff+this.bgW;
  const camL=this.cameras.main.scrollX-140,camR=this.cameras.main.scrollX+W+180;
  this.bullets.getChildren().slice().forEach(b=>{if(b.x<camL||b.x>camR||b.y<-90||b.y>H+40)b.destroy();});
  this.ebullets.getChildren().slice().forEach(b=>{if(b.x<camL||b.x>camR||b.y<-90||b.y>H+40)b.destroy();});
  this.pickups.getChildren().forEach(p=>{const l=p.getData('label');if(l&&p.active)l.setPosition(p.x,p.y);
   if(p.active&&Math.hypot(p.x-h.x,p.y-h.y)<280){ // magnet kapsul buff ke hero
    p.body.setAllowGravity(false);
    p.setVelocity((h.x-p.x)*4.2,(h.y-20-p.y)*4.2);}});
  if(this.cpIndex<this.L.checkpoints.length&&h.x>=this.L.checkpoints[this.cpIndex])this.reachCheckpoint(this.L.checkpoints[this.cpIndex]);
  const onGround=h.body.blocked.down||h.body.touching.down;
  if(onGround){this.coyoteUntil=time+105;this.jumps=0;
   if(h.rotation!==0){this.tweens.killTweensOf(h);h.setRotation(0);}
   if(!this.wasGround&&!this.dying)this.dust(h.x,GROUND-4,5);}
  this.wasGround=onGround;
  if(Phaser.Input.Keyboard.JustDown(this.keys.SPACE)||Phaser.Input.Keyboard.JustDown(this.keys.Z))
   this.tryJump();
  if(Phaser.Input.Keyboard.JustDown(this.keys.K)||Phaser.Input.Keyboard.JustDown(this.keys.L))this.throwGrenade();
  if(!this.dying){
   const crouch=inp.down&&onGround&&!inp.left&&!inp.right;
   this.setHeroBody(crouch);
   const ax=this.analog?this.analog.x:0;
   if(inp.left&&!crouch){h.setVelocityX(-272*Math.max(.45,Math.abs(ax)));this.facing=-1;}
   else if(inp.right&&!crouch){h.setVelocityX(272*Math.max(.45,Math.abs(ax)));this.facing=1;}
   else h.setVelocityX(Phaser.Math.Linear(h.body.velocity.x,0,onGround?.45:.12));
   if(!inp.jumpHeld&&this.jumps<2&&h.body.velocity.y<-430)h.setVelocityY(-430);
   h.body.setGravityY(h.body.velocity.y>60?620:0);
   h.setFlipX(this.facing<0);
   this.cameras.main.followOffset.x=Phaser.Math.Linear(this.cameras.main.followOffset.x,-this.facing*70,.045);
   const moving=inp.left||inp.right;
   if(this.pose!=='grenade'){
    if(crouch)this.setPose('crouch','hero-crouch');
    else if(!onGround)this.setPose(h.body.velocity.y<40?'jump':'fall',h.body.velocity.y<40?'hero-jump':'hero-fall');
    else if(inp.up&&moving)this.setPose('diag','hero-diag');
    else if(inp.up)this.setPose('up','hero-up');
    else if(moving){this.setPose('run');if(time%170<delta)this.dust(h.x-this.facing*18,GROUND-3,2);}
    else this.setPose(inp.fire||time<this.recoilUntil?'shoot':'idle',inp.fire||time<this.recoilUntil?'hero-shoot':'hero-idle');
   }
   if(inp.fire)this.shoot(time,inp,onGround);
  }
  const minX=this.cameras.main.scrollX+34;
  if(h.x<minX){h.x=minX;if(h.body.velocity.x<0)h.setVelocityX(0);}
  if(this.bossActive&&this.boss&&this.boss.active&&h.x>this.boss.x-265){h.x=this.boss.x-265;if(h.body.velocity.x>0)h.setVelocityX(0);}
  if(this.mover&&this.mover.active){
   const dx=this.mover.x-this.moverPrevX,dy=this.mover.y-this.moverPrevY;
   const standing=Math.abs(h.body.bottom-this.mover.body.top)<20&&Math.abs(h.x-this.mover.x)<95&&onGround;
   if(standing){h.x+=dx;h.y+=dy;}
   if(this.L.moverAxis==='y'){this.mover.setVelocity(0,Math.cos(time/1050)*58);
    if(Math.abs(this.mover.y-this.moverBaseY)>95)this.mover.y=this.moverBaseY+Math.sign(this.mover.y-this.moverBaseY)*95;}
   else this.mover.setVelocityX(Math.cos(time/1150)*54);
   this.moverPrevX=this.mover.x;this.moverPrevY=this.mover.y;
  }
  if(this.hook&&this.hook.active){
   const ang=Math.sin(time/900)*.62,len=190;
   this.hook.x=this.L.craneHook+Math.sin(ang)*len;
   this.hook.y=60+Math.cos(ang)*len;
   this.hook.setRotation(ang);
   this.hookLine.setPosition(this.L.craneHook+Math.sin(ang)*len/2,60+Math.cos(ang)*len/2);
   this.hookLine.setRotation(ang);this.hookLine.height=len;
   this.hook.body.reset(this.hook.x,this.hook.y);
  }
  const overPit=this.L.pits.some(([a,b])=>h.x>a+8&&h.x<b-8);
  if(onGround&&!overPit&&h.y>GROUND-140)this.lastSafeX=h.x;
  if(h.y>GROUND+46&&overPit&&!this.dying){
   this.splash(h.x);this.invulnUntil=0;this.hp=Math.min(this.hp,2);this.hurtHero();
   if(!this.dying)h.setPosition(Math.max(120,this.lastSafeX-30),GROUND-90);
   h.setVelocity(0,0);
  }
  if(h.y>H+70&&!this.dying){h.setPosition(Math.max(120,this.lastSafeX),GROUND-180);h.setVelocity(0,0);}
  this.spawns.forEach(s=>{
   if(s.done||h.x<=s.x-830)return;
   if(s.kind==='boss'&&h.x<this.L.world-640)return;
   if(s.kind!=='boss'&&this.enemies.countActive()>=(LIGHT?5:6))return;
   s.done=true;
   for(let i=0;i<s.n;i++){
    this.spawnY=s.ty;
    const sx=s.kind==='turretHigh'?s.x+40:(s.kind==='boss'?undefined:Math.min(this.L.world-140,Math.max(h.x+880,s.x+860)+i*135));
    this.spawn(s.kind,sx);
   }
  });
  this.enemies.getChildren().slice().forEach(e=>{
   if(!e.active||e.getData('dead'))return;
   const kind=e.getData('kind');
   if(e.x<this.cameras.main.scrollX-280&&kind!=='boss'){e.destroy();return;}
   if(kind==='runner'){
    // ANTI muter-muter (kritik 11:48): arah komitmen, hanya belok bila hero jauh
    // (>200px) dan cooldown lewat; dekat hero terus lurus melewati, tidak ping-pong.
    let dir=e.getData('dir')||-1;
    if(Math.abs(e.x-h.x)>200&&time>e.getData('turnAt')){
     const want=e.x>h.x?-1:1;
     if(want!==dir){dir=want;e.setData('dir',dir);e.setData('turnAt',time+1400);}
    }
    e.setVelocityX(dir*(108+Math.min(90,this.level*10)));e.setFlipX(dir>0);
    if(e.body.width>55)e.body.setSize(e.width*.42,e.height*.86).setOffset(e.width*.29,e.height*.1);
    if((e.body.blocked.left||e.body.blocked.right)&&e.body.blocked.down)e.setVelocityY(-420);
   }else if(kind==='drone'){
    e.y=e.getData('baseY')+Math.sin(time/270+e.getData('seed'))*34;
    // hover halus di depan hero, kecepatan proporsional — tidak bolak-balik muter
    const tx=h.x+300;
    e.setVelocityX(Phaser.Math.Clamp((tx-e.x)*1.1,-95,95));
    e.setRotation(Phaser.Math.Clamp(e.body.velocity.x/1400,-.07,.07));
    if(time>e.getData('nextShot')&&Math.abs(e.x-h.x)<610&&!this.dying){
     e.setData('nextShot',time+2700);this.telegraph(e);
     this.time.delayedCall(450,()=>this.enemyShoot(e));}
   }else if(kind==='kneel'){
    if(Math.abs(e.x-h.x)>60)e.setFlipX(e.x<h.x); // hysteresis, tidak flip-flop
    if(time>e.getData('nextShot')&&Math.abs(e.x-h.x)<630&&!this.dying){
     e.setData('nextShot',time+2500);this.telegraph(e);
     this.time.delayedCall(450,()=>this.enemyShoot(e));}
   }else if(kind==='turret'){
    // bidik halus ke hero, bukan goyang muter-muter
    const want=Phaser.Math.Clamp(Math.atan2((h.y-20)-e.y,h.x-e.x)+Math.PI,-.16,.16);
    e.setRotation(Phaser.Math.Linear(e.rotation,want,.04));
    if(time>e.getData('nextShot')&&Math.abs(e.x-h.x)<690&&!this.dying){
     e.setData('nextShot',time+2400);this.telegraph(e);
     this.time.delayedCall(450,()=>this.enemyShoot(e,.1));}
   }else if(kind==='boss'){
    if(e.getData('waking'))return;
    const frac=e.getData('hp')/e.getData('maxHp');
    const acc=e.getData('acc');
    if(acc&&acc.active){acc.x=e.x-112+Math.sin(time/800)*8;acc.y=e.y-138+Math.sin(time/620)*9;
     acc.setRotation(Math.sin(time/1000)*.08);acc.setAlpha(e.alpha);}
    if(!e.getData('busy')){
     if(this.L.bossKind==='crane'){
      const target=e.getData('homeX')+Math.sin(time/2400)*70;
      e.x+=(target-e.x)*.008;e.body.reset(e.x,e.y);
     }else if(['charge','fogteleport'].includes(this.L.bossPattern)){
      const target=e.getData('homeX')+Math.sin(time/3000)*46;
      e.x+=(target-e.x)*.006;e.body.reset(e.x,e.y);
     }
    }
    if(time>e.getData('specialAt')&&!this.dying&&!e.getData('busy')){
     const enraged=e.getData('enraged');
     e.setData('specialAt',time+Math.round(this.L.bossSpecialMs*(enraged?.68:frac<.4?.8:1)));
     this.bossSpecial(e);
    }
    if(time>e.getData('nextShot')&&!this.dying&&!e.getData('busy')){
     e.setData('nextShot',time+Math.round(this.L.bossShot*(e.getData('enraged')?.78:frac<.4?.82:1)));
     this.telegraph(e);
     this.time.delayedCall(450,()=>this.enemyShoot(e,this.L.bossSpread+(frac<.4?.08:0)));
     if(time>e.getData('summonAt')&&this.enemies.countActive()<5){
      e.setData('summonAt',time+5600);
      if(frac<.65)this.spawn('drone',e.x-270);
      if(frac<.4)this.spawn('runner',e.x-310);
     }
    }
   }
  });
 }
}
// ================= PAUSE =================
class Pause extends Phaser.Scene{
 constructor(){super('pause');}
 create(){
  this.add.rectangle(W/2,H/2,W,H,0x000000,.66);
  txt(this,W/2,H*.16,'PAUSED',Math.round(H*.085),'#ffd23e');
  const play=this.scene.get('play');
  txt(this,W/2,H*.255,'Objective: '+play.L.sub,
   Math.round(H*.034),'#b7ffb0',UIFONT);
  txt(this,W/2,H*.315,isTouch?'Move/aim • JUMP • FIRE • BOMB (grenade)':'Arrows/AD move • Up/Down aim • SPACE jump • X fire • K grenade',
   Math.round(H*.03),'#ffe9a8',UIFONT);
  const bw=Math.min(330,W*.4),bh=Math.max(34,H*.07);let y=H*.375;const step=bh+H*.016;
  const resume=()=>{this.scene.stop();this.scene.resume('play');startMusic(this);window.RS={scene:play,state:play.stateFn,debug:play.debugFn};};
  mkButton(this,W/2,y,bw,bh,'RESUME',resume,{color:0xc62828,size:23});y+=step;
  if(play.bossActive&&play.boss&&play.boss.active){
   const pct=Math.round(play.boss.getData('hp')/play.boss.getData('maxHp')*100);
   mkButton(this,W/2,y,bw,bh,'RETRY BOSS ('+pct+'% LEFT)',()=>{this.scene.stop();
    const br=SAVE.bossRetry;
    this.scene.start('play',{level:play.level,score:br?br.score:play.score,lives:3,
     kills:br?br.kills:play.kills,resume:{x:play.L.world-840,hp:3,
      weapon:br?br.weapon:'rifle',grenades:br?br.grenades:3,atBoss:true,
      bossHp:play.boss.getData('hp')}});},{color:0xc62828,size:20});y+=step;
  }else{mkButton(this,W/2,y,bw,bh,'RESTART LEVEL',()=>{this.scene.stop();
   this.scene.start('play',{level:play.level,score:0,lives:3});},{size:21});y+=step;}
  mkButton(this,W/2,y,bw,bh,'CONTROLS: '+(SAVE.leftHand?'LEFT-HAND':'RIGHT-HAND')+' (RESTARTS LEVEL)',()=>{
   SAVE.leftHand=!SAVE.leftHand;writeSave();this.scene.stop();
   this.scene.start('play',{level:play.level,score:play.score,lives:play.lives,kills:play.kills,
    resume:{x:play.hero.x,hp:play.hp,weapon:play.weapon,grenades:play.grenades}});},{size:17});y+=step;
  mkButton(this,W/2,y,bw,bh,'FLASH/SHAKE: '+((SAVE.reduceFlash&&SAVE.reduceShake)?'LOW':'FULL'),()=>{
   const low=!(SAVE.reduceFlash&&SAVE.reduceShake);SAVE.reduceFlash=low;SAVE.reduceShake=low;writeSave();this.scene.restart();},{size:18});y+=step;
  mkButton(this,W/2,y,bw,bh,'SAVE CODE',()=>openSavePanel(this,()=>{
   this.scene.stop('play');this.scene.stop();this.scene.start('title');}),{size:20});y+=step;
  mkButton(this,W/2,y,bw,bh,'LOBBY',()=>{this.scene.stop('play');this.scene.stop();this.scene.start('title');},{size:21});
  this.input.keyboard.once('keydown-P',resume);
  this.input.keyboard.once('keydown-ESC',resume);
  window.RS={scene:this,state:()=>({screen:'pause',version:VERSION,viewW:W,viewH:H,reduceFlash:reduceFlash(),reduceShake:reduceShake()})};
 }
}
// ================= END =================
class End extends Phaser.Scene{
 constructor(){super('end');}
 init(d){this.won=d.won;this.score=d.score||0;this.kills=d.kills||0;this.shots=d.shots||0;
  this.hits=d.hits||0;this.rescuedRun=d.rescuedRun||0;this.bossRetry=d.bossRetry||null;}
 create(){
  this.add.image(W/2,H/2,this.won?'poster':'bg-city').setDisplaySize(W,H);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.55);
  const feetY=H*.88;
  const hero=this.add.sprite(W*.17,feetY,this.won?'arka-proud':'arka-shocked').setOrigin(.5,1);
  hero.setDisplaySize(H*.58*hero.width/hero.height,H*.58);
  if(this.won)this.tweens.add({targets:hero,y:feetY-8,duration:500,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  const pow=this.add.sprite(W*.83,feetY,this.won?'pow-free':'kala-menacing').setOrigin(.5,1);
  pow.setDisplaySize(H*.56*pow.width/pow.height,H*.56);
  txt(this,W/2,H*.18,this.won?'MISSION COMPLETE!':'GAME OVER',Math.round(H*.095),this.won?'#ffd23e':'#ff8a80');
  txt(this,W/2,H*.30,this.won?'The port is free. Arka salutes you, runner.':'The jungle keeps its secrets… this time.',
   Math.round(H*.038),'#fff',UIFONT);
  const acc=this.shots?Math.round(this.hits/this.shots*100):0;
  txt(this,W/2,H*.44,'SCORE '+this.score+'    KILLS '+this.kills+'    ACCURACY '+acc+'%',Math.round(H*.05),'#b7ffb0');
  txt(this,W/2,H*.53,'PRISONERS RESCUED '+this.rescuedRun+'    HIGH SCORE '+SAVE.high,Math.round(H*.038),'#ffe9a8');
  const bw=Math.min(340,W*.4),bh=Math.max(44,H*.09),br=this.bossRetry;
  if(br)txt(this,W/2,H*.605,'BOSS LEFT AT '+Math.round(br.bestFrac*100)+'% — progress saved, retry fast!',
   Math.round(H*.036),'#ffd23e');
  if(br)mkButton(this,W/2,H*.68,bw,bh,'RETRY BOSS — STAGE '+(br.level+1),()=>{goLandscape();
   this.scene.start('play',{level:br.level,score:br.score,lives:3,kills:br.kills,shots:0,hits:0,
    resume:{x:LEVELS[br.level].world-840,hp:3,weapon:br.weapon,grenades:br.grenades,
     atBoss:true,bossHp:br.bossHp}});},{color:0xc62828,size:23});
  else mkButton(this,W/2,H*.68,bw,bh,'PLAY AGAIN',()=>{goLandscape();this.scene.start('play',{level:0,score:0,lives:3});},
   {color:0xc62828,size:24});
  const rw=(bw-12)/2,ry=H*.68+bh+H*.025;
  mkButton(this,W/2-rw/2-6,ry,rw,bh*.85,'LOBBY',()=>this.scene.start('title'),{size:20});
  mkButton(this,W/2+rw/2+6,ry,rw,bh*.85,'SAVE CODE',()=>openSavePanel(this,()=>this.scene.start('title')),{size:19});
  txt(this,W/2,H*.955,'by Zulfan Amin Taufiq (Tenguu_0) + muse.ai',Math.round(H*.028),'#cfd8dc',UIFONT);
  startMusic(this);
  window.RS={scene:this,state:()=>({screen:'end',won:this.won,score:this.score,kills:this.kills,version:VERSION,
   bossRetryFrac:this.bossRetry?this.bossRetry.bestFrac:null})};
 }
}
let game;
function bootGame(){game=new Phaser.Game({type:new URLSearchParams(location.search).has('webgl')?Phaser.AUTO:Phaser.CANVAS, // canvas proven faster on weak phones/headless; ?webgl=1 opt-inrender:{antialias:true,powerPreference:'high-performance'},parent:'wrap',width:W,height:H,backgroundColor:'#071008',
 scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.NO_CENTER,parent:'wrap',fullscreenTarget:'wrap'},
 fps:{target:60,forceSetTimeOut:false},
 physics:{default:'arcade',arcade:{gravity:{y:1280},debug:false}},
 scene:[Logo,Boot,Cutscene,Title,Play,Pause,End]});
 game.scale.on(Phaser.Scale.Events.RESIZE,onResize);window.RS_GAME=game;}

// Full-screen responsive; resize preserves progress (no score farming: spawns behind hero stay done)
let resizeTimer=null,lastW=W,lastH=H;
function onResize(){
 if(!game)return;
 computeSize();const nw=W,nh=H;
 if(game.scale.gameSize.width!==nw||game.scale.gameSize.height!==nh)game.scale.setGameSize(nw,nh);
 if(Math.abs(nw-lastW)<4&&Math.abs(nh-lastH)<4)return;
 const hChanged=Math.abs(nh-lastH)>40;lastW=nw;lastH=nh;W=nw;H=nh;GROUND=H-62;
 clearTimeout(resizeTimer);
 resizeTimer=setTimeout(()=>{
  const play=game.scene.getScene('play');
  if(play&&play.scene.isActive()){
   if(hChanged&&play.hero&&!play.over){
    play.scene.restart({level:play.level,score:play.score,lives:play.lives,kills:play.kills,
     shots:play.shots,hits:play.hits,rescuedRun:play.rescuedRun,
     resume:{x:Math.max(120,Math.min(play.hero.x,play.L.world-400)),hp:play.hp,weapon:play.weapon,grenades:play.grenades}});
   }else if(play.layout)play.layout();
  }
  ['logo','cutscene','title','end','pause'].forEach(k=>{const sc=game.scene.getScene(k);
   if(sc&&sc.scene.isActive()&&k!=='pause')sc.scene.restart(
    k==='end'?{won:sc.won,score:sc.score,kills:sc.kills,shots:sc.shots,hits:sc.hits,rescuedRun:sc.rescuedRun}:
    k==='cutscene'?{mode:sc.mode,...sc.endData}:undefined);});
 },180);
}
const refresh=()=>{try{if(game)game.scale.refresh();}catch(e){}};
addEventListener('resize',refresh);addEventListener('orientationchange',()=>setTimeout(refresh,120));
document.addEventListener('fullscreenchange',()=>setTimeout(refresh,80));
if(window.visualViewport)visualViewport.addEventListener('resize',refresh);
Promise.race([document.fonts.load('700 40px BigShoulders'),new Promise(r=>setTimeout(r,1500))])
 .then(()=>document.fonts.load('16px InstrumentSans')).catch(()=>{}).finally(bootGame);
