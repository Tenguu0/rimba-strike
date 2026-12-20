import {createRequire} from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
import {fileURLToPath} from 'url';
const require=createRequire(import.meta.url); let chromium;
try{({chromium}=require('playwright-core'));}catch{({chromium}=require(process.env.HOME+'/workspace/hollow-crown-verification-rebuild-2/hardmode-test/node_modules/playwright-core'));}
const dir=path.dirname(fileURLToPath(import.meta.url));
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf','.json':'application/json'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const f=path.join(dir,rel==='/'?'index.html':rel);
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end();}else{res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,r)); const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const fails=[]; const check=(n,c,x='')=>{console.log(c?'PASS':'FAIL',n,x); if(!c)fails.push(n);};
fs.mkdirSync(dir+'/qc',{recursive:true});
const ctx=await browser.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,recordVideo:{dir:dir+'/qc/video-v9',size:{width:915,height:412}}});
await ctx.addInitScript(()=>localStorage.setItem('rimba-strike-save-v9',JSON.stringify({unlocked:10,high:0,cleared:false,rescued:0,checkpoint:null,leftHand:false,muted:true})));
const page=await ctx.newPage(); const errors=[],bad=[];
page.on('pageerror',e=>errors.push(e.message)); page.on('response',r=>{if(r.status()>=400)bad.push(r.url()+' '+r.status());});
const shot=n=>page.screenshot({path:`${dir}/qc/v9-${n}.jpg`,type:'jpeg',quality:88});
const state=()=>page.evaluate(()=>window.RS?window.RS.state():null);
const waitScr=async(s,t=60000)=>{await page.waitForFunction(ss=>window.RS&&ss.includes(window.RS.state().screen),s,{timeout:t}).catch(()=>{});return state();};
await page.goto(`http://127.0.0.1:${port}/?qc=1`);
let s=await waitScr(['logo']); check('logo v9',s?.version==='v9',JSON.stringify(s)); await page.waitForTimeout(600); await shot('logo');
await page.touchscreen.tap(457,206);
s=await waitScr(['loading','cutscene']); if(s.screen==='loading')await shot('loading');
s=await waitScr(['cutscene']); check('cutscene after loading all assets',s?.screen==='cutscene'); await page.waitForTimeout(700); await shot('cutscene1');
await page.touchscreen.tap(650,150); await page.waitForTimeout(700); await shot('cutscene2');
await page.touchscreen.tap(70,35); s=await waitScr(['lobby']); check('lobby unlocked10',s?.unlocked===10,JSON.stringify(s));
await page.waitForTimeout(500); await shot('lobby-stages');
// start stage1 via keyboard
await page.keyboard.press('Enter'); s=await waitScr(['play']); await page.waitForTimeout(1200);
check('stage1 long world',s?.world>=32000,JSON.stringify(s)); await shot('stage1-start');
check('hero small',s.heroH<=100&&s.heroBodyW<=30,JSON.stringify({heroH:s.heroH,body:[s.heroBodyW,s.heroBodyH]}));
// double jump: jump, mid-air jump again -> jumps=2 and rising
await page.keyboard.down('Space'); await page.waitForTimeout(180); await page.keyboard.up('Space');
await page.waitForTimeout(220);
await page.keyboard.down('Space'); await page.waitForTimeout(120);
let dj=await state(); const vy=await page.evaluate(()=>Math.round(window.RS.scene.hero.body.velocity.y));
check('double jump',dj.jumps===2&&vy<0,'jumps='+dj.jumps+' vy='+vy); await shot('double-jump');
await page.keyboard.up('Space'); await page.waitForTimeout(1400);
let landed=await state(); check('jumps reset on land',landed.jumps===0,'jumps='+landed.jumps);
// TOUCH double jump (kritik 11:56): tap JUMP, tap lagi di udara -> muter Contra
await page.touchscreen.tap(769,353); await page.waitForTimeout(300);
await page.touchscreen.tap(769,353); await page.waitForTimeout(150);
let tdj=await state(); const tvy=await page.evaluate(()=>Math.round(window.RS.scene.hero.body.velocity.y));
check('TOUCH double jump somersault',tdj.jumps===2&&tvy<0,'jumps='+tdj.jumps+' vy='+tvy+' rot='+tdj.rotation);
await shot('touch-double-jump'); await page.waitForTimeout(1500);
// POW rescue memberi buff senjata langsung
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(2100);});
await page.waitForTimeout(900); let pb=await state();
check('POW rescue weapon buff',pb.weapon!=='rifle','weapon='+pb.weapon); await shot('pow-buff');
// peluru musuh lambat + terbatas
await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(3400);});
let maxEb=0,maxSp=0;
for(let i=0;i<40;i++){const m=await page.evaluate(()=>{const sc=window.RS.scene;
 const bs=sc.ebullets.getChildren().filter(b=>b.active);
 return{n:bs.length,sp:bs.length?Math.max(...bs.map(b=>Math.hypot(b.body.velocity.x,b.body.velocity.y))):0};});
 maxEb=Math.max(maxEb,m.n);maxSp=Math.max(maxSp,m.sp);await page.waitForTimeout(120);}
check('enemy bullets slow+capped',maxSp<=245&&maxEb<=14,'maxSpeed='+Math.round(maxSp)+' maxConcurrent='+maxEb);
await shot('bullets');
// enemy anti-oscillation: sample runner/drone x direction changes for 3s while hero stands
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
// multitouch: analog drag right + FIRE + JUMP via CDP
const cdp=await ctx.newCDPSession(page);
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
await touch('touchStart',[{x:180,y:320,id:1},{x:853,y:346,id:2}]);
await page.waitForTimeout(250);
await touch('touchMove',[{x:235,y:315,id:1},{x:853,y:346,id:2}]);
await page.waitForTimeout(900);
let s2=await state(); check('analog drag moves hero',s2.x>s.x+40,`x ${s.x}->${s2.x} analog=${JSON.stringify(s2.analog)}`);
await shot('analog-fire');
await touch('touchStart',[{x:235,y:315,id:1},{x:853,y:346,id:2},{x:757,y:346,id:3}]);
await page.waitForTimeout(500); await shot('analog-fire-jump');
await touch('touchEnd',[]);
check('0 errors',errors.length===0,errors.join(';')); check('0 bad requests',bad.length===0,bad.join(';'));

// journey: boss must NOT appear early; 4 checkpoints trigger in order (stage 1)
await page.evaluate(()=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:0,score:0,lives:3});});
await page.waitForTimeout(900);
let j=await state(); check('boss not at start',!j.bossActive&&j.world===32000,JSON.stringify(j));
for(const f of [0.21,0.41,0.61,0.81]){
 await page.evaluate(fr=>{window.RS.debug.god();window.RS.debug.warp(Math.floor(window.RS.state().world*fr));},f);
 await page.waitForTimeout(700); j=await state();
 check('checkpoint at '+f,j.cpIndex>=Math.round(f*5)-0&&!j.bossActive,'cpIndex='+j.cpIndex+' boss='+j.bossActive+' x='+j.x);
 if(f===0.41)await shot('stage1-mid');
}
check('all 4 checkpoints',j.cpIndex===4,'cpIndex='+j.cpIndex);
// every stage: length + boss
const stages=[];
for(let i=0;i<10;i++){
 await page.evaluate(l=>{const sc=window.RS_GAME.scene.getScene('play');sc.scene.restart({level:l,score:0,lives:3});},i);
 await page.waitForTimeout(900);
 let st=await state();
 await page.evaluate(()=>{window.RS.debug.god();window.RS.debug.warp(window.RS.state().world-580);});
 await page.waitForTimeout(1600); st=await state();
 stages.push({stage:i+1,name:st.stageName,world:st.world,traverseSec:Math.round(st.world/272),estRealMin:[Math.round(st.world/272*3.6/60),Math.round(st.world/272*4.5/60)],checkpoints:st.checkpoints,spawnGroups:st.spawnTotal,boss:st.bossKind,bossActive:st.bossActive,bossHp:st.bossHp});
 check('stage '+(i+1)+' epic-long+boss',st.world>=32000&&st.bossActive&&st.checkpoints===4,JSON.stringify(stages[i]));
 if(i===0||i===4||i===9)await shot('stage'+(i+1)+'-boss');
}
fs.writeFileSync(dir+'/qc/v9-stages.json',JSON.stringify(stages,null,1));
console.log(JSON.stringify(stages,null,1));
await ctx.close(); await browser.close(); server.close();
console.log(fails.length?'FAILS: '+fails.join(', '):'ALL PASS');
process.exit(fails.length?1:0);
