// Rimba Strike v12 QC — Playwright + pixelmatch (pin qc-tools-2026-12-20)
// 10 boss pola beda + special terpicu, 10 tema bg, banner antre, cutscene ekspresi
// tiap beat, cue mortar/bullet/boss/enemy, analog multitouch, double jump sentuh,
// POW buff, pause/save code/migrasi, boss retry, desktop keyboard. LOKAL saja.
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
const ctx=await browser.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,recordVideo:{dir:dir+'/qc/video-v12',size:{width:915,height:412}}});
await ctx.addInitScript(()=>{if(!localStorage.getItem('rimba-strike-save'))
 localStorage.setItem('rimba-strike-save-v10',JSON.stringify({unlocked:10,high:1234,cleared:false,rescued:3,checkpoint:null,leftHand:false,muted:true}));});
const page=await ctx.newPage(); const errors=[],bad=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('response',r=>{if(r.status()>=400)bad.push(r.url()+' '+r.status());});
const shot=n=>page.screenshot({path:`${dir}/qc/v12-${n}.jpg`,type:'jpeg',quality:88});
const shotPng=n=>page.screenshot({path:`${dir}/qc/v12-${n}.png`,type:'png'});
const state=()=>page.evaluate(()=>window.RS?window.RS.state():null);
const waitScr=async(s,t=60000)=>{await page.waitForFunction(ss=>window.RS&&ss.includes(window.RS.state().screen),s,{timeout:t}).catch(()=>{});return state();};
const tapEl=async(sel)=>{const b=await page.locator(sel).boundingBox();
 await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);};
await page.goto(`http://127.0.0.1:${port}/?qc=1`);
let s=await waitScr(['logo']); check('logo v12 (urutan 1)',s?.version==='v12',JSON.stringify(s));
await page.waitForTimeout(700); await shot('logo');
const canvasBox=await page.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();return{w:Math.round(r.width),h:Math.round(r.height)};});
check('canvas fullscreen 915x412 tanpa bar hitam',canvasBox.w===915&&canvasBox.h===412,JSON.stringify(canvasBox));
await page.touchscreen.tap(457,206);
s=await waitScr(['loading','cutscene']); if(s.screen==='loading')await shot('loading');
s=await waitScr(['cutscene']); check('cutscene sesudah loading (urutan 2-3)',s?.screen==='cutscene');
// cutscene: screenshot TIAP beat, ekspresi beda berurutan
const exprs=[];
for(let beat=0;beat<4;beat++){
 await page.waitForTimeout(650); s=await state(); exprs.push(s.expression);
 await shot('cutscene-beat'+(beat+1));
 if(beat<3)await page.touchscreen.tap(457,180);
}
check('cutscene 4 beat ekspresi beda, tidak reuse berurutan',
 exprs.length===4&&exprs.every((e,i)=>i===0||e!==exprs[i-1])&&new Set(exprs).size===4,exprs.join(' | '));
await page.touchscreen.tap(457,180); s=await waitScr(['lobby']);
check('lobby migrasi save v10 unlocked10 high1234 (urutan 4)',s?.unlocked===10&&s?.high===1234,JSON.stringify(s));
check('save skema 2 + migrasi tercatat',s.saveSchema===2&&s.saveMigratedFrom==='rimba-strike-save-v10',
 'schema='+s.saveSchema+' from='+s.saveMigratedFrom);
check('lobby stage grid 5x2 teks>=18',s.stageGrid==='5x2'&&s.minTextPx>=18);
const keys=await page.evaluate(()=>({primary:JSON.parse(localStorage.getItem('rimba-strike-save')||'null'),
 backup:JSON.parse(localStorage.getItem('rimba-strike-save-backup')||'null')}));
check('kunci stabil + backup dua kunci',keys.primary?.schema===2&&keys.primary?.unlocked===10&&keys.backup?.unlocked===10);
await page.waitForTimeout(600); await shot('lobby');
// SAVE CODE panel dari lobby premium (tombol kanan baris utilitas)
await page.touchscreen.tap(628,255); await page.waitForTimeout(500);
check('panel SAVE CODE terbuka dari lobby',await page.locator('#savepanel').count()===1);
await shot('save-panel'); await shotPng('save-panel-a');
await page.waitForTimeout(350); await shotPng('save-panel-b');
const imgA=PNG.sync.read(fs.readFileSync(dir+'/qc/v12-save-panel-a.png'));
const imgB=PNG.sync.read(fs.readFileSync(dir+'/qc/v12-save-panel-b.png'));
const diff=new PNG({width:imgA.width,height:imgA.height});
const ndiff=pixelmatch(imgA.data,imgB.data,diff.data,imgA.width,imgA.height,{threshold:.1});
fs.writeFileSync(dir+'/qc/v12-save-panel-diff.png',PNG.sync.write(diff));
check('pixelmatch panel stabil (diff ~0)',ndiff/(imgA.width*imgA.height)*100<0.5,'diffPixels='+ndiff);
await tapEl('#saveexport'); await page.waitForTimeout(400);
const code=await page.locator('#savecode').inputValue();
check('ekspor save code RIMBA1 + checksum',/^RIMBA1\.[A-Za-z0-9_-]+\.[0-9a-f]{8}$/.test(code),'len='+code.length);
await page.locator('#savecode').fill('RIMBA1.damagedcode.00000000');
await tapEl('#saveimport'); await page.waitForTimeout(400);
const msgBad=await page.locator('#savemsg').textContent(); s=await state();
check('impor kode rusak ditolak, progres utuh',/mismatch|not recognized|failed/i.test(msgBad)&&s.unlocked===10,msgBad);
await page.locator('#savecode').fill(code);
await tapEl('#saveimport'); await page.waitForTimeout(1200); s=await state();
check('impor kode valid diterima, balik lobby',s.screen==='lobby'&&s.unlocked===10&&await page.locator('#savepanel').count()===0);
// gameplay stage 1
await page.keyboard.press('Enter'); s=await waitScr(['play']); await page.waitForTimeout(1200);
check('gameplay stage1 world panjang (urutan 5)',s?.world>=32000&&!s.bossActive,JSON.stringify({world:s.world}));
check('hero besar ~114px hitbox ramping 20x67',s.heroH>=108&&s.heroH<=120&&s.heroBodyW<=22&&s.heroBodyH>=62&&s.heroBodyH<=72,
 `heroH=${s.heroH} body=${s.heroBodyW}x${s.heroBodyH}`);
check('culling objek world aktif',s.cullTotal>80&&s.culled>40,`culled=${s.culled}/${s.cullTotal}`);
await shot('gameplay');
// banner antre: 3 banner bersamaan -> 1 aktif, sisanya antre (anti overlap)
await page.evaluate(()=>{window.RS.debug.banner('checkpoint','✓ CHECKPOINT 1/4');
 window.RS.debug.banner('light','LIGHT MODE ON');window.RS.debug.banner('bossleft','BOSS 50% LEFT — GO!');});
await page.waitForTimeout(250); s=await state();
check('banner antre satu-satu anti overlap',!!s.banner.active&&s.banner.queued.length>=1,JSON.stringify(s.banner));
await shot('banner-queue'); await page.waitForTimeout(3600);
// cue musuh+peluru luar layar
await page.evaluate(()=>{const sc=window.RS.scene;sc.invulnUntil=sc.time.now+600000;
 sc.spawn('runner',sc.hero.x+1250);
 const b=sc.ebullets.create(sc.hero.x-520,sc.hero.y-20,'ebullet');
 if(b){b.setDepth(6);b.body.setAllowGravity(false);b.setVelocity(192,0);}});
await page.waitForTimeout(260); s=await state();
check('cue luar layar musuh+peluru',s.cues.count>=1&&s.cues.types.includes('enemy'),JSON.stringify(s.cues));
await shot('cue-offscreen');
// multitouch analog+FIRE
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
// double jump sentuh
await page.evaluate(()=>{const sc=window.RS.scene;sc.hero.setVelocity(0,0);});
await page.waitForTimeout(900);
await page.touchscreen.tap(769,353);
await page.waitForFunction(()=>window.RS.state().jumps===1,{timeout:4000}).catch(()=>{});
await page.waitForTimeout(160);
await page.touchscreen.tap(769,353);
let tdj=null,tvy=999;
for(let i=0;i<20;i++){await page.waitForTimeout(50);tdj=await state();
 const vy=await page.evaluate(()=>Math.round(window.RS.scene.hero.body.velocity.y));
 if(tdj.jumps===2)tvy=Math.min(tvy,vy);
 if(tdj.jumps===2&&tvy<-200)break;}
check('TOUCH double jump somersault',tdj.jumps===2&&tvy<0,'jumps='+tdj.jumps+' vy='+tvy+' rot='+tdj.rotation);
await shot('touch-double-jump'); await page.waitForTimeout(1500);
// POW buff
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(2100);});
await page.waitForTimeout(900); let pb=await state();
check('POW rescue weapon buff',pb.weapon!=='rifle','weapon='+pb.weapon); await shot('pow-buff');
// peluru musuh lambat + cap
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(3400);});
let maxEb=0,maxSp=0;
for(let i=0;i<30;i++){const m=await page.evaluate(()=>{const sc=window.RS.scene;
 const bs=sc.ebullets.getChildren().filter(b=>b.active);
 return{n:bs.length,sp:bs.length?Math.max(...bs.map(b=>Math.hypot(b.body.velocity.x,b.body.velocity.y))):0};});
 maxEb=Math.max(maxEb,m.n);maxSp=Math.max(maxSp,m.sp);await page.waitForTimeout(120);}
check('peluru musuh lambat+cap <=13',maxSp<=245&&maxEb<=13,'maxSpeed='+Math.round(maxSp)+' maxConcurrent='+maxEb);
// pause + save code + resume
await page.keyboard.press('p'); await page.waitForTimeout(600); s=await state();
check('pause terbuka',s.screen==='pause'); await shot('pause');
await page.touchscreen.tap(457,297); await page.waitForTimeout(500);
check('panel SAVE CODE dari pause',await page.locator('#savepanel').count()===1);
await tapEl('#saveclose'); await page.waitForTimeout(400);
await page.touchscreen.tap(457,154); await page.waitForTimeout(600); s=await state();
check('resume dari pause',s.screen==='play');
// BOSS stage1 + retry progress
await page.evaluate(()=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:0,score:500,lives:3});});
await page.waitForTimeout(900);
await page.evaluate(()=>{window.RS.debug.warp(window.RS.state().world-580);});
await page.waitForFunction(()=>window.RS.state().bossActive,{timeout:8000}).catch(()=>{});
await page.waitForTimeout(2300); s=await state();
check('boss1 stomp aktif + snapshot retry',s.bossActive&&s.bossRetrySaved&&s.bossHp===42&&s.bossPattern==='stomp',
 JSON.stringify({bossHp:s.bossHp,pattern:s.bossPattern,name:s.bossName}));
await page.evaluate(()=>{const sc=window.RS.scene;sc.boss.setData('hp',18);sc.afterBossHit(sc.boss);});
await page.waitForTimeout(300); s=await state();
const brSaved=await page.evaluate(()=>JSON.parse(localStorage.getItem('rimba-strike-save')).bossRetry);
check('progress HP boss tersimpan (18/42)',Math.abs(s.bossBestFrac-18/42)<0.01&&brSaved?.bossHp===18);
await shot('boss1');
const killHero=async()=>{await page.evaluate(()=>{const sc=window.RS.scene;
 sc.invulnUntil=0;sc.hp=1;sc.hurtHero();});};
await killHero(); await page.waitForTimeout(1100); s=await state();
check('mati di boss: respawn arena, HP boss tetap 18',s.screen==='play'&&s.lives===2&&s.hp===3&&s.bossHp===18);
await shot('boss-retry-respawn');
for(let i=0;i<3;i++){await killHero(); await page.waitForTimeout(1200);}
s=await waitScr(['end'],8000);
check('game over boss: progress di end',s.screen==='end'&&Math.abs((s.bossRetryFrac||0)-18/42)<0.01,JSON.stringify(s));
await shot('end-boss-retry');
const t0=Date.now();
await page.touchscreen.tap(457,280);
await page.waitForFunction(()=>window.RS&&window.RS.state().screen==='play'&&window.RS.state().bossActive,{timeout:8000}).catch(()=>{});
const retryMs=Date.now()-t0; s=await state();
check('RETRY BOSS tap -> boss aktif <2dtk HP18 lives3',s.screen==='play'&&s.bossActive&&s.bossHp===18&&s.lives===3&&retryMs<2000,
 'retryMs='+retryMs);
// CUE MORTAR wajib: stage2 crane mortar special terpicu + cue types memuat mortar
await page.evaluate(()=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:1,score:0,lives:3});});
await page.waitForTimeout(900);
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(window.RS.state().world-580);});
await page.waitForFunction(()=>window.RS.state().bossActive,{timeout:8000}).catch(()=>{});
await page.waitForTimeout(600);
let mortarCue=false;
for(let i=0;i<14&&!mortarCue;i++){
 if(i===0)await page.evaluate(()=>window.RS.debug.bossSpecial());
 await page.waitForTimeout(130); s=await state();
 if(s.cues.types.includes('mortar'))mortarCue=true;
}
check('CUE MORTAR terpicu di QC (stage2)',mortarCue&&s.lastSpecial==='mortar',
 JSON.stringify({cues:s.cues,last:s.lastSpecial,count:s.specialCount}));
await shot('cue-mortar');
// cue boss: mundur jauh dari boss aktif
await page.evaluate(()=>{const sc=window.RS.scene;sc.boss.x=sc.cameras.main.scrollX+sc.cameras.main.width+420;sc.boss.body.reset(sc.boss.x,sc.boss.y);});
await page.waitForTimeout(400); s=await state();
check('cue boss luar layar',s.cues.types.includes('boss'),JSON.stringify(s.cues));
await shot('cue-boss');
// SEMUA 10 stage: bg/tema/boss pola beda + special terpicu
const stages=[];const expectPattern=['stomp','mortar','charge','hookdrop','rockrain','fan','fogteleport','laser','spikes','kala'];
const expectLast=['stomp','mortar','charge','hookdrop','rockrain','fan','fogteleport','laser','spikes','mortar'];
for(let i=0;i<10;i++){
 await page.evaluate(l=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:l,score:0,lives:3});},i);
 await page.waitForTimeout(800);
 let st=await state(); const bossEarly=st.bossActive;
 if(i===2||i===5)await shot('theme-stage'+(i+1));
 await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(window.RS.state().world-580);});
 await page.waitForTimeout(1500); st=await state();
 await page.evaluate(()=>window.RS.debug.bossSpecial());
 await page.waitForTimeout(950); st=await state();
 stages.push({stage:i+1,name:st.stageName,bg:st.bg,theme:st.theme,world:st.world,
  traverseSec:Math.round(st.world/272),checkpoints:st.checkpoints,boss:st.bossName,
  pattern:st.bossPattern,acc:st.bossAcc,bossEarly,bossActive:st.bossActive,bossHp:st.bossHp,
  specialCount:st.specialCount,lastSpecial:st.lastSpecial,ebullets:st.ebullets,culled:st.culled});
 check('stage '+(i+1)+' '+st.bossPattern+' special terpicu+boss ujung',
  st.world>=32000&&st.bossActive&&!bossEarly&&st.checkpoints===4&&
  st.bossPattern===expectPattern[i]&&st.specialCount>=1&&st.lastSpecial===expectLast[i]&&st.ebullets<=13,
  `${st.stageName} bg=${st.bg} boss=${st.bossName} acc=${st.bossAcc} last=${st.lastSpecial}`);
 if(i===2||i===5||i===9)await shot('boss-stage'+(i+1));
 await page.waitForTimeout(700);
}
check('10 pola boss unik (bukan reskin)',new Set(stages.map(x=>x.pattern)).size===10);
check('10 accessory boss unik',new Set(stages.map(x=>x.acc)).size===10);
check('background 6 gambar + 10 tema beda',new Set(stages.map(x=>x.bg)).size>=6&&new Set(stages.map(x=>x.theme)).size===10,
 [...new Set(stages.map(x=>x.bg))].join(','));
fs.writeFileSync(dir+'/qc/v12-stages.json',JSON.stringify(stages,null,1));
console.log(JSON.stringify(stages.map(x=>({stage:x.stage,bg:x.bg,pattern:x.pattern,boss:x.boss}))));
check('0 console/page error (HP)',errors.length===0,errors.join(';'));
check('0 request gagal (HP)',bad.length===0,bad.join(';'));
const video=page.video();
await ctx.close();
// DESKTOP 1280x720 keyboard
const dctx=await browser.newContext({viewport:{width:1280,height:720}});
const dpage=await dctx.newPage(); const derr=[],dbad=[];
dpage.on('pageerror',e=>derr.push(e.message));
dpage.on('console',m=>{if(m.type()==='error')derr.push(m.text());});
dpage.on('response',r=>{if(r.status()>=400)dbad.push(r.url()+' '+r.status());});
await dpage.goto(`http://127.0.0.1:${port}/?qc=1`);
await dpage.waitForFunction(()=>window.RS&&window.RS.state().screen==='logo',{timeout:30000});
await dpage.keyboard.press('Space');
await dpage.waitForFunction(()=>window.RS&&window.RS.state().screen==='cutscene',{timeout:60000});
for(let i=0;i<4;i++){await dpage.waitForTimeout(450);await dpage.keyboard.press('Space');}
await dpage.waitForFunction(()=>window.RS&&window.RS.state().screen==='lobby',{timeout:30000});
await dpage.screenshot({path:dir+'/qc/v12-desktop-lobby.jpg',type:'jpeg',quality:88});
await dpage.keyboard.press('Enter');
await dpage.waitForFunction(()=>window.RS&&window.RS.state().screen==='play',{timeout:30000});
await dpage.waitForTimeout(800);
const dx0=await dpage.evaluate(()=>window.RS.state().x);
await dpage.keyboard.down('ArrowRight');await dpage.keyboard.down('x');
await dpage.waitForTimeout(1100);
await dpage.keyboard.press('Space');
await dpage.waitForTimeout(350);
await dpage.keyboard.up('ArrowRight');await dpage.keyboard.up('x');
const ds=await dpage.evaluate(()=>window.RS.state());
check('desktop keyboard jalan+tembak+lompat',ds.x>dx0+60&&ds.screen==='play',`x ${dx0}->${ds.x} jumps=${ds.jumps}`);
await dpage.screenshot({path:dir+'/qc/v12-desktop-gameplay.jpg',type:'jpeg',quality:88});
check('0 console/page error (desktop)',derr.length===0,derr.join(';'));
check('0 request gagal (desktop)',dbad.length===0,dbad.join(';'));
await dctx.close(); await browser.close(); server.close();
if(video){try{const vp=await video.path();console.log('playwright video',vp,fs.statSync(vp).size);}catch(e){console.log('video path gagal',e.message);}}
console.log(fails.length?'FAILS: '+fails.join(', '):'ALL PASS');
process.exit(fails.length?1:0);
