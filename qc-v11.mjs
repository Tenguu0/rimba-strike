// Rimba Strike v11 QC — Playwright 1.66.1 + pixelmatch 8.0.0 (pin qc-tools-2026-12-20)
// v11: migrasi save v10 -> kunci stabil skema2 + backup dua kunci, ekspor/impor save
// code via panel UI sungguhan, cue ancaman luar layar, retry boss cepat + progress HP
// tersimpan (mati respawn arena, game over -> RETRY BOSS), regresi analog/double-jump
// sentuh/POW/peluru lambat/pause, 10 stage boss di ujung. Screenshot 915x412 landscape.
import {createRequire} from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
import {fileURLToPath} from 'url';
const require=createRequire(import.meta.url);
const QC_TOOLS=process.env.HOME+'/workspace/qc-tools-2026-12-20/node_modules/';
const {chromium}=require(QC_TOOLS+'playwright');
const pixelmatch=require(QC_TOOLS+'pixelmatch').default;
const {PNG}=require(QC_TOOLS+'pngjs');
console.log('playwright',require(QC_TOOLS+'playwright/package.json').version,
 'pixelmatch',require(QC_TOOLS+'pixelmatch/package.json').version);
const dir=path.dirname(fileURLToPath(import.meta.url));
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf','.json':'application/json'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const f=path.join(dir,rel==='/'?'index.html':rel);
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end();}else{res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,r)); const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const fails=[]; const check=(n,c,x='')=>{console.log(c?'PASS':'FAIL',n,x); if(!c)fails.push(n);};
fs.mkdirSync(dir+'/qc',{recursive:true});
const ctx=await browser.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,recordVideo:{dir:dir+'/qc/video-v11',size:{width:915,height:412}}});
// Seed HANYA save v10 -> bukti migrasi ke kunci stabil skema 2
await ctx.addInitScript(()=>{if(!localStorage.getItem('rimba-strike-save'))
 localStorage.setItem('rimba-strike-save-v10',JSON.stringify({unlocked:10,high:1234,cleared:false,rescued:3,checkpoint:null,leftHand:false,muted:true}));});
const page=await ctx.newPage(); const errors=[],bad=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('response',r=>{if(r.status()>=400)bad.push(r.url()+' '+r.status());});
const shot=n=>page.screenshot({path:`${dir}/qc/v11-${n}.jpg`,type:'jpeg',quality:88});
const shotPng=n=>page.screenshot({path:`${dir}/qc/v11-${n}.png`,type:'png'});
const state=()=>page.evaluate(()=>window.RS?window.RS.state():null);
const waitScr=async(s,t=60000)=>{await page.waitForFunction(ss=>window.RS&&ss.includes(window.RS.state().screen),s,{timeout:t}).catch(()=>{});return state();};
const tapEl=async(sel)=>{const b=await page.locator(sel).boundingBox();
 await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);};
await page.goto(`http://127.0.0.1:${port}/?qc=1`);
let s=await waitScr(['logo']); check('logo v11 (urutan 1)',s?.version==='v11',JSON.stringify(s));
await page.waitForTimeout(700); await shot('logo');
const canvasBox=await page.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();return{w:Math.round(r.width),h:Math.round(r.height)};});
check('canvas fullscreen 915x412 tanpa bar hitam',canvasBox.w===915&&canvasBox.h===412,JSON.stringify(canvasBox));
await page.touchscreen.tap(457,206);
s=await waitScr(['loading','cutscene']); if(s.screen==='loading')await shot('loading');
s=await waitScr(['cutscene']); check('cutscene sesudah loading (urutan 2-3)',s?.screen==='cutscene');
await page.waitForTimeout(700); await shot('cutscene');
await page.touchscreen.tap(70,35); s=await waitScr(['lobby']);
check('lobby migrasi save v10 unlocked10 high1234 (urutan 4)',s?.unlocked===10&&s?.high===1234,JSON.stringify(s));
check('save skema 2 + sumber migrasi tercatat',s.saveSchema===2&&s.saveMigratedFrom==='rimba-strike-save-v10',
 'schema='+s.saveSchema+' from='+s.saveMigratedFrom);
const keys=await page.evaluate(()=>({primary:JSON.parse(localStorage.getItem('rimba-strike-save')||'null'),
 backup:JSON.parse(localStorage.getItem('rimba-strike-save-backup')||'null')}));
check('kunci stabil + backup dua kunci tertulis',keys.primary?.schema===2&&keys.primary?.unlocked===10&&keys.backup?.unlocked===10,
 JSON.stringify({p:keys.primary?.unlocked,b:keys.backup?.unlocked}));
await page.waitForTimeout(600); await shot('lobby');
// SAVE CODE panel: ekspor -> impor rusak ditolak -> impor valid diterima
await page.touchscreen.tap(569,275); await page.waitForTimeout(500);
check('panel SAVE CODE terbuka dari lobby',await page.locator('#savepanel').count()===1);
await shot('save-panel'); await shotPng('save-panel-a');
await page.waitForTimeout(350); await shotPng('save-panel-b');
const imgA=PNG.sync.read(fs.readFileSync(dir+'/qc/v11-save-panel-a.png'));
const imgB=PNG.sync.read(fs.readFileSync(dir+'/qc/v11-save-panel-b.png'));
const diff=new PNG({width:imgA.width,height:imgA.height});
const ndiff=pixelmatch(imgA.data,imgB.data,diff.data,imgA.width,imgA.height,{threshold:.1});
fs.writeFileSync(dir+'/qc/v11-save-panel-diff.png',PNG.sync.write(diff));
check('pixelmatch panel stabil (diff ~0)',ndiff/(imgA.width*imgA.height)*100<0.5,'diffPixels='+ndiff);
await tapEl('#saveexport'); await page.waitForTimeout(400);
const code=await page.locator('#savecode').inputValue();
check('ekspor save code RIMBA1 + checksum',/^RIMBA1\.[A-Za-z0-9_-]+\.[0-9a-f]{8}$/.test(code),code.slice(0,24)+'… len='+code.length);
await page.locator('#savecode').fill('RIMBA1.damagedcode.00000000');
await tapEl('#saveimport'); await page.waitForTimeout(400);
const msgBad=await page.locator('#savemsg').textContent();
s=await state();
check('impor kode rusak ditolak, progres utuh',/mismatch|not recognized|failed/i.test(msgBad)&&s.unlocked===10&&s.high===1234,msgBad);
await page.locator('#savecode').fill(code);
await tapEl('#saveimport'); await page.waitForTimeout(1200);
s=await state();
check('impor kode valid diterima, balik lobby',s.screen==='lobby'&&s.unlocked===10&&s.high===1234&&await page.locator('#savepanel').count()===0,
 JSON.stringify({screen:s.screen,unlocked:s.unlocked,high:s.high}));
// gameplay stage 1
await page.keyboard.press('Enter'); s=await waitScr(['play']); await page.waitForTimeout(1200);
check('gameplay stage1 world panjang (urutan 5)',s?.world>=32000&&!s.bossActive,JSON.stringify({world:s.world,boss:s.bossActive}));
await shot('gameplay');
// cue ancaman luar layar: musuh jauh kanan + peluru dari kiri luar layar
await page.evaluate(()=>{const sc=window.RS.scene;sc.invulnUntil=sc.time.now+600000;
 sc.spawn('runner',sc.hero.x+1250);
 const b=sc.ebullets.create(sc.hero.x-520,sc.hero.y-20,'ebullet');
 if(b){b.setDepth(6);b.body.setAllowGravity(false);b.setVelocity(192,0);}});
await page.waitForTimeout(260); s=await state();
check('cue luar layar musuh+peluru tampil',s.cues.count>=1&&s.cues.types.includes('enemy'),
 JSON.stringify(s.cues));
await shot('cue-offscreen');
// multitouch analog+FIRE (regresi)
const before=await state();
const cdp=await ctx.newCDPSession(page);
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
await touch('touchStart',[{x:180,y:320,id:1},{x:853,y:346,id:2}]);
await page.waitForTimeout(250);
await touch('touchMove',[{x:235,y:315,id:1},{x:853,y:346,id:2}]);
await page.waitForTimeout(900);
let s2=await state(); check('analog drag gerakkan hero',s2.x>before.x+40,`x ${before.x}->${s2.x}`);
await shot('analog-fire');
await touch('touchEnd',[]); await page.waitForTimeout(600);
// double jump sentuh (regresi)
await page.evaluate(()=>{const sc=window.RS.scene;sc.hero.setVelocity(0,0);});
await page.waitForTimeout(900);
await page.touchscreen.tap(769,353);
await page.waitForFunction(()=>window.RS.state().jumps===1,{timeout:4000}).catch(()=>{});
await page.waitForTimeout(160);
await page.touchscreen.tap(769,353);
await page.waitForFunction(()=>window.RS.state().jumps===2,{timeout:4000}).catch(()=>{});
await page.waitForTimeout(120);
let tdj=await state(); const tvy=await page.evaluate(()=>Math.round(window.RS.scene.hero.body.velocity.y));
check('TOUCH double jump somersault',tdj.jumps===2&&tvy<0,'jumps='+tdj.jumps+' vy='+tvy+' rot='+tdj.rotation);
await shot('touch-double-jump'); await page.waitForTimeout(1500);
// POW buff (regresi)
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(2100);});
await page.waitForTimeout(900); let pb=await state();
check('POW rescue weapon buff',pb.weapon!=='rifle','weapon='+pb.weapon); await shot('pow-buff');
// peluru musuh lambat + cap (regresi)
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(3400);});
let maxEb=0,maxSp=0;
for(let i=0;i<30;i++){const m=await page.evaluate(()=>{const sc=window.RS.scene;
 const bs=sc.ebullets.getChildren().filter(b=>b.active);
 return{n:bs.length,sp:bs.length?Math.max(...bs.map(b=>Math.hypot(b.body.velocity.x,b.body.velocity.y))):0};});
 maxEb=Math.max(maxEb,m.n);maxSp=Math.max(maxSp,m.sp);await page.waitForTimeout(120);}
check('peluru musuh lambat+cap',maxSp<=245&&maxEb<=14,'maxSpeed='+Math.round(maxSp)+' maxConcurrent='+maxEb);
// pause: SAVE CODE ada, buka+tutup, resume
await page.keyboard.press('p'); await page.waitForTimeout(600); s=await state();
check('pause terbuka',s.screen==='pause'); await shot('pause');
await page.touchscreen.tap(457,297); await page.waitForTimeout(500);
check('panel SAVE CODE dari pause',await page.locator('#savepanel').count()===1);
await tapEl('#saveclose'); await page.waitForTimeout(400);
await page.touchscreen.tap(457,154); await page.waitForTimeout(600); s=await state();
check('resume dari pause',s.screen==='play',JSON.stringify({screen:s.screen}));
// BOSS: masuk arena, snapshot retry tersimpan, damage progress, mati -> respawn cepat HP boss tetap
await page.evaluate(()=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:0,score:500,lives:3});});
await page.waitForTimeout(900);
await page.evaluate(()=>{window.RS.debug.warp(window.RS.state().world-580);});
await page.waitForFunction(()=>window.RS.state().bossActive,{timeout:8000}).catch(()=>{});
await page.waitForTimeout(2300); s=await state(); // guardian selesai bangun
check('boss aktif di ujung + snapshot retry tersimpan',s.bossActive&&s.bossRetrySaved&&s.bossHp===42,
 JSON.stringify({bossHp:s.bossHp,retry:s.bossRetrySaved}));
await page.evaluate(()=>{const sc=window.RS.scene;sc.boss.setData('hp',18);sc.afterBossHit(sc.boss);});
await page.waitForTimeout(300); s=await state();
const brSaved=await page.evaluate(()=>JSON.parse(localStorage.getItem('rimba-strike-save')).bossRetry);
check('progress HP boss tersimpan (18/42)',Math.abs(s.bossBestFrac-18/42)<0.01&&brSaved?.bossHp===18,
 'bestFrac='+s.bossBestFrac+' saved='+JSON.stringify(brSaved));
await shot('boss');
const killHero=async()=>{await page.evaluate(()=>{const sc=window.RS.scene;
 sc.invulnUntil=0;sc.hp=1;sc.hurtHero();});};
await killHero(); await page.waitForTimeout(1100); s=await state();
check('mati di boss: respawn arena cepat, HP boss tetap 18',s.screen==='play'&&s.lives===2&&s.hp===3&&s.bossHp===18&&s.x>s.world-1100,
 JSON.stringify({lives:s.lives,hp:s.hp,bossHp:s.bossHp,x:s.x,world:s.world}));
await shot('boss-retry-respawn');
// game over di boss -> end screen progress + RETRY BOSS tap <2 dtk
for(let i=0;i<3;i++){await killHero(); await page.waitForTimeout(1200);}
s=await waitScr(['end'],8000);
check('game over boss: progress tampil di end',s.screen==='end'&&Math.abs((s.bossRetryFrac||0)-18/42)<0.01,
 JSON.stringify(s));
await shot('end-boss-retry');
const t0=Date.now();
await page.touchscreen.tap(457,280);
await page.waitForFunction(()=>window.RS&&window.RS.state().screen==='play'&&window.RS.state().bossActive,{timeout:8000}).catch(()=>{});
const retryMs=Date.now()-t0; s=await state();
check('RETRY BOSS tap -> boss aktif <2 dtk, HP progress 18, lives 3',
 s.screen==='play'&&s.bossActive&&s.bossHp===18&&s.lives===3&&retryMs<2000,
 'retryMs='+retryMs+' bossHp='+s.bossHp+' lives='+s.lives+' x='+s.x);
await shot('boss-retry-play');
// lobby menampilkan RETRY BOSS (audit layar lobby)
await page.keyboard.press('p'); await page.waitForTimeout(600);
await page.touchscreen.tap(457,352); await page.waitForTimeout(800); s=await state();
check('lobby tombol RETRY BOSS dari save',s.screen==='lobby'&&s.bossRetry?.level===0,
 JSON.stringify(s.bossRetry));
await shot('lobby-retry-boss');
// semua 10 stage: panjang + boss di ujung (audit semua boss/stage)
const stages=[];
for(let i=0;i<10;i++){
 await page.evaluate(l=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:l,score:0,lives:3});},i);
 await page.waitForTimeout(800);
 let st=await state(); const bossEarly=st.bossActive;
 await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(window.RS.state().world-580);});
 await page.waitForTimeout(1400); st=await state();
 stages.push({stage:i+1,name:st.stageName,world:st.world,traverseSec:Math.round(st.world/272),
  checkpoints:st.checkpoints,boss:st.bossKind,bossEarly,bossActive:st.bossActive,bossHp:st.bossHp,
  bossRetrySaved:st.bossRetrySaved});
 check('stage '+(i+1)+' panjang+boss ujung+retry tersimpan',
  st.world>=32000&&st.bossActive&&!bossEarly&&st.checkpoints===4&&st.bossRetrySaved,
  st.stageName+' world='+st.world+' boss='+st.bossKind+' hp='+st.bossHp);
 if(i===4||i===9)await shot('stage'+(i+1)+'-boss');
}
fs.writeFileSync(dir+'/qc/v11-stages.json',JSON.stringify(stages,null,1));
console.log(JSON.stringify(stages.map(x=>({stage:x.stage,world:x.world,boss:x.boss,bossHp:x.bossHp}))));
check('0 console/page error',errors.length===0,errors.join(';'));
check('0 request gagal',bad.length===0,bad.join(';'));
const video=page.video();
await ctx.close(); await browser.close(); server.close();
if(video){try{const vp=await video.path();console.log('playwright video',vp,fs.statSync(vp).size);}catch(e){console.log('video path gagal',e.message);}}
console.log(fails.length?'FAILS: '+fails.join(', '):'ALL PASS');
process.exit(fails.length?1:0);
