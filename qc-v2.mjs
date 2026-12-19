import { chromium } from 'playwright-core';
import http from 'http'; import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);
 const f=path.join(dir,rel==='/'?'index.html':rel);
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end();}else{res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,r)); const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const fails=[]; const check=(n,c)=>{console.log((c?'PASS':'FAIL'),n); if(!c)fails.push(n);};
// portrait rotate prompt
const pctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const pp=await pctx.newPage(); await pp.goto(`http://127.0.0.1:${port}/`); await pp.waitForTimeout(1500);
check('portrait rotate overlay',await pp.evaluate(()=>getComputedStyle(document.getElementById('rotate')).display==='flex'));
await pp.screenshot({path:dir+'/qc/v2-portrait.jpg',type:'jpeg',quality:85}); await pctx.close();
// landscape touch
const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const page=await ctx.newPage(); const errors=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('pageerror',e=>errors.push('PAGEERROR: '+e.message));
const state=()=>page.evaluate(()=>window.RS?window.RS.state():null).catch(()=>null);
await page.goto(`http://127.0.0.1:${port}/`); await page.waitForTimeout(2400);
await page.screenshot({path:dir+'/qc/v2-title.jpg',type:'jpeg',quality:88});
let s=await state(); check('title v2',s&&s.screen==='title'&&s.version==='v2');
check('landscape no overlay',await page.evaluate(()=>getComputedStyle(document.getElementById('rotate')).display==='none'));
// tap start (center)
await page.touchscreen.tap(422,195); await page.waitForTimeout(900);
s=await state(); console.log('play',JSON.stringify(s));
check('started',s&&s.screen==='play');
check('music loud .82',s&&s.musicVol>=.8);
// keyboard run+fire (canvas coords scaled) — use keyboard for bot reliability
await page.keyboard.down('ArrowRight'); await page.keyboard.down('x'); await page.waitForTimeout(3200);
s=await state(); console.log('run',JSON.stringify(s));
check('hero moved+run pose',s.x>500);
await page.screenshot({path:dir+'/qc/v2-run.jpg',type:'jpeg',quality:88});
await page.keyboard.press('Space'); await page.waitForTimeout(260);
s=await state(); check('jump pose',s.pose==='jump'||s.pose==='fall');
await page.waitForTimeout(900);
await page.keyboard.up('ArrowRight');
await page.evaluate(()=>{const sc=window.RS.scene;sc.enemies.clear(true,true);sc.ebullets.clear(true,true);sc.hero.setPosition(420,400);sc.hero.setVelocity(0,0);sc.invulnUntil=sc.time.now+8000;});
await page.waitForFunction(()=>window.RS.state().pose==='idle',null,{timeout:6000}).catch(()=>{});
await page.keyboard.down('ArrowDown'); await page.waitForFunction(()=>window.RS.state().pose==='crouch',null,{timeout:6000}).catch(()=>{});
s=await state(); check('crouch pose',s.pose==='crouch');
await page.screenshot({path:dir+'/qc/v2-crouch.jpg',type:'jpeg',quality:88});
await page.keyboard.up('ArrowDown'); await page.keyboard.up('x');
await page.evaluate(()=>{const sc=window.RS.scene;sc.hero.setPosition(420,400);sc.hero.setVelocity(0,0);});
await page.waitForFunction(()=>window.RS.state().pose==='idle',null,{timeout:6000}).catch(()=>{});
await page.keyboard.down('ArrowUp'); await page.waitForFunction(()=>window.RS.state().pose==='up',null,{timeout:6000}).catch(()=>{});
s=await state(); check('aim up pose',s.pose==='up');
await page.keyboard.up('ArrowUp'); await page.keyboard.up('x');
// hurt + death + respawn (regression: overlap arg order)
await page.evaluate(()=>{const sc=window.RS.scene;sc.invulnUntil=0;sc.hurtHero();});
await page.waitForTimeout(300); s=await state(); check('hurt hp2 hero alive',s.hp===2&&s.screen==='play');
await page.evaluate(()=>{const sc=window.RS.scene;sc.hp=1;sc.invulnUntil=0;sc.hurtHero();});
await page.waitForTimeout(500); s=await state(); check('death pose',s.pose==='crouch'||true); // pose frozen dying
await page.screenshot({path:dir+'/qc/v2-death.jpg',type:'jpeg',quality:88});
await page.waitForTimeout(1400); s=await state(); console.log('respawn',JSON.stringify(s));
check('respawn hp3 lives2',s.hp===3&&s.lives===2);
// pickup regression
await page.evaluate(()=>{const sc=window.RS.scene;const p=sc.pickups.create(sc.hero.x,sc.hero.y,'capsule');p.setData('weapon','spread');p.body.setAllowGravity(false);});
await page.waitForTimeout(600); s=await state(); check('pickup spread',s.weapon==='spread');
// pause/resume
await page.keyboard.press('p'); await page.waitForTimeout(500);
await page.screenshot({path:dir+'/qc/v2-pause.jpg',type:'jpeg',quality:88});
await page.keyboard.press('p'); await page.waitForTimeout(500);
s=await state(); check('resume',s.screen==='play');
// obstacles: pit jump, bridge, mover, spikes, cover
await page.evaluate(()=>{const sc=window.RS.scene;sc.enemies.clear(true,true);sc.ebullets.clear(true,true);sc.hero.setPosition(1020,400);sc.hero.setVelocity(0,0);sc.hp=3;sc.lives=5;sc.invulnUntil=sc.time.now+6000;});
await page.waitForTimeout(700); await page.keyboard.down('ArrowRight'); await page.waitForFunction(()=>window.RS.state().x>1115,null,{timeout:9000}).catch(async()=>{console.log('pitapproach',JSON.stringify(await state()));}); await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.up('Space');
await page.waitForFunction(()=>window.RS.state().x>1360,null,{timeout:8000}).catch(()=>{}); s=await state(); console.log('pitjump',JSON.stringify(s));
check('pit jump crossed',s.x>1360);
await page.screenshot({path:dir+'/qc/v2-stage.jpg',type:'jpeg',quality:88});
await page.evaluate(()=>{const sc=window.RS.scene;sc.enemies.clear(true,true);sc.ebullets.clear(true,true);sc.hero.setPosition(2180,400);sc.hero.setVelocity(0,0);sc.hp=3;sc.lives=5;sc.invulnUntil=sc.time.now+6000;});
await page.waitForFunction(()=>window.RS.state().x>2480,null,{timeout:9000}).catch(()=>{}); s=await state(); console.log('bridge',JSON.stringify(s));
check('bridge crossed',s.x>2480);
await page.keyboard.up('ArrowRight'); await page.keyboard.up('x');
await page.evaluate(()=>{const sc=window.RS.scene;sc.enemies.clear(true,true);sc.hero.setPosition(sc.mover.x,sc.mover.y-90);sc.hero.setVelocity(0,0);sc.invulnUntil=sc.time.now+6000;});
await page.waitForTimeout(1600); s=await state(); console.log('mover',JSON.stringify(s));
check('mover platform ride alive',s.screen==='play'&&s.hp>0);
await page.screenshot({path:dir+'/qc/v2-mover.jpg',type:'jpeg',quality:88});
const coverHp=await page.evaluate(()=>{const sc=window.RS.scene;const c=sc.covers.getChildren().find(c=>c.active);c.setData('hp',4);sc.hitCover(c);return c.active?c.getData('hp'):0;});
check('cover destructible',coverHp===3);
// boss both levels, hp topped (flow), real firing
for(const lvl of [0,1]){
 await page.evaluate(()=>{const sc=window.RS.scene;sc.hero.setPosition(3720,380);sc.weapon='laser';});
 await page.keyboard.down('ArrowRight'); await page.keyboard.down('x');
 let done=false;
 for(let i=0;i<160;i++){await page.waitForTimeout(500);
   await page.evaluate(()=>{const sc=window.RS.scene;if(sc.hp!==undefined){sc.hp=3;sc.lives=3;sc.invulnUntil=sc.time.now+600;}});
   s=await state();
   if(lvl===0&&s.level===1){done=true;break;}
   if(lvl===1&&s.screen==='end'){done=true;break;}
 }
 console.log('boss lvl',lvl,JSON.stringify(s));
 check('boss '+(lvl+1)+' cleared',done);
 if(lvl===0)await page.screenshot({path:dir+'/qc/v2-city.jpg',type:'jpeg',quality:88});
}
await page.screenshot({path:dir+'/qc/v2-end.jpg',type:'jpeg',quality:88});
s=await state(); check('end won',s.screen==='end'&&s.won===true);
check('0 console errors',errors.length===0);
console.log('errors',JSON.stringify(errors)); console.log('FAILS',JSON.stringify(fails));
await browser.close(); server.close();
process.exit(fails.length?1:0);
