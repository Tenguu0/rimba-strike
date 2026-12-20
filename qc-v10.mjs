// Rimba Strike v10 QC — Playwright 1.66.1 + pixelmatch 8.0.0 (pin qc-tools-2026-12-20)
// Superset qc-v9 (semua cek regresi v9) + v10: migrasi save v9, toggle FLASH/SHAKE,
// juice/partikel emitter, kontras HUD, 10 stage boss di ujung. Screenshot 915x412.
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
const ctx=await browser.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,recordVideo:{dir:dir+'/qc/video-v10',size:{width:915,height:412}}});
// Seed HANYA save v9 (tanpa field aksesibilitas) -> bukti migrasi save lama terbaca
await ctx.addInitScript(()=>{if(!localStorage.getItem('rimba-strike-save-v10'))
 localStorage.setItem('rimba-strike-save-v9',JSON.stringify({unlocked:10,high:1234,cleared:false,rescued:3,checkpoint:null,leftHand:false,muted:true}));});
const page=await ctx.newPage(); const errors=[],bad=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('response',r=>{if(r.status()>=400)bad.push(r.url()+' '+r.status());});
const shot=n=>page.screenshot({path:`${dir}/qc/v10-${n}.jpg`,type:'jpeg',quality:88});
const shotPng=n=>page.screenshot({path:`${dir}/qc/v10-${n}.png`,type:'png'});
const state=()=>page.evaluate(()=>window.RS?window.RS.state():null);
const waitScr=async(s,t=60000)=>{await page.waitForFunction(ss=>window.RS&&ss.includes(window.RS.state().screen),s,{timeout:t}).catch(()=>{});return state();};
await page.goto(`http://127.0.0.1:${port}/?qc=1`);
let s=await waitScr(['logo']); check('logo v10 (urutan 1)',s?.version==='v10',JSON.stringify(s)); await page.waitForTimeout(700); await shot('logo');
const canvasBox=await page.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();return{w:Math.round(r.width),h:Math.round(r.height)};});
check('canvas fullscreen 915x412',canvasBox.w===915&&canvasBox.h===412,JSON.stringify(canvasBox));
await page.touchscreen.tap(457,206);
s=await waitScr(['loading','cutscene']); if(s.screen==='loading')await shot('loading');
s=await waitScr(['cutscene']); check('cutscene after loading (urutan 2-3)',s?.screen==='cutscene'); await page.waitForTimeout(700); await shot('cutscene1');
await page.touchscreen.tap(650,150); await page.waitForTimeout(700); await shot('cutscene2');
await page.touchscreen.tap(70,35); s=await waitScr(['lobby']);
check('lobby migrasi save v9 unlocked10 high1234 (urutan 4)',s?.unlocked===10&&s?.high===1234,JSON.stringify(s));
check('aksesibilitas default FULL (tanpa reduced-motion)',s.reduceFlash===false&&s.reduceShake===false);
await page.waitForTimeout(600); await shot('lobby-stages'); await shotPng('lobby-full');
// Toggle FLASH/SHAKE: LOW di lobby (tombol kanan baris controls)
await page.touchscreen.tap(543,316); await page.waitForTimeout(700); s=await state();
check('toggle FLASH/SHAKE LOW',s.screen==='lobby'&&s.reduceFlash===true&&s.reduceShake===true,JSON.stringify(s));
await shot('lobby-low'); await shotPng('lobby-low');
const savedV10=await page.evaluate(()=>JSON.parse(localStorage.getItem('rimba-strike-save-v10')||'null'));
check('save v10 tertulis, progres utuh',savedV10&&savedV10.unlocked===10&&savedV10.high===1234&&savedV10.reduceFlash===true,JSON.stringify(savedV10));
// pixelmatch: lobby FULL vs LOW beda kecil (label tombol) tapi nyata
const imgA=PNG.sync.read(fs.readFileSync(dir+'/qc/v10-lobby-full.png'));
const imgB=PNG.sync.read(fs.readFileSync(dir+'/qc/v10-lobby-low.png'));
const diff=new PNG({width:imgA.width,height:imgA.height});
const ndiff=pixelmatch(imgA.data,imgB.data,diff.data,imgA.width,imgA.height,{threshold:.1});
fs.writeFileSync(dir+'/qc/v10-lobby-diff.png',PNG.sync.write(diff));
const diffPct=+(ndiff/(imgA.width*imgA.height)*100).toFixed(3);
check('pixelmatch lobby FULL vs LOW',ndiff>50&&diffPct<5,'diffPixels='+ndiff+' ('+diffPct+'%)');
// toggle balik FULL
await page.touchscreen.tap(543,316); await page.waitForTimeout(700); s=await state();
check('toggle balik FULL',s.reduceFlash===false&&s.reduceShake===false);
// start stage1
await page.keyboard.press('Enter'); s=await waitScr(['play']); await page.waitForTimeout(1200);
check('stage1 long world (urutan 5 gameplay)',s?.world>=32000,JSON.stringify({world:s.world,stage:s.stageName}));
check('juice transisi stage jalan',s.juice.transitions>=1,JSON.stringify(s.juice));
await shot('stage1-start');
check('hero small',s.heroH<=100&&s.heroBodyW<=30,JSON.stringify({heroH:s.heroH,body:[s.heroBodyW,s.heroBodyH]}));
// recoil + muzzle particles: tembak tahan
let maxAlive=0;
await page.keyboard.down('x');
for(let i=0;i<14;i++){const st=await state();maxAlive=Math.max(maxAlive,st.particlesAlive);await page.waitForTimeout(60);}
await page.keyboard.up('x'); s=await state();
check('recoil+muzzle emitter partikel',s.juice.recoil>=3&&s.juice.muzzleParticles>=10&&maxAlive>0,
 'recoil='+s.juice.recoil+' muzzleP='+s.juice.muzzleParticles+' maxAlive='+maxAlive+' cap='+s.particleCap);
await shot('muzzle-recoil');
// hit-flash + kapsul pop: spawn drone dekat, tembak diagonal sampai mati -> pickup
await page.evaluate(()=>{window.RS.debug.god();const sc=window.RS.scene;sc.spawn('drone',sc.hero.x+270);});
await page.keyboard.down('ArrowRight');await page.keyboard.down('ArrowUp');await page.keyboard.down('x');
await page.waitForTimeout(2600);
await page.keyboard.up('x');await page.keyboard.up('ArrowUp');await page.keyboard.up('ArrowRight');
s=await state();
check('hit-flash pop musuh',s.juice.hitFlash>=1,'hitFlash='+s.juice.hitFlash+' hitP='+s.juice.hitParticles);
check('kapsul POW pop',s.juice.capsulePop>=1,'capsulePop='+s.juice.capsulePop);
await shot('hit-capsule');
// double jump keyboard + sentuh (regresi v9)
await page.evaluate(()=>{const sc=window.RS.scene;sc.hero.setVelocity(0,0);});
await page.waitForTimeout(900);
await page.keyboard.down('Space'); await page.waitForTimeout(180); await page.keyboard.up('Space');
await page.waitForTimeout(220);
await page.keyboard.down('Space'); await page.waitForTimeout(120);
let dj=await state(); const vy=await page.evaluate(()=>Math.round(window.RS.scene.hero.body.velocity.y));
check('double jump',dj.jumps===2&&vy<0,'jumps='+dj.jumps+' vy='+vy); await shot('double-jump');
await page.keyboard.up('Space'); await page.waitForTimeout(1400);
let landed=await state(); check('jumps reset on land',landed.jumps===0,'jumps='+landed.jumps);
check('debu tanah emitter jalan',landed.juice.dustParticles>0,'dustP='+landed.juice.dustParticles);
await page.touchscreen.tap(769,353); await page.waitForTimeout(300);
await page.touchscreen.tap(769,353); await page.waitForTimeout(150);
let tdj=await state(); const tvy=await page.evaluate(()=>Math.round(window.RS.scene.hero.body.velocity.y));
check('TOUCH double jump somersault',tdj.jumps===2&&tvy<0,'jumps='+tdj.jumps+' vy='+tvy+' rot='+tdj.rotation);
await shot('touch-double-jump'); await page.waitForTimeout(1500);
// POW rescue buff (regresi v9)
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(2100);});
await page.waitForTimeout(900); let pb=await state();
check('POW rescue weapon buff',pb.weapon!=='rifle','weapon='+pb.weapon); await shot('pow-buff');
// peluru musuh lambat + cap (regresi v9)
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(3400);});
let maxEb=0,maxSp=0;
for(let i=0;i<40;i++){const m=await page.evaluate(()=>{const sc=window.RS.scene;
 const bs=sc.ebullets.getChildren().filter(b=>b.active);
 return{n:bs.length,sp:bs.length?Math.max(...bs.map(b=>Math.hypot(b.body.velocity.x,b.body.velocity.y))):0};});
 maxEb=Math.max(maxEb,m.n);maxSp=Math.max(maxSp,m.sp);await page.waitForTimeout(120);}
check('enemy bullets slow+capped',maxSp<=245&&maxEb<=14,'maxSpeed='+Math.round(maxSp)+' maxConcurrent='+maxEb);
await shot('bullets');
// musuh tidak muter-muter (regresi v9)
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(2600);});
await page.waitForTimeout(2500);
const flips=await page.evaluate(async()=>{
 const sc=window.RS.scene; const track=new Map();
 for(let i=0;i<30;i++){ sc.enemies.getChildren().forEach(e=>{ if(!e.active)return;
   const k=e.getData('kind'); if(k==='boss')return;
   const t=track.get(e)||{last:e.x,dir:0,flips:0,kind:k};
   const d=Math.sign(e.x-t.last); if(d!==0&&t.dir!==0&&d!==t.dir)t.flips++;
   if(d!==0)t.dir=d; t.last=e.x; track.set(e,t);});
  await new Promise(r=>setTimeout(r,100)); }
 return [...track.values()].map(t=>t.kind+':'+t.flips);});
check('enemies not oscillating',flips.every(f=>+f.split(':')[1]<=1),flips.join(' '));
await shot('enemies');
// multitouch analog+FIRE+JUMP (regresi v9)
const before=await state();
const cdp=await ctx.newCDPSession(page);
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
await touch('touchStart',[{x:180,y:320,id:1},{x:853,y:346,id:2}]);
await page.waitForTimeout(250);
await touch('touchMove',[{x:235,y:315,id:1},{x:853,y:346,id:2}]);
await page.waitForTimeout(900);
let s2=await state(); check('analog drag moves hero',s2.x>before.x+40,`x ${before.x}->${s2.x} analog=${JSON.stringify(s2.analog)}`);
await shot('analog-fire');
await touch('touchStart',[{x:235,y:315,id:1},{x:853,y:346,id:2},{x:757,y:346,id:3}]);
await page.waitForTimeout(500); await shot('analog-fire-jump');
await touch('touchEnd',[]);
// pause + toggle aksesibilitas di pause
await page.keyboard.press('p'); await page.waitForTimeout(600); s=await state();
check('pause terbuka',s.screen==='pause',JSON.stringify(s)); await shot('pause');
await page.touchscreen.tap(457,297); await page.waitForTimeout(600); s=await state();
check('pause toggle FLASH/SHAKE LOW',s.screen==='pause'&&s.reduceFlash===true&&s.reduceShake===true,JSON.stringify(s));
await shot('pause-low');
await page.touchscreen.tap(457,297); await page.waitForTimeout(600); s=await state();
check('pause toggle balik FULL',s.reduceFlash===false);
await page.touchscreen.tap(457,171); await page.waitForTimeout(600); s=await state();
check('resume dari pause',s.screen==='play',JSON.stringify({screen:s.screen}));
check('0 errors',errors.length===0,errors.join(';')); check('0 bad requests',bad.length===0,bad.join(';'));
// journey checkpoint + boss tidak di awal (regresi v9)
await page.evaluate(()=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:0,score:0,lives:3});});
await page.waitForTimeout(900);
let j=await state(); check('boss not at start',!j.bossActive&&j.world===32000,JSON.stringify({world:j.world,boss:j.bossActive}));
for(const f of [0.21,0.41,0.61,0.81]){
 await page.evaluate(fr=>{window.RS.debug.god();window.RS.debug.warp(Math.floor(window.RS.state().world*fr));},f);
 await page.waitForTimeout(700); j=await state();
 check('checkpoint at '+f,j.cpIndex>=Math.round(f*5)&&!j.bossActive,'cpIndex='+j.cpIndex+' boss='+j.bossActive+' x='+j.x);
 if(f===0.41)await shot('stage1-mid');
}
check('all 4 checkpoints',j.cpIndex===4,'cpIndex='+j.cpIndex);
// semua 10 stage: panjang + boss di ujung
const stages=[];
for(let i=0;i<10;i++){
 await page.evaluate(l=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:l,score:0,lives:3});},i);
 await page.waitForTimeout(900);
 let st=await state();
 const bossEarly=st.bossActive;
 await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(window.RS.state().world-580);});
 await page.waitForTimeout(1600); st=await state();
 stages.push({stage:i+1,name:st.stageName,world:st.world,traverseSec:Math.round(st.world/272),
  estRealMin:[Math.round(st.world/272*3.6/60),Math.round(st.world/272*4.5/60)],
  checkpoints:st.checkpoints,spawnGroups:st.spawnTotal,boss:st.bossKind,bossEarly,bossActive:st.bossActive,bossHp:st.bossHp,
  juice:st.juice,particleCap:st.particleCap});
 check('stage '+(i+1)+' epic-long+boss ujung',st.world>=32000&&st.bossActive&&!bossEarly&&st.checkpoints===4,
  st.stageName+' world='+st.world+' boss='+st.bossKind+' hp='+st.bossHp);
 if(i===0||i===4||i===9)await shot('stage'+(i+1)+'-boss');
}
fs.writeFileSync(dir+'/qc/v10-stages.json',JSON.stringify(stages,null,1));
console.log(JSON.stringify(stages.map(x=>({stage:x.stage,world:x.world,traverseSec:x.traverseSec,boss:x.boss,bossHp:x.bossHp})),null,1));
check('0 errors akhir',errors.length===0,errors.join(';'));
check('0 bad requests akhir',bad.length===0,bad.join(';'));
const video=page.video();
await ctx.close(); await browser.close(); server.close();
if(video){try{const vp=await video.path();console.log('playwright video',vp,fs.statSync(vp).size);}catch(e){console.log('video path gagal',e.message);}}
console.log(fails.length?'FAILS: '+fails.join(', '):'ALL PASS');
process.exit(fails.length?1:0);
