// RIMBA STRIKE v5 QC bot — Playwright headless, full flow + playthrough L1/L2/boss/ending.
import { createRequire } from 'module';
import http from 'http'; import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); }
catch { ({ chromium } = require(process.env.HOME + '/workspace/hollow-crown-verification-rebuild-2/hardmode-test/node_modules/playwright-core')); }
const dir = path.dirname(fileURLToPath(import.meta.url));
const mime = {'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf','.json':'application/json','.md':'text/plain'};
const server = http.createServer((req,res)=>{
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const f = path.join(dir, rel==='/' ? 'index.html' : rel);
  fs.readFile(f,(e,d)=>{ if(e){res.writeHead(404);res.end();}
    else {res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);} });
});
await new Promise(r=>server.listen(0,r)); const port = server.address().port;
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({executablePath:exe,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const fails=[]; const check=(n,c,extra='')=>{console.log(c?'PASS':'FAIL',n,extra); if(!c)fails.push(n);};
fs.mkdirSync(dir+'/qc',{recursive:true});
const shot=(page,name)=>page.screenshot({path:`${dir}/qc/v5-${name}.jpg`,type:'jpeg',quality:86});
const state=page=>page.evaluate(()=>window.RS?window.RS.state():null);
async function waitScreen(page,screens,timeout=30000){
  await page.waitForFunction(ss=>window.RS&&ss.includes(window.RS.state().screen),screens,{timeout}).catch(()=>{});
  return state(page);
}

// ---- viewport matrix: logo -> loading -> cutscene -> lobby ----
for(const vp of [{w:740,h:360,n:'android-land'},{w:844,h:390,n:'iphone-land'},{w:932,h:430,n:'wide-land'},{w:1024,h:768,n:'tablet'}]){
  const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(); const errors=[]; const badReq=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)badReq.push(r.url()+' '+r.status());});
  await page.goto(`http://127.0.0.1:${port}/?qc=1`);
  let s=await waitScreen(page,['logo']); check(vp.n+' logo first v5',s&&s.screen==='logo'&&s.version==='v5',JSON.stringify(s));
  await page.waitForTimeout(700); await shot(page,vp.n+'-logo');
  await page.touchscreen.tap(vp.w/2,vp.h/2); // tap: sting + loading
  s=await waitScreen(page,['loading','cutscene']);
  if(s.screen==='loading') await shot(page,vp.n+'-loading');
  s=await waitScreen(page,['cutscene'],60000);
  check(vp.n+' cutscene after loading',s&&s.screen==='cutscene',JSON.stringify(s));
  await page.waitForTimeout(500); await shot(page,vp.n+'-cutscene');
  check(vp.n+' music playing in cutscene',!!s.musicPlaying);
  await page.touchscreen.tap(86*(vp.w/ (s.viewW||vp.w)) ,42*(vp.h/(s.viewH||vp.h))); // SKIP top-left
  s=await waitScreen(page,['lobby']);
  const m=await page.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();
    const b=document.getElementById('fsbtn');const br=b.getBoundingClientRect();
    return{cw:r.width,ch:r.height,cx:r.x,cy:r.y,iw:innerWidth,ih:innerHeight,fs:br.width>0};});
  check(vp.n+' canvas fills viewport',Math.abs(m.cw-m.iw)<=1&&Math.abs(m.ch-m.ih)<=1&&m.cx<=1&&m.cy<=1,JSON.stringify(m));
  check(vp.n+' lobby locked L2 fresh save',s&&s.screen==='lobby'&&s.unlocked===1,JSON.stringify(s));
  await page.waitForTimeout(400); await shot(page,vp.n+'-lobby');
  check(vp.n+' 0 pageerrors',errors.length===0,errors.join(';'));
  check(vp.n+' 0 failed requests',badReq.length===0,badReq.join(';'));
  await ctx.close();
}

// ---- portrait overlay ----
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(); await page.goto(`http://127.0.0.1:${port}/?qc=1`); await page.waitForTimeout(1200);
  const p=await page.evaluate(()=>({rotate:getComputedStyle(document.getElementById('rotate')).display,
    fs:getComputedStyle(document.getElementById('fsbtn')).display}));
  check('portrait rotate overlay, fs hidden',p.rotate==='flex'&&p.fs==='none',JSON.stringify(p));
  await shot(page,'portrait'); await ctx.close();
}

// ---- full playthrough (desktop keys + qc debug warp/god for boss reach) ----
{
  const ctx=await browser.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/?qc=1`);
  await waitScreen(page,['logo']); await page.touchscreen.tap(466,215);
  await waitScreen(page,['cutscene'],60000);
  await page.evaluate(()=>window.RS.scene.finish());
  let s=await waitScreen(page,['lobby']);
  // fullscreen proof headless
  await page.evaluate(()=>document.getElementById('fsbtn').click());
  await page.waitForTimeout(550);
  const fs=await page.evaluate(()=>!!document.fullscreenElement);
  check('fullscreenElement headless',fs);
  if(fs){await page.evaluate(()=>document.exitFullscreen());await page.waitForTimeout(600);}
  // start L1 via lobby button centre (start button ~0.45H of game coords)
  s=await state(page);
  await page.touchscreen.tap(466, Math.round(430*0.45));
  s=await waitScreen(page,['play']);
  check('L1 started',s.screen==='play'&&s.level===0,JSON.stringify(s));
  await page.evaluate(()=>window.RS.debug.god());
  // natural run+shoot segment
  await page.keyboard.down('ArrowRight'); await page.keyboard.down('x');
  for(let i=0;i<50;i++){await page.keyboard.press('Space');await page.waitForTimeout(650);if((await state(page)).x>700)break;}
  await page.keyboard.press('Space'); await page.waitForTimeout(550);
  await page.keyboard.up('x'); await page.keyboard.up('ArrowRight');
  s=await state(page);
  check('L1 natural run progressed + shots',s.x>700,JSON.stringify(s));
  await page.waitForFunction(()=>window.RS.state().musicVol>0.85,null,{timeout:30000}).catch(()=>{}); s=await state(page);
  check('music>voice>sfx gains (post-duck restore)',s.musicVol>s.voiceVol&&s.voiceVol>s.sfxVol,`${s.musicVol}/${s.voiceVol}/${s.sfxVol}`);
  console.log('FPS headless (VM load-dependent)',s.fps,'light',s.light); check('light mode auto-engages if fps low',s.fps>=30||s.light===true,'fps='+s.fps+' light='+s.light);
  await shot(page,'play-l1');
  // grenade
  const g0=s.grenades;
  await page.keyboard.press('k'); await page.waitForFunction(g=>window.RS.state().grenades<g,g0,{timeout:20000}).catch(()=>{});
  s=await state(page); check('grenade thrown',s.grenades===g0-1,JSON.stringify({g0,now:s.grenades}));
  // touch buttons: aim up is above right-move (not stacked over hero), down above left
  const touchInfo=await page.evaluate(()=>window.RS.scene.touchBtns.map(b=>({x:Math.round(b.c.x),y:Math.round(b.c.y),label:b.t.text})));
  console.log('touch',JSON.stringify(touchInfo));
  const up=touchInfo.find(b=>b.label==='▲'),down=touchInfo.find(b=>b.label==='▼'),
        left=touchInfo.find(b=>b.label==='◀'),right=touchInfo.find(b=>b.label==='▶');
  check('touch aim layout not stacked',up.x===right.x&&down.x===left.x&&up.y<right.y&&down.y<left.y);
  // POW rescue + checkpoint via warp
  await page.evaluate(()=>window.RS.debug.warp(1560)); await page.waitForTimeout(700);
  s=await state(page); check('POW rescued L1',s.rescuedRun>=1,JSON.stringify(s));
  await page.evaluate(()=>window.RS.debug.warp(2400)); await page.waitForTimeout(700);
  s=await state(page); check('checkpoint saved',s.checkpoint===true);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('rimba-strike-save-v5')));
  check('save has checkpoint+rescued',!!saved.checkpoint&&saved.rescued>=1,JSON.stringify(saved));
  // pause screenshot + resume
  await page.keyboard.press('p'); await page.waitForTimeout(500);
  s=await state(page); check('pause screen',s.screen==='pause');
  await shot(page,'pause');
  await page.keyboard.press('p'); await page.waitForTimeout(500);
  s=await state(page); check('resume to play',s.screen==='play');
  // resize mid-play preserves score/position (no farming reset)
  const before=s;
  await page.setViewportSize({width:844,height:390}); await page.waitForTimeout(1100);
  s=await state(page);
  check('resize keeps play+score',s.screen==='play'&&s.score===before.score&&Math.abs(s.x-before.x)<260,
    JSON.stringify({before:{x:before.x,score:before.score},after:{x:s.x,score:s.score}}));
  await page.setViewportSize({width:932,height:430}); await page.waitForTimeout(550);
  await page.evaluate(()=>window.RS.debug.god());
  // boss 1: Guardian wakes
  await page.evaluate(()=>window.RS.debug.warp(4050));
  await page.waitForFunction(()=>window.RS.state().bossActive,null,{timeout:45000}).catch(()=>{});
  s=await state(page);
  check('boss1 guardian active',s.bossActive&&s.bossKind==='guardian',JSON.stringify(s));
  await page.waitForTimeout(2300); await shot(page,'boss-l1');
  // kill boss1 with grenades+fire from safe spot
  await page.evaluate(()=>{window.RS.debug.giveGrenades(30);window.RS.debug.warp(4180);});
  await page.keyboard.down('x');
  for(let i=0;i<60;i++){ await page.keyboard.press('k'); await page.waitForTimeout(550);
    s=await state(page); if(s.level===1||s.bossDead) break; }
  await page.keyboard.up('x');
  s=await waitScreen(page,['play'],6000);
  await page.waitForTimeout(2200); s=await state(page);
  check('L1 clear -> L2 + unlocked',s.level===1&&s.unlocked===2,JSON.stringify(s));
  await page.evaluate(()=>window.RS.debug.god());
  await page.keyboard.down('ArrowRight'); await page.keyboard.down('x');
  for(let i=0;i<50;i++){await page.keyboard.press('Space');await page.waitForTimeout(650);if((await state(page)).x>600)break;}
  await page.keyboard.up('x'); await page.keyboard.up('ArrowRight');
  s=await state(page); check('L2 natural run',s.level===1&&s.x>600,JSON.stringify(s));
  await shot(page,'play-l2');
  await page.evaluate(()=>window.RS.debug.warp(3720)); await page.waitForTimeout(700);
  s=await state(page); check('POW rescued L2',s.rescuedRun>=2,JSON.stringify(s));
  // boss 2 crane mech
  await page.evaluate(()=>window.RS.debug.warp(4750));
  await page.waitForFunction(()=>window.RS.state().bossActive,null,{timeout:45000}).catch(()=>{});
  s=await state(page);
  check('boss2 crane active',s.bossActive&&s.bossKind==='crane',JSON.stringify(s));
  await page.waitForTimeout(1600); await shot(page,'boss-l2');
  await page.evaluate(()=>{window.RS.debug.giveGrenades(40);window.RS.debug.warp(4880);window.RS.debug.god();});
  await page.keyboard.down('x');
  for(let i=0;i<80;i++){ await page.keyboard.press('k'); await page.waitForTimeout(550);
    s=await state(page); if(s.screen==='cutscene'||s.screen==='end') break; }
  await page.keyboard.up('x');
  s=await waitScreen(page,['cutscene','end'],8000);
  check('ending cutscene after final boss',s.screen==='cutscene'&&s.mode==='ending',JSON.stringify(s));
  await page.waitForTimeout(600); await shot(page,'ending-cutscene');
  await page.evaluate(()=>window.RS.scene.finish());
  s=await waitScreen(page,['end']);
  check('end screen won + high score',s.screen==='end'&&s.won===true,JSON.stringify(s));
  await page.waitForTimeout(500); await shot(page,'end');
  const saved2=await page.evaluate(()=>JSON.parse(localStorage.getItem('rimba-strike-save-v5')));
  check('save cleared+high+unlocked',saved2.cleared===true&&saved2.high>0&&saved2.unlocked===2,JSON.stringify(saved2));
  // reload: lobby shows unlocked + continue logic sane
  await page.reload(); await waitScreen(page,['logo']);
  await page.touchscreen.tap(466,215); await waitScreen(page,['cutscene'],60000);
  await page.evaluate(()=>window.RS.scene.finish());
  s=await waitScreen(page,['lobby']);
  check('reload lobby unlocked persists',s.unlocked===2&&s.high>0,JSON.stringify(s));
  await shot(page,'lobby-unlocked');
  check('playthrough 0 pageerrors',errors.length===0,errors.join(';'));
  await ctx.close();
}
console.log('FAILS',JSON.stringify(fails));
await browser.close(); server.close();
process.exit(fails.length?1:0);
